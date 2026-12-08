import Link from "next/link";
import { Logo } from "@/components/Logo";

const MENU = [
  { href: "/#association", label: "L'association" },
  { href: "/#missions", label: "Nos missions" },
  { href: "/#financer", label: "Financer du matériel" },
  { href: "/#sensibiliser", label: "Sensibiliser" },
  { href: "https://re2t.eu", label: "Le projet re2t.eu" },
];

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">
        Aller au contenu
      </a>
      <header className="sticky top-0 z-40 border-b border-bordure bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3 md:px-8">
          <Logo sousTitre="Association loi 1901 · intérêt général" />
          <nav aria-label="Menu principal" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {MENU.map((m) => (
              <Link key={m.href} href={m.href} className="text-texte-2 hover:text-violet">
                {m.label}
              </Link>
            ))}
            <Link href="/#don" className="btn-don">
              Faire un don
            </Link>
          </nav>
        </div>
      </header>
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <footer className="mt-16 bg-pied text-violet-doux">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-4 md:px-8">
          <div className="flex flex-col gap-2">
            <span className="text-lg font-bold text-white">RE2T Association</span>
            <span className="text-sm">Créer du lien, partager des ressources, avancer ensemble.</span>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-white">L&apos;association</span>
            <Link href="/#association">Statuts et rescrit fiscal</Link>
            <Link href="/#association">L&apos;équipe</Link>
            <Link href="/#association">Partenaires</Link>
            <Link href="/espace/tresorerie">Espace membres du bureau</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-white">Le projet re2t.eu</span>
            <a href="https://re2t.eu">Rett Family</a>
            <a href="https://re2t.eu">Seconde Vie</a>
            <a href="https://re2t.eu">Comprendre</a>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-white">Contact</span>
            <span>[EMAIL DE CONTACT]</span>
            <span>[ADRESSE DU SIÈGE]</span>
          </div>
        </div>
        <div className="border-t border-white/10 px-5 py-4 text-center text-xs">
          © 2026 RE2T, association loi 1901 d&apos;intérêt général · re2t.fr · Mentions légales · Accessibilité
        </div>
      </footer>
    </>
  );
}
