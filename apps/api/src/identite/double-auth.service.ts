import { BadRequestException, ConflictException, HttpException, HttpStatus, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { and, count, eq, isNull } from 'drizzle-orm';
import { tracer } from '../common/journal.js';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';
import { DB, type Database } from '../database/database.module.js';
import { codesSecours, membres, sessions } from '../database/schema.js';
import type { Contexte } from './connexion.service.js';
import { Limiteur } from './limiteur.js';
import { Chiffreur, empreinte } from './secrets.js';
import { genererCodeSecours, genererSecretTotp, verifierTotp } from './totp.js';

export const NOMBRE_CODES_SECOURS = 10;
const EMETTEUR = 'RE2T';

export interface EtatDoubleAuth {
  active: boolean;
  codesSecoursRestants: number;
}

/**
 * Second facteur obligatoire (D-015) : code TOTP d'une appli d'authentification, ou code de secours.
 * Le lien e-mail ou le mot de passe reste le premier facteur.
 */
@Injectable()
export class DoubleAuthService {
  private readonly chiffreur: Chiffreur;
  /** 5 codes erronés par membre en 15 minutes, puis attente. */
  private readonly limite = new Limiteur(5, 15 * 60_000);

  constructor(
    @Inject(ENV) env: Env,
    @Inject(DB) private readonly db: Database,
  ) {
    this.chiffreur = new Chiffreur(env.CLE_CHIFFREMENT);
  }

  async etat(membreId: string): Promise<EtatDoubleAuth> {
    const m = await this.membre(membreId);
    const [{ n } = { n: 0 }] = await this.db
      .select({ n: count() })
      .from(codesSecours)
      .where(and(eq(codesSecours.membreId, membreId), isNull(codesSecours.utiliseLe)));
    return { active: !!m.totpActiveLe, codesSecoursRestants: m.totpActiveLe ? n : 0 };
  }

  /** Prépare un nouveau secret ; il ne devient actif qu'après confirmation par un premier code. */
  async preparer(membreId: string): Promise<{ secret: string; otpauthUri: string }> {
    const m = await this.membre(membreId);
    if (m.totpActiveLe) throw new ConflictException('La double authentification est déjà configurée.');
    const secret = genererSecretTotp();
    await this.db
      .update(membres)
      .set({ totpSecret: this.chiffreur.chiffrer(secret), totpDernierPas: null })
      .where(eq(membres.id, membreId));
    const libelle = `${EMETTEUR}:${encodeURIComponent(m.email)}`;
    return {
      secret,
      otpauthUri: `otpauth://totp/${libelle}?secret=${secret}&issuer=${EMETTEUR}&algorithm=SHA1&digits=6&period=30`,
    };
  }

  /** Active le second facteur, confirme la session, et renvoie les codes de secours (montrés une seule fois). */
  async activer(ctx: Contexte, code: string): Promise<{ codesSecours: string[] }> {
    const m = await this.membre(ctx.membreId);
    if (m.totpActiveLe) throw new ConflictException('La double authentification est déjà configurée.');
    if (!m.totpSecret) throw new BadRequestException('Commencez par afficher le QR code.');
    this.verifierLimite(ctx.membreId);
    const pas = /^\d{6}$/.test(code) ? verifierTotp(this.chiffreur.dechiffrer(m.totpSecret), code) : null;
    if (pas === null) return this.echec(ctx.membreId);

    const codes = this.nouveauxCodes();
    await this.db.transaction(async (tx) => {
      await tx.update(membres).set({ totpActiveLe: new Date(), totpDernierPas: pas, derniereConnexionLe: new Date() }).where(eq(membres.id, ctx.membreId));
      await tx.delete(codesSecours).where(eq(codesSecours.membreId, ctx.membreId));
      await tx.insert(codesSecours).values(codes.map((c) => ({ membreId: ctx.membreId, empreinte: empreinteCode(c) })));
      await tx.update(sessions).set({ doubleAuthLe: new Date() }).where(eq(sessions.id, ctx.sessionId));
      await tracer(tx, { acteur: ctx.membreId, action: 'double_auth_activee', entite: 'membre', entiteId: ctx.membreId });
    });
    this.limite.effacer(ctx.membreId);
    return { codesSecours: codes };
  }

  /** Confirme la session en cours par le second facteur. */
  async verifier(ctx: Contexte, code: string): Promise<void> {
    await this.controlerCode(ctx.membreId, code);
    await this.db.update(sessions).set({ doubleAuthLe: new Date() }).where(eq(sessions.id, ctx.sessionId));
    await this.db.update(membres).set({ derniereConnexionLe: new Date() }).where(eq(membres.id, ctx.membreId));
  }

  /** Nouveaux codes de secours (les anciens ne marchent plus). Un code valide est exigé. */
  async regenererCodes(ctx: Contexte, code: string): Promise<{ codesSecours: string[] }> {
    await this.controlerCode(ctx.membreId, code);
    const codes = this.nouveauxCodes();
    await this.db.transaction(async (tx) => {
      await tx.delete(codesSecours).where(eq(codesSecours.membreId, ctx.membreId));
      await tx.insert(codesSecours).values(codes.map((c) => ({ membreId: ctx.membreId, empreinte: empreinteCode(c) })));
    });
    return { codesSecours: codes };
  }

  /**
   * Remise à zéro par le président (téléphone perdu) : le membre configurera une nouvelle appli
   * à sa prochaine connexion. Ses sessions sont fermées par l'appelant.
   */
  async reinitialiser(membreId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.update(membres).set({ totpSecret: null, totpActiveLe: null, totpDernierPas: null }).where(eq(membres.id, membreId));
      await tx.delete(codesSecours).where(eq(codesSecours.membreId, membreId));
    });
  }

  /** Code TOTP (jamais deux fois le même) ou code de secours (consommé). */
  async controlerCode(membreId: string, code: string): Promise<void> {
    const m = await this.membre(membreId);
    if (!m.totpActiveLe || !m.totpSecret) throw new BadRequestException('La double authentification n’est pas configurée.');
    this.verifierLimite(membreId);

    if (/^\d{6}$/.test(code)) {
      const pas = verifierTotp(this.chiffreur.dechiffrer(m.totpSecret), code);
      if (pas === null || (m.totpDernierPas !== null && pas <= m.totpDernierPas)) return this.echec(membreId);
      await this.db.update(membres).set({ totpDernierPas: pas }).where(eq(membres.id, membreId));
    } else {
      const [utilise] = await this.db
        .update(codesSecours)
        .set({ utiliseLe: new Date() })
        .where(and(eq(codesSecours.membreId, membreId), eq(codesSecours.empreinte, empreinteCode(code)), isNull(codesSecours.utiliseLe)))
        .returning({ id: codesSecours.id });
      if (!utilise) return this.echec(membreId);
      await tracer(this.db, { acteur: membreId, action: 'code_secours_utilise', entite: 'membre', entiteId: membreId });
    }
    this.limite.effacer(membreId);
  }

  private nouveauxCodes(): string[] {
    return Array.from({ length: NOMBRE_CODES_SECOURS }, genererCodeSecours);
  }

  private async membre(membreId: string) {
    const m = await this.db.query.membres.findFirst({ where: eq(membres.id, membreId) });
    if (!m) throw new UnauthorizedException('Connexion requise.');
    return m;
  }

  private verifierLimite(membreId: string): void {
    if (this.limite.estBloque(membreId)) {
      throw new HttpException('Trop de codes erronés. Réessayez dans 15 minutes.', HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  private echec(membreId: string): never {
    this.limite.enregistrer(membreId);
    throw new BadRequestException('Code incorrect.');
  }
}

function empreinteCode(code: string): string {
  return empreinte(code.toLowerCase().replace('-', ''));
}
