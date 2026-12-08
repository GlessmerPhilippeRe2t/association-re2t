export const JOURNAUX = ['BQ', 'CA', 'OD'] as const;
export type Journal = (typeof JOURNAUX)[number];

export const STATUTS_ECRITURE = ['brouillon', 'a_valider', 'validee'] as const;
export type StatutEcriture = (typeof STATUTS_ECRITURE)[number];

export const STATUTS_EXERCICE = ['ouvert', 'cloture'] as const;
export type StatutExercice = (typeof STATUTS_EXERCICE)[number];

/** Comptes de trésorerie : banque et caisse. */
export const COMPTES_TRESORERIE = ['512', '530'] as const;
