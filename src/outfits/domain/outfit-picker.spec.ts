import { describe, expect, it } from 'vitest';
import { addDays } from '../../common/utils/korean-time.js';
import { CATEGORIES } from './category.js';
import { findItem, toComboId } from './outfit-item.js';
import { listCandidates, pickOutfit } from './outfit-picker.js';
import { ALL_WEATHER_KEYS, type Band } from './weather-key.js';

const EVERY_CASE = CATEGORIES.flatMap((category) =>
  ALL_WEATHER_KEYS.flatMap((key) =>
    [false, true].map((isGapWide) => ({ category, key, isGapWide })),
  ),
);
const BANDS_WITH_OUTER: Band[] = ['UNDER_M5', 'M4_4', 'P5_11', 'P12_19'];

describe.each(EVERY_CASE)(
  '$category $key.band $key.wetness 일교차 $isGapWide',
  (testCase) => {
    const candidates = listCandidates(testCase);

    it('7일 동안 겹치지 않을 만큼 조합이 있다', () => {
      expect(new Set(candidates.map(toComboId)).size).toBeGreaterThanOrEqual(8);
    });

    it('자리마다 하나씩, 최대 5개이고 추울 때만 겉옷이 있다', () => {
      for (const outfit of candidates) {
        const slots = outfit.map((item) => item.slot);
        expect(slots).toEqual(
          expect.arrayContaining(['TOP', 'BOTTOM', 'SHOES']),
        );
        expect(new Set(slots).size).toBe(slots.length);
        expect(slots.length).toBeLessThanOrEqual(5);
        expect(slots.includes('OUTER')).toBe(
          BANDS_WITH_OUTER.includes(testCase.key.band),
        );
      }
    });

    it('비나 눈이 오면 겉옷과 신발이 젖어도 괜찮다', () => {
      if (testCase.key.wetness === 'NONE') return;
      for (const outfit of candidates) {
        expect(findItem(outfit, 'OUTER')?.isWaterproof ?? true).toBe(true);
        expect(findItem(outfit, 'SHOES')?.isWaterproof).toBe(true);
      }
    });

    it('이름은 한글, 이미지 지시문은 영어다', () => {
      for (const item of candidates.flat()) {
        expect(item.name).toMatch(/[가-힣]/);
        expect(item.prompt).toMatch(/^[a-z0-9 -]+$/);
      }
    });
  },
);

describe('pickOutfit', () => {
  const key = { band: 'M4_4', wetness: 'NONE' } as const;

  it('같은 조건이면 항상 같은 옷차림이다', () => {
    const request = {
      category: 'MINIMAL',
      key,
      isGapWide: false,
      recentComboIds: [],
      seed: 'a',
    } as const;
    expect(pickOutfit({ ...request, recentComboIds: [] })).toEqual(
      pickOutfit({ ...request, recentComboIds: [] }),
    );
  });

  it.each(CATEGORIES)(
    '%s: 같은 날씨가 30일 이어져도 7일 안에는 반복되지 않는다',
    (category) => {
      const history: string[] = [];
      for (let day = 0; day < 30; day++) {
        const recentComboIds = history.slice(-7).reverse();
        const seed = addDays('2027-01-01', day);
        const comboId = toComboId(
          pickOutfit({ category, key, isGapWide: false, recentComboIds, seed }),
        );
        expect(recentComboIds).not.toContain(comboId);
        history.push(comboId);
      }
    },
  );

  it('일교차가 크면 겉옷을 벗어도 되는 얇은 상의를 고른다', () => {
    const outfit = pickOutfit({
      category: 'CASUAL',
      key,
      isGapWide: true,
      recentComboIds: [],
      seed: 'a',
    });
    expect(findItem(outfit, 'TOP')?.isLight).toBe(true);
  });
});
