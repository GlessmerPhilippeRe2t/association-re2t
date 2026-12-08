import { z } from 'zod';
import { JOURNAUX, STATUTS_ECRITURE } from './constantes.js';
import { estEquilibree } from './regles.js';

const dateIso = z.iso.date({ error: 'Date attendue au format AAAA-MM-JJ' });
const centimes = z.number().int('Montant en centimes entiers').min(0).max(100_000_000_000);
const numeroCompte = z.string().regex(/^[1-8][0-9]{0,9}$/, 'Numéro de compte invalide');

export const ligneSchema = z
  .object({ compte: numeroCompte, debit: centimes.default(0), credit: centimes.default(0) })
  .refine((l) => (l.debit > 0) !== (l.credit > 0), {
    message: 'Chaque ligne porte soit un débit, soit un crédit',
  });

export const ecritureSchema = z
  .object({
    exerciceId: z.uuid(),
    date: dateIso,
    journal: z.enum(JOURNAUX),
    libelle: z.string().trim().min(3).max(200),
    lignes: z.array(ligneSchema).min(2, 'Au moins deux lignes').max(50),
  })
  .refine((e) => estEquilibree(e.lignes), {
    path: ['lignes'],
    message: 'Écriture déséquilibrée : le total des débits doit égaler celui des crédits',
  });
export type EcritureSaisie = z.infer<typeof ecritureSchema>;

export const filtresEcrituresSchema = z.object({
  exercice: z.uuid().optional(),
  statut: z.enum(STATUTS_ECRITURE).optional(),
  journal: z.enum(JOURNAUX).optional(),
  compte: numeroCompte.optional(),
  limite: z.coerce.number().int().min(1).max(500).default(100),
  decalage: z.coerce.number().int().min(0).default(0),
});
export type FiltresEcritures = z.infer<typeof filtresEcrituresSchema>;

export const exerciceSchema = z
  .object({ libelle: z.string().trim().min(2).max(60), dateDebut: dateIso, dateFin: dateIso })
  .refine((e) => e.dateFin > e.dateDebut, { path: ['dateFin'], message: 'La fin doit suivre le début' });
export type ExerciceSaisie = z.infer<typeof exerciceSchema>;

export const balanceSchema = z.object({ inclureNonValidees: z.stringbool().default(false) });
export const idSchema = z.uuid({ error: 'Identifiant invalide' });
