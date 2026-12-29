import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ClockService } from '../clock/clock.service.js';
import { addDays, toKstDate } from '../common/utils/korean-time.js';
import { JobRunnerService, KST_CRON } from '../jobs/job-runner.service.js';
import { PreparationService } from './preparation.service.js';

/** @Cron은 함수 하나에 하나만 붙인다. 두 개를 붙이면 하나만 등록된다. */
@Injectable()
export class OutfitsScheduler {
  constructor(
    private readonly jobs: JobRunnerService,
    private readonly preparation: PreparationService,
    private readonly clock: ClockService,
  ) {}

  @Cron('*/10 20,21 * * *', KST_CRON)
  prepareTomorrow(): Promise<void> {
    return this.jobs.run('전날 밤 준비', () =>
      this.preparation.prepare(addDays(this.today(), 1)),
    );
  }

  @Cron('22,32,42 5 * * *', KST_CRON)
  refreshToday(): Promise<void> {
    return this.jobs.run('새벽 갱신', () =>
      this.preparation.refresh(this.today()),
    );
  }

  private today(): string {
    return toKstDate(this.clock.now());
  }
}
