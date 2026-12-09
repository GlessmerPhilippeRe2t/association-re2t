import Image from "next/image";
import { HeroCarousel } from "@/components/HeroCarousel";
import { SimulateurDon } from "@/components/SimulateurDon";
import { Etoile, Halo, Papillon, RVB, Souligne, TEINTES, Trainee } from "@/components/Deco";

const SERVICES = [
  { titre: "Créer du lien", texte: "Un espace pour raconter son quotidien, trouver d'autres familles et des associations près de chez soi." },
  { titre: "Financer le matériel", texte: "Fauteuil, véhicule adapté, commande oculaire, monte-escalier : une aide au reste à charge, selon des critères publics." },
  { titre: "Applications et jeux", texte: "Communication alternative, jeux adaptés et Seconde Vie pour donner ou échanger du matériel." },
  { titre: "Sensibiliser", texte: "Interventions sur le handicap, le polyhandicap, les droits des personnes à mobilité réduite et les incivilités." },
  { titre: "Sans frontières", texte: "Un projet multilingue, ouvert aux familles de tous les pays." },
];

const ETAPES = [
  { n: 1, couleur: "#19B8A6", titre: "Vous présentez le besoin", texte: "Le matériel, son prix et les aides déjà demandées (MDPH, CAF, mutuelle)." },
  { n: 2, couleur: "#B98CF5", titre: "La commission étudie", texte: "Selon des critères écrits et publics : besoin, ressources du foyer, reste à charge." },
  { n: 3, couleur: "#FF8FB5", titre: "L'association règle le fournisseur", texte: "Le matériel est livré. Les donateurs reçoivent leur reçu fiscal." },
];

const SOLIVO = [
  { titre: "Donner", fond: "bg-[#D4F2EE] text-[#0E5A52]", texte: "Offrir le matériel dont vous n’avez plus besoin." },
  { titre: "Échanger", fond: "bg-[#E6DDFB] text-[#47396A]", texte: "Troquer un équipement contre un autre, mieux adapté." },
  { titre: "Vendre", fond: "bg-[#FFE3EC] text-[#A3214F]", texte: "Céder à petit prix entre particuliers." },
];

const APPLIS = [
  {
    nom: "Android",
    icone:
      "M17.523 15.341a1 1 0 1 1 0-2 1 1 0 0 1 0 2m-11.046 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2m11.405-6.02 1.997-3.459a.416.416 0 0 0-.72-.416l-2.022 3.503A12.4 12.4 0 0 0 12 7.851c-1.853 0-3.59.393-5.137 1.098L4.841 5.447a.416.416 0 0 0-.72.416l1.997 3.459C2.689 11.187.343 14.659 0 18.761h24c-.344-4.102-2.689-7.574-6.118-9.44",
  },
  {
    nom: "iPhone",
    icone:
      "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701",
  },
];

const SOLIVO_PRINCIPES = [
  "Gratuit, sur le web et en application iOS et Android.",
  "Les annonces près de chez vous, sans jamais afficher votre adresse exacte.",
  "Aucune information sur le handicap ou la santé des membres.",
  "Hébergé sur les serveurs de l’association.",
];

const GESTES: { photo: string; image?: string; fond: string; titre: string; texte: string }[] = [
  { photo: "Une place de stationnement PMR libre, peinte en bleu, devant l’entrée d’un supermarché.", image: "/gestes/place-pmr-libre.webp", fond: "bg-[#E6DDFB] text-[#47396A]", titre: "Laisser la place PMR libre, même deux minutes.", texte: "Sans les 3,30 m de largeur, impossible de sortir un fauteuil du véhicule." },
  { photo: "À l’entrée d’un rayon de chaussures, une cliente en fauteuil roulant s’arrête devant deux piles de boîtes posées au pied des présentoirs. Le passage entre elles est trop étroit.", image: "/gestes/allee-encombree.webp", fond: "bg-[#D4F2EE] text-[#0E5A52]", titre: "Garder les allées des magasins dégagées.", texte: "Dans une allée de 1,20 m de large, des boîtes de chaussures empilées au sol de chaque côté peuvent empêcher le passage d’un fauteuil roulant ou d’une poussette." },
  { photo: "À la caisse d’un supermarché, un petit garçon discute avec une jeune fille en fauteuil roulant, sous le regard bienveillant de sa mère.", image: "/gestes/echange-caisse.webp", fond: "bg-[#FFE3EC] text-[#A3214F]", titre: "Expliquer plutôt que fixer du regard.", texte: "Nos interventions aident les enfants à poser leurs questions sans gêne." },
];

