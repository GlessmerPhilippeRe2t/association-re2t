import { exigerPermission } from "@/lib/session";
import Link from "next/link";
import { Statut } from "@/components/Statut";
import { ECRITURES, FONDS_DEDIES, RECUS, SOLDES, dateFr, euros, eurosSignes, signe, totaux } from "@/lib/tresorerie";

export const instant = false;

export const metadata = { title: "Tableau de bord de la trésorerie" };

function Tuile({ titre, valeur, detail }: { titre: string; valeur: string; detail: string }) {
  return (
    <div className="carte flex flex-col gap-1.5 p-5">
      <span className="text-[13px] text-attenue">{titre}</span>
      <span className="text-2xl font-bold tabular-nums">{valeur}</span>
      <span className="text-xs text-texte-2">{detail}</span>
    </div>
  );
}

function TableBudget({ titre, total, lignes, couleur }: { titre: string; total: number; lignes: ReturnType<typeof totaux>["ressources"]; couleur: string }) {
  return (
    <section className="carte min-w-0 flex-1 basis-[420px] p-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">{titre}</h2>
        <span className="font-semibold tabular-nums">{euros(total)}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-bordure text-left text-xs text-attenue">
              <th scope="col" className="py-2 pr-3 font-semibold max-sm:hidden">Compte</th>
              <th scope="col" className="py-2 pr-3 font-semibold">Libellé</th>
              <th scope="col" className="py-2 pr-3 text-right font-semibold">Réalisé</th>
              <th scope="col" className="py-2 pr-3 text-right font-semibold max-sm:hidden">Budget</th>
              <th scope="col" className="py-2 font-semibold">Avancement</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => {
              const pct = Math.round((l.realise / l.budget) * 100);
              return (
                <tr key={l.numero} className="border-b border-violet-doux">
                  <td className="py-2.5 pr-3 text-texte-2 tabular-nums max-sm:hidden">{l.numero}</td>
                  <td className="py-2.5 pr-3">
                    {l.libelle}
                    {pct > 100 && <span className="ml-2 rounded-full bg-alerte-doux px-2 py-0.5 text-xs font-semibold text-alerte">dépassé</span>}
                  </td>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{euros(l.realise)}</td>
                  <td className="py-2.5 pr-3 text-right text-texte-2 tabular-nums max-sm:hidden">{euros(l.budget)}</td>
                  <td className="w-20 py-2.5 sm:w-32">
                    <div className="h-2 overflow-hidden rounded-full bg-violet-doux" title={`${pct} %`}>
                      <div className={`h-2 rounded-full ${couleur}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function TableauDeBord() {
  await exigerPermission("tresorerie.consulter");
  const t = totaux();
  const dispo = SOLDES.banque + SOLDES.caisse;
  const resultat = t.totalRessources - t.totalEmplois;
  const aValider = ECRITURES.filter((e) => e.statut === "À valider").length;
  const sansJustif = ECRITURES.filter((e) => !e.justificatif).length;

  return (
    <>
      <p className="text-xs text-attenue">Maquette, montants d&apos;exemple</p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Tableau de bord de la trésorerie</h1>
          <p className="mt-1 text-texte-2">Exercice 2026, situation au 7 décembre. Visible par le bureau et le conseil d&apos;administration.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="btn-secondaire">
            Exporter pour le CA (PDF)
          </button>
          <Link href="/espace/tresorerie/nouvelle-ecriture" className="btn-primaire">
            Nouvelle écriture
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-4">
        <Tuile titre="Trésorerie disponible" valeur={euros(dispo)} detail={`Banque (512) ${euros(SOLDES.banque)}, caisse (530) ${euros(SOLDES.caisse)}`} />
        <Tuile titre="Ressources de l'exercice" valeur={euros(t.totalRessources)} detail={`${Math.round((t.totalRessources / t.budgetRessources) * 100)} % du budget voté`} />
        <Tuile titre="Emplois de l'exercice" valeur={euros(t.totalEmplois)} detail={`${Math.round((t.totalEmplois / t.budgetEmplois) * 100)} % du budget voté`} />
        <Tuile titre="Résultat provisoire" valeur={eurosSignes(resultat)} detail="Avant fonds dédiés et clôture" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-alerte-doux px-5 py-3.5 text-sm text-alerte">
        <span>
          <strong>À traiter :</strong> {sansJustif} justificatif manquant, {aValider} écriture à valider, rapprochement bancaire de novembre non fait.
        </span>
        <Link href="/espace/tresorerie/livre" className="font-semibold underline">
          Voir le livre de comptes
        </Link>
      </div>

      <div className="flex flex-wrap gap-5">
        <TableBudget titre="Ressources (classe 7)" total={t.totalRessources} lignes={t.ressources} couleur="bg-violet" />
        <TableBudget titre="Emplois (classe 6)" total={t.totalEmplois} lignes={t.emplois} couleur="bg-rose-texte" />
      </div>

      <div className="flex flex-wrap gap-5">
        <section className="carte min-w-0 flex-[2] basis-[420px] p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Dernières écritures</h2>
            <Link href="/espace/tresorerie/livre" className="text-sm text-violet-fonce">
              Tout voir
            </Link>
          </div>
          <ul>
            {ECRITURES.slice(0, 5).map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-3 border-b border-violet-doux py-2.5 text-sm">
                <span className="w-24 text-texte-2 tabular-nums">{dateFr(e.date)}</span>
                <span className="min-w-0 flex-1">{e.libelle}</span>
                <span className={`font-semibold tabular-nums ${signe(e) > 0 ? "text-succes" : ""}`}>{eurosSignes(signe(e) * e.montant)}</span>
                <Statut statut={e.statut} />
              </li>
            ))}
          </ul>
        </section>
        <div className="flex min-w-0 flex-1 basis-[260px] flex-col gap-5">
          <section className="carte p-5">
            <h2 className="text-lg font-semibold">Fonds dédiés</h2>
            <p className="mt-1 text-sm text-texte-2">Dons reçus pour le matériel, pas encore attribués à un dossier.</p>
            <p className="mt-3 text-2xl font-bold tabular-nums">{euros(FONDS_DEDIES)}</p>
            <p className="mt-1 text-xs text-attenue">À reporter en fonds dédiés à la clôture si non utilisés.</p>
          </section>
          <section className="carte p-5">
            <h2 className="text-lg font-semibold">Reçus fiscaux</h2>
            <p className="mt-1 text-sm text-texte-2">
              {RECUS.emis} reçus émis en 2026, {RECUS.enAttente} en attente d&apos;adresse.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
