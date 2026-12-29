import { StandardSchemaValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { ApiException } from './common/exceptions/api.exception.js';
import { isErrorCode } from './common/exceptions/error-codes.js';
import { type AppConfig, appConfig } from './config/app.config.js';

/** main.ts와 e2e 테스트가 같은 설정을 쓰도록 나눠 둔다. */
export function configureApp(app: NestExpressApplication): void {
  const config = app.get<AppConfig>(appConfig.KEY);
  app.use(helmet());
  app.useGlobalPipes(createValidationPipe());
  // 역방향 프록시(Caddy 등) 뒤에서만 켠다. 켜야 요청 제한이 실제 사용자 IP 기준이 된다.
  if (config.isBehindProxy) app.set('trust proxy', 1);
  // 이미지는 주소마다 내용이 바뀌지 않아 오래 캐시해도 된다.
  app.useStaticAssets(config.imageDir, {
    prefix: '/images/',
    immutable: true,
    maxAge: '365d',
    index: false,
  });
  app.enableShutdownHooks();
}

/** 스키마의 오류 문구에 오류 코드를 적어 두면 그 코드로, 아니면 INVALID_REQUEST로 답한다. */
function createValidationPipe(): StandardSchemaValidationPipe {
  return new StandardSchemaValidationPipe({
    exceptionFactory: (issues) => {
      const code = issues.map((issue) => issue.message).find(isErrorCode);
      return new ApiException(code ?? 'INVALID_REQUEST');
    },
  });
}
