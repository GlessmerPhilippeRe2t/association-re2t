"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { domaineMesure } from "@/lib/audience";

/**
 * Mesure d'audience du site public, sans cookie ni script extérieur : à chaque page vue, le navigateur envoie
 * au site lui-même (`/visite`) le chemin, le titre, la page d'origine, la taille d'écran et la langue.
 * Le serveur relaie à Umami, installé sur le serveur de l'association. Rien n'est envoyé si le visiteur
 * a demandé à ne pas être suivi (Do Not Track ou Global Privacy Control). L'espace de gestion n'est pas mesuré.
 */
export function MesureAudience() {
  const chemin = usePathname();

  useEffect(() => {
    // Production (re2t.fr) seulement.
    if (!domaineMesure(location.hostname)) return;
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return;
    // Léger délai : après une navigation interne, le titre de la nouvelle page n'est pas encore en place.
    // L'annulation au démontage évite aussi un double envoi (effets rejoués en développement).
    const minuteur = setTimeout(() => envoyer(chemin), 400);
    return () => clearTimeout(minuteur);
  }, [chemin]);

  return null;
}

function envoyer(chemin: string) {
  const corps = JSON.stringify({
    url: chemin,
    title: document.title,
    // Page d'origine externe (moteur de recherche, réseau social…) ; vide pour une navigation interne.
    referrer:
      document.referrer && !document.referrer.startsWith(location.origin)
        ? document.referrer
        : "",
    hostname: location.hostname,
    screen: `${screen.width}x${screen.height}`,
    language: navigator.language,
  });
  if (!navigator.sendBeacon?.("/visite", corps)) {
    fetch("/visite", { method: "POST", body: corps, keepalive: true }).catch(
      () => {},
    );
  }
}
