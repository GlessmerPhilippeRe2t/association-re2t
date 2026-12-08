import Link from "next/link";

export function Logo({ sousTitre, href = "/" }: { sousTitre: string; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 text-encre no-underline">
      <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet text-xs font-bold tracking-tight text-white">
        RE2T
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[17px] font-bold">RE2T Association</span>
        <span className="text-xs text-attenue">{sousTitre}</span>
      </span>
    </Link>
  );
}
