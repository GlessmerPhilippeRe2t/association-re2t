"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Permission } from "@/lib/roles";

type Lien = { href: string; label: string; permission: Permission };

const TRESORERIE: Lien[] = [
  { href: "/espace/tresorerie", label: "Tableau de bord", permission: "tresorerie.consulter" },
  { href: "/espace/tresorerie/livre", label: "Livre de comptes", permission: "tresorerie.livre" },
  { href: "/espace/tresorerie/nouvelle-ecriture", label: "Nouvelle écriture", permission: "tresorerie.saisir" },
];
const COMPTE: (Omit<Lien, "permission"> & { permission?: Permission })[] = [
  { href: "/espace/profil", label: "Mon profil" },
  { href: "/espace/membres", label: "Membres et accès", permission: "membres.gerer" },
];
const BIENTOT = ["Budget", "Rapports au CA", "Dons et reçus fiscaux", "Adhésions", "Exports comptables"];

function Titre({ children }: { children: string }) {
  return <span className="px-3 pt-5 pb-2 text-[11px] font-semibold tracking-wider text-attenue uppercase first:pt-2">{children}</span>;
}

export function EspaceNav({ permissions }: { permissions: Permission[] }) {
  const chemin = usePathname();
  const tresorerie = TRESORERIE.filter((l) => permissions.includes(l.permission));
  const compte = COMPTE.filter((l) => !l.permission || permissions.includes(l.permission));
  const lien = (l: { href: string; label: string }) => {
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
  };
  return (
    <>
      {/* Téléphone : les pages accessibles en bandeau qui défile à l'horizontale. */}
      <nav aria-label="Menu de l'espace" className="-mx-4 overflow-x-auto px-4 sm:-mx-5 sm:px-5 md:hidden">
        <ul className="flex w-max gap-2">
          {[...tresorerie, ...compte].map((l) => {
            const actif = chemin === l.href;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={actif ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-full border px-4 text-sm whitespace-nowrap ${
                    actif ? "border-violet bg-violet font-semibold text-white" : "border-bordure bg-white text-texte-2"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {/* À partir de 768 px : menu latéral complet. */}
      <nav aria-label="Menu de l'espace" className="hidden flex-col gap-1 md:flex">
        <Titre>Trésorerie</Titre>
        {tresorerie.map(lien)}
        <Titre>Mon compte</Titre>
        {compte.map(lien)}
        <Titre>Bientôt</Titre>
        {BIENTOT.map((b) => (
          <span key={b} className="px-3 py-2 text-sm text-attenue">
            {b}
          </span>
        ))}
        <p className="mt-4 rounded-2xl bg-info-doux p-3.5 text-[13px] leading-snug text-info">
          Aucun paiement sur re2t.fr. Les dons passent par la plateforme de dons et sont importés ici.
        </p>
      </nav>
    </>
  );
}
