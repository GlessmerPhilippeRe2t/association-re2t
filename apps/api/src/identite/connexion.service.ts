import { HttpException, HttpStatus, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { and, desc, eq, gt, isNull, ne, sql } from 'drizzle-orm';
import { tracer } from '../common/journal.js';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';
import { CourrielService } from '../courriel/courriel.service.js';
import { DB, type Database } from '../database/database.module.js';
import { jetonsConnexion, membres, sessions } from '../database/schema.js';
import { courrielConnexion } from './courriels.js';
import { Limiteur } from './limiteur.js';
import type { Role, TypeJeton } from './roles.js';
import { empreinte, empreinteLeurre, genererJeton, verifierMotDePasse } from './secrets.js';

/** Durée maximale d'une session, même active (une journée de travail). */
export const SESSION_HEURES = 12;
/** Sans activité pendant ce temps, la session se ferme. */
export const INACTIVITE_MINUTES = 120;
/** Délai pour saisir le code de l'appli après le lien ou le mot de passe. */
export const DOUBLE_AUTH_MINUTES = 10;

export type Etape = 'configurer_2fa' | 'verifier_2fa' | 'connecte';

/** Ce que le site reçoit à l'ouverture d'une session : le jeton à garder en cookie, et l'étape suivante. */
export interface OuvertureSession {
  jeton: string;
  expireLe: Date;
  etape: Etape;
}

/** Membre authentifié, posé sur la requête par la garde. */
export interface Contexte {
  membreId: string;
  sessionId: string;
  role: Role;
  /** Second facteur confirmé pour cette session. */
  doubleAuth: boolean;
  /** Double authentification configurée sur le compte. */
  totpActive: boolean;
}

export interface SessionVue {
  id: string;
  appareil: string | null;
  creeLe: Date;
  derniereActiviteLe: Date;
  courante: boolean;
}

const ERREUR_IDENTIFIANTS = 'Adresse e-mail ou mot de passe incorrect.';

@Injectable()
export class ConnexionService {
  /** 5 liens par adresse et par heure. */
  private readonly limiteLiens = new Limiteur(5, 3_600_000);
  /** 5 mots de passe erronés par adresse en 15 minutes, puis attente. */
  private readonly limiteMotsDePasse = new Limiteur(5, 15 * 60_000);

  constructor(
    @Inject(ENV) private readonly env: Env,
    @Inject(DB) private readonly db: Database,
    private readonly courriels: CourrielService,
  ) {}

  /**
   * Envoie un lien de connexion. La réponse est la même que l'adresse soit connue ou non :
   * on ne révèle jamais qui a accès à l'espace.
   */
  async demanderLien(email: string): Promise<void> {
    const cle = empreinte(email);
    if (this.limiteLiens.estBloque(cle)) {
      throw new HttpException('Trop de demandes de lien. Réessayez dans une heure.', HttpStatus.TOO_MANY_REQUESTS);
    }
    this.limiteLiens.enregistrer(cle);

    const membre = await this.membreParEmail(email);
    if (!membre || membre.desactiveLe) return;
    const jeton = await this.creerJeton(membre.id, 'connexion', this.env.LIEN_CONNEXION_MINUTES * 60_000);
    await this.courriels.envoyer(courrielConnexion(membre.email, this.lien(jeton), this.env.LIEN_CONNEXION_MINUTES));
  }

  /** Consomme un lien de connexion ou d'invitation (une seule fois) et ouvre une session. */
  async verifierLien(jeton: string, appareil?: string): Promise<OuvertureSession> {
    const [utilise] = await this.db
      .update(jetonsConnexion)
      .set({ utiliseLe: new Date() })
      .where(
        and(
          eq(jetonsConnexion.empreinte, empreinte(jeton)),
          isNull(jetonsConnexion.utiliseLe),
          gt(jetonsConnexion.expireLe, new Date()),
        ),
      )
      .returning({ membreId: jetonsConnexion.membreId, type: jetonsConnexion.type });
    if (!utilise) throw new UnauthorizedException('Ce lien est invalide, déjà utilisé ou expiré. Demandez-en un nouveau.');

    const membre = await this.db.query.membres.findFirst({ where: eq(membres.id, utilise.membreId) });
    if (!membre || membre.desactiveLe) throw new UnauthorizedException('Cet accès a été retiré.');
    if (utilise.type === 'invitation' && !membre.invitationAccepteeLe) {
      await this.db.update(membres).set({ invitationAccepteeLe: new Date() }).where(eq(membres.id, membre.id));
      await tracer(this.db, { acteur: membre.id, action: 'invitation_acceptee', entite: 'membre', entiteId: membre.id });
    }
    return this.ouvrir(membre.id, !!membre.totpActiveLe, 'lien', appareil);
  }

  async connecterParMotDePasse(email: string, motDePasse: string, appareil?: string): Promise<OuvertureSession> {
    const cle = empreinte(email);
    if (this.limiteMotsDePasse.estBloque(cle)) {
      throw new HttpException('Trop de tentatives. Réessayez dans 15 minutes, ou connectez-vous par lien e-mail.', HttpStatus.TOO_MANY_REQUESTS);
    }
    const membre = await this.membreParEmail(email);
    // Même calcul (et donc même durée) que l'adresse soit connue, inconnue ou sans mot de passe.
    const ok = await verifierMotDePasse(motDePasse, membre?.motDePasse ?? (await empreinteLeurre()));
    if (!membre || !membre.motDePasse || !ok || membre.desactiveLe) {
      this.limiteMotsDePasse.enregistrer(cle);
      throw new UnauthorizedException(ERREUR_IDENTIFIANTS);
    }
    this.limiteMotsDePasse.effacer(cle);
    return this.ouvrir(membre.id, !!membre.totpActiveLe, 'mot_de_passe', appareil);
  }

  /** Vérifie le jeton de session envoyé par le site. Ferme la session expirée ou inactive. */
  async authentifier(jeton: string): Promise<Contexte> {
    const maintenant = Date.now();
    const [ligne] = await this.db
      .select({
        sessionId: sessions.id,
        membreId: sessions.membreId,
        doubleAuthLe: sessions.doubleAuthLe,
        derniereActiviteLe: sessions.derniereActiviteLe,
        creeLe: sessions.creeLe,
        role: membres.role,
        totpActiveLe: membres.totpActiveLe,
        desactiveLe: membres.desactiveLe,
      })
      .from(sessions)
      .innerJoin(membres, eq(membres.id, sessions.membreId))
      .where(and(eq(sessions.empreinte, empreinte(jeton)), isNull(sessions.fermeeLe), gt(sessions.expireLe, new Date(maintenant))));
    if (!ligne) throw new UnauthorizedException('Session expirée, merci de vous reconnecter.');

    const inactive = maintenant - ligne.derniereActiviteLe.getTime() > INACTIVITE_MINUTES * 60_000;
    const doubleAuthHorsDelai = !ligne.doubleAuthLe && maintenant - ligne.creeLe.getTime() > DOUBLE_AUTH_MINUTES * 60_000;
    if (inactive || doubleAuthHorsDelai || ligne.desactiveLe) {
      await this.fermer(ligne.sessionId);
      throw new UnauthorizedException('Session expirée, merci de vous reconnecter.');
    }
    // Activité notée au plus une fois par minute, pour ne pas écrire en base à chaque requête.
    if (maintenant - ligne.derniereActiviteLe.getTime() > 60_000) {
      await this.db.update(sessions).set({ derniereActiviteLe: new Date(maintenant) }).where(eq(sessions.id, ligne.sessionId));
    }
    return {
      membreId: ligne.membreId,
      sessionId: ligne.sessionId,
      role: ligne.role,
      doubleAuth: !!ligne.doubleAuthLe,
      totpActive: !!ligne.totpActiveLe,
    };
  }

  async fermer(sessionId: string): Promise<void> {
    await this.db.update(sessions).set({ fermeeLe: new Date() }).where(and(eq(sessions.id, sessionId), isNull(sessions.fermeeLe)));
  }

  /** « Mes appareils » : sessions ouvertes, la plus récemment utilisée d'abord. */
  async lister(ctx: Contexte): Promise<SessionVue[]> {
    const lignes = await this.db
      .select({ id: sessions.id, appareil: sessions.appareil, creeLe: sessions.creeLe, derniereActiviteLe: sessions.derniereActiviteLe })
      .from(sessions)
      .where(
        and(
          eq(sessions.membreId, ctx.membreId),
          isNull(sessions.fermeeLe),
          gt(sessions.expireLe, new Date()),
          gt(sessions.derniereActiviteLe, new Date(Date.now() - INACTIVITE_MINUTES * 60_000)),
        ),
      )
      .orderBy(desc(sessions.derniereActiviteLe));
    return lignes.map((l) => ({ ...l, courante: l.id === ctx.sessionId }));
  }

  /** Ferme une de mes sessions (ordinateur partagé, téléphone perdu). */
  async fermerUneDeMesSessions(ctx: Contexte, sessionId: string): Promise<void> {
    await this.db
      .update(sessions)
      .set({ fermeeLe: new Date() })
      .where(and(eq(sessions.id, sessionId), eq(sessions.membreId, ctx.membreId), isNull(sessions.fermeeLe)));
  }

  /** Ferme toutes les sessions d'un membre, sauf éventuellement une (accès retiré, mot de passe changé…). */
  async fermerToutes(membreId: string, sauf?: string): Promise<void> {
    const conditions = [eq(sessions.membreId, membreId), isNull(sessions.fermeeLe)];
    if (sauf) conditions.push(ne(sessions.id, sauf));
    await this.db.update(sessions).set({ fermeeLe: new Date() }).where(and(...conditions));
  }

  /** Crée un lien à usage unique ; les liens précédents du même type encore valides sont annulés. */
  async creerJeton(membreId: string, type: TypeJeton, dureeMs: number): Promise<string> {
    const jeton = genererJeton();
    await this.db.transaction(async (tx) => {
      await tx
        .update(jetonsConnexion)
        .set({ utiliseLe: new Date() })
        .where(and(eq(jetonsConnexion.membreId, membreId), eq(jetonsConnexion.type, type), isNull(jetonsConnexion.utiliseLe)));
      await tx.insert(jetonsConnexion).values({ membreId, type, empreinte: empreinte(jeton), expireLe: new Date(Date.now() + dureeMs) });
    });
    return jeton;
  }

  /** Le jeton est placé après « # » : il n'apparaît ni dans les journaux du serveur web ni dans le Referer. */
  lien(jeton: string): string {
    return `${this.env.WEB_URL}/espace/connexion/lien#jeton=${jeton}`;
  }

  private async ouvrir(membreId: string, totpActive: boolean, methode: string, appareil?: string): Promise<OuvertureSession> {
    const jeton = genererJeton();
    const expireLe = new Date(Date.now() + SESSION_HEURES * 3_600_000);
    await this.db.insert(sessions).values({ membreId, empreinte: empreinte(jeton), appareil: appareil || null, expireLe });
    await tracer(this.db, { acteur: membreId, action: 'connexion', entite: 'membre', entiteId: membreId, details: { methode } });
    return { jeton, expireLe, etape: totpActive ? 'verifier_2fa' : 'configurer_2fa' };
  }

  private membreParEmail(email: string) {
    return this.db.query.membres.findFirst({ where: sql`lower(${membres.email}) = ${email.toLowerCase()}` });
  }
}
