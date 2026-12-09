// Décors de la proposition B : papillons, halos, traînées pointillées, étoiles.
// Tous décoratifs (aria-hidden), animations coupées si « réduire les animations ».
import type { CSSProperties } from "react";

type Teinte = { aile: string; trait: string };
export const TEINTES = {
  violet: { aile: "#EADCFD", trait: "#6D3BE8" },
  turquoise: { aile: "#CFF3EE", trait: "#0E7C70" },
  rose: { aile: "#FFD9E6", trait: "#D92E68" },
  violetNuit: { aile: "rgba(185,140,245,.10)", trait: "#B98CF5" },
  turquoiseNuit: { aile: "rgba(25,184,166,.15)", trait: "#19B8A6" },
} satisfies Record<string, Teinte>;

function Aile({ t }: { t: Teinte }) {
  return (
    <g>
      <path d="M50 37C45 15 22 2 10 9C0 16 5 36 21 41C33 44 44 42 50 40Z" fill={t.aile} />
      <path d="M50 44C40 45 25 50 21 61C17 73 30 79 38 71C45 64 48 54 50 47Z" fill={t.aile} />
      <g fill="none" stroke={t.trait} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M50 37C45 15 22 2 10 9C0 16 5 36 21 41C33 44 44 42 50 40" />
        <path d="M50 44C40 45 25 50 21 61C17 73 30 79 38 71C45 64 48 54 50 47" />
        <path d="M46 35C40 24 28 14 17 15" opacity=".5" />
        <circle cx="22" cy="24" r="3.5" opacity=".5" />
        <path d="M45 47C37 51 30 57 27 64" opacity=".55" />
      </g>
    </g>
  );
}

export function Papillon({
  teinte,
  largeur,
  vol = "a",
  battement = 0.42,
  rotation = 0,
  opacite = 1,
  style,
  className = "",
}: {
  teinte: Teinte;
  largeur: number;
  vol?: "a" | "b";
  battement?: number;
  rotation?: number;
  opacite?: number;
  style: CSSProperties;
  /** Classes en plus, par exemple `hidden sm:block` pour ne pas l'afficher sur téléphone. */
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute overflow-visible ${vol === "a" ? "pap-a" : "pap-b"} ${className}`}
      viewBox="0 0 100 80"
      width={largeur}
      height={Math.round(largeur * 0.8)}
      style={{ transform: `rotate(${rotation}deg)`, opacity: opacite, ...style }}
    >
      <g className="ailes" style={{ animationDuration: `${battement}s` }}>
        <Aile t={teinte} />
        <g transform="translate(100 0) scale(-1 1)">
          <Aile t={teinte} />
        </g>
      </g>
      <path d="M50 31V60" fill="none" stroke={teinte.trait} strokeWidth="3" strokeLinecap="round" />
      <g fill="none" stroke={teinte.trait} strokeWidth="1.8" strokeLinecap="round">
        <path d="M50 32C47 22 42 15 36 13" />
        <path d="M50 32C53 22 58 15 64 13" />
      </g>
      <circle cx="36" cy="13" r="2.4" fill={teinte.trait} />
      <circle cx="64" cy="13" r="2.4" fill={teinte.trait} />
    </svg>
  );
}

export function Halo({ couleur, force, taille, style }: { couleur: string; force: number; taille: number; style: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      className="halo pointer-events-none absolute -z-10 rounded-full"
      style={{
        width: taille,
        height: taille,
        background: `radial-gradient(circle, rgba(${couleur},${force}) 0%, rgba(${couleur},${(force * 0.45).toFixed(2)}) 35%, rgba(${couleur},0) 70%)`,
        ...style,
      }}
    />
  );
}

export const RVB = { lilas: "185,140,245", turquoise: "25,184,166", rose: "255,143,181", violet: "109,59,232", framboise: "217,46,104" };

export function Trainee({ d, couleur, vb, largeur, hauteur, opacite = 0.55, style, className = "" }: { d: string; couleur: string; vb: string; largeur: number; hauteur: number; opacite?: number; style: CSSProperties; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox={vb} width={largeur} height={hauteur} preserveAspectRatio="none" className={`pointer-events-none absolute ${className}`} style={{ opacity: opacite, ...style }}>
      <path d={d} fill="none" stroke={couleur} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 10" className="trainee" />
    </svg>
  );
}

export function Etoile({ couleur, taille, style, className = "" }: { couleur: string; taille: number; style: CSSProperties; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={taille} height={taille} className={`scintille pointer-events-none absolute ${className}`} style={style}>
      <path d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z" fill={couleur} />
    </svg>
  );
}

export function Souligne({ couleur, largeur = 240 }: { couleur: string; largeur?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 18" width={largeur} height="18" className="block">
      <path d="M4 12C40 4 70 16 110 9S190 4 236 10" fill="none" stroke={couleur} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
