import { VerificationLien } from "@/components/connexion/VerificationLien";

export const metadata = { title: "Connexion par lien" };

export default function Lien() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold tracking-tight">Connexion</h1>
      <VerificationLien />
    </>
  );
}
