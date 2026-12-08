import { FormConnexion } from "@/components/connexion/FormConnexion";

export const metadata = { title: "Connexion" };

export default function Connexion() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold tracking-tight">Espace de gestion</h1>
      <p className="mb-6 text-sm text-texte-2">Réservé aux membres du bureau et du conseil d&apos;administration de RE2T.</p>
      <FormConnexion />
    </>
  );
}
