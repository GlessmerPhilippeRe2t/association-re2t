import { type NextRequest, NextResponse } from "next/server";

/**
 * Vérification préalable (optimiste) de l'espace : sans cookie de session, redirection HTTP immédiate
 * vers la connexion, avant tout rendu. Le cookie n'est pas vérifié ici : les pages (exigerConnexion)
 * et surtout l'API le contrôlent à chaque requête.
 */
export function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/espace/connexion")) return NextResponse.next();
  if (req.cookies.has("re2t_session")) return NextResponse.next();
  return NextResponse.redirect(new URL("/espace/connexion", req.url));
}

export const config = { matcher: ["/espace", "/espace/:path*"] };
