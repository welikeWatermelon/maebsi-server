import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NotReadyError } from '../src/jobs/job-runner.service.js';
import { DailyOutfitsRepository } from '../src/outfits/daily-outfits.repository.js';
import { CATEGORIES, type Category } from '../src/outfits/domain/category.js';
import type { DailyOutfit } from '../src/outfits/domain/daily-outfit.js';
import { findItem } from '../src/outfits/domain/outfit-item.js';
import type { SpareOutfit } from '../src/outfits/domain/spare-outfit.js';
import type { WeatherKey } from '../src/outfits/domain/weather-key.js';
import { PreparationService } from '../src/outfits/preparation.service.js';
import { SpareOutfitsService } from '../src/outfits/spare-outfits.service.js';
import { createDayForecast } from '../src/weather/domain/forecast.fixture.js';
import { WeatherService } from '../src/weather/weather.service.js';
import { startTestApp, type TestApp } from './utils/test-app.js';

type ForecastOptions = Parameters<typeof createDayForecast>[1];

const DATE = '2027-01-15';
const COLD_DRY: WeatherKey = { band: 'M4_4', wetness: 'NONE' };
const COLD_SNOW: WeatherKey = { band: 'M4_4', wetness: 'SNOW' };
const ALWAYS_FAIL = ['ERROR', 'ERROR', 'ERROR'] as const;

let test: TestApp;
let weather: WeatherService;
let preparation: PreparationService;
let spares: SpareOutfitsService;

beforeEach(async () => {
  test = await startTestApp();
  weather = test.app.get(WeatherService, { strict: false });
  preparation = test.app.get(PreparationService, { strict: false });
  spares = test.app.get(SpareOutfitsService, { strict: false });
});
afterEach(() => test.stop());

async function collectForecastAt(
  kst: string,
  options: ForecastOptions,
): Promise<void> {
  test.clock.set(kst);
  test.weather.hourly = createDayForecast(DATE, options);
  await weather.collectForecast();
}

async function runEvening(
  options: ForecastOptions = { base: 0 },
): Promise<void> {
  await collectForecastAt('2027-01-14T20:20', options);
  test.clock.set('2027-01-14T20:40');
  await preparation.prepare(DATE);
}

async function runMorning(options: ForecastOptions): Promise<void> {
  await collectForecastAt('2027-01-15T05:20', options);
  await preparation.refresh(DATE);
}

function findAll(): Promise<DailyOutfit[]> {
  return test.app
    .get(DailyOutfitsRepository, { strict: false })
    .findFinished(DATE);
}

async function findOne(
  category: Category = 'MINIMAL',
): Promise<DailyOutfit | undefined> {
  return (await findAll()).find((daily) => daily.category === category);
}

async function createApprovedSpare(
  category: Category,
  key: WeatherKey,
): Promise<SpareOutfit> {
  const spare = await spares.create(category, key);
  if (!spare) throw new Error('예비 옷차림을 만들지 못했다');
  await spares.approve([spare.imageId]);
  return spare;
}

