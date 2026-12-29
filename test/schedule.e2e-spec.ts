import { SchedulerRegistry } from '@nestjs/schedule';
import { expect, it } from 'vitest';
import { startTestApp } from './utils/test-app.js';

it('예약 작업이 한국 시간으로 모두 등록된다', async () => {
  const test = await startTestApp();
  const jobs = [
    ...test.app
      .get(SchedulerRegistry, { strict: false })
      .getCronJobs()
      .values(),
  ];
  const times = new Set(
    jobs.flatMap((job) =>
      job
        .nextDates(200)
        .map((next) => next.setZone('Asia/Seoul').toFormat('HH:mm')),
    ),
  );
  await test.stop();

  const evening = [
    '20:20',
    '20:30',
    '20:40',
    '20:50',
    '21:00',
    '21:10',
    '21:20',
  ];
  const morning = ['05:20', '05:22', '05:32', '05:42'];
  expect([...evening, ...morning].filter((time) => !times.has(time))).toEqual(
    [],
  );
});
