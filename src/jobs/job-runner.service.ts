import { Inject, Injectable, Logger } from '@nestjs/common';
import { type AppConfig, appConfig } from '../config/app.config.js';

/** 모든 예약 작업에 붙이는 설정. 앞 실행이 끝나기 전에는 다음 실행을 시작하지 않는다. */
export const KST_CRON = { timeZone: 'Asia/Seoul', waitForCompletion: true };

/** 아직 할 수 없는 일이라는 뜻. 실패가 아니라서 다음 차례에 다시 시도한다. */
export class NotReadyError extends Error {}

@Injectable()
export class JobRunnerService {
  private readonly logger = new Logger(JobRunnerService.name);

  constructor(@Inject(appConfig.KEY) private readonly config: AppConfig) {}

  /** 작업 하나가 실패해도 서버와 다른 작업은 계속 돈다. */
  async run(name: string, job: () => Promise<void>): Promise<void> {
    if (!this.config.isSchedulerEnabled) return;
    try {
      await job();
    } catch (error) {
      if (error instanceof NotReadyError)
        this.logger.log(`${name} 대기: ${error.message}`);
      else
        this.logger.error(
          `${name} 실패`,
          error instanceof Error ? error.stack : error,
        );
    }
  }
}
