import { describe, expect, it } from 'vitest';
import {
  IncompleteForecastError,
  isSameWeather,
  periodsOf,
  summarizeDay,
} from './day-weather.js';
import { createDayForecast } from './forecast.fixture.js';

const DATE = '2027-01-15';
const summarize = (options: Parameters<typeof createDayForecast>[1]) =>
  summarizeDay(DATE, createDayForecast(DATE, options));

describe('summarizeDay', () => {
  it('아침은 최저, 낮은 최고, 저녁은 최저 기온을 쓴다', () => {
    const weather = summarize({
      base: 0,
      temperatures: { 7: -6, 9: -3, 14: 3, 15: 2, 18: 1, 21: -2 },
    });
    expect(periodsOf(weather).map((period) => period.temperature)).toEqual([
      -6, 3, -2,
    ]);
  });

  it('한 시간만 눈이 와도 그 시간대는 눈이다', () => {
    const weather = summarize({ base: 0, precipitation: { 20: 'SNOW' } });
    expect(periodsOf(weather).map((period) => period.precipitation)).toEqual([
      'NONE',
      'NONE',
      'SNOW',
    ]);
  });

  it('필요한 시간의 예보가 빠지면 만들지 않는다', () => {
    const forecasts = createDayForecast(DATE, { base: 0 }).filter(
      (hour) => !hour.at.includes('T19'),
    );
    expect(() => summarizeDay(DATE, forecasts)).toThrow(
      IncompleteForecastError,
    );
  });

  it.each([
    [
      '비와 눈이 섞이면 눈',
      { base: 1, precipitation: { 8: 'RAIN', 20: 'SLEET' } },
      'SNOW',
    ],
    ['강수확률 59%는 마른 날', { base: 10, probability: { 13: 59 } }, 'NONE'],
    ['강수확률 60%부터 비', { base: 10, probability: { 13: 60 } }, 'RAIN'],
    [
      '영하에서 강수확률 60%면 눈',
      { base: -2, probability: { 13: 60 } },
      'SNOW',
    ],
    [
      '새벽 3시에만 오는 비는 무시',
      { base: 10, precipitation: { 3: 'RAIN' } },
      'NONE',
    ],
  ] as const)('%s', (_name, options, expected) => {
    expect(summarize(options).wetness).toBe(expected);
  });
});

describe('isSameWeather', () => {
  it('기온이 1도만 달라도 다른 날씨다', () => {
    expect(isSameWeather(summarize({ base: 0 }), summarize({ base: 0 }))).toBe(
      true,
    );
    expect(isSameWeather(summarize({ base: 0 }), summarize({ base: 1 }))).toBe(
      false,
    );
  });
});
