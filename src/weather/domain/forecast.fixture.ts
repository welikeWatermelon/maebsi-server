import type { HourlyForecast, Precipitation } from './forecast.js';

interface FixtureOptions {
  /** 따로 적지 않은 시간의 기온 */
  base: number;
  temperatures?: Record<number, number>;
  precipitation?: Record<number, Precipitation>;
  probability?: Record<number, number>;
}

/** 테스트에서 쓰는 하루치(24시간) 예보. 바꾸고 싶은 시간만 적는다. */
export function createDayForecast(
  date: string,
  options: FixtureOptions,
): HourlyForecast[] {
  return Array.from({ length: 24 }, (_, hour) => ({
    at: `${date}T${String(hour).padStart(2, '0')}:00:00+09:00`,
    temperature: options.temperatures?.[hour] ?? options.base,
    sky: 'CLEAR',
    precipitation: options.precipitation?.[hour] ?? 'NONE',
    precipitationProbability: options.probability?.[hour] ?? 0,
  }));
}
