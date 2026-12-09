"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Etoile, Halo, Papillon, RVB, TEINTES, Trainee } from "@/components/Deco";

type Diapo = {
  sur: string;
  titre: string;
  texte: string;
  /** Précision affichée en plus petit sous le texte. */
  note?: string;
  cta: { label: string; href: string };
  /** Texte alternatif de la photo (ou description de la photo à venir). */
  photo: string;
  /** Photo carrée dans public/accueil ; sans elle, un encart indique la photo prévue. */
  image?: string;
};

const DIAPOS: Diapo[] = [
  {
    sur: "Créer du lien",
    titre: "Personne ne devrait affronter le handicap seul.",
    texte: "Nous relions les familles au public, aux associations et aux bénévoles, en France et partout en Europe.",
    cta: { label: "Découvrir le projet re2t.eu", href: "https://re2t.eu" },
    photo: "Une maman et sa fille en fauteuil roulant, joue contre joue, dans un jardin.",
    image: "/accueil/mere-fille.webp",
  },
  {
    sur: "Financer le matériel",
    titre: "Trois ans pour accéder à l’étage, c’est trop long.",
    texte: "Quand les aides publiques ne couvrent pas tout, RE2T vous propose de créer ensemble une cagnotte pour le matériel dont vous avez besoin. Nous la relayons auprès de notre communauté pour vous aider à réunir la somme qui reste à votre charge.",
    note: "Pour les dons éligibles versés à l’association, RE2T délivre un reçu fiscal.",
    cta: { label: "Voir comment ça marche", href: "#materiel" },
    photo: "Une jeune femme, installée dans un lève-personne, monte à l’étage de sa maison sur une plateforme élévatrice.",
    image: "/accueil/plateforme-elevatrice.webp",
  },
  {
    sur: "Applications et jeux",
    titre: "Un regard suffit pour dire oui.",
    texte: "Communication alternative, jeux adaptés, échange de matériel : des outils gratuits, conçus avec les familles.",
    cta: { label: "Découvrir nos outils", href: "#services" },
    photo: "Une jeune fille en fauteuil roulant choisit « oui » du regard sur la tablette fixée devant elle.",
    image: "/accueil/regard-oui.webp",
  },
  {
    sur: "Sensibiliser",
    titre: "Deux minutes sur une place PMR, c'est une sortie annulée.",
    texte: "Nous intervenons dans les écoles, les entreprises et les mairies pour parler handicap, polyhandicap et accessibilité.",
    cta: { label: "Demander une intervention", href: "#sensibiliser" },
    photo: "Un père pousse sa fille en fauteuil roulant sur la rampe de leur véhicule, garé sur une place PMR.",
    image: "/accueil/place-pmr.webp",
  },
  {
    sur: "Sans frontières",
    titre: "La solidarité se traduit dans toutes les langues.",
    texte: "Un projet ouvert aux familles de tous les pays, en français, anglais, allemand, italien et espagnol, car pour nous le syndrome de Rett n’a pas de frontières.",
    cta: { label: "Choisir sa langue sur re2t.eu", href: "https://re2t.eu" },
    photo: "Des mains de tous âges et de toutes origines posées les unes sur les autres, entourées de « Bonjour », « Hello », « Hallo », « Ciao » et « Hola ».",
    image: "/accueil/mains-langues.webp",
  },
];

const DUREE = 7000;

