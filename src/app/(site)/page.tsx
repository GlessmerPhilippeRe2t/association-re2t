import Link from "next/link";
import { HeroCarousel } from "@/components/HeroCarousel";

const MISSIONS = [
  { titre: "Tisser des liens", texte: "Chaque famille raconte son histoire, fait connaître ses besoins et transforme ceux qui la suivent en soutiens et en relais." },
  { titre: "Financer le matériel médical", texte: "Fauteuil, véhicule PMR, commande oculaire, logement adapté : nous aidons à boucler le reste à charge, avec reçu fiscal." },
  { titre: "Applications et jeux", texte: "Communication alternative, jeux adaptés, échange de matériel avec Seconde Vie : des outils pensés avec les familles." },
  { titre: "Sensibiliser", texte: "Faire connaître le handicap et le polyhandicap, les besoins des personnes à mobilité réduite et l'impact des incivilités." },
  { titre: "Sans frontières", texte: "Un site multilingue, ouvert aux familles de tous les pays. Le handicap ne s'arrête pas aux frontières, la solidarité non plus." },
  { titre: "Rejoindre l'aventure", texte: "Bénévole, partenaire, association amie : chacun peut aider à sa façon.", cta: "Devenir bénévole" },
];

const ETAPES = [
  { titre: "Vous nous présentez votre besoin", texte: "Le matériel, son coût et l'usage au quotidien." },
  { titre: "Le plan de financement est établi", texte: "Coût total, aides obtenues (MDPH, CAF, mutuelle…), reste à financer." },
  { titre: "RE2T collecte, avec reçu fiscal", texte: "Chaque donateur reçoit son reçu. L'association règle le matériel." },
];

const GESTES = [
  { titre: "Une place PMR n'est pas « juste deux minutes »", texte: "Sans elle, une famille ne peut pas sortir le fauteuil du véhicule." },
  { titre: "Un trottoir libre, c'est un trajet possible", texte: "Trottinettes, poubelles, voitures garées : chaque obstacle bloque un fauteuil." },
  { titre: "Le polyhandicap, mieux le comprendre", texte: "Interventions dans les écoles, les entreprises et les collectivités." },
];

function Section({ id, sur, titre, children }: { id: string; sur: string; titre: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-12 md:px-8">
      <p className="text-sm font-semibold text-rose-texte">{sur}</p>
      <h2 className="mt-2 max-w-3xl text-2xl font-bold tracking-tight md:text-4xl">{titre}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

export default function Accueil() {
  return (
    <>
      <HeroCarousel />

      <Section id="association" sur="Pourquoi RE2T existe" titre="Le jour du diagnostic, on se sent seul au monde.">
        <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-texte-2">
          <p>
            Puis viennent les dossiers, les rendez-vous, le matériel qui coûte trop cher, les regards dans la rue. Et pourtant, il y a aussi les
            sourires, les progrès minuscules qui valent tout l&apos;or du monde, les nuits blanches qui finissent en fous rires.
          </p>
          <p>RE2T est né de cette réalité. Pour que chaque famille puisse raconter son histoire, et que chacun de nous puisse y prendre part.</p>
        </div>
      </Section>

      <Section id="missions" sur="Nos missions" titre="Cinq engagements pour les familles et le public">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MISSIONS.map((m) => (
            <article key={m.titre} className="carte flex flex-col gap-3 p-6">
              <h3 className="text-lg font-semibold">{m.titre}</h3>
              <p className="leading-relaxed text-texte-2">{m.texte}</p>
              {m.cta && (
                <Link href="#contact" className="btn-secondaire mt-auto self-start">
                  {m.cta}
                </Link>
              )}
            </article>
          ))}
        </div>
      </Section>

      <Section id="financer" sur="Financer du matériel" titre="Quand les aides ne suffisent pas, on comble l'écart ensemble">
        <p className="max-w-3xl text-lg text-texte-2">
          L&apos;association choisit les projets selon des critères publics : besoin, ressources du foyer, reste à charge.
        </p>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {ETAPES.map((e, k) => (
            <li key={e.titre} className="carte flex flex-col gap-2 p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-doux font-bold text-violet-fonce">{k + 1}</span>
              <h3 className="font-semibold">{e.titre}</h3>
              <p className="text-texte-2">{e.texte}</p>
            </li>
          ))}
        </ol>
        <Link href="#contact" className="btn-primaire mt-8">
          Déposer une demande
        </Link>
      </Section>

      <Section id="sensibiliser" sur="Sensibiliser" titre="Des gestes simples changent un quotidien">
        <div className="grid gap-5 md:grid-cols-3">
          {GESTES.map((g) => (
            <article key={g.titre} className="carte flex flex-col gap-2 p-6">
              <h3 className="font-semibold">{g.titre}</h3>
              <p className="text-texte-2">{g.texte}</p>
            </article>
          ))}
        </div>
        <Link href="#contact" className="btn-secondaire mt-8">
          Télécharger le kit de sensibilisation
        </Link>
      </Section>

      <Section id="projet" sur="Deux sites, une même famille" titre="L'association porte le projet">
        <div className="grid gap-5 md:grid-cols-2">
          <article className="carte flex flex-col gap-3 border-violet p-6">
            <span className="text-sm font-semibold text-violet">re2t.fr · vous êtes ici</span>
            <h3 className="text-xl font-semibold">L&apos;association RE2T</h3>
            <p className="text-texte-2">Dons avec reçu fiscal, financement du matériel, bénévolat, actions de sensibilisation, statuts et rapports d&apos;activité.</p>
          </article>
          <article className="carte flex flex-col gap-3 p-6">
            <span className="text-sm font-semibold text-rose-texte">re2t.eu</span>
            <h3 className="text-xl font-semibold">Le projet RE2T</h3>
            <p className="text-texte-2">
              La plateforme des familles : pages des enfants (Rett Family), Comprendre, S&apos;entraider, Seconde Vie. Multilingue, pour toute l&apos;Europe.
            </p>
            <a href="https://re2t.eu" className="btn-secondaire mt-auto self-start">
              Découvrir le projet
            </a>
          </article>
        </div>
      </Section>

      <section id="don" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-12 md:px-8">
        <div className="flex flex-col items-start gap-5 rounded-[17px] bg-[linear-gradient(135deg,#6d3be8_0%,#7c59ff_52%,#ec3f7a_100%)] p-8 text-white md:p-12">
          <h2 className="text-2xl font-bold md:text-4xl">Votre don ouvre droit à une réduction d&apos;impôt</h2>
          <p className="max-w-2xl text-lg text-white/90">
            RE2T est reconnue d&apos;intérêt général. Un don de 100 € vous revient à 34 € après réduction d&apos;impôt (66 %, dans la limite de 20 % du revenu
            imposable).
          </p>
          <div className="flex flex-wrap gap-3">
            {/* Lien vers la plateforme de dons choisie par l'association (D-014, question ouverte : HelloAsso ?) */}
            <a href="#" className="btn bg-white text-violet-fonce hover:bg-violet-doux">
              Faire un don
            </a>
            <a href="#" className="btn border border-white/70 text-white hover:bg-white/10">
              Don mensuel
            </a>
          </div>
        </div>
      </section>

      <div id="contact" />
    </>
  );
}
