import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { ENV } from './config/config.module.js';
import type { Env } from './config/env.js';

// En local : charge .env (sans écraser les variables déjà définies). En production, Coolify fournit les variables.
if (existsSync('.env')) process.loadEnvFile('.env');

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const env = app.get<Env>(ENV);
  if (env.NODE_ENV === 'production') {
    // Garde-fou : aucune mise en ligne tant que la connexion des membres du bureau (D-015) n'existe pas.
    throw new Error("Démarrage en production refusé : l'authentification n'est pas encore en place.");
  }

  app.useLogger(app.get(Logger));
  app.use(helmet());
  app.enableCors({ origin: env.CORS_ORIGINS, credentials: true });
  app.setGlobalPrefix('v1', { exclude: ['health/live', 'health/ready'] });
  app.enableShutdownHooks();

  const openApi = new DocumentBuilder()
    .setTitle('API RE2T')
    .setDescription("API de l'association RE2T : module Association (trésorerie). Montants en centimes.")
    .setVersion('0.1.0')
    .build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, openApi));

  // Tant que la connexion n'existe pas, l'API n'écoute que sur la machine locale.
  await app.listen(env.PORT, '127.0.0.1');
}

void bootstrap();
