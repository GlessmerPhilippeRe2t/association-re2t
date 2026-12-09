import Link from "next/link";
import { EspaceNav } from "@/components/EspaceNav";
import { Logo } from "@/components/Logo";
import { deconnecter } from "@/lib/actions/connexion";
import { exigerConnexion } from "@/lib/session";

// L'espace se lit à chaque requête (session, droits) : pas de navigation instantanée à valider.
export const instant = false;

// Accès réservé (D-015) : session ouverte par lien e-mail ou mot de passe, puis code de l'appli d'authentification.
// L'API vérifie aussi chaque requête ; cette vérification sert à renvoyer vers la bonne étape de connexion.
export default async function EspaceProtegeLayout({ children }: LayoutProps<"/espace">) {
  const profil = await exigerConnexion();
  const initiale = (profil.prenom[0] ?? "?").toUpperCase();
  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Aller au contenu
      </a>
      {/* Mobile d'abord : sur téléphone, logo + avatar + déconnexion, l'exercice sur sa propre ligne ; tout en une ligne à partir de 768 px. */}
      <header className="border-b border-bordure bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-5 md:px-7 md:py-3">
          <Logo href="/espace/tresorerie" sousTitre="re2t.fr/espace · accès réservé" />
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <label className="order-last flex w-full items-center gap-2 text-[13px] text-texte-2 md:order-none md:w-auto">
              Exercice
              <select className="champ min-h-11 flex-1 rounded-full md:min-h-0 md:w-auto md:flex-none" defaultValue="2026">
                <option value="2026">2026 (1er janv. – 31 déc.)</option>
                <option value="2025">2025 (clos)</option>
              </select>
            </label>
            <span className="hidden rounded-full bg-succes-doux px-2.5 py-1.5 text-xs font-semibold text-succes lg:inline">Double authentification active</span>
            <Link
              href="/espace/profil"
              aria-label={`Mon profil : ${profil.prenom} ${profil.nom}, ${profil.libelleRole}`}
              className="flex min-h-11 items-center gap-2.5 rounded-full p-1 text-encre hover:bg-violet-doux md:pr-3"
            >
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-doux text-sm font-bold text-rose-texte">
                {initiale}
              </span>
              <span aria-hidden="true" className="hidden flex-col leading-tight md:flex">
                <span className="text-sm font-semibold">
                  {profil.prenom} {profil.nom}
                </span>
                <span className="text-xs text-attenue">{profil.libelleRole}</span>
              </span>
            </Link>
            <form action={deconnecter}>
              <button type="submit" className="btn-secondaire min-h-11 px-3.5 py-2 md:min-h-0 md:px-4">
                Se déconnecter
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-4 sm:px-5 md:flex-row md:gap-6 md:px-7 md:py-6">
        <aside className="min-w-0 md:w-56 md:shrink-0">
          <EspaceNav permissions={profil.permissions} />
        </aside>
        <main id="contenu" className="flex min-w-0 flex-1 flex-col gap-5">
          {children}
        </main>
      </div>
      <footer className="bg-pied px-4 py-4 sm:px-7 text-xs text-violet-doux">
        RE2T Association · re2t.fr ·{" "}
        <Link href="/" className="underline">
          retour au site public
        </Link>
      </footer>
    </>
  );
}
