import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import type { Journal } from '../association/constantes.js';
import { PLAN_COMPTABLE } from '../association/plan-comptable.js';
import { hacherMotDePasse } from '../identite/secrets.js';
import type { Role } from '../identite/roles.js';
import { comptes, ecritures, exercices, lignesEcriture, membres } from './schema.js';

/**
 * Données de référence idempotentes : plan comptable et exercice 2026.
 * Avec --demo, ajoute les membres de démonstration et les écritures fictives de la maquette
 * (seulement si l'exercice est vide).
 */
export async function semer(url: string, options: { demo?: boolean } = {}): Promise<void> {
  const pool = new pg.Pool({ connectionString: url, max: 1 });
  try {
    await semerDans(drizzle(pool), options.demo ?? false);
  } finally {
    await pool.end();
  }
}

async function semerDans(db: ReturnType<typeof drizzle>, avecDemo: boolean): Promise<void> {

  for (const c of PLAN_COMPTABLE) {
    await db
      .insert(comptes)
      .values(c)
      .onConflictDoUpdate({ target: comptes.numero, set: { libelle: c.libelle, classe: c.classe } });
  }
  await db
    .insert(exercices)
    .values({ libelle: '2026', dateDebut: '2026-01-01', dateFin: '2026-12-31' })
    .onConflictDoNothing();
  console.log(`Plan comptable (${PLAN_COMPTABLE.length} comptes) et exercice 2026 en place.`);

  if (avecDemo) {
    await membresDemo(db);
    await demo(db);
  }
}

type Demo = [date: string, journal: Journal, debit: string, credit: string, libelle: string, euros: number, validee: boolean];

/** Écritures fictives de la maquette re2t.fr (src/lib/tresorerie.ts). */
const DEMO: Demo[] = [
  ['2026-11-20', 'CA', '530', '756', 'Cotisations en espèces, assemblée générale', 180, true],
  ['2026-11-24', 'BQ', '626', '512', 'Hébergement des sites re2t.fr et re2t.eu', 35, true],
  ['2026-11-26', 'BQ', '512', '756', 'Cotisations, lot de novembre', 240, true],
  ['2026-11-28', 'BQ', '512', '7542', 'Mécénat [Entreprise partenaire]', 5000, true],
  ['2026-12-01', 'BQ', '623', '512', 'Impression du kit de sensibilisation', 380, false],
  ['2026-12-02', 'CA', '606', '530', 'Fournitures stand Téléthon', 46.5, false],
  ['2026-12-03', 'BQ', '512', '741', 'Subvention commune, solde 2026', 2000, true],
  ['2026-12-04', 'BQ', '627', '512', 'Frais de tenue de compte, novembre', 8, true],
  ['2026-12-05', 'BQ', '657', '512', 'Aide matériel, dossier 2026-014 (fauteuil électrique)', 3200, true],
  ['2026-12-07', 'BQ', '512', '7541', 'Dons HelloAsso, versement n° 49', 1240, true],
];

/** Mot de passe commun aux comptes de démonstration (base de développement uniquement). */
export const MOT_DE_PASSE_DEMO = 're2t-demo-2026';

const MEMBRES_DEMO: [Role, string, string][] = [
  ['president', 'Camille', 'Président·e (démo)'],
  ['tresorier', 'Alex', 'Trésorier·e (démo)'],
  ['tresorier_adjoint', 'Sam', 'Trésorier·e adjoint·e (démo)'],
  ['bureau', 'Dominique', 'Bureau (démo)'],
  ['ca', 'Claude', 'CA (démo)'],
];

/**
 * Un membre par rôle, adresse « <rôle>@re2t.test », mot de passe MOT_DE_PASSE_DEMO.
 * La double authentification se configure à la première connexion, comme pour un vrai membre.
 */
async function membresDemo(db: ReturnType<typeof drizzle>): Promise<void> {
  const motDePasse = await hacherMotDePasse(MOT_DE_PASSE_DEMO);
  for (const [role, prenom, nom] of MEMBRES_DEMO) {
    await db
      .insert(membres)
      .values({ email: `${role.replace('_', '-')}@re2t.test`, prenom, nom, role, motDePasse, invitationAccepteeLe: new Date() })
      .onConflictDoNothing();
  }
  console.log(`Membres de démonstration : <rôle>@re2t.test, mot de passe « ${MOT_DE_PASSE_DEMO} ».`);
}

async function demo(db: ReturnType<typeof drizzle>): Promise<void> {
  const [ex] = await db.select().from(exercices).where(eq(exercices.libelle, '2026'));
  const deja = await db.select({ id: ecritures.id }).from(ecritures).where(eq(ecritures.exerciceId, ex!.id)).limit(1);
  if (deja.length) {
    console.log('Exercice 2026 déjà alimenté : données de démonstration ignorées.');
    return;
  }
  let numero = 0;
  for (const [i, [date, journal, debit, credit, libelle, euros, validee]] of DEMO.entries()) {
    const centimes = Math.round(euros * 100);
    // Comme dans l'API : créée non validée, lignes ajoutées, puis validée (la base vérifie l'équilibre).
    const [e] = await db
      .insert(ecritures)
      .values({ exerciceId: ex!.id, date, journal, libelle, statut: i % 2 ? 'brouillon' : 'a_valider' })
      .returning({ id: ecritures.id });
    await db.insert(lignesEcriture).values([
      { ecritureId: e!.id, position: 0, compteNumero: debit, debitCentimes: centimes },
      { ecritureId: e!.id, position: 1, compteNumero: credit, creditCentimes: centimes },
    ]);
    if (validee) {
      await db
        .update(ecritures)
        .set({ statut: 'validee', numero: ++numero, valideeLe: new Date(`${date}T18:00:00Z`) })
        .where(eq(ecritures.id, e!.id));
    }
  }
  console.log(`${DEMO.length} écritures de démonstration ajoutées.`);
}

// npm run db:seed [-- --demo]
if (import.meta.url === `file://${process.argv[1]}`) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL manquant');
  semer(url, { demo: process.argv.includes('--demo') }).catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
}
