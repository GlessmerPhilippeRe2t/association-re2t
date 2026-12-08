import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { AssociationModule } from './association/association.module.js';
import { ConfigModule } from './config/config.module.js';
import { CourrielModule } from './courriel/courriel.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { IdentiteModule } from './identite/identite.module.js';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        transport: process.env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
        // RGPD : jamais de cookies, d'en-têtes d'authentification ni d'adresses IP dans les journaux.
        redact: ['req.headers.authorization', 'req.headers.cookie', 'req.remoteAddress'],
        autoLogging: { ignore: (req) => req.url?.startsWith('/health') ?? false },
      },
    }),
    ConfigModule,
    DatabaseModule,
    CourrielModule,
    IdentiteModule,
    HealthModule,
    AssociationModule,
  ],
})
export class AppModule {}
