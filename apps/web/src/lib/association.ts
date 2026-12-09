/**
 * Identité légale de l'association : fiche au Répertoire national des associations (RNA W643005198),
 * récépissé de déclaration de modification du 6 octobre 2026 (titre, objet, siège, statuts et dirigeants,
 * décision du 30 septembre 2026) et liste des dirigeants déclarée le même jour.
 * Sert au pied de page, aux mentions légales et, plus tard, aux reçus fiscaux.
 */
export const ASSOCIATION = {
  nom: "RE2T autour du syndrome de Rett",
  forme: "Association régie par la loi du 1er juillet 1901",
  rna: "W643005198",
  siren: "799575626",
  siret: "79957562600012",
  /** Création le 5 août 2011, publiée au JO du 27 août 2011. */
  creation: "2011",
  email: "contact@re2t.fr",
  prefecture: "Sous-préfecture d'Oloron-Sainte-Marie (Pyrénées-Atlantiques)",
  /** Siège déclaré le 30 septembre 2026 (récépissé du 6 octobre 2026 ; la fiche RNA affiche encore l'ancien, à Pau). */
  siege: { rue: "2 bis chemin Mourte", codePostal: "64290", ville: "Lasseubétat" },
  /** Président, directeur de la publication du site. */
  president: "Philippe Glessmer",
  /** Hébergeur du site (serveur IONOS, D-011). */
  hebergeur: { nom: "IONOS SARL", adresse: "7 place de la Gare, BP 70109, 57201 Sarreguemines Cedex", site: "https://www.ionos.fr" },
} as const;
