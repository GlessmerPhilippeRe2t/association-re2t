import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  smallint,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { JOURNAUX, STATUTS_ECRITURE, STATUTS_EXERCICE } from '../association/constantes.js';

/*
 * Module Association : comptabilité en partie double (plan comptable associatif, règlement ANC 2018-06).
 * Règle D-006 : aucune colonne ne décrit le handicap ou la santé d'une personne. On note le matériel financé,
 * jamais la pathologie.
 * Les montants sont en centimes (entiers) : jamais de nombres à virgule pour de l'argent.
 */

export const journal = pgEnum('journal', JOURNAUX);
export const statutEcriture = pgEnum('statut_ecriture', STATUTS_ECRITURE);
export const statutExercice = pgEnum('statut_exercice', STATUTS_EXERCICE);

const horodatage = {
  creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  modifieLe: timestamp('modifie_le', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const exercices = pgTable(
  'exercices',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    libelle: varchar('libelle', { length: 60 }).notNull(),
    dateDebut: date('date_debut', { mode: 'string' }).notNull(),
    dateFin: date('date_fin', { mode: 'string' }).notNull(),
    statut: statutExercice('statut').notNull().default('ouvert'),
    clotureLe: timestamp('cloture_le', { withTimezone: true }),
    ...horodatage,
  },
  (t) => [
    uniqueIndex('exercices_libelle_unique').on(t.libelle),
    check('exercices_dates_check', sql`${t.dateFin} > ${t.dateDebut}`),
  ],
);

export const comptes = pgTable(
  'comptes',
  {
    numero: varchar('numero', { length: 10 }).primaryKey(),
    libelle: varchar('libelle', { length: 120 }).notNull(),
    classe: smallint('classe').notNull(),
    actif: boolean('actif').notNull().default(true),
  },
  (t) => [
    check('comptes_classe_check', sql`${t.classe} between 1 and 8`),
    check('comptes_numero_check', sql`${t.numero} ~ '^[1-8][0-9]*$'`),
  ],
);

export const ecritures = pgTable(
  'ecritures',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    exerciceId: uuid('exercice_id')
      .notNull()
      .references(() => exercices.id, { onDelete: 'restrict' }),
    /** Numéro de pièce, attribué à la validation, sans trou, par exercice. */
    numero: integer('numero'),
    date: date('date', { mode: 'string' }).notNull(),
    journal: journal('journal').notNull(),
    libelle: varchar('libelle', { length: 200 }).notNull(),
    statut: statutEcriture('statut').notNull().default('brouillon'),
    /** Une écriture validée ne se modifie pas : on la corrige par une contre-passation. */
    contrePassationDe: uuid('contre_passation_de').references((): AnyPgColumn => ecritures.id, {
      onDelete: 'restrict',
    }),
    valideeLe: timestamp('validee_le', { withTimezone: true }),
    ...horodatage,
  },
  (t) => [
    uniqueIndex('ecritures_exercice_numero_unique').on(t.exerciceId, t.numero),
    index('ecritures_exercice_date_idx').on(t.exerciceId, t.date),
    check(
      'ecritures_numero_validee_check',
      sql`(${t.statut} = 'validee') = (${t.numero} is not null and ${t.valideeLe} is not null)`,
    ),
  ],
);

export const lignesEcriture = pgTable(
  'lignes_ecriture',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ecritureId: uuid('ecriture_id')
      .notNull()
      .references(() => ecritures.id, { onDelete: 'cascade' }),
    position: smallint('position').notNull(),
    compteNumero: varchar('compte_numero', { length: 10 })
      .notNull()
      .references(() => comptes.numero, { onDelete: 'restrict' }),
    debitCentimes: bigint('debit_centimes', { mode: 'number' }).notNull().default(0),
    creditCentimes: bigint('credit_centimes', { mode: 'number' }).notNull().default(0),
  },
  (t) => [
    uniqueIndex('lignes_ecriture_position_unique').on(t.ecritureId, t.position),
    index('lignes_ecriture_compte_idx').on(t.compteNumero),
    check(
      'lignes_ecriture_sens_check',
      sql`(${t.debitCentimes} > 0 and ${t.creditCentimes} = 0) or (${t.creditCentimes} > 0 and ${t.debitCentimes} = 0)`,
    ),
  ],
);

/** Journal des modifications : qui a fait quoi, quand. Jamais modifié ni effacé. */
export const journalModifications = pgTable(
  'journal_modifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    horodatage: timestamp('horodatage', { withTimezone: true }).notNull().defaultNow(),
    /** Membre du bureau à l'origine de l'action (rempli quand la connexion existera). */
    acteur: varchar('acteur', { length: 120 }),
    action: varchar('action', { length: 40 }).notNull(),
    entite: varchar('entite', { length: 40 }).notNull(),
    entiteId: uuid('entite_id').notNull(),
    details: jsonb('details').$type<Record<string, unknown>>(),
  },
  (t) => [index('journal_modifications_entite_idx').on(t.entite, t.entiteId)],
);
