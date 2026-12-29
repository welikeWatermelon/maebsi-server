import type { HourlyForecast, Observation } from '../domain/forecast.js';

/** 날씨를 주는 바깥 서비스. 기상청 연동은 이 인터페이스를 구현해 끼운다. */
export interface WeatherClient {
  /** issuedAt에 발표된 예보. 다음 날 21시까지는 꼭 들어 있어야 한다. */
  fetchForecast(issuedAt: Date): Promise<HourlyForecast[]>;
  fetchObservation(now: Date): Promise<Observation>;
}

export const WEATHER_CLIENT = Symbol('WEATHER_CLIENT');
