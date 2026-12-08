// Données d'exemple (fictives) de l'espace trésorerie.
// À remplacer par les appels à l'API RE2T : module Association, /v1/association/... (D-011, D-015).

export type Journal = "BQ" | "CA" | "OD";
export type Statut = "Validée" | "À valider" | "Brouillon";

export type Compte = { numero: string; libelle: string; classe: 5 | 6 | 7 };

/** Plan comptable associatif simplifié (règlement ANC 2018-06). */
export const PLAN_COMPTABLE: Compte[] = [
  { numero: "512", libelle: "Banque", classe: 5 },
  { numero: "530", libelle: "Caisse", classe: 5 },
  { numero: "7541", libelle: "Dons manuels", classe: 7 },
  { numero: "7542", libelle: "Mécénat", classe: 7 },
  { numero: "741", libelle: "Subventions d'exploitation", classe: 7 },
  { numero: "756", libelle: "Cotisations", classe: 7 },
  { numero: "76", libelle: "Produits financiers", classe: 7 },
  { numero: "657", libelle: "Aides financières (matériel)", classe: 6 },
  { numero: "611", libelle: "Sous-traitance (site, applications)", classe: 6 },
  { numero: "606", libelle: "Achats non stockés", classe: 6 },
  { numero: "623", libelle: "Impressions, sensibilisation", classe: 6 },
  { numero: "6251", libelle: "Déplacements", classe: 6 },
  { numero: "626", libelle: "Hébergement, télécoms", classe: 6 },
  { numero: "616", libelle: "Assurances", classe: 6 },
  { numero: "627", libelle: "Services bancaires", classe: 6 },
];

export const libelleCompte = (n: string) => PLAN_COMPTABLE.find((c) => c.numero === n)?.libelle ?? n;

export type Ecriture = {
  id: string;
  date: string; // ISO
  journal: Journal;
  debit: string;
  credit: string;
  libelle: string;
  montant: number; // en euros, toujours positif
  justificatif: boolean;
  statut: Statut;
};

export const ECRITURES: Ecriture[] = [
  { id: "e10", date: "2026-12-07", journal: "BQ", debit: "512", credit: "7541", libelle: "Dons HelloAsso, versement n° 49", montant: 1240, justificatif: true, statut: "Validée" },
  { id: "e9", date: "2026-12-05", journal: "BQ", debit: "657", credit: "512", libelle: "Aide matériel, dossier 2026-014 (fauteuil électrique)", montant: 3200, justificatif: true, statut: "Validée" },
  { id: "e8", date: "2026-12-04", journal: "BQ", debit: "627", credit: "512", libelle: "Frais de tenue de compte, novembre", montant: 8, justificatif: true, statut: "Validée" },
  { id: "e7", date: "2026-12-03", journal: "BQ", debit: "512", credit: "741", libelle: "Subvention commune, solde 2026", montant: 2000, justificatif: true, statut: "Validée" },
  { id: "e6", date: "2026-12-02", journal: "CA", debit: "606", credit: "530", libelle: "Fournitures stand Téléthon", montant: 46.5, justificatif: false, statut: "Brouillon" },
  { id: "e5", date: "2026-12-01", journal: "BQ", debit: "623", credit: "512", libelle: "Impression du kit de sensibilisation", montant: 380, justificatif: true, statut: "À valider" },
  { id: "e4", date: "2026-11-28", journal: "BQ", debit: "512", credit: "7542", libelle: "Mécénat [Entreprise partenaire]", montant: 5000, justificatif: true, statut: "Validée" },
  { id: "e3", date: "2026-11-26", journal: "BQ", debit: "512", credit: "756", libelle: "Cotisations, lot de novembre", montant: 240, justificatif: true, statut: "Validée" },
  { id: "e2", date: "2026-11-24", journal: "BQ", debit: "626", credit: "512", libelle: "Hébergement des sites re2t.fr et re2t.eu", montant: 35, justificatif: true, statut: "Validée" },
  { id: "e1", date: "2026-11-20", journal: "CA", debit: "530", credit: "756", libelle: "Cotisations en espèces, assemblée générale", montant: 180, justificatif: true, statut: "Validée" },
];

