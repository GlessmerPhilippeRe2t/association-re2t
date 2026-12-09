/**
 * Domaines dont les visites sont comptées : la production seulement. Dev, recette et poste local ne sont
 * jamais mesurés, même si UMAMI_WEBSITE_ID y est renseigné.
 */
export const DOMAINES_MESURES = ["re2t.fr", "www.re2t.fr"];

export const domaineMesure = (hote: string | null | undefined) => !!hote && DOMAINES_MESURES.includes(hote.split(":")[0].toLowerCase());
