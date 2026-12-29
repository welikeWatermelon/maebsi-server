import { expect, it } from 'vitest';
import { toKstIso } from '../../common/utils/korean-time.js';
import { findLatestIssue } from './issue-time.js';

it.each([
  ['2027-01-14T20:20', '2027-01-14T20:00'],
  ['2027-01-14T20:10', '2027-01-14T17:00'],
  ['2027-01-15T05:15', '2027-01-15T05:00'],
  ['2027-01-15T02:14', '2027-01-14T23:00'],
  ['2027-01-15T00:30', '2027-01-14T23:00'],
])('%s에는 %s 발표를 쓴다', (now, issue) => {
  expect(toKstIso(findLatestIssue(new Date(`${now}:00+09:00`)))).toBe(
    `${issue}:00+09:00`,
  );
});
