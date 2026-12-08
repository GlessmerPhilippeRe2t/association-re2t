import "server-only";
import { cookies } from "next/headers";

/** Cookie de session : httpOnly, jamais lisible par le navigateur. Il contient le jeton opaque de l'API. */
export const COOKIE_SESSION = "re2t_session";

/** L'API n'est appelée que par le serveur du site (même machine), jamais par le navigateur. */
const API_URL = process.env.API_URL ?? "http://127.0.0.1:3100/v1";

export class ErreurApi extends Error {
  constructor(
    readonly statut: number,
    message: string,
    readonly code?: string,
    readonly champs: { path: string; message: string }[] = [],
  ) {
    super(message);
  }
}

type Options = { methode?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; corps?: unknown; jeton?: string };

/** Appel à l'API RE2T avec le jeton de session du cookie. Lève ErreurApi avec le message (en français) de l'API. */
export async function appelApi<T>(chemin: string, { methode = "GET", corps, jeton }: Options = {}): Promise<T> {
  const j = jeton ?? (await cookies()).get(COOKIE_SESSION)?.value;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${chemin}`, {
      method: methode,
      headers: {
        ...(corps !== undefined ? { "content-type": "application/json" } : {}),
        ...(j ? { authorization: `Bearer ${j}` } : {}),
      },
      body: corps !== undefined ? JSON.stringify(corps) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ErreurApi(503, "Le service est momentanément indisponible. Réessayez dans un instant.");
  }
  if (res.status === 204) return undefined as T;
  const donnees: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const d = (donnees ?? {}) as { message?: unknown; code?: string; errors?: { path: string; message: string }[] };
    const message = Array.isArray(d.message) ? d.message.join(" ") : typeof d.message === "string" ? d.message : "Une erreur est survenue.";
    throw new ErreurApi(res.status, message, d.code, d.errors);
  }
  return donnees as T;
}

/** Message à montrer pour une erreur d'action : celui de l'API, ou un message générique. */
export function messageErreur(err: unknown): string {
  if (err instanceof ErreurApi) {
    if (err.champs.length) return err.champs.map((c) => c.message).join(" ");
    return err.message;
  }
  throw err;
}
