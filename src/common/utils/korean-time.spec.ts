import { describe, expect, it } from 'vitest';
import {
  addDays,
  isDate,
  kstDateTime,
  monthRange,
  toKstDate,
} from './korean-time.js';

it('UTC로는 전날인 시각도 한국 날짜로 바꾼다', () => {
  expect(toKstDate(new Date('2027-01-14T15:30:00Z'))).toBe('2027-01-15');
});

it('달과 해가 바뀌어도 날짜를 더한다', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
});

it('한국 시각을 만든다', () => {
  expect(kstDateTime('2027-01-15', 5).toISOString()).toBe(
    '2027-01-14T20:00:00.000Z',
  );
});

describe('isDate', () => {
  it.each(['2027-01-15', '2028-02-29'])('%s는 있는 날짜다', (value) => {
    expect(isDate(value)).toBe(true);
  });
  it.each(['2027-02-30', '2027-1-5', 'abc', ''])(
    '"%s"는 날짜가 아니다',
    (value) => {
      expect(isDate(value)).toBe(false);
    },
  );
});

it.each([
  ['2027-02', '2027-02-01', '2027-02-28'],
  ['2028-02', '2028-02-01', '2028-02-29'],
  ['2026-12', '2026-12-01', '2026-12-31'],
])('%s의 첫날과 마지막 날을 구한다', (month, from, to) => {
  expect(monthRange(month)).toEqual({ from, to });
});
