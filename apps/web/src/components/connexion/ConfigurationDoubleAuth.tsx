"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { Message } from "@/components/Message";
import { type Configuration, activerDoubleAuth, preparerDoubleAuth } from "@/lib/actions/connexion";
import { ChampCode } from "./FormCode";
import { CodesSecours } from "./CodesSecours";

export function ConfigurationDoubleAuth() {
  const [config, setConfig] = useState<Configuration | null>(null);
  const [preparation, lancer] = useTransition();
  const [activation, activer, activationEnCours] = useActionState(activerDoubleAuth, {});
  const [note, setNote] = useState(false);

  if (activation.codesSecours) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-xl bg-succes-doux px-3.5 py-2.5 text-sm text-succes">
          Double authentification activée.
        </p>
        <CodesSecours codes={activation.codesSecours} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={note} onChange={(e) => setNote(e.target.checked)} className="h-4 w-4 accent-violet" />
          J&apos;ai mis mes codes de secours en lieu sûr.
        </label>
        {note ? (
          <Link href="/espace/tresorerie" className="btn-primaire">
            Accéder à l&apos;espace
          </Link>
        ) : (
          <span className="btn-primaire" aria-disabled="true" style={{ opacity: 0.5, cursor: "not-allowed" }}>
            Accéder à l&apos;espace
          </span>
        )}
      </div>
    );
  }

  if (!config?.qr) {
    return (
      <div className="flex flex-col gap-4">
        <ol className="list-decimal space-y-1.5 pl-5 text-sm text-texte-2">
          <li>
            Installez une appli d&apos;authentification sur votre téléphone : Google Authenticator, Microsoft Authenticator, FreeOTP ou celle de votre
            gestionnaire de mots de passe.
          </li>
          <li>Scannez le QR code qui va s&apos;afficher.</li>
          <li>Saisissez le code à 6 chiffres que l&apos;appli affiche.</li>
        </ol>
        {config?.erreur && (
          <p role="alert" className="rounded-xl bg-erreur-doux px-3.5 py-2.5 text-sm text-erreur">
            {config.erreur}
          </p>
        )}
        <button type="button" className="btn-primaire" disabled={preparation} onClick={() => lancer(async () => setConfig(await preparerDoubleAuth()))}>
          {preparation ? "Préparation…" : "Afficher le QR code"}
        </button>
      </div>
    );
  }

  return (
    <form action={activer} className="flex flex-col gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element -- image générée (data URL), pas d'optimisation possible */}
      <img src={config.qr} alt="QR code à scanner avec votre appli d'authentification" width={240} height={240} className="mx-auto rounded-xl border border-bordure" />
      <details className="text-sm text-texte-2">
        <summary className="cursor-pointer font-semibold text-violet-fonce">Impossible de scanner ? Saisir la clé à la main</summary>
        <p className="mt-2">
          Clé (type « basé sur le temps ») :{" "}
          <code className="break-all rounded bg-violet-doux px-1.5 py-0.5 font-mono">{config.secret?.match(/.{1,4}/g)?.join(" ")}</code>
        </p>
      </details>
      <ChampCode label="Code affiché par l'appli" secours={false} />
      <Message etat={activation} />
      <button type="submit" className="btn-primaire" disabled={activationEnCours}>
        {activationEnCours ? "Vérification…" : "Activer la double authentification"}
      </button>
    </form>
  );
}
