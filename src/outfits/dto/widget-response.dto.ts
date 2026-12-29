import { toKstIso } from '../../common/utils/korean-time.js';
import type { DailyOutfit } from '../domain/daily-outfit.js';
import { describeOutfitShortly } from '../domain/outfit-message.js';
import type { WidgetData } from '../recommendations.service.js';
import { WEATHER_SOURCE } from './recommendation-response.dto.js';

export interface WidgetCard {
  date: string;
  version: number;
  summary: string;
  thumbnailUrl: string | null;
}

export interface WidgetResponseDto {
  current: { temperature: number; observedAt: string };
  hourly: { at: string; temperature: number }[];
  today: WidgetCard | null;
  tomorrow: WidgetCard | null;
  source: string;
}

type GetThumbnailUrl = (imageId: string) => string;

export function toWidgetResponse(
  data: WidgetData,
  getThumbnailUrl: GetThumbnailUrl,
): WidgetResponseDto {
  return {
    current: {
      temperature: data.observation.temperature,
      observedAt: toKstIso(data.observation.observedAt),
    },
    hourly: data.upcoming.map(({ at, temperature }) => ({ at, temperature })),
    today: toCard(data.today, getThumbnailUrl),
    tomorrow: toCard(data.tomorrow, getThumbnailUrl),
    source: WEATHER_SOURCE,
  };
}

function toCard(
  daily: DailyOutfit | undefined,
  getThumbnailUrl: GetThumbnailUrl,
): WidgetCard | null {
  if (!daily) return null;
  return {
    date: daily.date,
    version: daily.version,
    summary: describeOutfitShortly(daily.outfit),
    thumbnailUrl: daily.imageId && getThumbnailUrl(daily.imageId),
  };
}
