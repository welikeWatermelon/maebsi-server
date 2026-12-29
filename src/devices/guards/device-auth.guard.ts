import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiException } from '../../common/exceptions/api.exception.js';
import { DevicesService } from '../devices.service.js';

export interface DeviceRequest extends Request {
  deviceId: string;
}

/** Authorization: Bearer <deviceSecret>을 확인하고 요청에 deviceId를 붙인다. */
@Injectable()
export class DeviceAuthGuard implements CanActivate {
  constructor(private readonly devices: DevicesService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<DeviceRequest>();
    const secret = /^Bearer (\S+)$/.exec(
      request.headers.authorization ?? '',
    )?.[1];
    if (!secret) throw new ApiException('UNAUTHORIZED');
    request.deviceId = await this.devices.authenticate(secret);
    return true;
  }
}
