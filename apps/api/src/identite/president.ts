import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { NestFactory } from '@nestjs/core';
import { eq, sql } from 'drizzle-orm';
import { AppModule } from '../app.module.js';
import { tracer } from '../common/journal.js';
import { CourrielService } from '../courriel/courriel.service.js';
import { DB, type Database } from '../database/database.module.js';
import { membres } from '../database/schema.js';
import { ConnexionService } from './connexion.service.js';
import { courrielConnexion } from './courriels.js';
import { invitationSchema } from './schemas.js';

/**
 * Commande de secours, à lancer sur le serveur : crée le premier président, ou rend l'accès à un
 * président (aucun président disponible, téléphone perdu sans code de secours…).
 * Le membre est créé ou promu président, réactivé, sa double authentification remise à zéro
 * et ses sessions fermées. Un lien de connexion lui est envoyé et affiché ici.
 *
 *   npm run membres:president -w @re2t/api -- --email a@b.fr --prenom Prénom --nom Nom
 */
async function main(): Promise<void> {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const { values } = parseArgs({ options: { email: { type: 'string' }, prenom: { type: 'string' }, nom: { type: 'string' } } });
  const saisie = invitationSchema.parse({ ...values, role: 'president' });

  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  try {
    const db = app.get<Database>(DB);
    const connexion = app.get(ConnexionService);
    const existant = await db.query.membres.findFirst({ where: sql`lower(${membres.email}) = ${saisie.email}` });
    const champs = {
      role: 'president' as const,
      desactiveLe: null,
      invitationAccepteeLe: new Date(),
      totpSecret: null,
      totpActiveLe: null,
      totpDernierPas: null,
    };
    const [m] = existant
      ? await db.update(membres).set(champs).where(eq(membres.id, existant.id)).returning()
      : await db.insert(membres).values({ ...saisie, ...champs }).returning();
    await connexion.fermerToutes(m!.id);
    await tracer(db, { acteur: null, action: 'president_secours', entite: 'membre', entiteId: m!.id, details: { cree: !existant } });

    const jeton = await connexion.creerJeton(m!.id, 'connexion', 60 * 60_000);
    const lien = connexion.lien(jeton);
    try {
      await app.get(CourrielService).envoyer(courrielConnexion(m!.email, lien, 60));
    } catch (err) {
      console.warn(`E-mail non envoyé (${(err as Error).message}) : transmettez le lien ci-dessous.`);
    }
    console.log(`${m!.prenom} ${m!.nom} est président. Lien de connexion (valable 1 heure, une seule fois) :\n${lien}`);
    console.log('Il configurera la double authentification à la connexion.');
  } finally {
    await app.close();
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
