"use client";

import { useState } from "react";
import { PLAN_COMPTABLE, SEUIL_VALIDATION_PRESIDENT, euros } from "@/lib/tresorerie";

type Ligne = { id: number; compte: string; debit: string; credit: string };

const nombre = (s: string) => {
  const n = parseFloat(s.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

export function FormEcriture() {
  const [lignes, setLignes] = useState<Ligne[]>([
    { id: 1, compte: "512", debit: "150", credit: "" },
    { id: 2, compte: "7541", debit: "", credit: "150" },
  ]);
  const [recu, setRecu] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const totalDebit = lignes.reduce((s, l) => s + nombre(l.debit), 0);
  const totalCredit = lignes.reduce((s, l) => s + nombre(l.credit), 0);
  const equilibree = totalDebit > 0 && Math.abs(totalDebit - totalCredit) < 0.005;
  const estDon = lignes.some((l) => l.compte === "7541" && nombre(l.credit) > 0);
  const depense = lignes.filter((l) => l.compte.startsWith("6")).reduce((s, l) => s + nombre(l.debit), 0);
  const validationPresident = depense > SEUIL_VALIDATION_PRESIDENT;

  const maj = (id: number, champ: keyof Omit<Ligne, "id">, v: string) => setLignes((ls) => ls.map((l) => (l.id === id ? { ...l, [champ]: v } : l)));
  const ajouter = () => setLignes((ls) => [...ls, { id: Math.max(0, ...ls.map((l) => l.id)) + 1, compte: "512", debit: "", credit: "" }]);
  const retirer = (id: number) => setLignes((ls) => (ls.length > 2 ? ls.filter((l) => l.id !== id) : ls));

  const enregistrer = (brouillon: boolean) => {
    // À brancher sur l'API : POST /v1/association/ecritures
    setMessage(brouillon ? "Brouillon enregistré (maquette : rien n'est envoyé)." : "Écriture validée (maquette : rien n'est envoyé).");
  };

  return (
    <form
      className="flex flex-wrap gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        enregistrer(false);
      }}
    >
      <section className="carte flex min-w-0 flex-[2] basis-[520px] flex-col gap-5 p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs font-semibold text-attenue">
            Date
            <input className="champ" type="date" defaultValue="2026-12-08" required />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-attenue">
            Journal
            <select className="champ" defaultValue="BQ">
              <option value="BQ">Banque (BQ)</option>
              <option value="CA">Caisse (CA)</option>
              <option value="OD">Opérations diverses (OD)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-attenue">
            N° de pièce
            <input className="champ" defaultValue="BQ-2026-0211" />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-xs font-semibold text-attenue">
          Libellé
          <input className="champ" defaultValue="Don par virement" required />
        </label>

        {/* Téléphone : chaque ligne sur deux rangs (compte, puis débit et crédit). */}
        <div className="md:overflow-x-auto">
          <table className="w-full text-sm max-md:block">
            <thead className="max-md:hidden">
              <tr className="border-b border-bordure text-left text-xs text-attenue">
                <th scope="col" className="py-2 pr-3 font-semibold">Compte</th>
                <th scope="col" className="w-32 py-2 pr-3 font-semibold">Débit</th>
                <th scope="col" className="w-32 py-2 pr-3 font-semibold">Crédit</th>
                <th scope="col" className="w-10 py-2"><span className="sr-only">Retirer</span></th>
              </tr>
            </thead>
            <tbody className="max-md:block">
              {lignes.map((l, k) => (
                <tr key={l.id} className="border-b border-violet-doux max-md:grid max-md:grid-cols-[1fr_1fr_auto] max-md:items-center max-md:gap-x-2 max-md:py-2">
                  <td className="py-2 pr-3 max-md:col-span-3 max-md:pr-0">
                    <select aria-label={`Compte, ligne ${k + 1}`} className="champ" value={l.compte} onChange={(e) => maj(l.id, "compte", e.target.value)}>
                      {PLAN_COMPTABLE.map((c) => (
                        <option key={c.numero} value={c.numero}>
                          {c.numero} {c.libelle}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 pr-3">
                    <input aria-label={`Débit, ligne ${k + 1}`} inputMode="decimal" placeholder="Débit" className="champ text-right" value={l.debit} onChange={(e) => maj(l.id, "debit", e.target.value)} />
                  </td>
                  <td className="py-2 pr-3">
                    <input aria-label={`Crédit, ligne ${k + 1}`} inputMode="decimal" placeholder="Crédit" className="champ text-right" value={l.credit} onChange={(e) => maj(l.id, "credit", e.target.value)} />
                  </td>
                  <td className="py-2">
                    <button type="button" onClick={() => retirer(l.id)} disabled={lignes.length <= 2} aria-label={`Retirer la ligne ${k + 1}`} className="h-11 w-11 rounded-full md:h-9 md:w-9 text-attenue hover:bg-erreur-doux hover:text-erreur disabled:opacity-30">
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="max-md:block">
              <tr className="font-semibold max-md:grid max-md:grid-cols-[1fr_1fr_auto] max-md:gap-x-2">
                <td className="py-3 pr-3 max-md:col-span-3 max-md:pb-0">Total</td>
                <td className="py-3 pr-3 text-right tabular-nums"><span className="font-normal text-attenue md:hidden">Débit </span>{euros(totalDebit)}</td>
                <td className="py-3 pr-3 text-right tabular-nums"><span className="font-normal text-attenue md:hidden">Crédit </span>{euros(totalCredit)}</td>
                <td className="max-md:w-11" />
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span role="status" className={`rounded-full px-3 py-1.5 text-xs font-semibold ${equilibree ? "bg-succes-doux text-succes" : "bg-erreur-doux text-erreur"}`}>
            {equilibree ? "Écriture équilibrée" : `Écart de ${euros(Math.abs(totalDebit - totalCredit))} : débits et crédits doivent être égaux`}
          </span>
          <button type="button" onClick={ajouter} className="btn-secondaire">
            Ajouter une ligne
          </button>
        </div>
      </section>

      <div className="flex min-w-0 flex-1 basis-[280px] flex-col gap-5">
        <section className="carte flex flex-col gap-2 p-5">
          <h2 className="font-semibold">Justificatif</h2>
          <label className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-bordure p-5 text-center text-sm text-texte-2 hover:border-bordure-forte">
            <span className="font-semibold text-violet-fonce">Ajouter un fichier</span>
            <span className="text-xs text-attenue">PDF, JPG, PNG, 10 Mo maximum</span>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" />
          </label>
        </section>

        {estDon && (
          <section className="carte flex flex-col gap-3 p-5">
            <h2 className="font-semibold">Don : reçu fiscal</h2>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={recu} onChange={(e) => setRecu(e.target.checked)} className="h-4 w-4 accent-violet" />
              Émettre un reçu fiscal (compte 7541)
            </label>
            {recu && (
              <>
                <label className="flex flex-col gap-1 text-xs font-semibold text-attenue">
                  Donateur
                  <input className="champ" placeholder="Nom, adresse e-mail" />
                </label>
                <p className="text-xs text-attenue">Le reçu part par e-mail à la validation de l&apos;écriture.</p>
              </>
            )}
          </section>
        )}

        <section className="carte flex flex-col gap-3 p-5">
          <h2 className="font-semibold">Validation</h2>
          <p className="text-sm text-texte-2">
            Au-delà de {euros(SEUIL_VALIDATION_PRESIDENT)}, une dépense doit aussi être validée par le président. [SEUIL À FIXER PAR LE BUREAU]
          </p>
          {validationPresident && <p className="rounded-xl bg-alerte-doux p-3 text-sm text-alerte">Cette dépense partira en validation chez le président.</p>}
          <button type="submit" className="btn-primaire" disabled={!equilibree}>
            Enregistrer et valider
          </button>
          <button type="button" className="btn-secondaire" onClick={() => enregistrer(true)}>
            Enregistrer en brouillon
          </button>
          {message && (
            <p role="status" className="rounded-xl bg-info-doux p-3 text-sm text-info">
              {message}
            </p>
          )}
        </section>
      </div>
    </form>
  );
}
