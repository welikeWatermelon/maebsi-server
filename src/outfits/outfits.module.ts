import { Module } from '@nestjs/common';
import { ClockModule } from '../clock/clock.module.js';
import { ImagesModule } from '../images/images.module.js';
import { JobsModule } from '../jobs/jobs.module.js';
import { WeatherModule } from '../weather/weather.module.js';
import { DailyOutfitsRepository } from './daily-outfits.repository.js';
import { LooksService } from './looks.service.js';
import { OutfitsScheduler } from './outfits.scheduler.js';
import { PreparationService } from './preparation.service.js';
import { RecommendationsController } from './recommendations.controller.js';
import { RecommendationsService } from './recommendations.service.js';
import { SpareOutfitsRepository } from './spare-outfits.repository.js';
import { SpareOutfitsService } from './spare-outfits.service.js';

@Module({
  imports: [ClockModule, JobsModule, WeatherModule, ImagesModule],
  controllers: [RecommendationsController],
  providers: [
    DailyOutfitsRepository,
    SpareOutfitsRepository,
    SpareOutfitsService,
    LooksService,
    PreparationService,
    RecommendationsService,
    OutfitsScheduler,
  ],
})
export class OutfitsModule {}
