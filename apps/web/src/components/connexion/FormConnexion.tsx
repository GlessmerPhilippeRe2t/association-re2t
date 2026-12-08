"use client";

import { useActionState, useState } from "react";
import { Message } from "@/components/Message";
import { connecterParMotDePasse, demanderLien } from "@/lib/actions/connexion";
import { ETAT_INITIAL } from "@/lib/actions/etat";

/** Deux façons de se connecter, au choix du membre : lien par e-mail ou mot de passe. */
export function FormConnexion() {
  const [mode, setMode] = useState<"lien" | "motDePasse">("lien");
  const [etatLien, envoyerLien, envoiEnCours] = useActionState(demanderLien, ETAT_INITIAL);
  const [etatMdp, connecter, connexionEnCours] = useActionState(connecterParMotDePasse, ETAT_INITIAL);

  const onglet = (m: typeof mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === m}
      onClick={() => setMode(m)}
      className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold ${mode === m ? "bg-violet text-white" : "text-texte-2 hover:bg-violet-doux"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label="Mode de connexion" className="flex gap-1 rounded-full border border-bordure bg-fond p-1">
        {onglet("lien", "Lien par e-mail")}
        {onglet("motDePasse", "Mot de passe")}
      </div>

      {mode === "lien" ? (
        <form action={envoyerLien} className="flex flex-col gap-4">
          <p className="text-sm text-texte-2">Recevez un lien de connexion, valable 15 minutes. Aucun mot de passe à retenir.</p>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Adresse e-mail
            <input name="email" type="email" required autoComplete="email" className="champ font-normal" defaultValue={etatLien.valeurs?.email} />
          </label>
          <Message etat={etatLien} />
          <button type="submit" className="btn-primaire" disabled={envoiEnCours}>
            {envoiEnCours ? "Envoi…" : "Recevoir le lien"}
          </button>
        </form>
      ) : (
        <form action={connecter} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Adresse e-mail
            <input name="email" type="email" required autoComplete="username" className="champ font-normal" defaultValue={etatMdp.valeurs?.email} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Mot de passe
            <input name="motDePasse" type="password" required autoComplete="current-password" className="champ font-normal" />
          </label>
          <Message etat={etatMdp} />
          <button type="submit" className="btn-primaire" disabled={connexionEnCours}>
            {connexionEnCours ? "Connexion…" : "Se connecter"}
          </button>
          <p className="text-xs text-attenue">
            Mot de passe oublié ? Connectez-vous par lien e-mail, puis choisissez-en un nouveau dans votre profil.
          </p>
        </form>
      )}
      <p className="border-t border-bordure pt-4 text-xs text-attenue">
        Le code de votre appli d&apos;authentification vous sera ensuite demandé. L&apos;accès à l&apos;espace se fait sur invitation du président.
      </p>
    </div>
  );
}
