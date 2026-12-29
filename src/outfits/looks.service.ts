import { Injectable, Logger } from '@nestjs/common';
import { ImagesService } from '../images/images.service.js';
import { DailyOutfitsRepository } from './daily-outfits.repository.js';
import type { Category } from './domain/category.js';
import type { DayPlan, Look } from './domain/daily-outfit.js';
import type { Outfit } from './domain/outfit-item.js';
import { hasWideGap, pickOutfit } from './domain/outfit-picker.js';
import { formatWeatherKey } from './domain/weather-key.js';
import { SpareOutfitsService } from './spare-outfits.service.js';

const NO_REPEAT_DAYS = 7;

/** 그날 추천할 옷과 사진을 정한다. 언제 만들지는 PreparationService가 정한다. */
@Injectable()
export class LooksService {
  private readonly logger = new Logger(LooksService.name);

  constructor(
    private readonly dailyOutfits: DailyOutfitsRepository,
    private readonly spares: SpareOutfitsService,
    private readonly images: ImagesService,
  ) {}

  /** 새 이미지를 만든다. 실패하면 예비 이미지로 대신한다. */
  async create(plan: DayPlan, category: Category): Promise<Look> {
    const recentComboIds = await this.findRecentComboIds(plan, category);
    const outfit = pickFor(plan, category, recentComboIds);
    const imageId = await this.images.create({
      pieces: outfit.map((item) => item.prompt),
    });
    return imageId
      ? { status: 'READY', outfit, imageId }
      : this.createWithoutNewImage(plan, category);
  }

  /** 예비 이미지는 그 사진에 나온 옷까지 함께 쓴다. 예비도 없으면 글로만 추천한다. */
  async createWithoutNewImage(
    plan: DayPlan,
    category: Category,
  ): Promise<Look> {
    const recentComboIds = await this.findRecentComboIds(plan, category);
    const spare = await this.spares.findFor(category, plan.key, recentComboIds);
    if (spare)
      return {
        status: 'FALLBACK',
        outfit: spare.outfit,
        imageId: spare.imageId,
      };

    this.logger.error(
      `예비 이미지가 없습니다: ${category} ${formatWeatherKey(plan.key)}`,
    );
    return {
      status: 'TEXT_ONLY',
      outfit: pickFor(plan, category, recentComboIds),
      imageId: null,
    };
  }

  private findRecentComboIds(
    plan: DayPlan,
    category: Category,
  ): Promise<string[]> {
    return this.dailyOutfits.findRecentComboIds(
      plan.date,
      category,
      NO_REPEAT_DAYS,
    );
  }
}

function pickFor(
  plan: DayPlan,
  category: Category,
  recentComboIds: string[],
): Outfit {
  return pickOutfit({
    category,
    key: plan.key,
    isGapWide: hasWideGap(plan.weather),
    recentComboIds,
    seed: `${plan.date}:${category}`,
  });
}
