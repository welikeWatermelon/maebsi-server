import { HttpException } from '@nestjs/common';
import { ERROR_CODES, type ErrorCode } from './error-codes.js';

/** 사용자에게 알려줄 오류. 그 밖의 오류는 모두 INTERNAL_ERROR로 나간다. */
export class ApiException extends HttpException {
  constructor(readonly code: ErrorCode) {
    super(ERROR_CODES[code].detail, ERROR_CODES[code].status);
  }
}
