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
    <nav aria-label="Menu de l'espace" className="flex flex-col gap-1">
      <Titre>Trésorerie</Titre>
      {TRESORERIE.filter((l) => permissions.includes(l.permission)).map(lien)}
      <Titre>Mon compte</Titre>
      {COMPTE.filter((l) => !l.permission || permissions.includes(l.permission)).map(lien)}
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
  );
}
