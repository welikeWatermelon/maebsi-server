import { Injectable } from '@nestjs/common';
import { ClockService } from '../clock/clock.service.js';
import { ApiException } from '../common/exceptions/api.exception.js';
import { addDays, monthRange, toKstDate } from '../common/utils/korean-time.js';
import type {
  HourlyForecast,
  Observation,
} from '../weather/domain/forecast.js';
import { WeatherService } from '../weather/weather.service.js';
import { DailyOutfitsRepository } from './daily-outfits.repository.js';
import type { Category } from './domain/category.js';
import type { DailyOutfit } from './domain/daily-outfit.js';

const WIDGET_HOURS = 24;

export interface WidgetData {
  observation: Observation;
  upcoming: HourlyForecast[];
  today: DailyOutfit | undefined;
  tomorrow: DailyOutfit | undefined;
}

/** 준비된 추천을 읽는다. 만들거나 고치지 않는다. */
@Injectable()
export class RecommendationsService {
  constructor(
    private readonly dailyOutfits: DailyOutfitsRepository,
    private readonly weather: WeatherService,
    private readonly clock: ClockService,
  ) {}

  /** date를 비우면 오늘(한국 날짜) */
  async get(
    category: Category,
    date = toKstDate(this.clock.now()),
  ): Promise<DailyOutfit> {
    const found = await this.dailyOutfits.findOne(date, category);
    if (!found) throw new ApiException('RECOMMENDATION_NOT_READY');
    return found;
  }

  /** 그 달의 추천. 오늘보다 뒤의 날은 미리 보여주지 않는다. */
  getMonth(category: Category, month: string): Promise<DailyOutfit[]> {
    const { from, to } = monthRange(month);
    const today = toKstDate(this.clock.now());
    return this.dailyOutfits.findFinishedBetween(
      { from, to: to < today ? to : today },
      category,
    );
  }

  async getWidgetData(category: Category): Promise<WidgetData> {
    const now = this.clock.now();
    const today = toKstDate(now);
    const observation = await this.weather.findLatestObservation();
    if (!observation) throw new ApiException('WEATHER_UNAVAILABLE');

    const forecast = await this.weather.findLatestForecast();
    const upcoming =
      forecast?.hourly
        .filter((hour) => new Date(hour.at) > now)
        .slice(0, WIDGET_HOURS) ?? [];
    return {
      observation,
      upcoming,
      today: await this.dailyOutfits.findOne(today, category),
      tomorrow: await this.dailyOutfits.findOne(addDays(today, 1), category),
    };
  }
}
