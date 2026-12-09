import { Atkinson_Hyperlegible, Bricolage_Grotesque } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { EnTeteSite } from "@/components/EnTeteSite";
import { MesureAudience } from "@/components/MesureAudience";
import { Halo, Papillon, RVB, TEINTES } from "@/components/Deco";
import { ASSOCIATION } from "@/lib/association";

// Proposition B : Atkinson Hyperlegible (texte, pensée pour la lisibilité) + Bricolage Grotesque (titres).
const texte = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-texte" });
const titre = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-titre" });

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${texte.variable} ${titre.variable} site-b flex min-h-full flex-1 flex-col overflow-x-clip`}>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">
        Aller au contenu
      </a>
      <EnTeteSite />
      <MesureAudience />
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <footer className="relative isolate overflow-hidden bg-nuit text-[#D8CDF2]">
        <Halo couleur={RVB.violet} force={0.55} taille={560} style={{ right: -160, top: -280 }} />
        <Halo couleur={RVB.turquoise} force={0.3} taille={380} style={{ left: "30%", bottom: -260 }} />
        <Papillon teinte={TEINTES.violetNuit} largeur={70} vol="b" battement={0.38} rotation={12} opacite={0.6} style={{ right: "6%", top: 6 }} />
        <Papillon teinte={TEINTES.turquoiseNuit} largeur={36} battement={0.46} rotation={-20} opacite={0.7} style={{ left: "46%", bottom: 14 }} />
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-8 px-5 pt-12 pb-7 sm:gap-10 sm:px-7 sm:pt-16">
          <div className="flex flex-[1_1_300px] flex-col gap-3.5">
            <Image src="/logo-re2t-clair.png" alt="RE2T" width={98} height={96} />
            <span className="font-bold text-white">Association loi 1901 reconnue d&apos;intérêt général</span>
            <span className="leading-relaxed">Créer du lien, partager des ressources, avancer ensemble.</span>
          </div>
          <div className="flex flex-[1_1_170px] flex-col gap-2.5">
            <strong className="text-white">L&apos;association</strong>
            <a href="#statuts" className="text-[#D8CDF2]">Statuts et rescrit fiscal</a>
            <a href="#rapports" className="text-[#D8CDF2]">Rapports d&apos;activité</a>
            <a href="#partenaires" className="text-[#D8CDF2]">Partenaires</a>
            <Link href="/espace/tresorerie" className="text-[#D8CDF2]">Espace du bureau</Link>
          </div>
          <div className="flex flex-[1_1_170px] flex-col gap-2.5">
            <strong className="text-white">Le projet re2t.eu</strong>
            <a href="https://re2t.eu" className="text-[#D8CDF2]">Rett Family</a>
            <a href="https://re2t.eu" className="text-[#D8CDF2]">Seconde Vie</a>
            <a href="https://re2t.eu" className="text-[#D8CDF2]">Comprendre</a>
          </div>
          <div className="flex flex-[1_1_170px] flex-col gap-2.5">
            <strong className="text-white">Contact</strong>
            <a href={`mailto:${ASSOCIATION.email}`} className="text-[#D8CDF2] underline underline-offset-4">
              {ASSOCIATION.email}
            </a>
            <address className="leading-relaxed not-italic">
              Siège social
              <br />
              {ASSOCIATION.siege.rue}
              <br />
              {ASSOCIATION.siege.codePostal} {ASSOCIATION.siege.ville}
            </address>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-3 border-t border-[#3A2466] px-5 pt-5 pb-8 sm:px-7 text-[15px]">
          <span>
            © 2026 {ASSOCIATION.nom}, fondée en {ASSOCIATION.creation} · RNA {ASSOCIATION.rna} · SIREN {ASSOCIATION.siren}
          </span>
          <Link href="/mentions-legales" className="text-[#D8CDF2] underline underline-offset-4">
            Mentions légales et données personnelles
          </Link>
        </div>
      </footer>
    </div>
  );
}
