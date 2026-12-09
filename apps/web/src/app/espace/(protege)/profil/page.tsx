import type { ReactNode } from "react";
import { BoutonFermerSession, FormCodesSecours, FormIdentite, FormMotDePasse } from "@/components/profil/FormulairesProfil";
import { appelApi } from "@/lib/api";
import { exigerConnexion } from "@/lib/session";

export const instant = false;
export const metadata = { title: "Mon profil" };

type Session = { id: string; appareil: string | null; creeLe: string; derniereActiviteLe: string; courante: boolean };

const dateHeure = (iso: string) => new Date(iso).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="carte flex flex-col gap-4 p-5 md:p-6">
      <h2 className="text-lg font-semibold">{titre}</h2>
      {children}
    </section>
  );
}

export default async function Profil() {
  const profil = await exigerConnexion();
  const sessions = await appelApi<Session[]>("/moi/sessions");
  const restants = profil.doubleAuth.codesSecoursRestants;

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Mon profil</h1>
        <p className="mt-1 text-texte-2">
          {profil.email} · {profil.libelleRole}
        </p>
      </div>

      <Section titre="Identité">
        <FormIdentite prenom={profil.prenom} nom={profil.nom} />
        <p className="text-xs text-attenue">Pour changer d&apos;adresse e-mail ou de rôle, adressez-vous au président.</p>
      </Section>

      <Section titre="Mot de passe">
        <p className="text-sm text-texte-2">
          {profil.motDePasseDefini
            ? "Vous pouvez vous connecter par mot de passe ou par lien e-mail."
            : "Vous vous connectez par lien e-mail. Vous pouvez aussi choisir un mot de passe."}
        </p>
        <FormMotDePasse defini={profil.motDePasseDefini} />
      </Section>

      <Section titre="Double authentification">
        <p className="text-sm text-texte-2">
          <span className="mr-2 rounded-full bg-succes-doux px-2.5 py-1 text-xs font-semibold text-succes">Active</span>
          {restants} code{restants > 1 ? "s" : ""} de secours restant{restants > 1 ? "s" : ""}.
          {restants <= 3 && <strong className="ml-1 text-alerte">Pensez à en générer de nouveaux.</strong>}
        </p>
        <FormCodesSecours />
      </Section>

      <Section titre="Appareils connectés">
        <ul className="divide-y divide-violet-doux">
          {sessions.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="flex flex-col">
                <span className="text-sm font-semibold">
                  {s.appareil ?? "Appareil inconnu"}
                  {s.courante && <span className="ml-2 rounded-full bg-violet-doux px-2 py-0.5 text-xs text-violet-fonce">cet appareil</span>}
                </span>
                <span className="text-xs text-attenue">
                  Connecté le {dateHeure(s.creeLe)} · dernière activité le {dateHeure(s.derniereActiviteLe)}
                </span>
              </span>
              {!s.courante && <BoutonFermerSession id={s.id} />}
            </li>
          ))}
        </ul>
        <p className="text-xs text-attenue">Une session se ferme après 2 heures sans activité, et au plus tard 12 heures après la connexion.</p>
      </Section>
    </>
  );
}
