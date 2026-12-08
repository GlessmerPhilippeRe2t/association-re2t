"use server";

import { refresh } from "next/cache";
import { appelApi, messageErreur } from "../api";
import type { Activation } from "./connexion";
import type { EtatAction } from "./etat";

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "");

export async function modifierProfil(_: EtatAction, form: FormData): Promise<EtatAction> {
  const valeurs = { prenom: champ(form, "prenom"), nom: champ(form, "nom") };
  try {
    await appelApi("/moi", { methode: "PATCH", corps: valeurs });
  } catch (err) {
    return { erreur: messageErreur(err), valeurs };
  }
  refresh();
  return { ok: true, message: "Profil enregistré." };
}

export async function definirMotDePasse(_: EtatAction, form: FormData): Promise<EtatAction> {
  if (champ(form, "motDePasse") !== champ(form, "confirmation")) return { erreur: "Les deux mots de passe ne sont pas identiques." };
  try {
    await appelApi("/moi/mot-de-passe", { methode: "PUT", corps: { motDePasse: champ(form, "motDePasse"), code: champ(form, "code") } });
  } catch (err) {
    return { erreur: messageErreur(err) };
  }
  refresh();
  return { ok: true, message: "Mot de passe enregistré. Vos autres sessions ont été fermées." };
}

export async function retirerMotDePasse(_: EtatAction, form: FormData): Promise<EtatAction> {
  try {
    await appelApi("/moi/mot-de-passe/retirer", { methode: "POST", corps: { code: champ(form, "code") } });
  } catch (err) {
    return { erreur: messageErreur(err) };
  }
  refresh();
  return { ok: true, message: "Mot de passe retiré : vous vous connecterez par lien e-mail." };
}

export async function regenererCodesSecours(_: Activation, form: FormData): Promise<Activation> {
  try {
    const { codesSecours } = await appelApi<{ codesSecours: string[] }>("/moi/2fa/codes-secours", {
      methode: "POST",
      corps: { code: champ(form, "code") },
    });
    refresh();
    return { ok: true, codesSecours };
  } catch (err) {
    return { erreur: messageErreur(err) };
  }
}

export async function fermerSession(id: string): Promise<EtatAction> {
  try {
    await appelApi(`/moi/sessions/${encodeURIComponent(id)}`, { methode: "DELETE" });
  } catch (err) {
    return { erreur: messageErreur(err) };
  }
  refresh();
  return { ok: true };
}
