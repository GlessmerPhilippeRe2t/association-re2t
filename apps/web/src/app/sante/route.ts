import { connection } from "next/server";

/**
 * Santé du site et de l'API (vérifiée après chaque déploiement).
 * L'API n'est pas publiée sur Internet : le site relaie son état (/health/ready, qui interroge la base).
 */
export async function GET(): Promise<Response> {
  await connection();
  const api = new URL("/health/ready", process.env.API_URL ?? "http://127.0.0.1:3100/v1");
  let etatApi = "erreur";
  try {
    const res = await fetch(api, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (res.ok) etatApi = "ok";
  } catch {
    // API injoignable : signalée ci-dessous.
  }
  const ok = etatApi === "ok";
  return Response.json({ statut: ok ? "ok" : "erreur", site: "ok", api: etatApi }, { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } });
}
