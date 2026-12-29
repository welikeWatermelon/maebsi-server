import type { Category } from '../../outfits/domain/category.js';

export interface DeviceSettings {
  category: Category;
  /** 한국 시간 HH:mm */
  notifyTime: string;
  notificationsEnabled: boolean;
}

export interface PushToken {
  token: string;
  /** 개발용 빌드와 스토어 빌드는 APNs 서버가 다르다. */
  environment: 'SANDBOX' | 'PRODUCTION';
}
