import { FormEcriture } from "@/components/FormEcriture";

export const metadata = { title: "Nouvelle écriture" };

export default function NouvelleEcriture() {
  return (
    <>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nouvelle écriture</h1>
        <p className="mt-1 text-texte-2">Une écriture équilibrée : le total des débits égale le total des crédits.</p>
      </div>
      <FormEcriture />
    </>
  );
}
