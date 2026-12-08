import { MEMBRES, ROLES } from "@/lib/tresorerie";

export const metadata = { title: "Rôles et accès" };

export default function Roles() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rôles et accès</h1>
          <p className="mt-1 text-texte-2">Qui peut voir et faire quoi dans la trésorerie. Connexion par lien e-mail ou réseau social, double authentification obligatoire.</p>
        </div>
        <button type="button" className="btn-primaire">Inviter un membre</button>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
        {ROLES.map((r) => (
          <section key={r.nom} className="carte p-5">
            <h2 className="font-semibold">{r.nom}</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-texte-2">
              {r.droits.map((d) => (
                <li key={d} className="flex gap-2">
                  <span aria-hidden="true" className="text-succes">✓</span>
                  {d}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="carte p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-bordure text-left text-xs text-attenue">
                <th scope="col" className="py-2 pr-3 font-semibold">Membre</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Rôle</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Accès</th>
                <th scope="col" className="py-2 font-semibold"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {MEMBRES.map((m, k) => (
                <tr key={k} className="border-b border-violet-doux">
                  <td className="py-3 pr-3">{m.nom}</td>
                  <td className="py-3 pr-3 text-texte-2">{m.role}</td>
                  <td className="py-3 pr-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${m.actif ? "bg-succes-doux text-succes" : "bg-alerte-doux text-alerte"}`}>
                      {m.actif ? "Accès actif" : "Invitation envoyée"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button type="button" className="text-sm font-semibold text-violet-fonce">Modifier</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-attenue">
          Chaque modification d&apos;une écriture validée est tracée (qui, quand, avant, après). Les écritures d&apos;un exercice clos ne peuvent plus être modifiées.
        </p>
      </section>
    </>
  );
}
