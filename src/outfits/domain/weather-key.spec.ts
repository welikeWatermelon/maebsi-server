import { describe, expect, it } from 'vitest';
import { summarizeDay } from '../../weather/domain/day-weather.js';
import { createDayForecast } from '../../weather/domain/forecast.fixture.js';
import {
  ALL_WEATHER_KEYS,
  findNearbyKeys,
  toWeatherKey,
} from './weather-key.js';

const DATE = '2027-01-15';
const keyOf = (options: Parameters<typeof createDayForecast>[1]) =>
  toWeatherKey(summarizeDay(DATE, createDayForecast(DATE, options)));

describe('toWeatherKey', () => {
  it.each([
    [-5, 'UNDER_M5'],
    [-4, 'M4_4'],
    [4, 'M4_4'],
    [5, 'P5_11'],
    [11, 'P5_11'],
    [12, 'P12_19'],
    [19, 'P12_19'],
    [20, 'P20_26'],
    [26, 'P20_26'],
    [27, 'OVER_27'],
  ])('최저 %i도는 %s 구간', (base, band) => {
    expect(keyOf({ base }).band).toBe(band);
  });

  it('아침과 저녁 중 더 추운 쪽에 맞춘다', () => {
    expect(keyOf({ base: 10, temperatures: { 21: 3 } }).band).toBe('M4_4');
  });

  it('드문 조합은 가까운 구간으로 모은다', () => {
    expect(keyOf({ base: -8, precipitation: { 8: 'RAIN' } })).toEqual({
      band: 'M4_4',
      wetness: 'RAIN',
    });
    expect(keyOf({ base: 13, precipitation: { 8: 'SNOW' } })).toEqual({
      band: 'P5_11',
      wetness: 'SNOW',
    });
  });
});

it('날씨 키는 14개다', () => {
  expect(ALL_WEATHER_KEYS).toHaveLength(14);
});

it('끝 구간은 옆이 하나뿐이다', () => {
  expect(
    findNearbyKeys({ band: 'UNDER_M5', wetness: 'NONE' }).map(
      (key) => key.band,
    ),
  ).toEqual(['UNDER_M5', 'M4_4']);
});
