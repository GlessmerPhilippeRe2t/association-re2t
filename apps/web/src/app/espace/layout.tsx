import type { Metadata } from "next";
import Link from "next/link";
import { EspaceNav } from "@/components/EspaceNav";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Espace trésorerie", robots: { index: false, follow: false } };

// Accès réservé : connexion par le module Identité de l'API (D-012), double authentification obligatoire (D-015).
// La maquette ne branche pas encore l'authentification.
export default function EspaceLayout({ children }: LayoutProps<"/espace">) {
  return (
    <>
      <header className="border-b border-bordure bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 md:px-7">
          <Logo href="/espace/tresorerie" sousTitre="re2t.fr/espace · accès réservé" />
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-[13px] text-texte-2">
              Exercice
              <select className="champ w-auto rounded-full" defaultValue="2026">
                <option value="2026">2026 (1er janv. – 31 déc.)</option>
                <option value="2025">2025 (clos)</option>
              </select>
            </label>
            <span className="rounded-full bg-succes-doux px-2.5 py-1.5 text-xs font-semibold text-succes">Double authentification active</span>
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-doux text-sm font-bold text-rose-texte">
                T
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-semibold">[Prénom Nom]</span>
                <span className="text-xs text-attenue">Trésorier</span>
              </span>
            </div>
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-wrap gap-6 px-5 py-6 md:px-7">
        <aside className="w-full md:w-56 md:shrink-0">
          <EspaceNav />
        </aside>
        <main id="contenu" className="flex min-w-0 flex-1 flex-col gap-5">
          <p className="text-xs text-attenue">Maquette, montants d&apos;exemple</p>
          {children}
        </main>
      </div>
      <footer className="bg-pied px-7 py-4 text-xs text-violet-doux">
        RE2T Association · re2t.fr ·{" "}
        <Link href="/" className="underline">
          retour au site public
        </Link>
      </footer>
    </>
  );
}
