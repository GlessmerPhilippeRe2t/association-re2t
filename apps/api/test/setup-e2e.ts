import { migrer } from '../src/database/migrate.js';
import { semer } from '../src/database/seed.js';

/** Avant les tests de bout en bout : met la base de test à jour (migrations + plan comptable + exercice 2026). */
export default async function setup(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url?.includes('_test')) throw new Error(`Base de test attendue (nom en « _test »), reçu : ${url}`);
  await migrer(url);
  await semer(url);
}
