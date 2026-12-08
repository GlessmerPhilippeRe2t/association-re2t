import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function ConnexionLayout({ children }: LayoutProps<"/espace/connexion">) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-10">
      <Logo href="/" sousTitre="re2t.fr/espace · accès réservé" />
      <main id="contenu" className="carte w-full max-w-md p-6 md:p-8">
        {children}
      </main>
      <Link href="/" className="text-sm text-texte-2 underline">
        Retour au site de l&apos;association
      </Link>
    </div>
  );
}
