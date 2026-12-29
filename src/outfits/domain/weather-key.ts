import {
  type DayWeather,
  lowTemperature,
  type Wetness,
} from '../../weather/domain/day-weather.js';

/** 겉옷이 바뀌는 기온 구간. 추운 순서대로. */
export const BANDS = [
  'UNDER_M5',
  'M4_4',
  'P5_11',
  'P12_19',
  'P20_26',
  'OVER_27',
] as const;
export type Band = (typeof BANDS)[number];

/** 옷을 고르는 단위. 이 값이 같으면 같은 옷을 입어도 된다. */
export interface WeatherKey {
  band: Band;
  wetness: Wetness;
}

/** 구간마다 포함하는 가장 높은 기온. 마지막 구간은 끝이 없다. */
const BAND_MAX_TEMPERATURES: Record<Band, number> = {
  UNDER_M5: -5,
  M4_4: 4,
  P5_11: 11,
  P12_19: 19,
  P20_26: 26,
  OVER_27: Infinity,
};
const COLDEST_RAIN_BAND: Band = 'M4_4';
const WARMEST_SNOW_BAND: Band = 'P5_11';

/** 실제로 나오는 조합만 모은 14개. 예비 옷차림도 이 단위로 준비한다. */
export const ALL_WEATHER_KEYS: WeatherKey[] = [
  ...BANDS.map((band) => ({ band, wetness: 'NONE' as const })),
  ...BANDS.filter((band) => !isColder(band, COLDEST_RAIN_BAND)).map((band) => ({
    band,
    wetness: 'RAIN' as const,
  })),
  ...BANDS.filter((band) => !isColder(WARMEST_SNOW_BAND, band)).map((band) => ({
    band,
    wetness: 'SNOW' as const,
  })),
];

export function toWeatherKey(weather: DayWeather): WeatherKey {
  const low = lowTemperature(weather);
  const band =
    BANDS.find((candidate) => low <= BAND_MAX_TEMPERATURES[candidate]) ??
    'OVER_27';
  return {
    band: moveToRealisticBand(band, weather.wetness),
    wetness: weather.wetness,
  };
}

export function formatWeatherKey({ band, wetness }: WeatherKey): string {
  return `${band}_${wetness}`;
}

/** 같은 구간을 먼저, 그다음 바로 옆 구간. 두 칸 떨어진 옷은 날씨에 맞지 않아 넣지 않는다. */
export function findNearbyKeys({ band, wetness }: WeatherKey): WeatherKey[] {
  const index = BANDS.indexOf(band);
  return [BANDS[index], BANDS[index - 1], BANDS[index + 1]]
    .filter((candidate) => candidate !== undefined)
    .map((candidate) => ({ band: candidate, wetness }));
}

/** 영하 8도의 비처럼 드문 조합은 준비하지 않고 가까운 구간으로 모은다. */
function moveToRealisticBand(band: Band, wetness: Wetness): Band {
  if (wetness === 'RAIN' && isColder(band, COLDEST_RAIN_BAND))
    return COLDEST_RAIN_BAND;
  if (wetness === 'SNOW' && isColder(WARMEST_SNOW_BAND, band))
    return WARMEST_SNOW_BAND;
  return band;
}

function isColder(a: Band, b: Band): boolean {
  return BANDS.indexOf(a) < BANDS.indexOf(b);
}
