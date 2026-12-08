import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ConnexionService, type Contexte } from './connexion.service.js';
import { aLaPermission, type Permission } from './roles.js';

const CLE_PUBLIC = 're2t:public';
const CLE_SANS_DOUBLE_AUTH = 're2t:sans-double-auth';
const CLE_PERMISSION = 're2t:permission';

/** Route ouverte sans connexion (santé, demande de lien, connexion). */
export const Public = () => SetMetadata(CLE_PUBLIC, true);
/** Route utilisable avant d'avoir saisi le code de l'appli (configurer ou vérifier la double authentification). */
export const SansDoubleAuth = () => SetMetadata(CLE_SANS_DOUBLE_AUTH, true);
/** Droit exigé pour la route (voir PERMISSIONS dans roles.ts). */
export const ExigePermission = (p: Permission) => SetMetadata(CLE_PERMISSION, p);

type RequeteAuthentifiee = Request & { contexte?: Contexte };

/**
 * Garde globale : toute route exige une session dont le second facteur est confirmé,
 * sauf mention contraire (@Public, @SansDoubleAuth). Fermé par défaut : une route oubliée reste protégée.
 */
@Injectable()
export class GardeIdentite implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly connexion: ConnexionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const cibles = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(CLE_PUBLIC, cibles)) return true;

    const req = context.switchToHttp().getRequest<RequeteAuthentifiee>();
    const [schema, jeton] = (req.headers.authorization ?? '').split(' ');
    if (schema !== 'Bearer' || !jeton) throw new UnauthorizedException('Connexion requise.');
    const ctx = await this.connexion.authentifier(jeton);
    req.contexte = ctx;

    if (!ctx.doubleAuth && !this.reflector.getAllAndOverride<boolean>(CLE_SANS_DOUBLE_AUTH, cibles)) {
      // Le site affiche l'écran adapté selon le code renvoyé.
      throw new ForbiddenException(
        ctx.totpActive
          ? { code: 'DOUBLE_AUTH_REQUISE', message: 'Saisissez le code de votre appli d’authentification.' }
          : { code: 'DOUBLE_AUTH_A_CONFIGURER', message: 'Configurez la double authentification pour accéder à l’espace.' },
      );
    }

    const permission = this.reflector.getAllAndOverride<Permission | undefined>(CLE_PERMISSION, cibles);
    if (permission && !aLaPermission(ctx.role, permission)) {
      throw new ForbiddenException({ code: 'ACCES_REFUSE', message: 'Votre rôle ne donne pas accès à cette action.' });
    }
    return true;
  }
}

/** Contexte du membre connecté, posé par GardeIdentite. */
export const MembreConnecte = createParamDecorator((_: unknown, ctx: ExecutionContext): Contexte => {
  const contexte = ctx.switchToHttp().getRequest<RequeteAuthentifiee>().contexte;
  if (!contexte) throw new UnauthorizedException('Connexion requise.');
  return contexte;
});

