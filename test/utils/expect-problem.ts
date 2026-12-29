import type { Response } from 'supertest';
import { expect } from 'vitest';

export function expectProblem(
  response: Response,
  status: number,
  code: string,
): void {
  expect(response.status).toBe(status);
  expect(response.headers['content-type']).toContain(
    'application/problem+json',
  );
  expect(response.body).toMatchObject({ type: 'about:blank', status, code });
}
