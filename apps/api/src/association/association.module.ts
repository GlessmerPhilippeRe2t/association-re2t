import { Module } from '@nestjs/common';
import { ComptesController } from './comptes.controller.js';
import { EcrituresController } from './ecritures.controller.js';
import { EcrituresService } from './ecritures.service.js';
import { ExercicesController } from './exercices.controller.js';
import { ExercicesService } from './exercices.service.js';

/** Module Association (D-011) : trésorerie de RE2T, exposée sous /v1/association/... */
@Module({
  controllers: [ComptesController, ExercicesController, EcrituresController],
  providers: [EcrituresService, ExercicesService],
})
export class AssociationModule {}
