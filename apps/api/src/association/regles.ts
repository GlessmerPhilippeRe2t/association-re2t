/** Règles comptables pures (sans base de données), testées dans regles.spec.ts. */

export type Ligne = { compte: string; debit: number; credit: number };

export const totalDebit = (lignes: Ligne[]): number => lignes.reduce((s, l) => s + l.debit, 0);
export const totalCredit = (lignes: Ligne[]): number => lignes.reduce((s, l) => s + l.credit, 0);

/** Une écriture est équilibrée si le total des débits égale celui des crédits, et n'est pas nulle. */
export function estEquilibree(lignes: Ligne[]): boolean {
  const d = totalDebit(lignes);
  return d > 0 && d === totalCredit(lignes);
}

/** Inverse débit et crédit : base d'une contre-passation. */
export function inverser(lignes: Ligne[]): Ligne[] {
  return lignes.map((l) => ({ compte: l.compte, debit: l.credit, credit: l.debit }));
}

/** Qui doit valider : le trésorier, ou le président au-delà du seuil voté par le bureau. */
export function niveauValidation(totalCentimes: number, seuilCentimes: number): 'tresorier' | 'president' {
  return totalCentimes > seuilCentimes ? 'president' : 'tresorier';
}

/** Une date ISO (AAAA-MM-JJ) appartient-elle à l'exercice ? */
export function dansExercice(date: string, debut: string, fin: string): boolean {
  return date >= debut && date <= fin;
}
