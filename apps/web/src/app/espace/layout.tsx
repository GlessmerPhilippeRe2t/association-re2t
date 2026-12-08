import type { Metadata } from "next";

export const metadata: Metadata = { title: "Espace de gestion", robots: { index: false, follow: false } };

export default function EspaceLayout({ children }: LayoutProps<"/espace">) {
  return children;
}
