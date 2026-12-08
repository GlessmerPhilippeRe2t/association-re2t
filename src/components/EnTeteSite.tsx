"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const LANGUES = [
  { code: "fr", nom: "Français" },
  { code: "en", nom: "English" },
  { code: "de", nom: "Deutsch" },
  { code: "it", nom: "Italiano" },
  { code: "es", nom: "Español" },
] as const;
type Code = (typeof LANGUES)[number]["code"];

function Drapeau({ code, l = 22, h = 15 }: { code: Code; l?: number; h?: number }) {
  return (
    <svg aria-hidden="true" width={l} height={h} viewBox="0 0 60 40" preserveAspectRatio="none" className="block flex-none rounded-[3px]">
      {code === "fr" && (<><rect width="20" height="40" fill="#0055A4" /><rect x="20" width="20" height="40" fill="#FFFFFF" /><rect x="40" width="20" height="40" fill="#EF4135" /></>)}
      {code === "en" && (<><rect width="60" height="40" fill="#012169" /><path d="M0 0L60 40M60 0L0 40" stroke="#FFFFFF" strokeWidth="8" /><path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3" /><path d="M30 0V40M0 20H60" stroke="#FFFFFF" strokeWidth="12" /><path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7" /></>)}
      {code === "de" && (<><rect width="60" height="13.4" fill="#000000" /><rect y="13.3" width="60" height="13.4" fill="#DD0000" /><rect y="26.6" width="60" height="13.4" fill="#FFCE00" /></>)}
      {code === "it" && (<><rect width="20" height="40" fill="#009246" /><rect x="20" width="20" height="40" fill="#FFFFFF" /><rect x="40" width="20" height="40" fill="#CE2B37" /></>)}
      {code === "es" && (<><rect width="60" height="40" fill="#AA151B" /><rect y="10" width="60" height="20" fill="#F1BF00" /></>)}
    </svg>
  );
}

const MENU = [
  { href: "/#services", label: "Nos services" },
  { href: "/#materiel", label: "Financer du matériel" },
  { href: "/#sensibiliser", label: "Sensibiliser" },
  { href: "/#benevole", label: "Devenir bénévole" },
];

export function EnTeteSite() {
  const [defile, setDefile] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const [langue, setLangue] = useState<Code>("fr");
  const boite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const surDefile = () => setDefile(window.scrollY > 400);
    surDefile();
    window.addEventListener("scroll", surDefile, { passive: true });
    return () => window.removeEventListener("scroll", surDefile);
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e: MouseEvent) => {
      if (boite.current && !boite.current.contains(e.target as Node)) setOuvert(false);
    };
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    document.addEventListener("mousedown", fermer);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("mousedown", fermer);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E3DAF7] bg-white transition-shadow" style={{ boxShadow: defile ? "0 4px 18px rgba(36,16,63,.08)" : "none" }}>
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-7 py-2.5">
          <Link href="/" aria-label="RE2T, accueil" className="flex flex-none">
            <Image src="/logo-re2t.png" alt="RE2T" width={55} height={54} priority />
          </Link>
          <nav aria-label="Navigation principale" className="flex flex-wrap items-center gap-1 text-base whitespace-nowrap">
            {MENU.map((m) => (
              <Link key={m.href} href={m.href} className="px-3 py-2.5 font-bold text-nuit no-underline hover:text-violet-fonce">
                {m.label}
              </Link>
            ))}
            <a href="https://re2t.eu" className="px-3 py-2.5 font-bold text-nuit underline decoration-[#19B8A6] decoration-2 underline-offset-[5px]">
              Le projet re2t.eu
            </a>
            <div ref={boite} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={ouvert}
                aria-label="Langue du site"
                onClick={() => setOuvert((o) => !o)}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-[#E3DAF7] bg-white px-3 py-2 text-[15px] font-bold text-nuit"
              >
                <Drapeau code={langue} />
                <span>{langue.toUpperCase()}</span>
              </button>
              {ouvert && (
                <ul role="listbox" aria-label="Choisir la langue" className="absolute top-[52px] right-0 z-20 m-0 w-[190px] list-none rounded-[14px] border border-[#E3DAF7] bg-white p-1.5 shadow-[0_14px_34px_rgba(36,16,63,.16)]">
                  {LANGUES.map((l) => (
                    <li key={l.code} role="option" aria-selected={langue === l.code}>
                      <button
                        type="button"
                        lang={l.code}
                        onClick={() => {
                          setLangue(l.code);
                          setOuvert(false);
                        }}
                        className={`flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-base text-nuit ${langue === l.code ? "bg-[#EDE6FC]" : "hover:bg-[#F4F0FD]"}`}
                      >
                        <Drapeau code={l.code} l={24} h={16} />
                        {l.nom}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <Link href="/#don" className="ml-1.5 rounded-xl bg-rose-texte px-5 py-3 font-bold text-white no-underline hover:bg-[#b8235a]">
              Faire un don
            </Link>
          </nav>
        </div>
      </header>
      {defile && (
        <button
          type="button"
          aria-label="Revenir en haut de la page"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed right-7 bottom-7 z-40 flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-[#19B8A6] bg-nuit text-white"
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
        </button>
      )}
    </>
  );
}
