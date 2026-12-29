import { Inject, Injectable } from '@nestjs/common';
import {
  floorToHour,
  HOUR_MS,
  toKstDate,
  toKstHour,
  toKstIso,
} from '../common/utils/korean-time.js';
import { type AppConfig, appConfig } from '../config/app.config.js';
import type { HourlyForecast, Observation } from './domain/forecast.js';
import type { WeatherClient } from './interfaces/weather-client.interface.js';

const FORECAST_HOURS = 72;

/** API 키 없이 개발할 때 쓰는 가짜 겨울 날씨. 사흘에 한 번 저녁에 눈이 온다. */
@Injectable()
export class SampleWeatherClient implements WeatherClient {
  constructor(@Inject(appConfig.KEY) { isProduction }: AppConfig) {
    if (isProduction)
      throw new Error('가짜 날씨는 실제 서비스에서 쓸 수 없습니다.');
  }

  fetchForecast(issuedAt: Date): Promise<HourlyForecast[]> {
    const start = floorToHour(issuedAt).getTime();
    const hours = Array.from(
      { length: FORECAST_HOURS },
      (_, index) => start + (index + 1) * HOUR_MS,
    );
    return Promise.resolve(
      hours.map((hour) => createSampleHour(new Date(hour))),
    );
  }

  fetchObservation(now: Date): Promise<Observation> {
    const observedAt = floorToHour(now);
    return Promise.resolve({
      observedAt,
      temperature: createSampleHour(observedAt).temperature,
    });
  }
}

function createSampleHour(time: Date): HourlyForecast {
  const hour = toKstHour(time);
  const dayOfMonth = Number(toKstDate(time).slice(8));
  const isSnowing = dayOfMonth % 3 === 0 && hour >= 18;
  const dailyWave = -4 * Math.cos(((hour - 3) / 24) * 2 * Math.PI);
  return {
    at: toKstIso(time),
    temperature: Math.round((dayOfMonth % 5) - 4 + dailyWave),
    sky: isSnowing ? 'OVERCAST' : 'CLEAR',
    precipitation: isSnowing ? 'SNOW' : 'NONE',
    precipitationProbability: isSnowing ? 80 : 10,
  };
}
