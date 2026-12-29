import type { Wetness } from '../../weather/domain/day-weather.js';
import type { Sky } from '../../weather/domain/forecast.js';
import type { Category } from '../domain/category.js';
import type { DailyOutfit } from '../domain/daily-outfit.js';

export interface MonthDay {
  date: string;
  /** 낮 기온과 낮 하늘 */
  temperature: number;
  sky: Sky;
  /** 하루 중 비나 눈. 진눈깨비는 SNOW로 준다. */
  precipitation: Wetness;
  thumbnailUrl: string | null;
  /** 입는 순서대로. 사진이 없는 날 쓴다. */
  colors: string[];
}

export interface MonthResponseDto {
  month: string;
  category: Category;
  days: MonthDay[];
}

export function toMonthDay(
  daily: DailyOutfit,
  thumbnailUrl: string | null,
): MonthDay {
  return {
    date: daily.date,
    temperature: daily.weather.day.temperature,
    sky: daily.weather.day.sky,
    precipitation: daily.weather.wetness,
    thumbnailUrl,
    colors: daily.outfit.map((item) => item.color),
  };
}
