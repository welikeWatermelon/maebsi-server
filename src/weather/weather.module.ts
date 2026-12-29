import { Module } from '@nestjs/common';
import { ClockModule } from '../clock/clock.module.js';
import { JobsModule } from '../jobs/jobs.module.js';
import { ForecastRepository } from './forecast.repository.js';
import { WEATHER_CLIENT } from './interfaces/weather-client.interface.js';
import { ObservationRepository } from './observation.repository.js';
import { SampleWeatherClient } from './sample-weather.client.js';
import { WeatherScheduler } from './weather.scheduler.js';
import { WeatherService } from './weather.service.js';

@Module({
  imports: [ClockModule, JobsModule],
  providers: [
    { provide: WEATHER_CLIENT, useClass: SampleWeatherClient },
    ForecastRepository,
    ObservationRepository,
    WeatherService,
    WeatherScheduler,
  ],
  exports: [WeatherService],
})
export class WeatherModule {}
