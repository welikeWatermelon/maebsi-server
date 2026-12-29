import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { DeviceRequest } from '../guards/device-auth.guard.js';

/** DeviceAuthGuard가 확인한 기기의 ID */
export const DeviceId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string =>
    context.switchToHttp().getRequest<DeviceRequest>().deviceId,
);
