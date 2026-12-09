import type { Metadata } from "next";
import { ASSOCIATION } from "@/lib/association";

export const metadata: Metadata = {
  title: "Mentions légales et données personnelles",
  description: `Éditeur, hébergement, données personnelles et cookies du site re2t.fr de l'association ${ASSOCIATION.nom}.`,
};

const { siege } = ASSOCIATION;

function Section({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-titre text-[26px] leading-tight font-bold sm:text-3xl">{titre}</h2>
      <div className="flex flex-col gap-3 text-[17px] leading-relaxed text-[#47396A]">{children}</div>
    </section>
  );
}

export default function MentionsLegales() {
  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-10 px-5 py-12 sm:px-7 sm:py-20">
      <h1 className="font-titre text-[clamp(34px,5vw,52px)] leading-none font-extrabold tracking-[-0.03em]">Mentions légales et données personnelles</h1>

      <Section titre="Éditeur du site">
        <p>
          Le site re2t.fr est édité par l&apos;association <strong className="text-nuit">{ASSOCIATION.nom}</strong>, association régie par la loi du 1er juillet
          1901, fondée en {ASSOCIATION.creation}.
        </p>
        <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-[auto_1fr]">
          <dt className="font-bold text-nuit">Siège social</dt>
          <dd>
            {siege.rue}, {siege.codePostal} {siege.ville}
          </dd>
          <dt className="font-bold text-nuit">N° RNA</dt>
          <dd>{ASSOCIATION.rna}</dd>
          <dt className="font-bold text-nuit">SIRET</dt>
          <dd>{ASSOCIATION.siret}</dd>
          <dt className="font-bold text-nuit">Déclarée à la</dt>
          <dd>{ASSOCIATION.prefecture}</dd>
          <dt className="font-bold text-nuit">Contact</dt>
          <dd>
            <a href={`mailto:${ASSOCIATION.email}`}>{ASSOCIATION.email}</a>
          </dd>
        </dl>
      </Section>

      <Section titre="Directeur de la publication">
        <p>{ASSOCIATION.president}, président de l&apos;association.</p>
      </Section>

      <Section titre="Hébergement">
        <p>
          Le site est hébergé par l&apos;association elle-même, sur son propre serveur, installé à son siège social : {ASSOCIATION.nom}, {siege.rue},{" "}
          {siege.codePostal} {siege.ville}, France. Contact : <a href={`mailto:${ASSOCIATION.email}`}>{ASSOCIATION.email}</a>.
        </p>
        <p>Les données du site et de l&apos;espace de gestion restent en France.</p>
      </Section>

      <Section titre="Données personnelles">
        <p>L&apos;association est responsable des données traitées sur ce site. Elle n&apos;en collecte que le strict nécessaire et ne les vend ni ne les cède.</p>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>
            <strong className="text-nuit">Vous nous écrivez</strong> : votre adresse e-mail et votre message servent uniquement à vous répondre.
          </li>
          <li>
            <strong className="text-nuit">Dons</strong> : ils se font sur HelloAsso, partenaire de l&apos;association. RE2T reçoit les informations nécessaires
            au suivi du don et au reçu fiscal (nom, adresse, montant, date), jamais vos coordonnées bancaires.
          </li>
          <li>
            <strong className="text-nuit">Espace de gestion</strong> : réservé aux membres du bureau et du conseil d&apos;administration, il conserve leurs nom,
            prénom, adresse e-mail, rôle, mot de passe chiffré, réglages de double authentification et sessions ouvertes.
          </li>
          <li>
            <strong className="text-nuit">Aucune donnée de santé</strong> : l&apos;association note le matériel financé, jamais la pathologie.
          </li>
        </ul>
        <p>
          Les données sont conservées le temps nécessaire à ces usages, et pour les pièces comptables et reçus fiscaux, pendant les durées prévues par la loi.
          Vous pouvez demander à y accéder, à les rectifier ou à les effacer en écrivant à <a href={`mailto:${ASSOCIATION.email}`}>{ASSOCIATION.email}</a>. En
          cas de désaccord, vous pouvez saisir la CNIL (<a href="https://www.cnil.fr">cnil.fr</a>).
        </p>
      </Section>

      <Section titre="Mesure d'audience">
        <p>
          Pour savoir quelles pages sont lues et améliorer le site, l&apos;association compte les visites avec Umami, un logiciel libre installé sur son
          propre serveur. Aucune donnée n&apos;est confiée à un tiers.
        </p>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>Pas de cookie, ni aucun autre traceur sur votre appareil.</li>
          <li>
            Sont enregistrés : la page vue, le site d&apos;où vous venez, le type d&apos;appareil, de navigateur et de système, la taille d&apos;écran, la langue et
            le pays. Votre adresse IP sert seulement à déduire le pays et à ne pas compter deux fois la même visite : elle n&apos;est pas conservée.
          </li>
          <li>Les statistiques restent anonymes, ne servent qu&apos;à l&apos;association et sont effacées au bout de 25 mois.</li>
          <li>L&apos;espace de gestion n&apos;est pas mesuré.</li>
          <li>
            Si votre navigateur indique que vous refusez le suivi (réglages « Do Not Track » ou « Global Privacy Control »), aucune visite n&apos;est
            comptée.
          </li>
        </ul>
        <p>Cette mesure, limitée aux statistiques de l&apos;association, ne demande pas votre consentement, conformément aux recommandations de la CNIL.</p>
      </Section>

      <Section titre="Cookies">
        <p>
          Le site public ne dépose aucun cookie : ni mesure d&apos;audience, ni publicité, ni réseau social. Seul l&apos;espace de gestion utilise un cookie de
          session, indispensable pour rester connecté, qui ne demande donc pas de consentement.
        </p>
      </Section>

      <Section titre="Propriété intellectuelle">
        <p>
          Les textes, le logo et les visuels du site appartiennent à l&apos;association, sauf mention contraire. Toute reproduction demande son accord
          préalable.
        </p>
      </Section>
    </div>
  );
}
