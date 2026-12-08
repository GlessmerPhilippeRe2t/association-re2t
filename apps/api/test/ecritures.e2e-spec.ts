import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { sql } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { DB, type Database } from '../src/database/database.module.js';

/** Nécessite une base migrée et le seed (npm run db:migrate && npm run db:seed). */
describe('Écritures (e2e)', () => {
  let app: INestApplication;
  let db: Database;
  let exerciceId: string;
  const api = () => request(app.getHttpServer());
  const don = (euros: number) => ({
    exerciceId,
    date: '2026-06-15',
    journal: 'BQ',
    libelle: 'Don de test e2e',
    lignes: [
      { compte: '512', debit: euros * 100 },
      { compte: '7541', credit: euros * 100 },
    ],
  });

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    app.setGlobalPrefix('v1', { exclude: ['health/live', 'health/ready'] });
    await app.init();
    db = app.get(DB);
    const res = await api().get('/v1/association/exercices').expect(200);
    exerciceId = res.body.find((e: { libelle: string }) => e.libelle === '2026').id;
  });

  afterAll(async () => {
    await app?.close();
  });

  it('expose le plan comptable', async () => {
    const res = await api().get('/v1/association/comptes').expect(200);
    expect(res.body.some((c: { numero: string }) => c.numero === '512')).toBe(true);
  });

  it('refuse une écriture déséquilibrée', async () => {
    const corps = don(10);
    corps.lignes[1]!.credit = 999;
    const res = await api().post('/v1/association/ecritures').send(corps).expect(400);
    expect(JSON.stringify(res.body)).toMatch(/déséquilibrée/);
  });

  it('refuse une date hors exercice et un compte inconnu', async () => {
    await api().post('/v1/association/ecritures').send({ ...don(10), date: '2027-01-02' }).expect(400);
    const corps = don(10);
    corps.lignes[1]!.compte = '7999';
    await api().post('/v1/association/ecritures').send(corps).expect(400);
  });

  it('suit le cycle brouillon → à valider → validée, puis fige l’écriture', async () => {
    const creee = await api().post('/v1/association/ecritures').send(don(1500)).expect(201);
    expect(creee.body).toMatchObject({ statut: 'brouillon', numero: null, totalCentimes: 150000, validationRequise: 'president' });
    const id = creee.body.id as string;

    await api().put(`/v1/association/ecritures/${id}`).send({ ...don(20), libelle: 'Don corrigé' }).expect(200);
    await api().post(`/v1/association/ecritures/${id}/valider`).expect(409);
    await api().post(`/v1/association/ecritures/${id}/soumettre`).expect(200);
    const validee = await api().post(`/v1/association/ecritures/${id}/valider`).expect(200);
    expect(validee.body.statut).toBe('validee');
    expect(validee.body.numero).toBeGreaterThan(0);

    await api().put(`/v1/association/ecritures/${id}`).send(don(30)).expect(409);
    await api().delete(`/v1/association/ecritures/${id}`).expect(409);

    // La base refuse aussi, même en SQL direct.
    await expect(db.execute(sql`update ecritures set libelle = 'x' where id = ${id}`)).rejects.toThrow();
    await expect(db.execute(sql`delete from lignes_ecriture where ecriture_id = ${id}`)).rejects.toThrow();

    const cp = await api().post(`/v1/association/ecritures/${id}/contre-passer`).send({ date: '2026-06-16' }).expect(201);
    expect(cp.body).toMatchObject({ statut: 'brouillon', journal: 'OD', contrePassationDe: id });
    expect(cp.body.lignes[0]).toMatchObject({ compte: '512', debit: 0, credit: 2000 });
    await api().delete(`/v1/association/ecritures/${cp.body.id}`).expect(204);
  });

  it('calcule la balance de l’exercice', async () => {
    const res = await api().get(`/v1/association/exercices/${exerciceId}/balance`).expect(200);
    const totalD = res.body.reduce((s: number, l: { debitCentimes: number }) => s + l.debitCentimes, 0);
    const totalC = res.body.reduce((s: number, l: { creditCentimes: number }) => s + l.creditCentimes, 0);
    expect(totalD).toBe(totalC);
  });

  it('interdit de modifier le journal des modifications', async () => {
    await expect(db.execute(sql`delete from journal_modifications`)).rejects.toThrow();
  });
});
