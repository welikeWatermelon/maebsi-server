import { createHash, randomBytes } from 'node:crypto';

export function createDeviceSecret(): string {
  return randomBytes(32).toString('base64url');
}

/** 비밀 값이 임의의 256비트라 느린 해시(bcrypt)가 아니어도 되돌릴 수 없다. */
export function hashDeviceSecret(secret: string): Buffer {
  return createHash('sha256').update(secret).digest();
}
