import type { INestApplication } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '../src/database/database.module.js';
import { connecter, creerMembre, demarrer } from './aide.js';

/** Nécessite une base migrée et le seed (npm run db:migrate && npm run db:seed). */
describe('Écritures (e2e)', () => {
  let app: INestApplication;
  let db: Database;
  let exerciceId: string;
  /** En-têtes Authorization par rôle. */
  const en: Record<'tresorier' | 'adjoint' | 'president' | 'ca', string> = { tresorier: '', adjoint: '', president: '', ca: '' };
  const api = () => request(app.getHttpServer());
  const get = (url: string, qui = en.tresorier) => api().get(url).set('Authorization', qui);
  const post = (url: string, qui = en.tresorier) => api().post(url).set('Authorization', qui);
  const put = (url: string, qui = en.tresorier) => api().put(url).set('Authorization', qui);
  const del = (url: string, qui = en.tresorier) => api().delete(url).set('Authorization', qui);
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
    ({ app, db } = await demarrer());
    en.tresorier = (await connecter(app, (await creerMembre(db, 'tresorier')).email)).auth;
    en.adjoint = (await connecter(app, (await creerMembre(db, 'tresorier_adjoint')).email)).auth;
    en.president = (await connecter(app, (await creerMembre(db, 'president')).email)).auth;
    en.ca = (await connecter(app, (await creerMembre(db, 'ca')).email)).auth;
    const res = await get('/v1/association/exercices').expect(200);
    exerciceId = res.body.find((e: { libelle: string }) => e.libelle === '2026').id;
  });

  afterAll(async () => {
    await app?.close();
  });

  it('expose le plan comptable', async () => {
    const res = await get('/v1/association/comptes').expect(200);
    expect(res.body.some((c: { numero: string }) => c.numero === '512')).toBe(true);
  });

  it('refuse une écriture déséquilibrée', async () => {
    const corps = don(10);
    corps.lignes[1]!.credit = 999;
    const res = await post('/v1/association/ecritures').send(corps).expect(400);
    expect(JSON.stringify(res.body)).toMatch(/déséquilibrée/);
  });

  it('refuse une date hors exercice et un compte inconnu', async () => {
    await post('/v1/association/ecritures').send({ ...don(10), date: '2027-01-02' }).expect(400);
    const corps = don(10);
    corps.lignes[1]!.compte = '7999';
    await post('/v1/association/ecritures').send(corps).expect(400);
  });

  it('suit le cycle brouillon → à valider → validée, puis fige l’écriture', async () => {
    const creee = await post('/v1/association/ecritures').send(don(1500)).expect(201);
    expect(creee.body).toMatchObject({ statut: 'brouillon', numero: null, totalCentimes: 150000, validationRequise: 'president' });
    const id = creee.body.id as string;

    await put(`/v1/association/ecritures/${id}`).send({ ...don(20), libelle: 'Don corrigé' }).expect(200);
    await post(`/v1/association/ecritures/${id}/valider`, en.adjoint).expect(409);
    await post(`/v1/association/ecritures/${id}/soumettre`).expect(200);
    // Séparation des tâches : ni l'auteur, ni le président sous le seuil.
    const auteur = await post(`/v1/association/ecritures/${id}/valider`).expect(403);
    expect(auteur.body.message).toMatch(/auteur/);
    await post(`/v1/association/ecritures/${id}/valider`, en.president).expect(403);
    const validee = await post(`/v1/association/ecritures/${id}/valider`, en.adjoint).expect(200);
    expect(validee.body.statut).toBe('validee');
    expect(validee.body.valideePar).not.toBe(validee.body.creePar);
    expect(validee.body.numero).toBeGreaterThan(0);

    await put(`/v1/association/ecritures/${id}`).send(don(30)).expect(409);
    await del(`/v1/association/ecritures/${id}`).expect(409);

    // La base refuse aussi, même en SQL direct.
    await expect(db.execute(sql`update ecritures set libelle = 'x' where id = ${id}`)).rejects.toThrow();
    await expect(db.execute(sql`delete from lignes_ecriture where ecriture_id = ${id}`)).rejects.toThrow();

    const cp = await post(`/v1/association/ecritures/${id}/contre-passer`).send({ date: '2026-06-16' }).expect(201);
    expect(cp.body).toMatchObject({ statut: 'brouillon', journal: 'OD', contrePassationDe: id });
    expect(cp.body.lignes[0]).toMatchObject({ compte: '512', debit: 0, credit: 2000 });
    await del(`/v1/association/ecritures/${cp.body.id}`).expect(204);
  });

  it('réserve au président la validation au-delà du seuil', async () => {
    const { body } = await post('/v1/association/ecritures').send(don(1500)).expect(201);
    await post(`/v1/association/ecritures/${body.id}/soumettre`).expect(200);
    const refus = await post(`/v1/association/ecritures/${body.id}/valider`, en.adjoint).expect(403);
    expect(refus.body.message).toMatch(/président/);
    const ok = await post(`/v1/association/ecritures/${body.id}/valider`, en.president).expect(200);
    expect(ok.body.numero).toBeGreaterThan(0);
  });

  it('applique les droits des rôles', async () => {
    await api().get('/v1/association/comptes').expect(401);
    await get('/v1/association/comptes', en.ca).expect(200);
    await get('/v1/association/ecritures', en.ca).expect(403);
    await post('/v1/association/ecritures', en.president).send(don(10)).expect(403);
  });

  it('trace l’auteur de chaque action dans le journal', async () => {
    const { body } = await post('/v1/association/ecritures').send(don(5)).expect(201);
    const rows = await db.execute(sql`select acteur from journal_modifications where entite_id = ${body.id}`);
    expect(rows.rows[0]?.acteur).toBe(body.creePar);
    await del(`/v1/association/ecritures/${body.id}`).expect(204);
  });

  it('calcule la balance de l’exercice', async () => {
    const res = await get(`/v1/association/exercices/${exerciceId}/balance`).expect(200);
    const totalD = res.body.reduce((s: number, l: { debitCentimes: number }) => s + l.debitCentimes, 0);
    const totalC = res.body.reduce((s: number, l: { creditCentimes: number }) => s + l.creditCentimes, 0);
    expect(totalD).toBe(totalC);
  });

  it('interdit de modifier le journal des modifications', async () => {
    await expect(db.execute(sql`delete from journal_modifications`)).rejects.toThrow();
  });
});
