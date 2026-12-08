import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  customType,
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
import { ROLES, TYPES_JETON } from '../identite/roles.js';

/*
 * Module Association : comptabilité en partie double (plan comptable associatif, règlement ANC 2018-06).
 * Règle D-006 : aucune colonne ne décrit le handicap ou la santé d'une personne. On note le matériel financé,
 * jamais la pathologie.
 * Les montants sont en centimes (entiers) : jamais de nombres à virgule pour de l'argent.
 */

export const journal = pgEnum('journal', JOURNAUX);
export const statutEcriture = pgEnum('statut_ecriture', STATUTS_ECRITURE);
export const statutExercice = pgEnum('statut_exercice', STATUTS_EXERCICE);
export const roleMembre = pgEnum('role_membre', ROLES);
export const typeJeton = pgEnum('type_jeton', TYPES_JETON);

/** Octets bruts (secret TOTP chiffré). */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });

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
    /** Membre qui a saisi l'écriture (vide pour les écritures antérieures à la connexion). */
    creePar: uuid('cree_par').references((): AnyPgColumn => membres.id, { onDelete: 'restrict' }),
    /** Membre qui l'a validée : jamais l'auteur lui-même. */
    valideePar: uuid('validee_par').references((): AnyPgColumn => membres.id, { onDelete: 'restrict' }),
    ...horodatage,
  },
  (t) => [
    uniqueIndex('ecritures_exercice_numero_unique').on(t.exerciceId, t.numero),
    index('ecritures_exercice_date_idx').on(t.exerciceId, t.date),
    check(
      'ecritures_numero_validee_check',
      sql`(${t.statut} = 'validee') = (${t.numero} is not null and ${t.valideeLe} is not null)`,
    ),
    // Séparation des tâches : l'auteur d'une écriture ne la valide jamais lui-même.
    check('ecritures_valideur_check', sql`${t.valideePar} is null or ${t.creePar} is null or ${t.valideePar} <> ${t.creePar}`),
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

/*
 * Module Identité : membres du bureau et du CA qui accèdent à re2t.fr/espace (D-015).
 * Accès sur invitation du président. Connexion par lien e-mail ou mot de passe, puis code TOTP obligatoire.
 * Aucun jeton, mot de passe ni code n'est stocké en clair : seulement des empreintes,
 * et le secret TOTP est chiffré (AES-256-GCM).
 */

export const membres = pgTable(
  'membres',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 254 }).notNull(),
    prenom: varchar('prenom', { length: 60 }).notNull(),
    nom: varchar('nom', { length: 60 }).notNull(),
    role: roleMembre('role').notNull(),
    /** Empreinte scrypt ; vide tant que le membre n'a pas choisi de mot de passe (connexion par lien seulement). */
    motDePasse: varchar('mot_de_passe', { length: 200 }),
    totpSecret: bytea('totp_secret'),
    totpActiveLe: timestamp('totp_active_le', { withTimezone: true }),
    /** Dernier pas de 30 s accepté : un même code ne sert jamais deux fois. */
    totpDernierPas: integer('totp_dernier_pas'),
    invitePar: uuid('invite_par').references((): AnyPgColumn => membres.id, { onDelete: 'set null' }),
    invitationAccepteeLe: timestamp('invitation_acceptee_le', { withTimezone: true }),
    derniereConnexionLe: timestamp('derniere_connexion_le', { withTimezone: true }),
    /** Accès retiré : plus aucune connexion possible, l'historique (écritures, journal) est conservé. */
    desactiveLe: timestamp('desactive_le', { withTimezone: true }),
    ...horodatage,
  },
  (t) => [uniqueIndex('membres_email_unique').on(sql`lower(${t.email})`)],
);

/** Liens de connexion et d'invitation, à usage unique. */
export const jetonsConnexion = pgTable(
  'jetons_connexion',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    membreId: uuid('membre_id')
      .notNull()
      .references(() => membres.id, { onDelete: 'cascade' }),
    type: typeJeton('type').notNull(),
    empreinte: varchar('empreinte', { length: 64 }).notNull(),
    expireLe: timestamp('expire_le', { withTimezone: true }).notNull(),
    utiliseLe: timestamp('utilise_le', { withTimezone: true }),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('jetons_connexion_empreinte_unique').on(t.empreinte), index('jetons_connexion_membre_idx').on(t.membreId)],
);

/** Sessions ouvertes sur re2t.fr/espace. Le jeton (cookie côté site) n'est connu que par son empreinte. */
export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    membreId: uuid('membre_id')
      .notNull()
      .references(() => membres.id, { onDelete: 'cascade' }),
    empreinte: varchar('empreinte', { length: 64 }).notNull(),
    /** « Firefox sur Windows » : aide le membre à reconnaître ses appareils. */
    appareil: varchar('appareil', { length: 120 }),
    /** Second facteur confirmé pour cette session. Sans lui, seules les routes de double authentification répondent. */
    doubleAuthLe: timestamp('double_auth_le', { withTimezone: true }),
    derniereActiviteLe: timestamp('derniere_activite_le', { withTimezone: true }).notNull().defaultNow(),
    expireLe: timestamp('expire_le', { withTimezone: true }).notNull(),
    fermeeLe: timestamp('fermee_le', { withTimezone: true }),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('sessions_empreinte_unique').on(t.empreinte), index('sessions_membre_idx').on(t.membreId)],
);

/** Codes de secours de la double authentification (téléphone perdu), chacun utilisable une fois. */
export const codesSecours = pgTable(
  'codes_secours',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    membreId: uuid('membre_id')
      .notNull()
      .references(() => membres.id, { onDelete: 'cascade' }),
    empreinte: varchar('empreinte', { length: 64 }).notNull(),
    utiliseLe: timestamp('utilise_le', { withTimezone: true }),
  },
  (t) => [index('codes_secours_membre_idx').on(t.membreId)],
);
