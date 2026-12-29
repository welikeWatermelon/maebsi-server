import { toKstIso } from '../../common/utils/korean-time.js';
import type { ImageUrls } from '../../images/images.repository.js';
import {
  type PeriodWeather,
  periodsOf,
} from '../../weather/domain/day-weather.js';
import type { Category } from '../domain/category.js';
import type { DailyOutfit } from '../domain/daily-outfit.js';
import type { Slot } from '../domain/outfit-item.js';
import { describeOutfit } from '../domain/outfit-message.js';

/** 공공누리 제1유형이라 출처를 꼭 알려야 한다. */
export const WEATHER_SOURCE = '기상청';

export interface RecommendationResponseDto {
  date: string;
  category: Category;
  version: number;
  weather: {
    region: string;
    periods: PeriodWeather[];
    issuedAt: string;
    source: string;
  };
  outfit: {
    summary: string;
    items: { slot: Slot; name: string; color: string }[];
  };
  image: (ImageUrls & { alt: string; aiGenerated: true }) | null;
}

export function toRecommendationResponse(
  daily: DailyOutfit,
  imageUrls: ImageUrls | null,
): RecommendationResponseDto {
  const names = daily.outfit.map((item) => item.name);
  return {
    date: daily.date,
    category: daily.category,
    version: daily.version,
    weather: {
      region: '서울',
      periods: periodsOf(daily.weather),
      issuedAt: toKstIso(daily.issuedAt),
      source: WEATHER_SOURCE,
    },
    outfit: {
      summary: describeOutfit(daily.weather, daily.outfit),
      items: daily.outfit.map(({ slot, name, color }) => ({
        slot,
        name,
        color,
      })),
    },
    image: imageUrls && {
      ...imageUrls,
      alt: `${names.join(', ')} 차림`,
      aiGenerated: true,
    },
  };
}
