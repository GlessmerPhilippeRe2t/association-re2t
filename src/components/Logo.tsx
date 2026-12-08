import Image from "next/image";
import Link from "next/link";

export function Logo({ sousTitre, href = "/" }: { sousTitre: string; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 text-encre no-underline">
      <Image src="/logo-re2t.png" alt="" width={45} height={44} priority />
      <span className="flex flex-col leading-tight">
        <span className="text-[17px] font-bold">RE2T Association</span>
        <span className="text-xs text-attenue">{sousTitre}</span>
      </span>
    </Link>
  );
}
