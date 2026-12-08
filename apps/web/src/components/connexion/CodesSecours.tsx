"use client";

/** Codes de secours, montrés une seule fois : à imprimer, télécharger ou noter. */
export function CodesSecours({ codes }: { codes: string[] }) {
  const telecharger = () => {
    const texte = [
      "RE2T · espace de gestion (re2t.fr/espace)",
      "Codes de secours de la double authentification. Chacun ne sert qu'une fois.",
      "",
      ...codes,
      "",
      `Générés le ${new Date().toLocaleDateString("fr-FR")}.`,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([texte], { type: "text/plain;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "re2t-codes-de-secours.txt" });
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-bordure-forte bg-violet-doux p-4">
      <p className="text-sm text-texte-2">
        Si vous perdez votre téléphone, chacun de ces codes remplace <strong>une fois</strong> le code de l&apos;appli. Gardez-les en lieu sûr :
        ils ne seront plus affichés.
      </p>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-base">
        {codes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-secondaire" onClick={telecharger}>
          Télécharger (.txt)
        </button>
        <button type="button" className="btn-secondaire" onClick={() => window.print()}>
          Imprimer
        </button>
      </div>
    </div>
  );
}
