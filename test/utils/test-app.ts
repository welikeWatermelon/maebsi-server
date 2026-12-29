import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import sharp from 'sharp';
import { AppModule } from '../../src/app.module.js';
import { configureApp } from '../../src/app.setup.js';
import { ClockService } from '../../src/clock/clock.service.js';
import { type AppConfig, appConfig } from '../../src/config/app.config.js';
import { DatabaseService } from '../../src/database/database.service.js';
import {
  IMAGE_GENERATOR,
  type ImageGenerator,
  type ImageRequest,
} from '../../src/images/interfaces/image-generator.interface.js';
import { PlaceholderImageGenerator } from '../../src/images/placeholder-image.generator.js';
import type {
  HourlyForecast,
  Observation,
} from '../../src/weather/domain/forecast.js';
import {
  WEATHER_CLIENT,
  type WeatherClient,
} from '../../src/weather/interfaces/weather-client.interface.js';

export class FakeWeatherClient implements WeatherClient {
  hourly: HourlyForecast[] = [];
  observation: Observation = {
    temperature: -3,
    observedAt: new Date('2027-01-14T20:00:00+09:00'),
  };
  isDown = false;

  fetchForecast(): Promise<HourlyForecast[]> {
    return this.isDown
      ? Promise.reject(new Error('날씨 서버가 멈춤'))
      : Promise.resolve(this.hourly);
  }

  fetchObservation(): Promise<Observation> {
    return Promise.resolve(this.observation);
  }
}

export class FakeImageGenerator implements ImageGenerator {
  requests: ImageRequest[] = [];
  /** 앞에서부터 하나씩 쓴다. 비어 있으면 정상 이미지를 만든다. */
  failures: ('ERROR' | 'BROKEN_FILE' | 'OPAQUE')[] = [];
  private readonly placeholder = new PlaceholderImageGenerator({
    ...appConfig(),
    isProduction: false,
  });

  generate(request: ImageRequest): Promise<Buffer> {
    this.requests.push(request);
    const failure = this.failures.shift();
    if (failure === 'ERROR') return Promise.reject(new Error('차단됨'));
    if (failure === 'BROKEN_FILE')
      return Promise.resolve(Buffer.from('이미지가 아님'));
    if (failure === 'OPAQUE') return createOpaqueImage();
    return this.placeholder.generate(request);
  }
}

function createOpaqueImage(): Promise<Buffer> {
  return sharp({
    create: { width: 900, height: 1200, channels: 3, background: '#DADDE0' },
  })
    .png()
    .toBuffer();
}

export class FakeClock extends ClockService {
  private current = new Date();

  override now(): Date {
    return this.current;
  }

  /** 한국 시각으로 맞춘다. 예: set('2027-01-14T20:40') */
  set(kst: string): void {
    this.current = new Date(`${kst}:00+09:00`);
  }
}

export interface TestApp {
  app: NestExpressApplication;
  server: Server;
  db: DatabaseService;
  weather: FakeWeatherClient;
  images: FakeImageGenerator;
  clock: FakeClock;
  stop: () => Promise<void>;
}

/** 실제 PostgreSQL에 임시 스키마를 만들어 서버를 띄운다. 바깥 서비스와 시계만 가짜다. */
export async function startTestApp(): Promise<TestApp> {
  if (!process.env.PGHOST)
    throw new Error(
      'PostgreSQL이 필요합니다. README의 "처음 한 번"을 먼저 해 주세요.',
    );
  const databaseSchema = `test_${randomUUID().replaceAll('-', '')}`;
  const admin = new pg.Pool();
  await admin.query(`CREATE SCHEMA ${databaseSchema}`);

  const config = await createTestConfig(databaseSchema);
  const fakes = {
    weather: new FakeWeatherClient(),
    images: new FakeImageGenerator(),
    clock: new FakeClock(),
  };
  const app = await createTestApplication(config, fakes);
  return {
    ...fakes,
    app,
    server: app.getHttpServer(),
    db: app.get(DatabaseService),
    stop: async () => {
      await app.close();
      await admin.query(`DROP SCHEMA ${databaseSchema} CASCADE`);
      await admin.end();
      await rm(config.imageDir, { recursive: true, force: true });
    },
  };
}

async function createTestConfig(databaseSchema: string): Promise<AppConfig> {
  return {
    isProduction: false,
    port: 0,
    imageDir: await mkdtemp(join(tmpdir(), 'maebsi-')),
    publicBaseUrl: 'http://test.local',
    isSchedulerEnabled: false,
    isBehindProxy: false,
    databaseSchema,
  };
}

async function createTestApplication(
  config: AppConfig,
  fakes: Pick<TestApp, 'weather' | 'images' | 'clock'>,
): Promise<NestExpressApplication> {
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(appConfig.KEY)
    .useValue(config)
    .overrideProvider(WEATHER_CLIENT)
    .useValue(fakes.weather)
    .overrideProvider(IMAGE_GENERATOR)
    .useValue(fakes.images)
    .overrideProvider(ClockService)
    .useValue(fakes.clock)
    .compile();
  const app = module.createNestApplication<NestExpressApplication>({
    logger: false,
  });
  configureApp(app);
  await app.init();
  return app;
}
