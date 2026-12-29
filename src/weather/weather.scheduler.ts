import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { JobRunnerService, KST_CRON } from '../jobs/job-runner.service.js';
import { WeatherService } from './weather.service.js';

/** 같은 일을 여러 번 예약해 재시도를 대신한다. 이미 끝난 일은 서비스가 건너뛴다. */
@Injectable()
export class WeatherScheduler {
  constructor(
    private readonly jobs: JobRunnerService,
    private readonly weather: WeatherService,
  ) {}

  @Cron('20,25,30,35,45 2,5,8,11,14,17,20,23 * * *', KST_CRON)
  collectForecast(): Promise<void> {
    return this.jobs.run('예보 수집', () => this.weather.collectForecast());
  }

  @Cron('15,25 * * * *', KST_CRON)
  collectObservation(): Promise<void> {
    return this.jobs.run('현재 기온 수집', () =>
      this.weather.collectObservation(),
    );
  }

  @Cron('0 4 * * *', KST_CRON)
  deleteOld(): Promise<void> {
    return this.jobs.run('오래된 날씨 정리', () => this.weather.deleteOld());
  }
}
