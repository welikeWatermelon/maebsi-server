import { Inject, Injectable } from '@nestjs/common';
import { ClockService } from '../clock/clock.service.js';
import { DAY_MS } from '../common/utils/korean-time.js';
import type { ForecastSnapshot, Observation } from './domain/forecast.js';
import { findLatestIssue } from './domain/issue-time.js';
import { ForecastRepository } from './forecast.repository.js';
import {
  WEATHER_CLIENT,
  type WeatherClient,
} from './interfaces/weather-client.interface.js';
import { ObservationRepository } from './observation.repository.js';

const KEEP_DAYS = 30;

@Injectable()
export class WeatherService {
  constructor(
    @Inject(WEATHER_CLIENT) private readonly client: WeatherClient,
    private readonly forecasts: ForecastRepository,
    private readonly observations: ObservationRepository,
    private readonly clock: ClockService,
  ) {}

  /** 최근 발표를 한 번만 받아 저장한다. 이미 있으면 바깥 서비스를 부르지 않는다. */
  async collectForecast(): Promise<void> {
    const now = this.clock.now();
    const issuedAt = findLatestIssue(now);
    if (await this.forecasts.exists(issuedAt)) return;

    const hourly = await this.client.fetchForecast(issuedAt);
    if (hourly.length === 0) throw new Error('빈 예보를 받았습니다.');
    await this.forecasts.save({ issuedAt, hourly }, now);
  }

  async collectObservation(): Promise<void> {
    await this.observations.save(
      await this.client.fetchObservation(this.clock.now()),
    );
  }

  findLatestForecast(): Promise<ForecastSnapshot | undefined> {
    return this.forecasts.findLatest();
  }

  findLatestObservation(): Promise<Observation | undefined> {
    return this.observations.findLatest();
  }

  async deleteOld(): Promise<void> {
    const limit = new Date(this.clock.now().getTime() - KEEP_DAYS * DAY_MS);
    await this.forecasts.deleteBefore(limit);
    await this.observations.deleteBefore(limit);
  }
}
