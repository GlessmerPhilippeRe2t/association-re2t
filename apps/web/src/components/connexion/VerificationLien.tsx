"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { verifierLien } from "@/lib/actions/connexion";

/**
 * Le jeton arrive dans l'ancre de l'adresse (#jeton=…) : le navigateur ne l'envoie jamais au serveur web,
 * il n'apparaît donc ni dans les journaux ni dans le Referer. On le lit ici, on l'efface de l'adresse,
 * puis on l'échange contre une session.
 */
export function VerificationLien() {
  const [erreur, setErreur] = useState<string | null>(null);
  const lance = useRef(false);

  useEffect(() => {
    if (lance.current) return;
    lance.current = true;
    const jeton = new URLSearchParams(window.location.hash.slice(1)).get("jeton");
    window.history.replaceState(null, "", window.location.pathname);
    // En cas de succès, l'action redirige vers l'étape suivante ; sinon elle renvoie l'erreur à afficher.
    const verification = jeton
      ? verifierLien(jeton)
      : Promise.resolve({ erreur: "Ce lien est incomplet. Copiez-le en entier depuis l'e-mail, ou demandez-en un nouveau." });
    void verification.then((r) => {
      if (r?.erreur) setErreur(r.erreur);
    });
  }, []);

  if (!erreur) {
    return (
      <p role="status" className="text-texte-2">
        Vérification du lien…
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <p role="alert" className="rounded-xl bg-erreur-doux px-3.5 py-2.5 text-sm text-erreur">
        {erreur}
      </p>
      <Link href="/espace/connexion" className="btn-primaire">
        Demander un nouveau lien
      </Link>
    </div>
  );
}
