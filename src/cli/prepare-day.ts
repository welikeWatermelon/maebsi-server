import { isDate, toKstDate } from '../common/utils/korean-time.js';
import { PreparationService } from '../outfits/preparation.service.js';
import { WeatherService } from '../weather/weather.service.js';
import { runCommand } from './run-command.js';

// 스케줄러를 기다리지 않고 지금 예보로 하루를 준비한다. 날짜를 안 적으면 오늘.
const date = process.argv[2] ?? toKstDate(new Date());
if (!isDate(date)) throw new Error('날짜는 YYYY-MM-DD 형식이어야 합니다.');

await runCommand(async (app) => {
  const weather = app.get(WeatherService, { strict: false });
  await weather.collectForecast();
  await weather.collectObservation();
  await app.get(PreparationService, { strict: false }).prepare(date);
});
