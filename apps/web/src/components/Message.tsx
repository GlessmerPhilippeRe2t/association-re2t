import type { EtatAction } from "@/lib/actions/etat";

/** Message de retour d'un formulaire, annoncé aux lecteurs d'écran. */
export function Message({ etat }: { etat: EtatAction }) {
  return (
    <div aria-live="polite" role="status">
      {etat.erreur && <p className="rounded-xl bg-erreur-doux px-3.5 py-2.5 text-sm text-erreur">{etat.erreur}</p>}
      {etat.ok && etat.message && <p className="rounded-xl bg-succes-doux px-3.5 py-2.5 text-sm text-succes">{etat.message}</p>}
    </div>
  );
}
