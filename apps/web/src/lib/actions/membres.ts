"use server";

import { refresh } from "next/cache";
import { appelApi, messageErreur } from "../api";
import type { EtatAction } from "./etat";

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "");

export async function inviterMembre(_: EtatAction, form: FormData): Promise<EtatAction> {
  const valeurs = { email: champ(form, "email"), prenom: champ(form, "prenom"), nom: champ(form, "nom"), role: champ(form, "role") };
  try {
    await appelApi("/membres", { methode: "POST", corps: valeurs });
  } catch (err) {
    return { erreur: messageErreur(err), valeurs };
  }
  const { email } = valeurs;
  refresh();
  return { ok: true, message: `Invitation envoyée à ${email}.` };
}

export async function modifierMembre(_: EtatAction, form: FormData): Promise<EtatAction> {
  const valeurs = { prenom: champ(form, "prenom"), nom: champ(form, "nom"), role: champ(form, "role") };
  try {
    await appelApi(`/membres/${encodeURIComponent(champ(form, "id"))}`, { methode: "PATCH", corps: valeurs });
  } catch (err) {
    return { erreur: messageErreur(err), valeurs };
  }
  refresh();
  return { ok: true, message: "Modifications enregistrées." };
}

const ACTIONS = {
  "renvoyer-invitation": "Invitation renvoyée.",
  desactiver: "Accès retiré. Ses sessions sont fermées.",
  reactiver: "Accès rendu.",
  "reinitialiser-2fa": "Double authentification réinitialisée : le membre la reconfigurera à sa prochaine connexion.",
} as const;
export type ActionMembre = keyof typeof ACTIONS;

export async function agirSurMembre(id: string, action: ActionMembre): Promise<EtatAction> {
  if (!(action in ACTIONS)) return { erreur: "Action inconnue." };
  try {
    await appelApi(`/membres/${encodeURIComponent(id)}/${action}`, { methode: "POST" });
  } catch (err) {
    return { erreur: messageErreur(err) };
  }
  refresh();
  return { ok: true, message: ACTIONS[action] };
}
