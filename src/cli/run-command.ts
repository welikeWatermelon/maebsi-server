import type { INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';

/** 서버와 같은 구성으로 명령 하나를 실행하고 끝낸다. 예약 작업은 돌리지 않는다. */
export async function runCommand(
  command: (app: INestApplicationContext) => Promise<void>,
): Promise<void> {
  process.env.SCHEDULER_ENABLED = 'false';
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    await command(app);
  } finally {
    await app.close();
  }
}
