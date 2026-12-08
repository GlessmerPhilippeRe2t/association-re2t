import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { COOKIE_SESSION, ErreurApi, appelApi } from "./api";
import type { Permission, Role } from "./roles";

export type Etape = "configurer_2fa" | "verifier_2fa" | "connecte";

export type Profil = {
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
  etape: Etape;
  permissions: Permission[];
  doubleAuth: { active: boolean; codesSecoursRestants: number };
};

/** Profil du membre connecté (une seule lecture par requête), ou null sans session valide. */
export const profilCourant = cache(async (): Promise<Profil | null> => {
  if (!(await cookies()).get(COOKIE_SESSION)) return null;
  try {
    return await appelApi<Profil>("/moi");
  } catch (err) {
    if (err instanceof ErreurApi && err.statut === 401) return null;
    throw err;
  }
});

/** Page où reprendre la connexion selon l'étape atteinte. */
export function pageEtape(etape: Etape): string {
  if (etape === "configurer_2fa") return "/espace/connexion/configuration";
  if (etape === "verifier_2fa") return "/espace/connexion/verification";
  return "/espace/tresorerie";
}

/** Exige une session complète (second facteur confirmé), sinon renvoie vers l'étape de connexion manquante. */
export async function exigerConnexion(): Promise<Profil> {
  const profil = await profilCourant();
  if (!profil) redirect("/espace/connexion");
  if (profil.etape !== "connecte") redirect(pageEtape(profil.etape));
  return profil;
}

/** Exige un droit ; sans lui, retour au tableau de bord. L'API vérifie de son côté. */
export async function exigerPermission(permission: Permission): Promise<Profil> {
  const profil = await exigerConnexion();
  if (!profil.permissions.includes(permission)) redirect("/espace/tresorerie");
  return profil;
}
