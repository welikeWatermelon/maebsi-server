import request from 'supertest';
import { afterEach, beforeEach, expect, it } from 'vitest';
import type { RegisteredDevice } from '../src/devices/devices.service.js';
import type { DeviceSettings } from '../src/devices/domain/device.js';
import { expectProblem } from './utils/expect-problem.js';
import { startTestApp, type TestApp } from './utils/test-app.js';

const SETTINGS: DeviceSettings = {
  category: 'MINIMAL',
  notifyTime: '07:00',
  notificationsEnabled: false,
};

let test: TestApp;
beforeEach(async () => {
  test = await startTestApp();
});
afterEach(() => test.stop());

const register = async (): Promise<RegisteredDevice> =>
  (await request(test.server).post('/v1/devices').send(SETTINGS).expect(201))
    .body as RegisteredDevice;
const bearer = (secret: string): { Authorization: string } => ({
  Authorization: `Bearer ${secret}`,
});

it('등록하고, 설정을 바꾸고, 지운다', async () => {
  const auth = bearer((await register()).deviceSecret);
  const changed: DeviceSettings = {
    category: 'CASUAL',
    notifyTime: '11:55',
    notificationsEnabled: true,
  };
  await request(test.server)
    .get('/v1/devices/me/settings')
    .set(auth)
    .expect(200, SETTINGS);
  await request(test.server)
    .put('/v1/devices/me/settings')
    .set(auth)
    .send(changed)
    .expect(200, changed);
  await request(test.server)
    .get('/v1/devices/me/settings')
    .set(auth)
    .expect(200, changed);
  await request(test.server).delete('/v1/devices/me').set(auth).expect(204);
  expectProblem(
    await request(test.server).get('/v1/devices/me/settings').set(auth),
    401,
    'UNAUTHORIZED',
  );
});

it('비밀 값은 DB에 그대로 저장하지 않는다', async () => {
  const { deviceId, deviceSecret } = await register();
  const rows = await test.db.query('SELECT * FROM device WHERE id = $1', [
    deviceId,
  ]);
  expect(rows).toHaveLength(1);
  expect(JSON.stringify(rows)).not.toContain(deviceSecret);
});

it('앱을 다시 깔아 같은 푸시 토큰이 오면 새 기기로 옮긴다', async () => {
  const [oldDevice, newDevice] = [await register(), await register()];
  const pushToken = { token: 'ab'.repeat(32), environment: 'PRODUCTION' };
  for (const { deviceSecret } of [oldDevice, newDevice]) {
    await request(test.server)
      .put('/v1/devices/me/push-token')
      .set(bearer(deviceSecret))
      .send(pushToken)
      .expect(204);
  }
  const owners = await test.db.query(
    'SELECT id FROM device WHERE push_token = $1',
    [pushToken.token],
  );
  expect(owners).toEqual([{ id: newDevice.deviceId }]);
});

it.each(['05:55', '12:00', '07:03', '7:00', 'abc', undefined])(
  '알림 시각 %s은(는) 거절한다',
  async (notifyTime) => {
    const response = await request(test.server)
      .post('/v1/devices')
      .send({ ...SETTINGS, notifyTime });
    expectProblem(response, 400, 'INVALID_NOTIFY_TIME');
  },
);

it('인증이 없거나 틀리면 거절한다', async () => {
  const path = '/v1/devices/me/settings';
  expectProblem(await request(test.server).get(path), 401, 'UNAUTHORIZED');
  expectProblem(
    await request(test.server).get(path).set(bearer('wrong')),
    401,
    'UNAUTHORIZED',
  );
});

it('깨진 JSON은 거절한다', async () => {
  const response = await request(test.server)
    .post('/v1/devices')
    .set('Content-Type', 'application/json')
    .send('{');
  expectProblem(response, 400, 'INVALID_REQUEST');
});

it('1분에 20번 넘게 등록하면 막는다', async () => {
  for (let count = 0; count < 20; count++) await register();
  const response = await request(test.server)
    .post('/v1/devices')
    .send(SETTINGS);
  expectProblem(response, 429, 'TOO_MANY_REQUESTS');
  expect(response.headers['retry-after']).toBeDefined();
});
