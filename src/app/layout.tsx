import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "RE2T Association", template: "%s · RE2T Association" },
  description:
    "RE2T, association loi 1901 reconnue d'intérêt général : lien entre les familles, financement de matériel adapté, outils et sensibilisation au handicap.",
  metadataBase: new URL("https://re2t.fr"),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
