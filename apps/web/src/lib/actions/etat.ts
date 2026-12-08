/** Résultat d'une action de formulaire, affiché par useActionState. */
export type EtatAction = {
  ok?: boolean;
  message?: string;
  erreur?: string;
  /** Valeurs saisies, renvoyées en cas d'erreur : React vide le formulaire après chaque envoi. Jamais de mot de passe ni de code. */
  valeurs?: Record<string, string>;
};
export const ETAT_INITIAL: EtatAction = {};
