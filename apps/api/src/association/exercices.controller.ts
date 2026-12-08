import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { ExercicesService } from './exercices.service.js';
import { balanceSchema, exerciceSchema, idSchema, type ExerciceSaisie } from './schemas.js';

@ApiTags('association · exercices')
@Controller('association/exercices')
export class ExercicesController {
  constructor(private readonly exercices: ExercicesService) {}

  @Get()
  @ApiOperation({ summary: 'Exercices comptables, le plus récent en premier' })
  lister() {
    return this.exercices.lister();
  }

  @Post()
  @ApiOperation({ summary: 'Ouvrir un exercice' })
  creer(@Body(new ZodValidationPipe(exerciceSchema)) saisie: ExerciceSaisie) {
    return this.exercices.creer(saisie);
  }

  @Get(':id/balance')
  @ApiOperation({ summary: 'Balance des comptes de l’exercice (écritures validées, sauf inclureNonValidees=true)' })
  balance(
    @Param('id', new ZodValidationPipe(idSchema)) id: string,
    @Query(new ZodValidationPipe(balanceSchema)) q: { inclureNonValidees: boolean },
  ) {
    return this.exercices.balance(id, q.inclureNonValidees);
  }
}