/** Budget voté et réalisé de l'exercice, par compte (montants d'exemple). */
export const BUDGET: { numero: string; realise: number; budget: number }[] = [
  { numero: "7541", realise: 18640, budget: 19000 },
  { numero: "7542", realise: 5000, budget: 4000 },
  { numero: "741", realise: 4000, budget: 4000 },
  { numero: "756", realise: 1860, budget: 2100 },
  { numero: "76", realise: 112, budget: 100 },
  { numero: "657", realise: 16400, budget: 18000 },
  { numero: "611", realise: 3600, budget: 4000 },
  { numero: "606", realise: 1240, budget: 1000 },
  { numero: "623", realise: 1150, budget: 1500 },
  { numero: "6251", realise: 680, budget: 800 },
  { numero: "626", realise: 420, budget: 450 },
  { numero: "616", realise: 310, budget: 310 },
  { numero: "627", realise: 96, budget: 100 },
];

export const SOLDES = { banque: 18106, caisse: 240 };
export const FONDS_DEDIES = 2300;
export const RECUS = { emis: 412, enAttente: 3 };
export const SEUIL_VALIDATION_PRESIDENT = 1000; // [SEUIL À FIXER PAR LE BUREAU]

export function signe(e: Ecriture): 1 | -1 {
  const tresorerie = ["512", "530"];
  if (tresorerie.includes(e.debit) && !tresorerie.includes(e.credit)) return 1;
  if (tresorerie.includes(e.credit) && !tresorerie.includes(e.debit)) return -1;
  return 1;
}

const fmtEntier = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const fmtCentimes = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 2 });
const fmt = { format: (n: number) => (Number.isInteger(n) ? fmtEntier : fmtCentimes).format(n) };
export const euros = (n: number) => fmt.format(n);
export const eurosSignes = (n: number) => (n >= 0 ? "+ " : "− ") + fmt.format(Math.abs(n));
export const dateFr = (iso: string) => iso.split("-").reverse().join("/");

export function totaux() {
  const lignes = BUDGET.map((b) => ({ ...b, libelle: libelleCompte(b.numero), classe: PLAN_COMPTABLE.find((c) => c.numero === b.numero)!.classe }));
  const ressources = lignes.filter((l) => l.classe === 7);
  const emplois = lignes.filter((l) => l.classe === 6);
  const somme = (xs: typeof lignes, k: "realise" | "budget") => xs.reduce((s, x) => s + x[k], 0);
  return {
    ressources,
    emplois,
    totalRessources: somme(ressources, "realise"),
    budgetRessources: somme(ressources, "budget"),
    totalEmplois: somme(emplois, "realise"),
    budgetEmplois: somme(emplois, "budget"),
  };
}

export const ROLES = [
  {
    nom: "Trésorier, trésorier adjoint",
    droits: ["Saisir et modifier les écritures", "Joindre les justificatifs", "Valider les écritures", "Émettre les reçus fiscaux", "Faire le rapprochement bancaire", "Clôturer l'exercice"],
  },
  { nom: "Président", droits: ["Consulter tout le livre de comptes", "Valider les dépenses au-delà du seuil", "Signer les rapports au CA"] },
  { nom: "Membres du bureau", droits: ["Consulter le tableau de bord", "Consulter le livre de comptes et les justificatifs", "Commenter une écriture"] },
  { nom: "Conseil d'administration", droits: ["Consulter le tableau de bord", "Télécharger les rapports (PDF)", "Voir le budget voté et le réalisé"] },
];

export const MEMBRES = [
  { nom: "[Prénom Nom]", role: "Trésorier", actif: true },
  { nom: "[Prénom Nom]", role: "Président", actif: true },
  { nom: "[Prénom Nom]", role: "Secrétaire (bureau)", actif: true },
  { nom: "[Prénom Nom]", role: "Administrateur (CA)", actif: false },
];
