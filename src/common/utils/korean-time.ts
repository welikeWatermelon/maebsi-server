/** 한국은 서머타임이 없어 항상 UTC+9다. 서버의 시간대 설정과 상관없이 같은 결과가 나온다. */
export const MINUTE_MS = 60_000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;
const KST_OFFSET_MS = 9 * HOUR_MS;

function toShiftedIso(at: Date): string {
  return new Date(at.getTime() + KST_OFFSET_MS).toISOString();
}

export function toKstDate(at: Date): string {
  return toShiftedIso(at).slice(0, 10);
}

export function toKstHour(at: Date): number {
  return Number(toShiftedIso(at).slice(11, 13));
}

export function toKstIso(at: Date): string {
  return `${toShiftedIso(at).slice(0, 19)}+09:00`;
}

/** 예: kstDateTime('2027-01-15', 20) = 2027-01-15 20:00 KST */
export function kstDateTime(date: string, hour: number): Date {
  return new Date(`${date}T${String(hour).padStart(2, '0')}:00:00+09:00`);
}

/** 그 달의 첫날과 마지막 날. 예: 2027-02 → 2027-02-01, 2027-02-28 */
export function monthRange(month: string): { from: string; to: string } {
  const from = `${month}-01`;
  const nextMonth = addDays(from, 31).slice(0, 7);
  return { from, to: addDays(`${nextMonth}-01`, -1) };
}

export function floorToHour(at: Date): Date {
  return new Date(Math.floor(at.getTime() / HOUR_MS) * HOUR_MS);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

/** 형식만이 아니라 실제로 있는 날짜인지 본다. 2027-02-30은 false. */
export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}
