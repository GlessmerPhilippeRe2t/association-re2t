/**
 * Identité légale de l'association, d'après sa fiche au Répertoire national des associations
 * (RNA W643005198) et la dernière annonce au Journal officiel (13 octobre 2026 : titre, objet et adresse modifiés).
 * Sert au pied de page, et plus tard aux mentions légales et aux reçus fiscaux.
 */
export const ASSOCIATION = {
  nom: "RE2T autour du syndrome de Rett",
  forme: "Association loi 1901 déclarée",
  rna: "W643005198",
  siren: "799575626",
  siret: "79957562600012",
  /** Création le 5 août 2011, publiée au JO du 27 août 2011. */
  creation: "2011",
  email: "contact@re2t.fr",
  prefecture: "Préfecture des Pyrénées-Atlantiques",
  /** Adresse du siège publiée au JO du 13 octobre 2026 (la fiche RNA affiche encore l'ancienne, à Pau). */
  siege: { rue: "2 bis chemin Mourte", codePostal: "64290", ville: "Lasseubétat" },
} as const;
