import {
  Catch,
  HttpException,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiException } from '../exceptions/api.exception.js';
import { ERROR_CODES, type ErrorCode } from '../exceptions/error-codes.js';

/** 모든 오류를 problem+json 한 가지 모양으로 바꾼다. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(error: unknown, host: ArgumentsHost): void {
    const code = toErrorCode(error);
    if (code === 'INTERNAL_ERROR')
      this.logger.error(error instanceof Error ? error.stack : error);

    const { status, detail } = ERROR_CODES[code];
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(status)
      .type('application/problem+json')
      .send(
        JSON.stringify({
          type: 'about:blank',
          title: code,
          status,
          code,
          detail,
        }),
      );
  }
}

function toErrorCode(error: unknown): ErrorCode {
  if (error instanceof ApiException) return error.code;
  const status = readStatus(error);
  if (status === 404) return 'NOT_FOUND';
  if (status === 429) return 'TOO_MANY_REQUESTS';
  return status >= 400 && status < 500 ? 'INVALID_REQUEST' : 'INTERNAL_ERROR';
}

function readStatus(error: unknown): number {
  if (error instanceof HttpException) return error.getStatus();
  // 깨진 JSON은 Express의 body-parser가 status를 직접 단 Error로 던진다.
  if (
    error instanceof Error &&
    'status' in error &&
    typeof error.status === 'number'
  )
    return error.status;
  return 500;
}