export function HeroCarousel() {
  const [i, setI] = useState(0);
  // Dès que la personne choisit une diapo (flèche, point, balayage), le défilement automatique s'arrête.
  const [pause, setPause] = useState(false);
  const n = DIAPOS.length;

  // Un minuteur par diapo : la barre de progression (DUREE) et le changement de diapo partent ensemble.
  useEffect(() => {
    if (pause || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((k) => (k + 1) % n), DUREE);
    return () => clearTimeout(t);
  }, [i, pause, n]);

  const aller = (k: number) => {
    setPause(true);
    setI((k + n) % n);
  };
  const d = DIAPOS[i];

  // Balayage au doigt : gauche = diapo suivante, droite = précédente. Seul un geste surtout horizontal
  // (au moins 50 px) compte, pour ne pas gêner le défilement vertical de la page.
  const depart = useRef<{ x: number; y: number } | null>(null);
  const surDebutToucher = (e: React.TouchEvent) => {
    const t = e.touches[0];
    depart.current = { x: t.clientX, y: t.clientY };
  };
  const surFinToucher = (e: React.TouchEvent) => {
    if (!depart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - depart.current.x;
    const dy = t.clientY - depart.current.y;
    depart.current = null;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) aller(dx < 0 ? i + 1 : i - 1);
  };

  return (
    <section aria-roledescription="carrousel" aria-label="Nos services" onTouchStart={surDebutToucher} onTouchEnd={surFinToucher} className="relative isolate touch-pan-y overflow-hidden">
      <Halo couleur={RVB.lilas} force={0.55} taille={760} style={{ right: -120, top: -140 }} />
      <Halo couleur={RVB.turquoise} force={0.35} taille={520} style={{ right: 260, bottom: -260 }} />
      <Halo couleur={RVB.rose} force={0.3} taille={420} style={{ left: -160, top: -120 }} />
      <Trainee vb="0 0 300 120" largeur={300} hauteur={120} opacite={0.5} couleur="#19B8A6" d="M5 100C60 20 110 110 160 60S250 10 295 40" style={{ left: -40, bottom: 30 }} className="hidden lg:block" />
      <Papillon teinte={TEINTES.violet} largeur={40} vol="b" battement={0.46} rotation={-10} opacite={0.9} style={{ left: 18, bottom: 120 }} className="hidden lg:block" />

      {/* Téléphone : barre de progression en haut du hero, un segment par diapo ; le segment en cours se remplit
          pendant l'affichage de la diapo (plein si le défilement est arrêté). Chaque segment mène à sa diapo. */}
      <div className="flex gap-1.5 px-5 pt-2 sm:px-7 lg:hidden">
        {DIAPOS.map((diapo, k) => (
          <button key={k} type="button" aria-label={`Aller au service ${k + 1} : ${diapo.sur}`} aria-current={k === i} onClick={() => aller(k)} className="flex h-8 flex-1 items-center">
            <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[#C9B8EE]/60">
              {k <= i && (
                <span
                  key={k === i ? `${i}-${pause}` : k}
                  className={`block h-full rounded-full bg-[#19B8A6] ${k === i && !pause ? "remplir" : ""}`}
                  style={k === i && !pause ? { animationDuration: `${DUREE}ms` } : undefined}
                />
              )}
            </span>
          </button>
        ))}
      </div>
      {/* Mobile d'abord : la photo au-dessus du texte sur téléphone, à droite à partir de 1024 px (lg). */}
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-5 pt-0 pb-10 sm:px-7 lg:min-h-[600px] lg:flex-row lg:items-center lg:gap-12 lg:pt-14">
        <div className="flex min-w-0 flex-col gap-5 lg:flex-[999_1_480px] lg:gap-6">
          {/* Toutes les diapos occupent la même case : la hauteur du hero est celle de la plus longue, quelle que soit la diapo affichée. */}
          <div className="grid" aria-live="polite">
            {DIAPOS.map((diapo, k) => {
              const active = k === i;
              const Titre = active ? "h1" : "p";
              return (
                <div key={active ? `active-${i}` : k} aria-hidden={!active} className={`col-start-1 row-start-1 flex flex-col gap-4 lg:gap-[22px] ${active ? "glisse" : "invisible"}`}>
                  <p className="text-base font-bold text-[#0E7C70] lg:text-lg">{diapo.sur}</p>
                  <Titre className="font-titre text-[clamp(34px,5.5vw,64px)] leading-[0.98] font-extrabold tracking-[-0.035em] text-pretty">{diapo.titre}</Titre>
                  <p className="max-w-[54ch] text-lg leading-relaxed text-[#47396A] lg:text-xl">{diapo.texte}</p>
                  {diapo.note && <p className="-mt-2 max-w-[44ch] text-base leading-relaxed text-[#47396A]">{diapo.note}</p>}
                  <a href={diapo.cta.href} tabIndex={active ? undefined : -1} className="rounded-xl bg-nuit px-6 py-4 text-center text-[17px] sm:self-start font-bold text-white no-underline hover:bg-violet-fonce">
                    {diapo.cta.label}
                  </a>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2.5 lg:pt-3">
            <button type="button" aria-label="Service précédent" onClick={() => aller(i - 1)} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-nuit text-nuit hover:bg-[#EDE6FC]">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button type="button" aria-label="Service suivant" onClick={() => aller(i + 1)} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-nuit bg-nuit text-white hover:bg-violet-fonce">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
            </button>
            <div className="hidden pl-2 lg:flex">
              {DIAPOS.map((_, k) => (
                <button key={k} type="button" aria-label={`Aller au service ${k + 1}`} aria-current={k === i} onClick={() => aller(k)} className="flex h-11 w-9 items-center justify-center">
                  <span className={`block h-1.5 rounded-full transition-all ${k === i ? "w-7 bg-[#19B8A6]" : "w-2.5 bg-[#C9B8EE]"}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative order-first flex justify-center py-[7vw] lg:order-none lg:flex-[1_1_400px] lg:py-0">
          <Trainee vb="0 0 260 200" largeur={260} hauteur={200} couleur="#6D3BE8" d="M10 190C40 120 120 150 150 90S230 40 250 10" style={{ right: 30, top: -10 }} className="hidden lg:block" />
          <Papillon teinte={TEINTES.violet} largeur={120} battement={0.42} rotation={14} style={{ right: -6, top: -54 }} className="hidden lg:block" />
          <Papillon teinte={TEINTES.violet} largeur={56} battement={0.42} rotation={14} style={{ right: "4%", top: 0 }} className="lg:hidden" />
          <Papillon teinte={TEINTES.turquoise} largeur={58} vol="b" battement={0.5} rotation={-18} style={{ left: 0, bottom: 30 }} />
          <Papillon teinte={TEINTES.rose} largeur={34} battement={0.34} rotation={22} style={{ right: 70, bottom: -6 }} />
          <Etoile couleur="#19B8A6" taille={22} style={{ left: 40, top: 30 }} />
          <Etoile couleur="#D92E68" taille={14} style={{ right: 160, top: 120 }} className="hidden lg:block" />
          <Etoile couleur="#B98CF5" taille={16} style={{ left: 70, bottom: 140 }} />
          <svg
            aria-hidden="true"
            viewBox="0 0 520 520"
            className="pointer-events-none absolute top-1/2 left-1/2 z-[1] h-[min(540px,76vw)] w-[min(540px,76vw)] transition-transform duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)]"
            style={{ transform: `translate(-50%, -50%) rotate(${i * 72}deg)` }}
          >
            <defs>
              <linearGradient id="arcB" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#B98CF5" />
                <stop offset="1" stopColor="#19B8A6" />
              </linearGradient>
            </defs>
            <path d="M39 340 A235 235 0 1 1 340 481" fill="none" stroke="url(#arcB)" strokeWidth="12" strokeLinecap="round" />
          </svg>
          {d.image ? (
            <div key={i} className="glisse relative aspect-square w-[min(440px,62vw)] overflow-hidden rounded-full bg-[#E6DDFB]">
              <Image src={d.image} alt={d.photo} fill sizes="(max-width: 710px) 62vw, 440px" className="object-cover" preload={i === 0} />
            </div>
          ) : (
          <div
            key={i}
            role="img"
            aria-label={d.photo}
            className="glisse relative flex aspect-square w-[min(440px,62vw)] flex-col items-center justify-center gap-3 rounded-full bg-[#E6DDFB] p-16 text-center"
          >
            <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6D3BE8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
              <circle cx="12" cy="13.5" r="3.5" />
            </svg>
            <span className="text-[17px] leading-normal text-[#47396A]">{d.photo}</span>
          </div>
          )}
        </div>
      </div>
    </section>
  );
}
