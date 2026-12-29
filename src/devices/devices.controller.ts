import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { MINUTE_MS } from '../common/utils/korean-time.js';
import { DeviceId } from './decorators/device-id.decorator.js';
import { deviceSettingsSchema, pushTokenSchema } from './devices.schemas.js';
import { DevicesService, type RegisteredDevice } from './devices.service.js';
import type { DeviceSettings, PushToken } from './domain/device.js';
import { DeviceAuthGuard } from './guards/device-auth.guard.js';

const REGISTRATIONS_PER_MINUTE = 20;

@Controller('v1/devices')
export class DevicesController {
  constructor(private readonly devices: DevicesService) {}

  @Post()
  @Throttle({ default: { limit: REGISTRATIONS_PER_MINUTE, ttl: MINUTE_MS } })
  register(
    @Body({ schema: deviceSettingsSchema }) settings: DeviceSettings,
  ): Promise<RegisteredDevice> {
    return this.devices.register(settings);
  }

  @Get('me/settings')
  @UseGuards(DeviceAuthGuard)
  getSettings(@DeviceId() deviceId: string): Promise<DeviceSettings> {
    return this.devices.getSettings(deviceId);
  }

  @Put('me/settings')
  @UseGuards(DeviceAuthGuard)
  async updateSettings(
    @DeviceId() deviceId: string,
    @Body({ schema: deviceSettingsSchema }) settings: DeviceSettings,
  ): Promise<DeviceSettings> {
    await this.devices.updateSettings(deviceId, settings);
    return settings;
  }

  @Put('me/push-token')
  @HttpCode(204)
  @UseGuards(DeviceAuthGuard)
  updatePushToken(
    @DeviceId() deviceId: string,
    @Body({ schema: pushTokenSchema }) pushToken: PushToken,
  ): Promise<void> {
    return this.devices.updatePushToken(deviceId, pushToken);
  }

  @Delete('me')
  @HttpCode(204)
  @UseGuards(DeviceAuthGuard)
  delete(@DeviceId() deviceId: string): Promise<void> {
    return this.devices.delete(deviceId);
  }
}
