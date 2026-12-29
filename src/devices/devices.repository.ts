import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { Category } from '../outfits/domain/category.js';
import type { DeviceSettings, PushToken } from './domain/device.js';

interface SettingsRow {
  category: Category;
  notify_time: string;
  notifications_enabled: boolean;
}

export interface NewDevice {
  id: string;
  secretHash: Buffer;
  settings: DeviceSettings;
  createdAt: Date;
}

@Injectable()
export class DevicesRepository {
  constructor(private readonly db: DatabaseService) {}

  async create({
    id,
    secretHash,
    settings,
    createdAt,
  }: NewDevice): Promise<void> {
    await this.db.query(
      `INSERT INTO device (id, secret_hash, category, notify_time, notifications_enabled, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        id,
        secretHash,
        settings.category,
        settings.notifyTime,
        settings.notificationsEnabled,
        createdAt,
      ],
    );
  }

  async findIdBySecretHash(secretHash: Buffer): Promise<string | undefined> {
    const [row] = await this.db.query<{ id: string }>(
      'SELECT id FROM device WHERE secret_hash = $1',
      [secretHash],
    );
    return row?.id;
  }

  async findSettings(id: string): Promise<DeviceSettings | undefined> {
    const [row] = await this.db.query<SettingsRow>(
      'SELECT category, notify_time, notifications_enabled FROM device WHERE id = $1',
      [id],
    );
    return (
      row && {
        category: row.category,
        notifyTime: row.notify_time.slice(0, 'HH:mm'.length),
        notificationsEnabled: row.notifications_enabled,
      }
    );
  }

  async updateSettings(id: string, settings: DeviceSettings): Promise<void> {
    await this.db.query(
      'UPDATE device SET category = $2, notify_time = $3, notifications_enabled = $4 WHERE id = $1',
      [
        id,
        settings.category,
        settings.notifyTime,
        settings.notificationsEnabled,
      ],
    );
  }

  /** 앱을 다시 깔면 같은 토큰이 새 기기로 온다. 예전 기기에서 떼어 알림이 두 번 가지 않게 한다. */
  async updatePushToken(
    id: string,
    { token, environment }: PushToken,
  ): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.query(
        'UPDATE device SET push_token = NULL, push_environment = NULL WHERE push_token = $1 AND id <> $2',
        [token, id],
      );
      await tx.query(
        'UPDATE device SET push_token = $2, push_environment = $3 WHERE id = $1',
        [id, token, environment],
      );
    });
  }

  async delete(id: string): Promise<void> {
    await this.db.query('DELETE FROM device WHERE id = $1', [id]);
  }
}
