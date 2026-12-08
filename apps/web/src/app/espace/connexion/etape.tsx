import { redirect } from "next/navigation";
import { deconnecter } from "@/lib/actions/connexion";
import { type Etape, type Profil, pageEtape, profilCourant } from "@/lib/session";

/** Garde des pages de double authentification : il faut une session ouverte, arrivée à cette étape. */
export async function exigerEtape(etape: Etape): Promise<Profil> {
  const profil = await profilCourant();
  if (!profil) redirect("/espace/connexion");
  if (profil.etape !== etape) redirect(pageEtape(profil.etape));
  return profil;
}

export function Annuler() {
  return (
    <form action={deconnecter} className="mt-5 border-t border-bordure pt-4 text-center">
      <button type="submit" className="text-sm text-texte-2 underline">
        Annuler et se déconnecter
      </button>
    </form>
  );
}
