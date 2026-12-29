import { z } from 'zod';
import type { ErrorCode } from '../common/exceptions/error-codes.js';
import { categorySchema } from '../outfits/outfits.schemas.js';

/** 06:00~11:55, 5분 단위. 새벽 예보 반영이 6시 전에 끝나서 그보다 이른 시각은 받지 않는다. */
const NOTIFY_TIME = /^(0[6-9]|1[01]):[0-5][05]$/;

export const deviceSettingsSchema = z.object({
  category: categorySchema,
  notifyTime: z
    .string({ error: 'INVALID_NOTIFY_TIME' satisfies ErrorCode })
    .regex(NOTIFY_TIME, { error: 'INVALID_NOTIFY_TIME' satisfies ErrorCode }),
  notificationsEnabled: z.boolean(),
});

export const pushTokenSchema = z.object({
  token: z.string().regex(/^[0-9a-fA-F]{32,400}$/),
  environment: z.enum(['SANDBOX', 'PRODUCTION']),
});
