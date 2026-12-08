import { Global, Module } from '@nestjs/common';
import { CourrielService } from './courriel.service.js';

@Global()
@Module({ providers: [CourrielService], exports: [CourrielService] })
export class CourrielModule {}
