import { Injectable, Logger } from '@nestjs/common';
import { ClockService } from '../clock/clock.service.js';
import {
  addDays,
  kstDateTime,
  MINUTE_MS,
} from '../common/utils/korean-time.js';
import { NotReadyError } from '../jobs/job-runner.service.js';
import { isSameWeather, summarizeDay } from '../weather/domain/day-weather.js';
import { WeatherService } from '../weather/weather.service.js';
import { DailyOutfitsRepository } from './daily-outfits.repository.js';
import { CATEGORIES } from './domain/category.js';
import type { DailyOutfit, DayPlan, Look } from './domain/daily-outfit.js';
import { formatWeatherKey, toWeatherKey } from './domain/weather-key.js';
import { LooksService } from './looks.service.js';

const STALE_AFTER_MS = 15 * MINUTE_MS;
/** 전날 20시 발표를 기다린다. 21시부터는 가진 것 중 가장 새 예보로 만든다. */
const EVENING_ISSUE_HOUR = 20;
const EVENING_DEADLINE_HOUR = 21;

/** 언제, 무엇을 다시 준비할지 정한다. */
@Injectable()
export class PreparationService {
  private readonly logger = new Logger(PreparationService.name);

  constructor(
    private readonly weather: WeatherService,
    private readonly looks: LooksService,
    private readonly dailyOutfits: DailyOutfitsRepository,
    private readonly clock: ClockService,
  ) {}

  /** 전날 밤 준비. 여러 번 불러도 끝난 카테고리는 건너뛴다. */
  async prepare(date: string): Promise<void> {
    const plan = await this.plan(date);
    for (const category of CATEGORIES) {
      const now = this.clock.now();
      const staleBefore = new Date(now.getTime() - STALE_AFTER_MS);
      if (
        !(await this.dailyOutfits.claim(date, category, { now, staleBefore }))
      )
        continue;
      await this.save(plan, category, await this.looks.create(plan, category));
    }
  }

  /** 새벽 갱신. 옷이 달라질 만큼 예보가 바뀌었을 때만 예비 이미지로 바꾼다. */
  async refresh(date: string): Promise<void> {
    await this.prepare(date); // 밤에 못 만든 카테고리가 있으면 지금 만든다.
    const plan = await this.plan(date);
    for (const current of await this.dailyOutfits.findFinished(date)) {
      if (current.weatherKey !== formatWeatherKey(plan.key)) {
        await this.save(
          plan,
          current.category,
          await this.looks.createWithoutNewImage(plan, current.category),
        );
      } else if (!isSameWeather(current.weather, plan.weather)) {
        await this.save(plan, current.category, current);
      }
    }
  }

  private async plan(date: string): Promise<DayPlan> {
    const forecast = await this.weather.findLatestForecast();
    const eve = addDays(date, -1);
    const isBeforeDeadline =
      this.clock.now() < kstDateTime(eve, EVENING_DEADLINE_HOUR);
    const isTooOld =
      !forecast || forecast.issuedAt < kstDateTime(eve, EVENING_ISSUE_HOUR);
    if (!forecast || (isTooOld && isBeforeDeadline)) {
      throw new NotReadyError(`${date} 준비에 쓸 예보가 아직 없습니다.`);
    }
    const weather = summarizeDay(date, forecast.hourly);
    return {
      date,
      issuedAt: forecast.issuedAt,
      weather,
      key: toWeatherKey(weather),
    };
  }

  private async save(
    plan: DayPlan,
    category: DailyOutfit['category'],
    look: Look,
  ): Promise<void> {
    await this.dailyOutfits.save(plan, category, look, this.clock.now());
    this.logger.log(
      `${plan.date} ${category} ${look.status} ${formatWeatherKey(plan.key)}`,
    );
  }
}
