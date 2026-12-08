/**
 * Rôles et droits, repris de l'API (apps/api/src/identite/roles.ts), qui fait foi.
 * Le site s'en sert seulement pour adapter l'affichage.
 */
export const ROLES = ["president", "tresorier", "tresorier_adjoint", "bureau", "ca"] as const;
export type Role = (typeof ROLES)[number];

export const LIBELLES_ROLES: Record<Role, string> = {
  president: "Président",
  tresorier: "Trésorier",
  tresorier_adjoint: "Trésorier adjoint",
  bureau: "Membre du bureau",
  ca: "Administrateur (CA)",
};

export type Permission = "tresorerie.consulter" | "tresorerie.livre" | "tresorerie.saisir" | "tresorerie.valider" | "membres.gerer";

/** Ce que chaque rôle peut faire, pour la page « Membres et accès ». */
export const DROITS_ROLES: { roles: Role[]; titre: string; droits: string[] }[] = [
  {
    roles: ["tresorier", "tresorier_adjoint"],
    titre: "Trésorier, trésorier adjoint",
    droits: ["Saisir et modifier les écritures", "Valider les écritures jusqu'au seuil (jamais les siennes)", "Contre-passer une écriture validée", "Ouvrir un exercice"],
  },
  {
    roles: ["president"],
    titre: "Président",
    droits: ["Consulter tout le livre de comptes", "Valider les écritures au-delà du seuil", "Inviter les membres, gérer leurs rôles et leurs accès"],
  },
  { roles: ["bureau"], titre: "Membres du bureau", droits: ["Consulter le tableau de bord", "Consulter le livre de comptes"] },
  { roles: ["ca"], titre: "Conseil d'administration", droits: ["Consulter le tableau de bord et la balance"] },
];
