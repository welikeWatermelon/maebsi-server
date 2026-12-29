import type { HourlyForecast, Precipitation, Sky } from './forecast.js';

export type Period = 'MORNING' | 'DAY' | 'EVENING';
/** 준비할 비나 눈. NONE이면 마른 날. */
export type Wetness = 'NONE' | 'RAIN' | 'SNOW';

export interface PeriodWeather {
  period: Period;
  temperature: number;
  sky: Sky;
  precipitation: Precipitation;
  precipitationProbability: number;
}

export interface DayWeather {
  date: string;
  morning: PeriodWeather;
  day: PeriodWeather;
  evening: PeriodWeather;
  wetness: Wetness;
}

export class IncompleteForecastError extends Error {}

interface HourRange {
  from: number;
  to: number;
}

const MORNING_HOURS: HourRange = { from: 7, to: 9 };
const DAY_HOURS: HourRange = { from: 12, to: 15 };
const EVENING_HOURS: HourRange = { from: 18, to: 21 };
const OUTDOOR_HOURS: HourRange = {
  from: MORNING_HOURS.from,
  to: EVENING_HOURS.to,
};
/** 강수확률이 이 이상이면 예보가 '없음'이어도 비나 눈에 대비한다. */
const LIKELY_WET_PERCENT = 60;

const SKY_FROM_BEST: Sky[] = ['CLEAR', 'CLOUDY', 'OVERCAST'];
const PRECIPITATION_FROM_BEST: Precipitation[] = [
  'NONE',
  'RAIN',
  'SLEET',
  'SNOW',
];

/** 시간별 예보를 아침, 낮, 저녁으로 요약한다. 필요한 시간이 하나라도 없으면 IncompleteForecastError. */
export function summarizeDay(
  date: string,
  forecasts: HourlyForecast[],
): DayWeather {
  const morning = summarizePeriod(
    'MORNING',
    pickHours(date, forecasts, MORNING_HOURS),
    Math.min,
  );
  const day = summarizePeriod(
    'DAY',
    pickHours(date, forecasts, DAY_HOURS),
    Math.max,
  );
  const evening = summarizePeriod(
    'EVENING',
    pickHours(date, forecasts, EVENING_HOURS),
    Math.min,
  );
  const low = Math.min(morning.temperature, evening.temperature);
  const wetness = judgeWetness(pickHours(date, forecasts, OUTDOOR_HOURS), low);
  return { date, morning, day, evening, wetness };
}

export function lowTemperature({ morning, evening }: DayWeather): number {
  return Math.min(morning.temperature, evening.temperature);
}

/** 낮 기온이 아침·저녁보다 얼마나 높은지 */
export function temperatureGap(weather: DayWeather): number {
  return weather.day.temperature - lowTemperature(weather);
}

export function periodsOf({
  morning,
  day,
  evening,
}: DayWeather): PeriodWeather[] {
  return [morning, day, evening];
}

export function isSameWeather(a: DayWeather, b: DayWeather): boolean {
  return fingerprint(a) === fingerprint(b);
}

function fingerprint(weather: DayWeather): string {
  const periods = periodsOf(weather).map((p) => [
    p.temperature,
    p.sky,
    p.precipitation,
    p.precipitationProbability,
  ]);
  return JSON.stringify([weather.date, weather.wetness, periods]);
}

function pickHours(
  date: string,
  forecasts: HourlyForecast[],
  { from, to }: HourRange,
): HourlyForecast[] {
  return Array.from({ length: to - from + 1 }, (_, index) => {
    const prefix = `${date}T${String(from + index).padStart(2, '0')}`;
    const found = forecasts.find((forecast) => forecast.at.startsWith(prefix));
    if (!found)
      throw new IncompleteForecastError(`${prefix}시 예보가 없습니다.`);
    return found;
  });
}

function summarizePeriod(
  period: Period,
  hours: HourlyForecast[],
  pickTemperature: (...temperatures: number[]) => number,
): PeriodWeather {
  return {
    period,
    temperature: Math.round(
      pickTemperature(...hours.map((hour) => hour.temperature)),
    ),
    sky: findWorst(
      SKY_FROM_BEST,
      hours.map((hour) => hour.sky),
    ),
    precipitation: findWorst(
      PRECIPITATION_FROM_BEST,
      hours.map((hour) => hour.precipitation),
    ),
    precipitationProbability: Math.max(
      ...hours.map((hour) => hour.precipitationProbability),
    ),
  };
}

function findWorst<T>(fromBest: T[], values: T[]): T {
  return values.reduce((worst, value) =>
    fromBest.indexOf(value) > fromBest.indexOf(worst) ? value : worst,
  );
}

function judgeWetness(hours: HourlyForecast[], low: number): Wetness {
  const kinds = new Set(hours.map((hour) => hour.precipitation));
  if (kinds.has('SNOW') || kinds.has('SLEET')) return 'SNOW';
  if (kinds.has('RAIN')) return 'RAIN';
  const isLikelyWet = hours.some(
    (hour) => hour.precipitationProbability >= LIKELY_WET_PERCENT,
  );
  if (!isLikelyWet) return 'NONE';
  return low <= 0 ? 'SNOW' : 'RAIN';
}
