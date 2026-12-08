import { ConfigurationDoubleAuth } from "@/components/connexion/ConfigurationDoubleAuth";
import { Annuler, exigerEtape } from "../etape";

export const instant = false;
export const metadata = { title: "Double authentification" };

export default async function Configuration() {
  const profil = await exigerEtape("configurer_2fa");
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold tracking-tight">Double authentification</h1>
      <p className="mb-6 text-sm text-texte-2">
        Bienvenue {profil.prenom}. L&apos;espace contient les comptes de l&apos;association : en plus de votre e-mail ou de votre mot de passe, un code
        de votre téléphone vous sera demandé à chaque connexion. Cette étape ne se fait qu&apos;une fois.
      </p>
      <ConfigurationDoubleAuth />
      <Annuler />
    </>
  );
}
