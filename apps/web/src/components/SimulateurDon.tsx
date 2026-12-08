"use client";

import { useId, useState } from "react";

const MONTANTS = [20, 50, 100, 200];

const euros = (v: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(v) ? 0 : 2 }).format(v);

/** Coût réel d'un don pour un particulier : 66 % déductibles de l'impôt sur le revenu (simulation indicative). */
export function SimulateurDon() {
  const [montant, setMontant] = useState(100);
  const id = useId();
  const deduit = Math.round(montant * 66) / 100;
  const cout = Math.round((montant - deduit) * 100) / 100;

  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-[#F4F0FD] p-4 sm:p-6">
      <div role="radiogroup" aria-labelledby={`${id}-l`} className="grid grid-cols-4 items-center gap-2 sm:flex sm:flex-wrap">
        <span id={`${id}-l`} className="col-span-4 text-[17px] font-bold sm:mr-2">
          Je donne
        </span>
        {MONTANTS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={montant === m}
            onClick={() => setMontant(m)}
            className={`rounded-full border-2 px-1 py-2 text-[16px] font-bold whitespace-nowrap sm:min-w-[76px] sm:px-4 sm:text-[17px] transition-colors ${
              montant === m ? "border-nuit bg-nuit text-white" : "border-[#D9D1EA] bg-white text-nuit hover:border-[#987BF2]"
            }`}
          >
            {m} €
          </button>
        ))}
      </div>

      <div aria-hidden="true" className="flex h-4 overflow-hidden rounded-full">
        <div className="w-[66%] bg-[#B98CF5]" />
        <div className="w-[34%] bg-rose-texte" />
      </div>

      <dl aria-live="polite" className="grid grid-cols-2 gap-4">
        <div>
          <dt className="flex items-center gap-2 text-[15px] text-[#47396A]">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-[#B98CF5]" />
            Déduit de vos impôts
          </dt>
          <dd className="font-titre text-[28px] font-extrabold tracking-[-0.02em]">{euros(deduit)}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-[15px] text-[#47396A]">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-rose-texte" />
            Votre don vous coûte
          </dt>
          <dd className="font-titre text-[28px] font-extrabold tracking-[-0.02em] text-rose-texte">{euros(cout)}</dd>
        </div>
      </dl>
    </div>
  );
}
