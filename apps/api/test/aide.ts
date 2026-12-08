import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { type Courriel, CourrielService } from '../src/courriel/courriel.service.js';
import { DB, type Database } from '../src/database/database.module.js';
import { membres } from '../src/database/schema.js';
import type { Role } from '../src/identite/roles.js';
import { hacherMotDePasse } from '../src/identite/secrets.js';
import { pasCourant, totpAt } from '../src/identite/totp.js';

/** Boîte aux lettres de test : les e-mails sont gardés en mémoire au lieu d'être envoyés. */
export class BoiteDeTest {
  readonly recus: Courriel[] = [];
  envoyer(c: Courriel): Promise<void> {
    this.recus.push(c);
    return Promise.resolve();
  }
  /** Jeton du dernier lien reçu par cette adresse. */
  dernierJeton(email: string): string {
    const c = [...this.recus].reverse().find((r) => r.a === email);
    const jeton = c?.texte.match(/#jeton=([A-Za-z0-9_-]+)/)?.[1];
    if (!jeton) throw new Error(`Aucun lien reçu par ${email}`);
    return jeton;
  }
}

export async function demarrer(): Promise<{ app: INestApplication; db: Database; boite: BoiteDeTest }> {
  const boite = new BoiteDeTest();
  const mod = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(CourrielService)
    .useValue(boite)
    .compile();
  const app = mod.createNestApplication();
  app.setGlobalPrefix('v1', { exclude: ['health/live', 'health/ready'] });
  await app.init();
  return { app, db: app.get(DB), boite };
}

export const MOT_DE_PASSE = 'mot-de-passe-de-test';

/** Membre de test, adresse unique (la base de test garde les données d'un lancement à l'autre). */
export async function creerMembre(db: Database, role: Role): Promise<{ id: string; email: string }> {
  const email = `${role}-${randomUUID().slice(0, 8)}@re2t.test`;
  const [m] = await db
    .insert(membres)
    .values({ email, prenom: 'Test', nom: role, role, motDePasse: await hacherMotDePasse(MOT_DE_PASSE), invitationAccepteeLe: new Date() })
    .returning({ id: membres.id });
  return { id: m!.id, email };
}

/**
 * Connexion complète d'un membre : mot de passe, puis configuration de la double authentification.
 * Renvoie l'en-tête Authorization et le secret TOTP (pour calculer d'autres codes).
 */
export async function connecter(app: INestApplication, email: string): Promise<{ auth: string; secret: string; pas: number }> {
  const api = request(app.getHttpServer());
  const ouverture = await api.post('/v1/auth/mot-de-passe').send({ email, motDePasse: MOT_DE_PASSE }).expect(200);
  const auth = `Bearer ${ouverture.body.jeton}`;
  const { body } = await api.post('/v1/moi/2fa/preparer').set('Authorization', auth).expect(200);
  const pas = pasCourant();
  await api.post('/v1/moi/2fa/activer').set('Authorization', auth).send({ code: totpAt(body.secret, pas) }).expect(200);
  return { auth, secret: body.secret, pas };
}
