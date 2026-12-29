import { defineConfig } from 'vitest/config';

try {
  process.loadEnvFile();
} catch {
  // .env가 없으면 이미 있는 환경변수를 쓴다. CI가 그렇다.
}

export default defineConfig({
  test: { include: ['test/**/*.e2e-spec.ts'] },
});
