import {
  floorToHour,
  HOUR_MS,
  MINUTE_MS,
  toKstHour,
} from '../../common/utils/korean-time.js';

/** 발표 직후에는 조회가 안 될 수 있어 여유를 둔다. */
const PUBLISH_DELAY_MS = 15 * MINUTE_MS;
const ISSUE_INTERVAL_HOURS = 3;
const FIRST_ISSUE_HOUR = 2;

/** 단기예보는 02시부터 3시간마다 발표된다. 지금 조회할 수 있는 가장 최근 발표 시각을 구한다. */
export function findLatestIssue(now: Date): Date {
  const hour = floorToHour(new Date(now.getTime() - PUBLISH_DELAY_MS));
  const hoursSinceIssue =
    (toKstHour(hour) - FIRST_ISSUE_HOUR + ISSUE_INTERVAL_HOURS) %
    ISSUE_INTERVAL_HOURS;
  return new Date(hour.getTime() - hoursSinceIssue * HOUR_MS);
}
