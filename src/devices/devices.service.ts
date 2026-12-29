import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ClockService } from '../clock/clock.service.js';
import { ApiException } from '../common/exceptions/api.exception.js';
import { DevicesRepository } from './devices.repository.js';
import {
  createDeviceSecret,
  hashDeviceSecret,
} from './domain/device-secret.js';
import type { DeviceSettings, PushToken } from './domain/device.js';

export interface RegisteredDevice {
  deviceId: string;
  deviceSecret: string;
}

@Injectable()
export class DevicesService {
  constructor(
    private readonly devices: DevicesRepository,
    private readonly clock: ClockService,
  ) {}

  /** 비밀 값은 이때 한 번만 돌려주고, 서버에는 해시만 남긴다. */
  async register(settings: DeviceSettings): Promise<RegisteredDevice> {
    const deviceId = randomUUID();
    const deviceSecret = createDeviceSecret();
    await this.devices.create({
      id: deviceId,
      secretHash: hashDeviceSecret(deviceSecret),
      settings,
      createdAt: this.clock.now(),
    });
    return { deviceId, deviceSecret };
  }

  async authenticate(secret: string): Promise<string> {
    const deviceId = await this.devices.findIdBySecretHash(
      hashDeviceSecret(secret),
    );
    if (!deviceId) throw new ApiException('UNAUTHORIZED');
    return deviceId;
  }

  async getSettings(deviceId: string): Promise<DeviceSettings> {
    const settings = await this.devices.findSettings(deviceId);
    if (!settings) throw new ApiException('UNAUTHORIZED');
    return settings;
  }

  async updateSettings(
    deviceId: string,
    settings: DeviceSettings,
  ): Promise<void> {
    await this.devices.updateSettings(deviceId, settings);
  }

  async updatePushToken(deviceId: string, pushToken: PushToken): Promise<void> {
    await this.devices.updatePushToken(deviceId, pushToken);
  }

  async delete(deviceId: string): Promise<void> {
    await this.devices.delete(deviceId);
  }
}