describe('전날 밤 준비', () => {
  it('두 카테고리의 추천과 이미지를 만든다', async () => {
    await runEvening();
    expect(await findAll()).toMatchObject([
      {
        category: 'CASUAL',
        status: 'READY',
        weatherKey: 'M4_4_NONE',
        version: 1,
      },
      {
        category: 'MINIMAL',
        status: 'READY',
        weatherKey: 'M4_4_NONE',
        version: 1,
      },
    ]);
    expect(test.images.requests).toHaveLength(2);
  });

  it('다시 실행해도 이미지를 또 만들지 않는다', async () => {
    await runEvening();
    await preparation.prepare(DATE);
    expect(test.images.requests).toHaveLength(2);
  });

  it('동시에 실행돼도 카테고리마다 한 번만 만든다', async () => {
    await collectForecastAt('2027-01-14T20:20', { base: 0 });
    await Promise.all([1, 2, 3].map(() => preparation.prepare(DATE)));
    expect(test.images.requests).toHaveLength(2);
  });

  it('깨진 파일이나 배경이 있는 사진은 버리고 다시 만든다', async () => {
    test.images.failures = ['BROKEN_FILE', 'OPAQUE'];
    await runEvening();
    expect((await findOne())?.status).toBe('READY');
    expect(test.images.requests).toHaveLength(4);
  });

  it('세 번 모두 실패하면 예비 이미지와 그 사진의 옷으로 바꾼다', async () => {
    const spare = await createApprovedSpare('MINIMAL', COLD_DRY);
    test.images.failures = [...ALWAYS_FAIL];
    await runEvening();
    expect(await findOne()).toMatchObject({
      status: 'FALLBACK',
      imageId: spare.imageId,
      outfit: spare.outfit,
    });
  });

  it('승인하지 않은 예비 이미지는 쓰지 않고 글로만 추천한다', async () => {
    await spares.create('MINIMAL', COLD_DRY);
    test.images.failures = [...ALWAYS_FAIL];
    await runEvening();
    expect(await findOne()).toMatchObject({
      status: 'TEXT_ONLY',
      imageId: null,
    });
  });

  it('맞는 예비가 없으면 바로 옆 기온 구간까지만 찾는다', async () => {
    const nextBand = await createApprovedSpare('MINIMAL', {
      band: 'P5_11',
      wetness: 'NONE',
    });
    await createApprovedSpare('MINIMAL', { band: 'OVER_27', wetness: 'NONE' });
    test.images.failures = [...ALWAYS_FAIL];
    await runEvening();
    expect((await findOne())?.imageId).toBe(nextBand.imageId);
  });

  it('만들다 서버가 멈춘 추천은 15분 뒤에 다시 만든다', async () => {
    await collectForecastAt('2027-01-14T20:20', { base: 0 });
    await test.db.query(
      `INSERT INTO daily_outfit (date, category, status, updated_at) VALUES ($1, $2, $3, $4)`,
      [DATE, 'MINIMAL', 'GENERATING', '2027-01-14T20:40:00+09:00'],
    );

    test.clock.set('2027-01-14T20:50');
    await preparation.prepare(DATE);
    expect(await findOne()).toBeUndefined();

    test.clock.set('2027-01-14T21:00');
    await preparation.prepare(DATE);
    expect((await findOne())?.status).toBe('READY');
  });

  it('20시 예보가 없으면 21시까지 기다리고, 그 뒤에는 이전 예보로 만든다', async () => {
    await collectForecastAt('2027-01-14T17:20', { base: 0 });
    test.weather.isDown = true;

    test.clock.set('2027-01-14T20:40');
    await expect(weather.collectForecast()).rejects.toThrow('날씨 서버가 멈춤');
    await expect(preparation.prepare(DATE)).rejects.toThrow(NotReadyError);

    test.clock.set('2027-01-14T21:00');
    await preparation.prepare(DATE);
    expect((await findOne())?.status).toBe('READY');
  });
});

describe('새벽 갱신', () => {
  it('옷이 그대로면 이미지는 두고 날씨만 고친다', async () => {
    await runEvening({ base: 0 });
    const before = await findOne();
    await runMorning({ base: 2 });
    const after = await findOne();
    expect(after).toMatchObject({
      status: 'READY',
      imageId: before?.imageId,
      outfit: before?.outfit,
      version: 2,
    });
    expect(after?.weather.morning.temperature).toBe(2);
  });

  it('바뀐 것이 없으면 버전도 그대로다', async () => {
    await runEvening({ base: 0 });
    await runMorning({ base: 0 });
    expect((await findOne())?.version).toBe(1);
  });

  it('갑자기 눈이 오면 새로 만들지 않고 예비 이미지로 바꾼다', async () => {
    for (const category of CATEGORIES)
      await createApprovedSpare(category, COLD_SNOW);
    await runEvening();
    const requestCount = test.images.requests.length;
    await runMorning({ base: 0, precipitation: { 8: 'SNOW' } });
    expect(await findOne()).toMatchObject({
      status: 'FALLBACK',
      weatherKey: 'M4_4_SNOW',
    });
    expect(test.images.requests).toHaveLength(requestCount);
  });

  it('맞는 예비 이미지가 없으면 틀린 사진 대신 글로만 알려준다', async () => {
    await runEvening();
    await runMorning({ base: 0, precipitation: { 8: 'SNOW' } });
    const after = await findOne();
    expect(after).toMatchObject({ status: 'TEXT_ONLY', imageId: null });
    expect(findItem(after?.outfit ?? [], 'OUTER')?.isWaterproof).toBe(true);
  });

  it('밤에 아예 못 만들었으면 새벽에 만든다', async () => {
    await runMorning({ base: 0 });
    expect((await findOne())?.status).toBe('READY');
  });
});
