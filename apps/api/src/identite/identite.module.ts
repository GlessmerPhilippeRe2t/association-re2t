import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConnexionController, MoiController } from './connexion.controller.js';
import { ConnexionService } from './connexion.service.js';
import { DoubleAuthService } from './double-auth.service.js';
import { GardeIdentite } from './garde.js';
import { MembresController } from './membres.controller.js';
import { MembresService } from './membres.service.js';

/**
 * Module Identité (D-015) : connexion des membres du bureau et du CA à re2t.fr/espace,
 * double authentification obligatoire, rôles, gestion des accès par le président.
 * La garde est globale : toutes les routes de l'API sont protégées par défaut.
 */
@Global()
@Module({
  controllers: [ConnexionController, MoiController, MembresController],
  providers: [ConnexionService, DoubleAuthService, MembresService, { provide: APP_GUARD, useClass: GardeIdentite }],
  exports: [ConnexionService, DoubleAuthService, MembresService],
})
export class IdentiteModule {}
