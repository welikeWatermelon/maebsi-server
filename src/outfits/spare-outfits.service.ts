import { Injectable } from '@nestjs/common';
import { ClockService } from '../clock/clock.service.js';
import { ImagesService } from '../images/images.service.js';
import { CATEGORIES, type Category } from './domain/category.js';
import { toComboId } from './domain/outfit-item.js';
import { pickOutfit } from './domain/outfit-picker.js';
import type { SpareOutfit } from './domain/spare-outfit.js';
import {
  ALL_WEATHER_KEYS,
  findNearbyKeys,
  formatWeatherKey,
  type WeatherKey,
} from './domain/weather-key.js';
import { SpareOutfitsRepository } from './spare-outfits.repository.js';

/** 겨울에 나올 날씨 8개 */
const WINTER_KEYS = ALL_WEATHER_KEYS.filter((key) =>
  ['UNDER_M5', 'M4_4', 'P5_11'].includes(key.band),
);

@Injectable()
export class SpareOutfitsService {
  constructor(
    private readonly spares: SpareOutfitsRepository,
    private readonly images: ImagesService,
    private readonly clock: ClockService,
  ) {}

  /** 겨울 날씨 8개 x 카테고리 2개. 만든 것만 돌려준다. */
  async createWinterSet(): Promise<SpareOutfit[]> {
    const targets = CATEGORIES.flatMap((category) =>
      WINTER_KEYS.map((key) => ({ category, key })),
    );
    const created: SpareOutfit[] = [];
    for (const { category, key } of targets) {
      const spare = await this.create(category, key);
      if (spare) created.push(spare);
    }
    return created;
  }

  async create(
    category: Category,
    key: WeatherKey,
  ): Promise<SpareOutfit | undefined> {
    const weatherKey = formatWeatherKey(key);
    const outfit = pickOutfit({
      category,
      key,
      isGapWide: false,
      recentComboIds: [],
      seed: 'spare',
    });
    const imageId = await this.images.create({
      pieces: outfit.map((item) => item.prompt),
    });
    if (!imageId) return undefined;

    const spare = { imageId, category, weatherKey, outfit, isApproved: false };
    await this.spares.save(spare, this.clock.now());
    return spare;
  }

  list(): Promise<SpareOutfit[]> {
    return this.spares.findAll();
  }

  approve(imageIds: string[]): Promise<number> {
    return this.spares.approve(imageIds, this.clock.now());
  }

  /** 같은 날씨, 없으면 바로 옆 기온 구간에서 찾는다. 최근에 나온 옷차림은 되도록 피한다. */
  async findFor(
    category: Category,
    key: WeatherKey,
    recentComboIds: string[],
  ): Promise<SpareOutfit | undefined> {
    for (const nearby of findNearbyKeys(key)) {
      const spares = await this.spares.findApproved(
        category,
        formatWeatherKey(nearby),
      );
      const fresh = spares.find(
        (spare) => !recentComboIds.includes(toComboId(spare.outfit)),
      );
      const found = fresh ?? spares[0];
      if (found) return found;
    }
    return undefined;
  }
}
