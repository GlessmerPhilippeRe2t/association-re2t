/**
 * Rôles des membres qui accèdent à re2t.fr/espace, et droits qui en découlent.
 * Le site (apps/web/src/lib/roles.ts) reprend cette table pour adapter l'affichage ;
 * c'est l'API qui fait foi.
 */
export const ROLES = ['president', 'tresorier', 'tresorier_adjoint', 'bureau', 'ca'] as const;
export type Role = (typeof ROLES)[number];

export const LIBELLES_ROLES: Record<Role, string> = {
  president: 'Président',
  tresorier: 'Trésorier',
  tresorier_adjoint: 'Trésorier adjoint',
  bureau: 'Membre du bureau',
  ca: 'Administrateur (CA)',
};

export const TYPES_JETON = ['connexion', 'invitation'] as const;
export type TypeJeton = (typeof TYPES_JETON)[number];

export const PERMISSIONS = {
  /** Tableau de bord, plan comptable, exercices, balance. */
  'tresorerie.consulter': ['president', 'tresorier', 'tresorier_adjoint', 'bureau', 'ca'],
  /** Livre de comptes, détail des écritures. */
  'tresorerie.livre': ['president', 'tresorier', 'tresorier_adjoint', 'bureau'],
  /** Saisir, modifier, soumettre, supprimer un brouillon, contre-passer ; ouvrir un exercice. */
  'tresorerie.saisir': ['tresorier', 'tresorier_adjoint'],
  /** Valider une écriture (le seuil décide ensuite qui, voir peutValider). */
  'tresorerie.valider': ['president', 'tresorier', 'tresorier_adjoint'],
  /** Inviter, modifier, désactiver les membres ; réinitialiser leur double authentification. */
  'membres.gerer': ['president'],
} as const satisfies Record<string, readonly Role[]>;
export type Permission = keyof typeof PERMISSIONS;

export function aLaPermission(role: Role, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly Role[]).includes(role);
}

/**
 * Qui valide une écriture : le trésorier ou son adjoint jusqu'au seuil voté par le bureau,
 * le président au-delà. Jamais l'auteur de l'écriture (séparation des tâches).
 */
export function refusValidation(
  role: Role,
  niveau: 'tresorier' | 'president',
  membreId: string,
  auteurId: string | null,
): string | null {
  if (auteurId === membreId) return "L'auteur d'une écriture ne peut pas la valider lui-même";
  if (niveau === 'president' && role !== 'president') return 'Au-delà du seuil, la validation revient au président';
  if (niveau === 'tresorier' && role !== 'tresorier' && role !== 'tresorier_adjoint') {
    return 'Sous le seuil, la validation revient au trésorier ou à son adjoint';
  }
  return null;
}
