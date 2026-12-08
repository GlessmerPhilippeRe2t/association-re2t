"use client";

import { useActionState, useTransition, useState } from "react";
import { CodesSecours } from "@/components/connexion/CodesSecours";
import { ChampCode } from "@/components/connexion/FormCode";
import { Message } from "@/components/Message";
import type { Activation } from "@/lib/actions/connexion";
import { ETAT_INITIAL, type EtatAction } from "@/lib/actions/etat";
import { definirMotDePasse, fermerSession, modifierProfil, regenererCodesSecours, retirerMotDePasse } from "@/lib/actions/profil";

const libelle = "flex flex-col gap-1.5 text-sm font-semibold";

export function FormIdentite({ prenom, nom }: { prenom: string; nom: string }) {
  const [etat, envoyer, enCours] = useActionState(modifierProfil, ETAT_INITIAL);
  return (
    <form action={envoyer} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={libelle}>
          Prénom
          <input name="prenom" required maxLength={60} defaultValue={etat.valeurs?.prenom ?? prenom} autoComplete="given-name" className="champ font-normal" />
        </label>
        <label className={libelle}>
          Nom
          <input name="nom" required maxLength={60} defaultValue={etat.valeurs?.nom ?? nom} autoComplete="family-name" className="champ font-normal" />
        </label>
      </div>
      <Message etat={etat} />
      <button type="submit" className="btn-primaire self-start" disabled={enCours}>
        Enregistrer
      </button>
    </form>
  );
}

export function FormMotDePasse({ defini }: { defini: boolean }) {
  const [etat, envoyer, enCours] = useActionState(definirMotDePasse, ETAT_INITIAL);
  const [etatRetrait, retirer, retraitEnCours] = useActionState(retirerMotDePasse, ETAT_INITIAL);
  return (
    <div className="flex flex-col gap-5">
      <form action={envoyer} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={libelle}>
            {defini ? "Nouveau mot de passe" : "Mot de passe"}
            <input name="motDePasse" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="champ font-normal" />
            <span className="text-xs font-normal text-attenue">Au moins 12 caractères. Une phrase est plus sûre qu&apos;un mot compliqué.</span>
          </label>
          <label className={libelle}>
            Confirmation
            <input name="confirmation" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="champ font-normal" />
          </label>
        </div>
        <ChampCode label="Code de votre appli (pour confirmer)" />
        <Message etat={etat} />
        <button type="submit" className="btn-primaire self-start" disabled={enCours}>
          {defini ? "Changer le mot de passe" : "Choisir ce mot de passe"}
        </button>
      </form>
      {defini && (
        <details className="rounded-2xl border border-bordure p-4">
          <summary className="cursor-pointer text-sm font-semibold text-violet-fonce">Ne plus utiliser de mot de passe</summary>
          <form action={retirer} className="mt-4 flex flex-col gap-4">
            <p className="text-sm text-texte-2">Vous vous connecterez uniquement par lien e-mail.</p>
            <ChampCode label="Code de votre appli (pour confirmer)" />
            <Message etat={etatRetrait} />
            <button type="submit" className="btn-secondaire self-start" disabled={retraitEnCours}>
              Retirer mon mot de passe
            </button>
          </form>
        </details>
      )}
    </div>
  );
}

export function FormCodesSecours() {
  const [etat, envoyer, enCours] = useActionState(regenererCodesSecours, {} as Activation);
  if (etat.codesSecours) return <CodesSecours codes={etat.codesSecours} />;
  return (
    <details className="rounded-2xl border border-bordure p-4">
      <summary className="cursor-pointer text-sm font-semibold text-violet-fonce">Générer de nouveaux codes de secours</summary>
      <form action={envoyer} className="mt-4 flex flex-col gap-4">
        <p className="text-sm text-texte-2">Les anciens codes ne fonctionneront plus.</p>
        <ChampCode label="Code de votre appli (pour confirmer)" secours={false} />
        <Message etat={etat} />
        <button type="submit" className="btn-secondaire self-start" disabled={enCours}>
          Générer
        </button>
      </form>
    </details>
  );
}

export function BoutonFermerSession({ id }: { id: string }) {
  const [enCours, lancer] = useTransition();
  const [etat, setEtat] = useState<EtatAction>(ETAT_INITIAL);
  return (
    <>
      <button type="button" className="text-sm font-semibold text-violet-fonce underline" disabled={enCours} onClick={() => lancer(async () => setEtat(await fermerSession(id)))}>
        {enCours ? "Fermeture…" : "Fermer cette session"}
      </button>
      {etat.erreur && <span role="alert" className="ml-2 text-sm text-erreur">{etat.erreur}</span>}
    </>
  );
}
