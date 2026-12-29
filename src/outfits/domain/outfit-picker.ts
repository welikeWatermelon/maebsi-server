import { createHash } from 'node:crypto';
import {
  type DayWeather,
  temperatureGap,
} from '../../weather/domain/day-weather.js';
import type { Category } from './category.js';
import {
  countSharedItems,
  type Outfit,
  type OutfitItem,
  toComboId,
} from './outfit-item.js';
import { WARDROBE } from './wardrobe/wardrobe.js';
import type { WeatherKey } from './weather-key.js';

/** 낮이 아침·저녁보다 이만큼 따뜻하면 겉옷을 벗는 상황까지 챙긴다. */
const WIDE_GAP_DEGREES = 10;

interface CandidateRequest {
  category: Category;
  key: WeatherKey;
  isGapWide: boolean;
}

export interface PickRequest extends CandidateRequest {
  /** 최근에 나온 옷차림의 comboId. 가장 최근 것이 앞에 온다. */
  recentComboIds: string[];
  /** 순서를 섞는 값. 같으면 항상 같은 결과가 나온다. */
  seed: string;
}

export function hasWideGap(weather: DayWeather): boolean {
  return temperatureGap(weather) >= WIDE_GAP_DEGREES;
}

/** 최근에 나온 옷차림을 빼고, 어제와 겹치는 옷이 가장 적은 것을 고른다. */
export function pickOutfit(request: PickRequest): Outfit {
  const candidates = listCandidates(request);
  const fresh = candidates.filter(
    (outfit) => !request.recentComboIds.includes(toComboId(outfit)),
  );
  const yesterday = request.recentComboIds[0] ?? '';
  const ranked = (fresh.length > 0 ? fresh : candidates)
    .map((outfit) => ({
      outfit,
      sharedCount: countSharedItems(outfit, yesterday),
      order: shuffleKey(request.seed, outfit),
    }))
    .sort(
      (a, b) => a.sharedCount - b.sharedCount || a.order.localeCompare(b.order),
    );

  const [best] = ranked;
  if (!best)
    throw new Error(
      `옷 목록이 비어 있습니다: ${request.category} ${request.key.band}`,
    );
  return best.outfit;
}

/** 날씨에 맞는 모든 옷차림 */
export function listCandidates({
  category,
  key,
  isGapWide,
}: CandidateRequest): Outfit[] {
  const { outers, tops, bottoms, shoes, accessories } =
    WARDROBE[category][key.band];
  const isWet = key.wetness !== 'NONE';
  const canTakeOffOuter = isGapWide && outers.length > 0;
  return combine([
    isWet ? outers.filter((item) => item.isWaterproof) : outers,
    canTakeOffOuter ? preferLight(tops) : tops,
    bottoms,
    isWet ? shoes.filter((item) => item.isWaterproof) : shoes,
    accessories,
  ]);
}

/** 한겨울 구간처럼 얇은 상의가 없으면 있는 옷을 그대로 쓴다. */
function preferLight(tops: OutfitItem[]): OutfitItem[] {
  const light = tops.filter((item) => item.isLight);
  return light.length > 0 ? light : tops;
}

/** 자리마다 하나씩 고르는 모든 경우. 비어 있는 자리는 건너뛴다. */
function combine(slots: OutfitItem[][]): Outfit[] {
  return slots
    .filter((items) => items.length > 0)
    .reduce<Outfit[]>(
      (outfits, items) =>
        outfits.flatMap((o) => items.map((item) => [...o, item])),
      [[]],
    );
}

function shuffleKey(seed: string, outfit: Outfit): string {
  const ids = outfit.map((item) => item.id).join('|');
  return createHash('sha256').update(`${seed}:${ids}`).digest('hex');
}
