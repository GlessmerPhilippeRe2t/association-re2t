/**
 * Relais de la mesure d'audience (composant MesureAudience) vers Umami, installé sur le serveur de l'association
 * (service `umami` de docker-compose.coolify.yml, jamais appelé directement par le navigateur).
 * Sans UMAMI_URL ou UMAMI_WEBSITE_ID, ou hors du domaine de production (lib/audience.ts), la visite est ignorée. Umami reçoit l'adresse IP du visiteur dans
 * l'en-tête `x-re2t-client-ip` (CLIENT_IP_HEADER) pour compter les visiteurs uniques et en déduire le pays ;
 * il ne la conserve pas.
 */

import { domaineMesure } from "@/lib/audience";

const TAILLE_MAX = 4096;

type Visite = { url: string; title: string; referrer: string; hostname: string; screen: string; language: string };

const texte = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

function lire(corps: unknown): Visite | null {
  if (!corps || typeof corps !== "object") return null;
  const c = corps as Record<string, unknown>;
  const url = texte(c.url, 500);
  if (!url.startsWith("/")) return null;
  return {
    url,
    title: texte(c.title, 500),
    referrer: /^https?:\/\//.test(texte(c.referrer, 500)) ? texte(c.referrer, 500) : "",
    hostname: texte(c.hostname, 100),
    screen: /^\d{1,5}x\d{1,5}$/.test(texte(c.screen, 11)) ? texte(c.screen, 11) : "",
    language: texte(c.language, 35),
  };
}

const vide = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  const umami = process.env.UMAMI_URL;
  const site = process.env.UMAMI_WEBSITE_ID;
  if (!umami || !site) return vide();
  // Production (re2t.fr) seulement : le proxy transmet le domaine demandé par le navigateur.
  if (!domaineMesure(req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return vide();

  const brut = await req.text();
  if (brut.length > TAILLE_MAX) return new Response(null, { status: 413 });
  let visite: Visite | null = null;
  try {
    visite = lire(JSON.parse(brut));
  } catch {
    // Corps illisible : visite ignorée.
  }
  if (!visite) return new Response(null, { status: 400 });

  // Le proxy de Coolify (Traefik) remplace ces en-têtes par l'adresse réelle du visiteur.
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  try {
    await fetch(`${umami}/api/send`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "user-agent": req.headers.get("user-agent") ?? "",
        ...(ip ? { "x-re2t-client-ip": ip } : {}),
      },
      // Champs vides retirés : Umami refuse par exemple une page d'origine vide.
      body: JSON.stringify({ type: "event", payload: { website: site, ...Object.fromEntries(Object.entries(visite).filter(([, v]) => v)) } }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // Umami indisponible : la visite est perdue, le site n'en souffre pas.
  }
  return vide();
}