const BENEVOLAT = [
  { couleur: "#19B8A6", titre: "Du temps", texte: "Tenir un stand, aider lors d’un événement, accompagner une intervention de sensibilisation." },
  { couleur: "#B98CF5", titre: "De l’expérience", texte: "Parent, aidant ou professionnel : partager ce que vous avez vécu pour guider d’autres familles." },
  { couleur: "#FF8FB5", titre: "Des compétences", texte: "Comptabilité, droit, numérique, traduction, graphisme, recherche de financements…" },
];

const h2 = "font-titre text-[clamp(36px,4.5vw,52px)] leading-none font-extrabold tracking-[-0.03em]";

export default function Accueil() {
  return (
    <>
      <HeroCarousel />

      <section id="services" className="relative isolate scroll-mt-20 overflow-hidden bg-white">
        <Halo couleur={RVB.turquoise} force={0.22} taille={520} style={{ left: -200, top: 40 }} />
        <Halo couleur={RVB.rose} force={0.25} taille={380} style={{ left: 360, top: -160 }} />
        <Trainee vb="0 0 220 160" largeur={190} hauteur={80} opacite={0.6} couleur="#B98CF5" d="M10 150C30 90 90 120 110 70S170 20 210 12" style={{ left: 290, top: 14 }} />
        <Papillon teinte={TEINTES.rose} largeur={70} battement={0.38} rotation={18} style={{ left: 480, top: 28 }} />
        <Etoile couleur="#19B8A6" taille={18} style={{ left: 40, top: 60 }} />
        <div className="mx-auto flex max-w-[1240px] flex-wrap gap-10 px-5 py-14 sm:gap-16 sm:px-7 sm:py-24">
          <div className="flex flex-[1_1_320px] flex-col gap-[18px]">
            <h2 className={h2}>Ce que l&apos;association fait pour vous</h2>
            <div className="-mt-1.5">
              <Souligne couleur="#19B8A6" />
            </div>
            <p className="max-w-[36ch] text-[19px] leading-relaxed text-[#47396A]">Cinq services, gratuits pour les familles, financés par vos dons et par nos partenaires.</p>
          </div>
          <ul className="m-0 flex min-w-0 flex-[999_1_560px] list-none flex-col p-0">
            {SERVICES.map((s, k) => (
              <li key={s.titre} className={`flex flex-wrap gap-x-6 gap-y-1.5 py-5 sm:py-[26px] ${k === 0 ? "border-t-2 border-nuit" : "border-t border-[#D5C9F0]"} ${k === SERVICES.length - 1 ? "border-b border-[#D5C9F0]" : ""}`}>
                <span className="font-titre w-full flex-none text-[22px] leading-tight font-bold sm:w-[210px] sm:text-[26px]">{s.titre}</span>
                <span className="flex-1 text-[17px] leading-relaxed sm:min-w-[240px] sm:text-lg text-[#47396A]">{s.texte}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="materiel" className="relative isolate scroll-mt-20 overflow-hidden bg-nuit text-white">
        <Halo couleur={RVB.violet} force={0.6} taille={640} style={{ left: "40%", top: -260 }} />
        <Halo couleur={RVB.turquoise} force={0.35} taille={520} style={{ left: -220, bottom: -280 }} />
        <Halo couleur={RVB.framboise} force={0.35} taille={420} style={{ right: -160, bottom: -200 }} />
        <Papillon teinte={TEINTES.violetNuit} largeur={180} vol="b" battement={0.46} rotation={-12} opacite={0.55} style={{ left: "54%", top: 24 }} className="hidden sm:block" />
        <Papillon teinte={TEINTES.turquoiseNuit} largeur={54} battement={0.42} rotation={16} opacite={0.8} style={{ left: "46%", top: 120 }} className="hidden sm:block" />
        <Etoile couleur="#FF8FB5" taille={16} style={{ left: "46%", top: 60 }} />
        <Etoile couleur="#19B8A6" taille={12} style={{ left: "30%", bottom: 40 }} />
        <div className="mx-auto flex max-w-[1240px] flex-col gap-12 px-5 py-14 sm:px-7 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className={`${h2} max-w-[16ch]`}>Demander une aide pour du matériel</h2>
            <a href="#demande" className="w-full rounded-xl text-center sm:w-auto bg-[#19B8A6] px-6 py-4 text-[17px] font-bold text-[#10082A] no-underline hover:bg-[#3fd0bf]">
              Déposer une demande
            </a>
          </div>
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-8 p-0">
            {ETAPES.map((e) => (
              <li key={e.n} className="flex flex-col gap-3 pt-5" style={{ borderTop: `3px solid ${e.couleur}` }}>
                <span className="font-titre text-[48px] leading-none font-extrabold sm:text-[64px]" style={{ color: e.couleur }}>{e.n}</span>
                <strong className="text-[21px]">{e.titre}</strong>
                <span className="text-[17px] leading-relaxed text-[#D8CDF2]">{e.texte}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="solivo" aria-labelledby="solivo-titre" className="relative isolate scroll-mt-20 overflow-hidden bg-white">
        <Halo couleur={RVB.turquoise} force={0.3} taille={520} style={{ right: -160, top: -120 }} />
        <Halo couleur={RVB.lilas} force={0.25} taille={420} style={{ left: -180, bottom: -200 }} />
        <Papillon teinte={TEINTES.turquoise} largeur={58} battement={0.44} rotation={-12} style={{ right: 70, top: 50 }} />
        <Etoile couleur="#B98CF5" taille={16} style={{ left: "44%", top: 70 }} />
        <div className="mx-auto flex max-w-[1240px] flex-wrap gap-x-16 gap-y-12 px-5 py-14 sm:px-7 sm:py-24">
          <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-5">
            <h2 id="solivo-titre" className="font-titre text-[clamp(52px,7vw,84px)] leading-[0.9] font-extrabold tracking-[-0.04em] text-[#0E7C70]">
              Solivo
            </h2>
            <p className="font-titre max-w-[20ch] text-[clamp(24px,2.6vw,30px)] leading-tight font-bold">Le matériel qui ne sert plus peut changer la vie d&apos;une autre famille.</p>
            <p className="max-w-[46ch] text-[18px] leading-relaxed text-[#47396A]">
              Fauteuil devenu trop petit, verticalisateur, siège auto adapté… Solivo est la plateforme gratuite de l&apos;association pour donner, échanger ou vendre du
              matériel lié au handicap, entre particuliers, près de chez soi.
            </p>
          </div>
          <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-8">
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(170px,100%),1fr))] gap-3 p-0 sm:gap-4">
              {SOLIVO.map((x) => (
                <li key={x.titre} className={`flex flex-col gap-2 rounded-[0_48px_0_0] p-6 ${x.fond}`}>
                  <strong className="font-titre text-[26px] leading-none font-extrabold">{x.titre}</strong>
                  <span className="text-[16px] leading-snug">{x.texte}</span>
                </li>
              ))}
            </ul>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-x-8 gap-y-4 p-0 text-[17px] leading-snug text-[#47396A]">
              {SOLIVO_PRINCIPES.map((t) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden="true" className="mt-1.5 size-2.5 shrink-0 rounded-full bg-[#19B8A6]" />
                  {t}
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(170px,100%),1fr))] gap-3 sm:gap-4">
              <a href="https://solivo.org/" className="flex items-center justify-center rounded-xl bg-[#0E7C70] px-4 py-4 text-center text-[17px] font-bold text-white no-underline hover:bg-[#0B655B]">
                Découvrir solivo.org
              </a>
              {/* Applications pas encore publiées : liens désactivés en attendant les fiches des stores. */}
              {APPLIS.map((x) => (
                <a
                  key={x.nom}
                  href="#"
                  aria-disabled="true"
                  title={`Application ${x.nom} bientôt disponible`}
                  className="flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border-2 border-[#D9D1EA] px-4 py-4 text-[16px] font-bold text-[#68708D] no-underline opacity-70"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-current">
                    <path d={x.icone} />
                  </svg>
                  <span>
                    {x.nom} <span className="font-normal">· bientôt</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="sensibiliser" className="relative isolate mx-auto flex max-w-[1240px] scroll-mt-20 flex-col gap-10 px-5 py-14 sm:px-7 sm:py-24">
        <Halo couleur={RVB.turquoise} force={0.3} taille={360} style={{ right: 20, top: 0 }} />
        <Papillon teinte={TEINTES.turquoise} largeur={64} battement={0.5} rotation={-14} style={{ right: 60, top: 60 }} className="hidden sm:block" />
        <Trainee vb="0 0 200 90" largeur={200} hauteur={90} couleur="#19B8A6" d="M5 80C50 20 90 90 130 40S180 10 195 20" style={{ right: 110, top: 70 }} className="hidden sm:block" />
        <div>
          <h2 className={`${h2} max-w-[18ch]`}>Trois gestes qui changent une journée</h2>
          <div className="mt-1">
            <Souligne couleur="#D92E68" largeur={260} />
          </div>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-8 sm:gap-10">
          {GESTES.map((g) => (
            <div key={g.titre} className="flex flex-col gap-3.5">
              {g.image ? (
                <div className="relative h-[200px] overflow-hidden rounded-[0_96px_0_0] sm:h-[220px] sm:rounded-[0_120px_0_0]">
                  <Image src={g.image} alt={g.photo} fill sizes="(max-width: 700px) 100vw, 380px" className="object-cover" />
                </div>
              ) : (
                <div role="img" aria-label={`Emplacement ${g.photo.toLowerCase()}`} className={`flex h-[220px] items-center justify-center rounded-[0_120px_0_0] p-6 text-center text-[15px] ${g.fond}`}>
                  {g.photo}
                </div>
              )}
              <strong className="text-[22px] leading-snug">{g.titre}</strong>
              <span className="text-[17px] leading-relaxed text-[#47396A]">{g.texte}</span>
            </div>
          ))}
        </div>
        <a
          href="/documents/re2t-plaquette-sensibilisation.pdf"
          download="RE2T-plaquette-sensibilisation.pdf"
          className="self-start text-[17px] font-bold sm:text-lg"
        >
          Télécharger notre plaquette de sensibilisation <span className="font-normal text-[#47396A]">(PDF, 843 Ko)</span>
        </a>
      </section>

      <section aria-label="L'association et le projet" className="relative isolate overflow-hidden bg-white">
        <Halo couleur={RVB.lilas} force={0.25} taille={420} style={{ left: "40%", top: -200 }} />
        <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-y-10 px-5 py-14 sm:px-7 sm:py-20">
          <div className="flex flex-col gap-3 py-2 md:pr-10">
            <Image src="/logo-re2t.png" alt="" width={65} height={64} />
            <strong className="font-titre text-3xl">re2t.fr, l&apos;association</strong>
            <span className="text-lg leading-relaxed text-[#47396A]">
              Dons avec reçu fiscal, financement du matériel, bénévolat, sensibilisation, statuts et rapports d&apos;activité. Vous êtes ici.
            </span>
          </div>
          <a href="https://re2t.eu" className="flex flex-col gap-3 border-t-2 border-[#19B8A6] pt-8 text-nuit no-underline md:border-t-0 md:border-l-2 md:py-2 md:pl-10">
            <span className="font-titre flex h-16 items-center text-[22px] font-extrabold text-[#0E7C70]">re2t.eu</span>
            <strong className="font-titre text-3xl">Le projet, pour les familles</strong>
            <span className="text-lg leading-relaxed text-[#47396A]">Rett Family, Comprendre, S&apos;entraider, Seconde Vie. Multilingue, pour toute l&apos;Europe.</span>
            <span className="text-lg font-bold text-[#5A2FD6] underline underline-offset-4">Ouvrir re2t.eu</span>
          </a>
        </div>
      </section>

      <section id="don" className="relative isolate mx-auto max-w-[1240px] scroll-mt-20 px-4 py-14 sm:px-7 sm:py-24">
        <Halo couleur={RVB.rose} force={0.45} taille={480} style={{ right: -60, top: -80 }} />
        <Halo couleur={RVB.lilas} force={0.35} taille={420} style={{ left: -120, bottom: -60 }} />
        <Trainee vb="0 0 420 160" largeur={420} hauteur={90} opacite={0.5} couleur="#D92E68" d="M10 150C80 140 140 60 220 90S360 70 410 14" style={{ left: "38%", top: 20 }} className="hidden lg:block" />
        <Papillon teinte={TEINTES.rose} largeur={96} battement={0.34} rotation={20} style={{ right: 20, top: 20 }} className="hidden sm:block" />
        <Etoile couleur="#B98CF5" taille={18} style={{ left: 20, top: 70 }} />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] gap-6">
          <div className="flex flex-col gap-5 rounded-[28px] bg-white p-6 shadow-[0_24px_60px_-30px_rgba(36,16,63,0.25)] sm:p-10">
            <span className="text-[15px] font-bold tracking-[0.08em] text-rose-texte uppercase">Faire un don</span>
            <h2 className="font-titre text-[clamp(30px,3.4vw,42px)] leading-[1.02] font-extrabold tracking-[-0.03em] text-pretty">
              100&nbsp;€ donnés, 34&nbsp;€ après impôt.
            </h2>
            <p className="text-[17px] leading-relaxed text-[#47396A]">
              RE2T est reconnue d&apos;intérêt général&nbsp;: 66&nbsp;% de votre don est déduit de votre impôt sur le revenu, dans la limite de 20&nbsp;% du revenu imposable.
              Un reçu fiscal est délivré pour chaque don éligible.
            </p>
            <SimulateurDon />
            {/* Lien vers le formulaire de don HelloAsso de l'association (D-005 : aucun paiement sur le site) : adresse à renseigner. */}
            <a href="#don-helloasso" className="rounded-xl bg-rose-texte px-6 py-4 text-center text-lg font-bold text-white no-underline hover:bg-[#b8235a]">
              Faire un don sur HelloAsso
            </a>
            <p className="-mt-2 text-[14px] leading-snug text-[#68708D]">
              Une fois ou chaque mois, vous choisissez sur HelloAsso, notre partenaire : RE2T ne voit jamais vos coordonnées bancaires. Simulation indicative pour un
              particulier imposable.
            </p>
          </div>

          <div id="benevole" className="flex scroll-mt-20 flex-col gap-5 rounded-[28px_120px_28px_28px] bg-nuit p-6 text-white sm:p-10">
            <span className="text-[15px] font-bold tracking-[0.08em] text-[#FF8FB5] uppercase">Devenir bénévole</span>
            <h2 className="font-titre max-w-[14ch] text-[clamp(30px,3.4vw,42px)] leading-[1.02] font-extrabold tracking-[-0.03em] text-pretty">
              Donner de son temps, c&apos;est aussi donner.
            </h2>
            <p className="text-[17px] leading-relaxed text-[#E6DDFB]">Quelques heures par an ou chaque semaine : chacun aide à sa mesure, près de chez soi ou à distance.</p>
            <ul className="flex flex-col gap-4">
              {BENEVOLAT.map((b) => (
                <li key={b.titre} className="flex gap-4">
                  <span aria-hidden="true" className="mt-1.5 size-3 shrink-0 rounded-full" style={{ background: b.couleur }} />
                  <span className="flex flex-col gap-0.5">
                    <strong className="text-[18px]">{b.titre}</strong>
                    <span className="text-[16px] leading-snug text-[#E6DDFB]">{b.texte}</span>
                  </span>
                </li>
              ))}
            </ul>
            {/* Formulaire ou adresse de contact des bénévoles : à renseigner. */}
            <a href="#benevole-contact" className="mt-auto rounded-xl border-2 border-white px-6 py-4 text-center text-lg font-bold text-white no-underline hover:bg-white hover:text-nuit">
              Proposer mon aide
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
