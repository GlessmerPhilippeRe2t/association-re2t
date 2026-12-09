"use client";

import { useMemo, useState } from "react";
import { Statut } from "@/components/Statut";
import { type Ecriture, dateFr, eurosSignes, libelleCompte, signe } from "@/lib/tresorerie";

type FiltreStatut = "Tous" | "À valider" | "Brouillon" | "Validée" | "Justificatif manquant";

export function LivreDeComptes({ ecritures }: { ecritures: Ecriture[] }) {
  const [journal, setJournal] = useState("Tous");
  const [statut, setStatut] = useState<FiltreStatut>("Tous");
  const [recherche, setRecherche] = useState("");

  const lignes = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return ecritures.filter((e) => {
      if (journal !== "Tous" && e.journal !== journal) return false;
      if (statut === "Justificatif manquant" && e.justificatif) return false;
      if (statut !== "Tous" && statut !== "Justificatif manquant" && e.statut !== statut) return false;
      if (q && !`${e.libelle} ${e.debit} ${e.credit}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [ecritures, journal, statut, recherche]);

  return (
    <section className="carte p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-attenue">
          Journal
          <select className="champ" value={journal} onChange={(e) => setJournal(e.target.value)}>
            <option value="Tous">Tous les journaux</option>
            <option value="BQ">Banque (BQ)</option>
            <option value="CA">Caisse (CA)</option>
            <option value="OD">Opérations diverses (OD)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-attenue">
          Statut
          <select className="champ" value={statut} onChange={(e) => setStatut(e.target.value as FiltreStatut)}>
            {["Tous", "À valider", "Brouillon", "Validée", "Justificatif manquant"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="flex w-full flex-col sm:w-auto sm:min-w-48 sm:flex-1 gap-1 text-xs font-semibold text-attenue">
          Rechercher
          <input className="champ" type="search" placeholder="Libellé, compte…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        </label>
      </div>
      {/* Téléphone : une carte par écriture ; tableau complet à partir de 768 px. */}
      <ul className="flex flex-col md:hidden">
        {lignes.map((e) => (
          <li key={e.id} className="flex flex-col gap-1.5 border-b border-violet-doux py-3 text-sm first:border-t">
            <div className="flex items-start justify-between gap-3">
              <span className="font-semibold">{e.libelle}</span>
              <span className={`font-semibold whitespace-nowrap tabular-nums ${signe(e) > 0 ? "text-succes" : ""}`}>{eurosSignes(signe(e) * e.montant)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-texte-2">
              <span className="tabular-nums">{dateFr(e.date)}</span>
              <span>{e.journal}</span>
              <span className="tabular-nums">
                {e.debit} → {e.credit}
              </span>
              {e.justificatif ? <span className="text-succes">Justificatif joint</span> : <span className="font-semibold text-erreur">Justificatif manquant</span>}
              <Statut statut={e.statut} />
            </div>
          </li>
        ))}
        {lignes.length === 0 && <li className="py-6 text-center text-sm text-attenue">Aucune écriture ne correspond à ces filtres.</li>}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-bordure text-left text-xs text-attenue">
              {["Date", "Journal", "Débit", "Crédit", "Libellé", "Justificatif", "Montant", "Statut"].map((h) => (
                <th key={h} scope="col" className={`py-2 pr-3 font-semibold whitespace-nowrap ${h === "Montant" ? "text-right" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.map((e) => (
              <tr key={e.id} className="border-b border-violet-doux">
                <td className="py-2.5 pr-3 whitespace-nowrap text-texte-2 tabular-nums">{dateFr(e.date)}</td>
                <td className="py-2.5 pr-3 text-texte-2">{e.journal}</td>
                <td className="py-2.5 pr-3 tabular-nums" title={libelleCompte(e.debit)}>{e.debit}</td>
                <td className="py-2.5 pr-3 tabular-nums" title={libelleCompte(e.credit)}>{e.credit}</td>
                <td className="min-w-56 py-2.5 pr-3">{e.libelle}</td>
                <td className="py-2.5 pr-3">
                  {e.justificatif ? <span className="text-succes">Joint</span> : <span className="font-semibold text-erreur">Manquant</span>}
                </td>
                <td className={`py-2.5 pr-3 text-right font-semibold whitespace-nowrap tabular-nums ${signe(e) > 0 ? "text-succes" : ""}`}>
                  {eurosSignes(signe(e) * e.montant)}
                </td>
                <td className="py-2.5">
                  <Statut statut={e.statut} />
                </td>
              </tr>
            ))}
            {lignes.length === 0 && (
              <tr>
                <td colSpan={8} className="py-6 text-center text-attenue">
                  Aucune écriture ne correspond à ces filtres.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
