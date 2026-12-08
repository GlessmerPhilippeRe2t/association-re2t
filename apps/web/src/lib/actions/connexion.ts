"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { COOKIE_SESSION, appelApi, messageErreur } from "../api";
import { libelleAppareil } from "../appareil";
import { type Etape, pageEtape } from "../session";
import type { EtatAction } from "./etat";

type Ouverture = { jeton: string; expireLe: string; etape: Etape };

async function appareil(): Promise<string | undefined> {
  return libelleAppareil((await headers()).get("user-agent"));
}

/** Garde le jeton de session dans un cookie inaccessible au JavaScript du navigateur. */
async function ouvrirSession(o: Ouverture): Promise<never> {
  (await cookies()).set(COOKIE_SESSION, o.jeton, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(o.expireLe),
  });
  redirect(pageEtape(o.etape));
}

export async function demanderLien(_: EtatAction, form: FormData): Promise<EtatAction> {
  const email = String(form.get("email") ?? "");
  try {
    await appelApi("/auth/lien", { methode: "POST", corps: { email } });
  } catch (err) {
    return { erreur: messageErreur(err), valeurs: { email } };
  }
  return {
    ok: true,
    message: "Si cette adresse a accès à l'espace, un lien de connexion vient de lui être envoyé. Pensez à regarder dans les indésirables.",
  };
}

export async function connecterParMotDePasse(_: EtatAction, form: FormData): Promise<EtatAction> {
  const email = String(form.get("email") ?? "");
  let o: Ouverture;
  try {
    o = await appelApi<Ouverture>("/auth/mot-de-passe", {
      methode: "POST",
      corps: { email, motDePasse: String(form.get("motDePasse") ?? ""), appareil: await appareil() },
    });
  } catch (err) {
    return { erreur: messageErreur(err), valeurs: { email } };
  }
  return ouvrirSession(o);
}

/** Appelée par la page du lien, qui lit le jeton dans l'ancre de l'adresse (#jeton=…). */
export async function verifierLien(jeton: string): Promise<EtatAction> {
  let o: Ouverture;
  try {
    o = await appelApi<Ouverture>("/auth/lien/verifier", { methode: "POST", corps: { jeton, appareil: await appareil() } });
  } catch (err) {
    return { erreur: messageErreur(err) };
  }
  return ouvrirSession(o);
}

export async function verifierCode(_: EtatAction, form: FormData): Promise<EtatAction> {
  try {
    await appelApi("/auth/2fa/verifier", { methode: "POST", corps: { code: String(form.get("code") ?? "") } });
  } catch (err) {
    return { erreur: messageErreur(err) };
  }
  redirect("/espace/tresorerie");
}

export type Configuration = { secret?: string; qr?: string; erreur?: string };

/** Nouveau secret TOTP et son QR code (le secret n'est actif qu'après un premier code correct). */
export async function preparerDoubleAuth(): Promise<Configuration> {
  try {
    const { secret, otpauthUri } = await appelApi<{ secret: string; otpauthUri: string }>("/moi/2fa/preparer", { methode: "POST" });
    const qr = await QRCode.toDataURL(otpauthUri, { margin: 1, width: 240, errorCorrectionLevel: "M" });
    return { secret, qr };
  } catch (err) {
    return { erreur: messageErreur(err) };
  }
}

export type Activation = EtatAction & { codesSecours?: string[] };

export async function activerDoubleAuth(_: Activation, form: FormData): Promise<Activation> {
  try {
    const { codesSecours } = await appelApi<{ codesSecours: string[] }>("/moi/2fa/activer", {
      methode: "POST",
      corps: { code: String(form.get("code") ?? "") },
    });
    return { ok: true, codesSecours };
  } catch (err) {
    return { erreur: messageErreur(err) };
  }
}

export async function deconnecter(): Promise<void> {
  try {
    await appelApi("/auth/deconnexion", { methode: "POST" });
  } catch {
    // Session déjà fermée ou expirée : on efface le cookie quand même.
  }
  (await cookies()).delete(COOKIE_SESSION);
  redirect("/espace/connexion");
}
