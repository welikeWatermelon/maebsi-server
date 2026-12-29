import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { type AppConfig, appConfig } from './config/app.config.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule);
configureApp(app);
await app.listen(app.get<AppConfig>(appConfig.KEY).port);
