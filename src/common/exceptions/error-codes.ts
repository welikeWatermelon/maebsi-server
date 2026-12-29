/** API 오류의 상태 코드와 문구를 한곳에 모은다. 앱은 code로 구분한다. */
export const ERROR_CODES = {
  INVALID_REQUEST: { status: 400, detail: '요청 값이 올바르지 않습니다.' },
  INVALID_CATEGORY: {
    status: 400,
    detail: 'category는 MINIMAL, CASUAL 중 하나여야 합니다.',
  },
  INVALID_NOTIFY_TIME: {
    status: 400,
    detail: 'notifyTime은 06:00~11:55 사이 5분 단위여야 합니다.',
  },
  UNAUTHORIZED: { status: 401, detail: '기기 인증이 필요합니다.' },
  NOT_FOUND: { status: 404, detail: '없는 주소입니다.' },
  RECOMMENDATION_NOT_READY: {
    status: 404,
    detail: '추천이 아직 준비되지 않았습니다.',
  },
  TOO_MANY_REQUESTS: {
    status: 429,
    detail: '요청이 너무 많습니다. 잠시 뒤에 다시 시도해 주세요.',
  },
  INTERNAL_ERROR: { status: 500, detail: '서버에 문제가 생겼습니다.' },
  WEATHER_UNAVAILABLE: { status: 503, detail: '저장된 날씨가 없습니다.' },
} as const satisfies Record<string, { status: number; detail: string }>;

export type ErrorCode = keyof typeof ERROR_CODES;

export function isErrorCode(value: string): value is ErrorCode {
  return Object.hasOwn(ERROR_CODES, value);
}
