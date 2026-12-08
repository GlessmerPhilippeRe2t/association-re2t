"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Diapo = { tag: string; titre: [string, string]; texte: string; cta: { label: string; href: string }; photo: string };

const DIAPOS: Diapo[] = [
  {
    tag: "01 · Tisser des liens",
    titre: ["Elle ne parle pas avec des mots.", "Elle parle avec ses yeux."],
    texte: "Derrière chaque enfant en situation de handicap, il y a une famille qui se bat chaque jour. RE2T relie les familles au public pour qu'aucune ne reste seule.",
    cta: { label: "Découvrir le projet re2t.eu", href: "https://re2t.eu" },
    photo: "Une maman et sa fille, joue contre joue. Lumière naturelle, regard vers l'objectif.",
  },
  {
    tag: "02 · Financer le matériel",
    titre: ["Quand les aides s'arrêtent,", "on comble l'écart ensemble."],
    texte: "Fauteuil, véhicule PMR, commande oculaire, logement adapté : l'association aide à financer le reste à charge, avec reçu fiscal pour les donateurs.",
    cta: { label: "Déposer une demande", href: "#financer" },
    photo: "Un enfant découvre son nouveau fauteuil, sourire aux lèvres.",
  },
  {
    tag: "03 · Applications et jeux",
    titre: ["Des outils pour", "se comprendre et jouer."],
    texte: "Communication alternative, jeux adaptés, échange de matériel avec Seconde Vie : des outils pensés avec les familles, gratuits.",
    cta: { label: "Découvrir nos outils", href: "#missions" },
    photo: "Un enfant pointe du regard une image sur une tablette.",
  },
  {
    tag: "04 · Sensibiliser",
    titre: ["Une place PMR,", "ce n'est jamais « juste deux minutes »."],
    texte: "Handicap, polyhandicap, accessibilité, incivilités : nous intervenons dans les écoles, les entreprises et les collectivités.",
    cta: { label: "Demander une intervention", href: "#sensibiliser" },
    photo: "Un parent sort un fauteuil d'un véhicule sur une place réservée.",
  },
  {
    tag: "05 · Sans frontières",
    titre: ["Le handicap n'a pas de frontières.", "La solidarité non plus."],
    texte: "Un projet multilingue, ouvert aux familles de tous les pays d'Europe et au-delà.",
    cta: { label: "Découvrir le projet re2t.eu", href: "https://re2t.eu" },
    photo: "Des mains de familles de plusieurs pays réunies en cercle.",
  },
];

export function HeroCarousel() {
  const [i, setI] = useState(0);
  const pause = useRef(false);
  const n = DIAPOS.length;

  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduit) return;
    const t = setInterval(() => {
      if (!pause.current) setI((k) => (k + 1) % n);
    }, 6000);
    return () => clearInterval(t);
  }, [n]);

  const aller = (k: number) => {
    pause.current = true;
    setI((k + n) % n);
  };
  const d = DIAPOS[i];

  return (
    <section aria-roledescription="carrousel" aria-label="Les services de l'association" className="mx-auto w-full max-w-6xl px-5 pt-10 pb-6 md:px-8">
      <div className="carte grid items-center gap-8 p-6 md:grid-cols-2 md:p-10" aria-live="polite">
        <div className="flex flex-col gap-5">
          <span className="text-sm font-semibold text-rose-texte">{d.tag}</span>
          <h1 className="text-3xl leading-tight font-bold tracking-tight md:text-5xl">
            {d.titre[0]}
            <br />
            <span className="text-violet">{d.titre[1]}</span>
          </h1>
          <p className="text-lg leading-relaxed text-texte-2">{d.texte}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={d.cta.href} className="btn-primaire">
              {d.cta.label}
            </Link>
            <Link href="#don" className="btn-don">
              Faire un don
            </Link>
          </div>
        </div>
        <div
          role="img"
          aria-label={`Photo : ${d.photo}`}
          className="flex aspect-[4/3] items-end rounded-2xl bg-[linear-gradient(135deg,#6d3be8_0%,#7c59ff_52%,#ec3f7a_100%)] p-5 text-sm text-white/90"
        >
          Photo {i + 1} · {d.photo}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <button type="button" onClick={() => aller(i - 1)} className="btn-secondaire h-11 w-11 px-0" aria-label="Diapositive précédente">
          ‹
        </button>
        <div className="flex items-center gap-2">
          {DIAPOS.map((_, k) => (
            <button
              key={k}
              type="button"
              onClick={() => aller(k)}
              aria-label={`Aller à la diapositive ${k + 1}`}
              aria-current={k === i}
              className={`h-2 rounded-full transition-all ${k === i ? "w-8 bg-rose" : "w-2 bg-violet-clair"}`}
            />
          ))}
        </div>
        <span className="text-sm text-attenue tabular-nums">
          {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <button type="button" onClick={() => aller(i + 1)} className="btn-secondaire h-11 w-11 px-0" aria-label="Diapositive suivante">
          ›
        </button>
      </div>
    </section>
  );
}
