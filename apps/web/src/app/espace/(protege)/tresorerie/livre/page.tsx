import { exigerPermission } from "@/lib/session";
import Link from "next/link";
import { LivreDeComptes } from "@/components/LivreDeComptes";
import { ECRITURES, SOLDES, euros } from "@/lib/tresorerie";

export const instant = false;

export const metadata = { title: "Livre de comptes" };

export default async function Livre() {
  await exigerPermission("tresorerie.livre");
  return (
    <>
      <p className="text-xs text-attenue">Maquette, montants d&apos;exemple</p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Livre de comptes</h1>
          <p className="mt-1 text-texte-2">Toutes les écritures de l&apos;exercice 2026, plan comptable associatif (règlement ANC 2018-06).</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="btn-secondaire">
            Exporter (FEC, Excel)
          </button>
          <Link href="/espace/tresorerie/nouvelle-ecriture" className="btn-primaire">
            Nouvelle écriture
          </Link>
        </div>
      </div>

      <LivreDeComptes ecritures={ECRITURES} />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4">
        <div className="carte p-5">
          <p className="text-[13px] text-attenue">Solde banque (512)</p>
          <p className="text-2xl font-bold tabular-nums">{euros(SOLDES.banque)}</p>
        </div>
        <div className="carte p-5">
          <p className="text-[13px] text-attenue">Solde caisse (530)</p>
          <p className="text-2xl font-bold tabular-nums">{euros(SOLDES.caisse)}</p>
        </div>
        <div className="carte flex flex-col gap-2 p-5">
          <p className="text-[13px] text-attenue">Rapprochement bancaire</p>
          <p className="text-sm">Dernier fait le 31 octobre 2026</p>
          <button type="button" className="btn-secondaire self-start">
            Faire novembre
          </button>
        </div>
      </div>
    </>
  );
}
