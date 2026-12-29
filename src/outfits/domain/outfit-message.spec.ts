import { describe, expect, it } from 'vitest';
import { summarizeDay } from '../../weather/domain/day-weather.js';
import { createDayForecast } from '../../weather/domain/forecast.fixture.js';
import type { Outfit, Slot } from './outfit-item.js';
import {
  attachObjectParticle,
  describeOutfit,
  describeOutfitShortly,
} from './outfit-message.js';

const createItem = (slot: Slot, name: string) => ({
  id: name,
  slot,
  name,
  color: '#000000',
  prompt: '',
  isWaterproof: false,
  isLight: false,
});
const OUTFIT: Outfit = [
  createItem('OUTER', '차콜 울 롱코트'),
  createItem('SHOES', '블랙 방수 부츠'),
];
const DATE = '2027-01-15';
const describeFor = (options: Parameters<typeof createDayForecast>[1]) =>
  describeOutfit(summarizeDay(DATE, createDayForecast(DATE, options)), OUTFIT);

describe('describeOutfit', () => {
  it('마른 날에는 옷만 말한다', () => {
    expect(describeFor({ base: 0 })).toBe(
      '차콜 울 롱코트에 블랙 방수 부츠를 추천해요.',
    );
  });

  it('눈이 오는 시간대를 알려준다', () => {
    expect(describeFor({ base: 0, precipitation: { 20: 'SNOW' } })).toMatch(
      /^저녁에 눈 소식이 있어요\. 차콜/,
    );
  });

  it('종일 비가 오면 우산을 알려준다', () => {
    const allDay = { 8: 'RAIN', 13: 'RAIN', 20: 'RAIN' } as const;
    expect(describeFor({ base: 10, precipitation: allDay })).toMatch(
      /^하루 종일 비 소식이 있어요\. 우산을 챙기세요\./,
    );
  });

  it('강수확률만 높으면 올 수 있다고 말한다', () => {
    expect(describeFor({ base: 10, probability: { 10: 70 } })).toMatch(
      /^비가 올 수 있어요\./,
    );
  });

  it('일교차가 크면 겉옷 이야기를 덧붙인다', () => {
    expect(describeFor({ base: 5, temperatures: { 14: 17 } })).toMatch(
      /낮에는 17도까지 올라 겉옷을 벗기 좋아요\.$/,
    );
  });
});

it('위젯에는 이름만 짧게 보여준다', () => {
  expect(describeOutfitShortly(OUTFIT)).toBe('차콜 울 롱코트, 블랙 방수 부츠');
});

it.each([
  ['롱코트', '롱코트를'],
  ['숏 패딩', '숏 패딩을'],
])('%s 뒤에 받침에 맞는 조사를 붙인다', (word, expected) => {
  expect(attachObjectParticle(word)).toBe(expected);
});
