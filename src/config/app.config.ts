import { resolve } from 'node:path';
import { type ConfigType, registerAs } from '@nestjs/config';
import { z } from 'zod';

const booleanString = z.enum(['true', 'false']).default('false');

/** 서버를 켤 때 검사한다. 값이 틀리면 켜지지 않는다. DB 접속 정보(PG*)는 pg가 직접 읽는다. */
export const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().int().default(3000),
  IMAGE_DIR: z.string().default('data/images'),
  PUBLIC_BASE_URL: z.url().default('http://localhost:3000'),
  SCHEDULER_ENABLED: booleanString,
  TRUST_PROXY: booleanString,
  /** 통합 테스트끼리 데이터가 섞이지 않게 나눌 때만 쓴다. */
  DATABASE_SCHEMA: z.string().optional(),
});

/** 환경변수는 이 파일에서만 읽는다. */
export const appConfig = registerAs('app', () => {
  const env = envSchema.parse(process.env);
  return {
    isProduction: env.NODE_ENV === 'production',
    port: env.PORT,
    imageDir: resolve(env.IMAGE_DIR),
    publicBaseUrl: env.PUBLIC_BASE_URL.replace(/\/$/, ''),
    isSchedulerEnabled: env.SCHEDULER_ENABLED === 'true',
    isBehindProxy: env.TRUST_PROXY === 'true',
    databaseSchema: env.DATABASE_SCHEMA,
  };
});

export type AppConfig = ConfigType<typeof appConfig>;
