import { FormInvitation, LigneMembre, type Membre } from "@/components/membres/GestionMembres";
import { appelApi } from "@/lib/api";
import { DROITS_ROLES } from "@/lib/roles";
import { exigerPermission } from "@/lib/session";

export const instant = false;
export const metadata = { title: "Membres et accès" };

const ORDRE = { actif: 0, invite: 1, desactive: 2 } as const;

export default async function Membres() {
  const moi = await exigerPermission("membres.gerer");
  const membres = (await appelApi<Membre[]>("/membres")).sort((a, b) => ORDRE[a.statut] - ORDRE[b.statut]);
  const compter = (statut: Membre["statut"]) => membres.filter((m) => m.statut === statut).length;

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Membres et accès</h1>
        <p className="mt-1 text-texte-2">
          Qui peut voir et faire quoi dans l&apos;espace. Accès sur invitation ; connexion par lien e-mail ou mot de passe, double authentification
          obligatoire.
        </p>
      </div>

      <section className="carte p-5 md:p-6">
        <h2 className="text-lg font-semibold">
          Membres · {compter("actif")} avec accès
          {compter("invite") > 0 && `, ${compter("invite")} invitation${compter("invite") > 1 ? "s" : ""} en attente`}
        </h2>
        <ul className="divide-y divide-violet-doux">
          {membres.map((m) => (
            <LigneMembre key={m.id} m={m} moi={m.id === moi.id} />
          ))}
        </ul>
      </section>

      <section className="carte flex flex-col gap-4 p-5 md:p-6">
        <h2 className="text-lg font-semibold">Inviter un membre</h2>
        <p className="text-sm text-texte-2">
          La personne reçoit un e-mail avec un lien valable 7 jours. À sa première connexion, elle configure la double authentification.
        </p>
        <FormInvitation />
      </section>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-4">
        {DROITS_ROLES.map((r) => (
          <section key={r.titre} className="carte p-5">
            <h2 className="font-semibold">{r.titre}</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-texte-2">
              {r.droits.map((d) => (
                <li key={d} className="flex gap-2">
                  <span aria-hidden="true" className="text-succes">
                    ✓
                  </span>
                  {d}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="text-sm text-attenue">
        Chaque action (connexion, saisie, validation, changement de rôle) est inscrite au journal des modifications, qui ne peut être ni modifié ni
        effacé.
      </p>
    </>
  );
}
