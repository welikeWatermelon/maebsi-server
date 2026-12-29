import sharp from 'sharp';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { MonthResponseDto } from '../src/outfits/dto/month-response.dto.js';
import type { RecommendationResponseDto } from '../src/outfits/dto/recommendation-response.dto.js';
import type { WidgetResponseDto } from '../src/outfits/dto/widget-response.dto.js';
import { PreparationService } from '../src/outfits/preparation.service.js';
import { createDayForecast } from '../src/weather/domain/forecast.fixture.js';
import { WeatherService } from '../src/weather/weather.service.js';
import { expectProblem } from './utils/expect-problem.js';
import { startTestApp, type TestApp } from './utils/test-app.js';

const TODAY = '2027-01-14';
const TOMORROW = '2027-01-15';

let test: TestApp;

beforeAll(async () => {
  test = await startTestApp();
  test.clock.set(`${TODAY}T20:20`);
  test.weather.hourly = [
    ...createDayForecast(TODAY, { base: -1 }),
    ...createDayForecast(TOMORROW, {
      base: -4,
      temperatures: { 13: 2 },
      precipitation: { 20: 'SNOW' },
    }),
  ];
  const weather = test.app.get(WeatherService, { strict: false });
  await weather.collectForecast();
  await weather.collectObservation();
  await test.app.get(PreparationService, { strict: false }).prepare(TOMORROW);
});
afterAll(() => test.stop());

const get = (path: string): request.Test => request(test.server).get(path);

describe('GET /v1/categories', () => {
  it('카테고리 목록을 준다', async () => {
    await get('/v1/categories').expect(200, {
      categories: [
        { code: 'MINIMAL', name: '미니멀' },
        { code: 'CASUAL', name: '캐주얼' },
      ],
    });
  });
});

describe('GET /v1/recommendations/:date', () => {
  it('날씨, 옷, 이미지를 준다', async () => {
    const response = await get(
      `/v1/recommendations/${TOMORROW}?category=MINIMAL`,
    ).expect(200);
    const body = response.body as RecommendationResponseDto;
    expect(response.headers['cache-control']).toBe('public, max-age=300');
    expect(body).toMatchObject({
      date: TOMORROW,
      category: 'MINIMAL',
      version: 1,
      weather: {
        region: '서울',
        source: '기상청',
        issuedAt: '2027-01-14T20:00:00+09:00',
      },
      image: { aiGenerated: true },
    });
    expect(body.weather.periods.map((period) => period.temperature)).toEqual([
      -4, 2, -4,
    ]);
    expect(body.outfit.summary).toMatch(/^저녁에 눈 소식이 있어요/);
    expect(Object.keys(body.outfit.items[0]!).sort()).toEqual([
      'color',
      'name',
      'slot',
    ]);
    expect(body.outfit.items[0]!.color).toMatch(/^#[0-9A-F]{6}$/);
  });

  it.each([
    ['url', 800],
    ['thumbnailUrl', 354],
  ] as const)(
    '이미지 %s는 투명 배경에 3:4이고 너비가 %i 이상이다',
    async (key, minWidth) => {
      const response = await get(
        `/v1/recommendations/${TOMORROW}?category=MINIMAL`,
      );
      const url = (response.body as RecommendationResponseDto).image![key];
      const file = await get(new URL(url).pathname)
        .expect(200)
        .expect('content-type', 'image/webp');
      const image = sharp(file.body as Buffer);
      const { width, height } = await image.metadata();
      expect((await image.stats()).isOpaque).toBe(false);
      expect(width).toBeGreaterThanOrEqual(minWidth);
      expect(width / height).toBeCloseTo(3 / 4, 1);
    },
  );

  it('today는 한국 날짜다. UTC로 전날인 새벽에도 오늘을 준다', async () => {
    test.clock.set(`${TOMORROW}T00:30`);
    const response = await get(
      '/v1/recommendations/today?category=CASUAL',
    ).expect(200);
    expect((response.body as RecommendationResponseDto).date).toBe(TOMORROW);
    test.clock.set(`${TODAY}T20:20`);
  });

  it.each([
    [
      '준비되지 않은 날짜',
      '/2027-01-16?category=CASUAL',
      404,
      'RECOMMENDATION_NOT_READY',
    ],
    ['없는 날짜', '/2027-02-30?category=CASUAL', 400, 'INVALID_REQUEST'],
    ['날짜가 아닌 값', '/abc?category=CASUAL', 400, 'INVALID_REQUEST'],
    ['없는 카테고리', '/today?category=STREET', 400, 'INVALID_CATEGORY'],
    ['카테고리 빠짐', '/today', 400, 'INVALID_CATEGORY'],
  ])('%s은(는) 거절한다', async (_name, path, status, code) => {
    expectProblem(await get(`/v1/recommendations${path}`), status, code);
  });
});

describe('GET /v1/recommendations?month', () => {
  const getDays = async (month: string): Promise<MonthResponseDto['days']> => {
    const response = await get(
      `/v1/recommendations?month=${month}&category=MINIMAL`,
    ).expect(200);
    return (response.body as MonthResponseDto).days;
  };

  it('날짜마다 사진, 낮 날씨, 옷 색을 준다', async () => {
    test.clock.set(`${TOMORROW}T09:00`);
    const days = await getDays('2027-01');
    expect(days).toHaveLength(1);
    expect(days[0]).toMatchObject({
      date: TOMORROW,
      temperature: 2,
      sky: 'CLEAR',
      precipitation: 'SNOW',
    });
    expect(days[0]?.thumbnailUrl).toMatch(/-small\.webp$/);
    expect(days[0]?.colors.length).toBeGreaterThanOrEqual(3);
    test.clock.set(`${TODAY}T20:20`);
  });

  it('밤에 미리 만든 내일 추천은 아직 보여주지 않는다', async () => {
    expect(await getDays('2027-01')).toEqual([]);
  });

  it('기록이 없는 달은 빈 목록이다', async () => {
    expect(await getDays('2026-12')).toEqual([]);
  });

  it.each(['2027-13', '2027-1', 'abc'])(
    '달이 아닌 값 %s은(는) 거절한다',
    async (month) => {
      const path = `/v1/recommendations?month=${month}&category=MINIMAL`;
      expectProblem(await get(path), 400, 'INVALID_REQUEST');
    },
  );
});

describe('GET /v1/widget', () => {
  it('현재 기온, 다음 24시간, 오늘과 내일을 한 번에 준다', async () => {
    const response = await get('/v1/widget?category=MINIMAL').expect(200);
    const body = response.body as WidgetResponseDto;
    expect(body.current).toEqual({
      temperature: -3,
      observedAt: '2027-01-14T20:00:00+09:00',
    });
    expect(body.hourly).toHaveLength(24);
    expect(body.hourly[0]?.at).toBe('2027-01-14T21:00:00+09:00');
    expect(body.today).toBeNull();
    expect(body.tomorrow).toMatchObject({ date: TOMORROW, version: 1 });
  });
});

it('없는 주소도 같은 모양의 오류를 준다', async () => {
  expectProblem(await get('/v1/nothing'), 404, 'NOT_FOUND');
});

it('상태를 확인할 수 있다', async () => {
  await get('/health').expect(200, { status: 'ok' });
});
