"use client";

import { useActionState } from "react";
import { Message } from "@/components/Message";
import { verifierCode } from "@/lib/actions/connexion";
import { ETAT_INITIAL } from "@/lib/actions/etat";

export function ChampCode({ label = "Code à 6 chiffres", secours = true }: { label?: string; secours?: boolean }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold">
      {label}
      <input
        name="code"
        required
        autoComplete="one-time-code"
        inputMode={secours ? "text" : "numeric"}
        pattern={secours ? undefined : "[0-9]{6}"}
        maxLength={secours ? 9 : 6}
        spellCheck={false}
        className="champ text-center font-mono text-lg font-normal tracking-[0.3em]"
      />
      {secours && <span className="text-xs font-normal text-attenue">Ou un de vos codes de secours (« abcd-efgh »).</span>}
    </label>
  );
}

export function FormCode() {
  const [etat, envoyer, enCours] = useActionState(verifierCode, ETAT_INITIAL);
  return (
    <form action={envoyer} className="flex flex-col gap-4">
      <ChampCode />
      <Message etat={etat} />
      <button type="submit" className="btn-primaire" disabled={enCours}>
        {enCours ? "Vérification…" : "Valider"}
      </button>
    </form>
  );
}
