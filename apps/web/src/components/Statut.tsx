import type { Statut as S } from "@/lib/tresorerie";

const STYLES: Record<S, string> = {
  "Validée": "bg-succes-doux text-succes",
  "À valider": "bg-alerte-doux text-alerte",
  "Brouillon": "bg-violet-doux text-violet-fonce",
};

export function Statut({ statut }: { statut: S }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${STYLES[statut]}`}>{statut}</span>;
}
