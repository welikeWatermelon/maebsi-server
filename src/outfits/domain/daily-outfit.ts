import type { DayWeather } from '../../weather/domain/day-weather.js';
import type { Category } from './category.js';
import type { Outfit } from './outfit-item.js';
import type { WeatherKey } from './weather-key.js';

/** 그날 날씨와 거기서 정해지는 것 */
export interface DayPlan {
  date: string;
  issuedAt: Date;
  weather: DayWeather;
  key: WeatherKey;
}

/**
 * READY: 그날 만든 이미지 / FALLBACK: 예비 이미지
 * TEXT_ONLY: 맞는 이미지가 없어 글로만 추천. 틀린 옷 사진을 보여주지 않기 위해서다.
 */
export type LookStatus = 'READY' | 'FALLBACK' | 'TEXT_ONLY';

/** 추천할 옷과 그 사진 */
export interface Look {
  status: LookStatus;
  outfit: Outfit;
  imageId: string | null;
}

/** 준비가 끝난 추천 */
export interface DailyOutfit extends Look {
  date: string;
  category: Category;
  version: number;
  weatherKey: string;
  weather: DayWeather;
  issuedAt: Date;
}
