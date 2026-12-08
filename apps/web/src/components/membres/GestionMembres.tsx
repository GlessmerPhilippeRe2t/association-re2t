"use client";

import { useActionState, useState, useTransition } from "react";
import { Message } from "@/components/Message";
import { ETAT_INITIAL, type EtatAction } from "@/lib/actions/etat";
import { type ActionMembre, agirSurMembre, inviterMembre, modifierMembre } from "@/lib/actions/membres";
import { LIBELLES_ROLES, ROLES, type Role } from "@/lib/roles";

export type Membre = {
  id: string;
  email: string;
  prenom: string;
  nom: string;
  role: Role;
  libelleRole: string;
  statut: "invite" | "actif" | "desactive";
  doubleAuthActive: boolean;
  motDePasseDefini: boolean;
  derniereConnexionLe: string | null;
};

const libelle = "flex flex-col gap-1.5 text-sm font-semibold";

function ChoixRole({ defaut }: { defaut?: string }) {
  return (
    <label className={libelle}>
      Rôle
      <select name="role" required defaultValue={defaut ?? ""} className="champ font-normal">
        <option value="" disabled>
          Choisir…
        </option>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {LIBELLES_ROLES[r]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FormInvitation() {
  const [etat, envoyer, enCours] = useActionState(inviterMembre, ETAT_INITIAL);
  return (
    <form action={envoyer} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={libelle}>
          Prénom
          <input name="prenom" required maxLength={60} defaultValue={etat.valeurs?.prenom} className="champ font-normal" />
        </label>
        <label className={libelle}>
          Nom
          <input name="nom" required maxLength={60} defaultValue={etat.valeurs?.nom} className="champ font-normal" />
        </label>
        <label className={libelle}>
          Adresse e-mail
          <input name="email" type="email" required maxLength={254} defaultValue={etat.valeurs?.email} className="champ font-normal" />
        </label>
        <ChoixRole key={etat.valeurs?.role} defaut={etat.valeurs?.role} />
      </div>
      <Message etat={etat} />
      <button type="submit" className="btn-primaire self-start" disabled={enCours}>
        {enCours ? "Envoi…" : "Envoyer l'invitation"}
      </button>
    </form>
  );
}

const STATUTS = {
  actif: { texte: "Accès actif", classe: "bg-succes-doux text-succes" },
  invite: { texte: "Invitation envoyée", classe: "bg-alerte-doux text-alerte" },
  desactive: { texte: "Accès retiré", classe: "bg-erreur-doux text-erreur" },
} as const;

const CONFIRMATIONS: Partial<Record<ActionMembre, (nom: string) => string>> = {
  desactiver: (n) => `Retirer l'accès de ${n} ? Ses sessions seront fermées immédiatement. Son historique est conservé.`,
  "reinitialiser-2fa": (n) => `Réinitialiser la double authentification de ${n} ? À sa prochaine connexion, il devra configurer une nouvelle appli.`,
};

export function LigneMembre({ m, moi }: { m: Membre; moi: boolean }) {
  const nom = `${m.prenom} ${m.nom}`;
  const [etatModif, modifier, modifEnCours] = useActionState(modifierMembre, ETAT_INITIAL);
  const [etat, setEtat] = useState<EtatAction>(ETAT_INITIAL);
  const [enCours, lancer] = useTransition();
  const agir = (action: ActionMembre) => {
    const question = CONFIRMATIONS[action]?.(nom);
    if (question && !window.confirm(question)) return;
    lancer(async () => setEtat(await agirSurMembre(m.id, action)));
  };
  const statut = STATUTS[m.statut];
  const derniere = m.derniereConnexionLe
    ? new Date(m.derniereConnexionLe).toLocaleDateString("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" })
    : "jamais";

  return (
    <li className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="font-semibold">
            {nom} {moi && <span className="text-xs font-normal text-attenue">(vous)</span>}
          </span>
          <span className="text-sm text-texte-2">
            {m.libelleRole} · {m.email}
          </span>
          <span className="text-xs text-attenue">
            Dernière connexion : {derniere} · double authentification {m.doubleAuthActive ? "active" : "à configurer"}
          </span>
        </span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statut.classe}`}>{statut.texte}</span>
      </div>
      {!moi && (
        <details className="rounded-2xl border border-bordure p-4">
          <summary className="cursor-pointer text-sm font-semibold text-violet-fonce">Gérer l&apos;accès de {m.prenom}</summary>
          <form action={modifier} className="mt-4 flex flex-col gap-4">
            <input type="hidden" name="id" value={m.id} />
            <div className="grid gap-4 sm:grid-cols-3">
              <label className={libelle}>
                Prénom
                <input name="prenom" required maxLength={60} defaultValue={etatModif.valeurs?.prenom ?? m.prenom} className="champ font-normal" />
              </label>
              <label className={libelle}>
                Nom
                <input name="nom" required maxLength={60} defaultValue={etatModif.valeurs?.nom ?? m.nom} className="champ font-normal" />
              </label>
              <ChoixRole defaut={etatModif.valeurs?.role ?? m.role} />
            </div>
            <Message etat={etatModif} />
            <button type="submit" className="btn-primaire self-start" disabled={modifEnCours}>
              Enregistrer
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-bordure pt-4">
            {m.statut === "invite" && (
              <button type="button" className="btn-secondaire" disabled={enCours} onClick={() => agir("renvoyer-invitation")}>
                Renvoyer l&apos;invitation
              </button>
            )}
            {m.statut !== "desactive" && m.doubleAuthActive && (
              <button type="button" className="btn-secondaire" disabled={enCours} onClick={() => agir("reinitialiser-2fa")}>
                Réinitialiser la double authentification
              </button>
            )}
            {m.statut === "desactive" ? (
              <button type="button" className="btn-secondaire" disabled={enCours} onClick={() => agir("reactiver")}>
                Rendre l&apos;accès
              </button>
            ) : (
              <button type="button" className="btn border border-erreur bg-white text-erreur hover:bg-erreur-doux" disabled={enCours} onClick={() => agir("desactiver")}>
                Retirer l&apos;accès
              </button>
            )}
          </div>
          <div className="mt-3">
            <Message etat={etat} />
          </div>
        </details>
      )}
    </li>
  );
}
