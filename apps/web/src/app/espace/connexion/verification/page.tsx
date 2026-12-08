import { FormCode } from "@/components/connexion/FormCode";
import { Annuler, exigerEtape } from "../etape";

export const instant = false;
export const metadata = { title: "Code de vérification" };

export default async function Verification() {
  const profil = await exigerEtape("verifier_2fa");
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold tracking-tight">Code de vérification</h1>
      <p className="mb-6 text-sm text-texte-2">
        Bonjour {profil.prenom}. Ouvrez votre appli d&apos;authentification et saisissez le code affiché pour RE2T.
      </p>
      <FormCode />
      <p className="mt-4 text-xs text-attenue">
        Téléphone perdu et plus de code de secours ? Le président peut réinitialiser votre double authentification.
      </p>
      <Annuler />
    </>
  );
}
