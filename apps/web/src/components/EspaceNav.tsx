"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LIENS = [
  { href: "/espace/tresorerie", label: "Tableau de bord" },
  { href: "/espace/tresorerie/livre", label: "Livre de comptes" },
  { href: "/espace/tresorerie/nouvelle-ecriture", label: "Nouvelle écriture" },
  { href: "/espace/tresorerie/roles", label: "Rôles et accès" },
];
const BIENTOT = ["Budget", "Rapports au CA", "Dons et reçus fiscaux", "Adhésions", "Exports comptables"];

export function EspaceNav() {
  const chemin = usePathname();
  return (
    <nav aria-label="Menu de l'espace" className="flex flex-col gap-1">
      <span className="px-3 pt-2 pb-2 text-[11px] font-semibold tracking-wider text-attenue uppercase">Trésorerie</span>
      {LIENS.map((l) => {
        const actif = chemin === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={actif ? "page" : undefined}
            className={`rounded-xl px-3 py-2.5 text-sm ${actif ? "bg-violet font-semibold text-white" : "text-texte-2 hover:bg-violet-doux"}`}
          >
            {l.label}
          </Link>
        );
      })}
      <span className="px-3 pt-5 pb-2 text-[11px] font-semibold tracking-wider text-attenue uppercase">Bientôt</span>
      {BIENTOT.map((b) => (
        <span key={b} className="px-3 py-2 text-sm text-attenue">
          {b}
        </span>
      ))}
      <p className="mt-4 rounded-2xl bg-info-doux p-3.5 text-[13px] leading-snug text-info">
        Aucun paiement sur re2t.fr. Les dons passent par la plateforme de dons et sont importés ici.
      </p>
    </nav>
  );
}
