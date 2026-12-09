import { exigerPermission } from "@/lib/session";
import { FormEcriture } from "@/components/FormEcriture";

export const instant = false;

export const metadata = { title: "Nouvelle écriture" };

export default async function NouvelleEcriture() {
  await exigerPermission("tresorerie.saisir");
  return (
    <>
      <p className="text-xs text-attenue">Maquette, montants d&apos;exemple</p>
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Nouvelle écriture</h1>
        <p className="mt-1 text-texte-2">Une écriture équilibrée : le total des débits égale le total des crédits.</p>
      </div>
      <FormEcriture />
    </>
  );
}
