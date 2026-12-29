import { Controller, Get, Header, Param, Query } from '@nestjs/common';
import { ImagesService } from '../images/images.service.js';
import {
  CATEGORIES,
  CATEGORY_NAMES,
  type Category,
} from './domain/category.js';
import { type MonthResponseDto, toMonthDay } from './dto/month-response.dto.js';
import {
  type RecommendationResponseDto,
  toRecommendationResponse,
} from './dto/recommendation-response.dto.js';
import {
  toWidgetResponse,
  type WidgetResponseDto,
} from './dto/widget-response.dto.js';
import {
  categorySchema,
  monthSchema,
  recommendationDateSchema,
} from './outfits.schemas.js';
import { RecommendationsService } from './recommendations.service.js';

/** 모두에게 같은 내용이라 5분 동안 캐시해도 된다. */
const PUBLIC_CACHE = 'public, max-age=300';

@Controller('v1')
export class RecommendationsController {
  constructor(
    private readonly recommendations: RecommendationsService,
    private readonly images: ImagesService,
  ) {}

  @Get('categories')
  @Header('Cache-Control', PUBLIC_CACHE)
  getCategories(): { categories: { code: Category; name: string }[] } {
    return {
      categories: CATEGORIES.map((code) => ({
        code,
        name: CATEGORY_NAMES[code],
      })),
    };
  }

  @Get('recommendations')
  @Header('Cache-Control', PUBLIC_CACHE)
  async getMonth(
    @Query('month', { schema: monthSchema }) month: string,
    @Query('category', { schema: categorySchema }) category: Category,
  ): Promise<MonthResponseDto> {
    const dailies = await this.recommendations.getMonth(category, month);
    const days = dailies.map((daily) =>
      toMonthDay(
        daily,
        daily.imageId && this.images.getUrls(daily.imageId).thumbnailUrl,
      ),
    );
    return { month, category, days };
  }

  @Get('recommendations/:date')
  @Header('Cache-Control', PUBLIC_CACHE)
  async getRecommendation(
    @Param('date', { schema: recommendationDateSchema }) date: string,
    @Query('category', { schema: categorySchema }) category: Category,
  ): Promise<RecommendationResponseDto> {
    const daily = await this.recommendations.get(
      category,
      date === 'today' ? undefined : date,
    );
    return toRecommendationResponse(
      daily,
      daily.imageId ? this.images.getUrls(daily.imageId) : null,
    );
  }

  @Get('widget')
  @Header('Cache-Control', PUBLIC_CACHE)
  async getWidget(
    @Query('category', { schema: categorySchema }) category: Category,
  ): Promise<WidgetResponseDto> {
    const data = await this.recommendations.getWidgetData(category);
    return toWidgetResponse(
      data,
      (imageId) => this.images.getUrls(imageId).thumbnailUrl,
    );
  }
}
