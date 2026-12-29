# 서버 컨벤션

직접 만든 규칙이 아니라 NestJS 공식 가이드와 널리 쓰이는 도구의 기본값을 따른다.
기본값과 다르게 정한 것은 이유를 함께 적는다.

## 1. 폴더와 파일

- **기능마다 폴더 하나.** `controllers/`, `services/`처럼 기술 이름으로 나누지 않는다. 옷 추천에 관한 것은 `src/outfits/`에 다 있다.
- 파일 이름은 kebab-case에 역할을 붙인다. 클래스 이름과 짝을 맞춘다.

| 파일                                     | 클래스, 변수                | 하는 일                             |
| ---------------------------------------- | --------------------------- | ----------------------------------- |
| `devices.module.ts`                      | `DevicesModule`             | 기능 하나를 묶음                    |
| `devices.controller.ts`                  | `DevicesController`         | HTTP 요청을 받아 서비스 하나를 부름 |
| `devices.service.ts`                     | `DevicesService`            | 업무 규칙과 흐름                    |
| `devices.repository.ts`                  | `DevicesRepository`         | SQL                                 |
| `devices.schemas.ts`                     | `deviceSettingsSchema`      | 요청 값 검사 (zod)                  |
| `dto/recommendation-response.dto.ts`     | `RecommendationResponseDto` | 응답 모양                           |
| `interfaces/weather-client.interface.ts` | `WeatherClient`             | 바꿔 끼울 바깥 서비스               |
| `guards/`, `decorators/`                 | `DeviceAuthGuard`           | 인증처럼 여러 요청에 걸리는 일      |
| `devices.service.spec.ts`                | -                           | 단위 테스트. 대상 파일 옆에 둔다    |
| `test/devices.e2e-spec.ts`               | -                           | 실제 DB를 붙인 API 테스트           |

- `domain/`은 NestJS와 DB를 모르는 순수 함수와 타입이다. 옷 고르기 규칙이 여기 있어서 서버를 띄우지 않고 테스트한다. 규칙이 없는 기능에는 만들지 않는다.
- `index.ts`로 다시 내보내지 않는다. 순환 import가 생기기 쉽다.

## 2. 역할

- **컨트롤러**는 HTTP만 안다. 업무 규칙과 SQL을 넣지 않는다.
- **서비스**는 HTTP를 모른다. `Request`, `Response`를 받지 않아서 예약 작업과 명령줄에서도 그대로 부른다.
- **리포지토리**만 SQL을 쓴다. DB의 줄(row)을 그대로 응답하지 않고 DTO로 바꾼다.
- 인터페이스와 토큰은 **구현이 둘 이상인 것에만** 만든다. 지금은 날씨와 이미지뿐이다.
- 기능끼리 부르는 방향은 `devices → outfits → weather, images` 한쪽이다. 거꾸로 필요하면 경계가 잘못된 것이다.

## 3. 코드

- 함수 하나는 한 가지 일을 한다. 길어지면 이름을 붙여 나눈다.
- 이름으로 설명한다. 주석은 **왜** 그렇게 했는지만 적는다.
- 불리언은 `is`, `has`로 시작한다. 뜻이 있는 숫자는 이름 있는 상수로 둔다.
- 환경변수는 `src/config/app.config.ts`에서만 읽고, 서버를 켤 때 검사한다.
- 현재 시각은 `ClockService`로 얻는다. 테스트에서 시각을 바꿀 수 있다.
- 로그는 클래스마다 `new Logger(이름)`을 쓴다. `console.log`는 명령줄 도구(`src/cli`)에서만 쓴다.

## 4. 오류

- 사용자에게 알려줄 오류는 `new ApiException('코드')`로 던진다. 코드와 문구는 `error-codes.ts` 한곳에 있다.
- 응답 모양은 `AllExceptionsFilter` 하나가 만든다. 예상하지 못한 오류는 여기서 한 번만 기록한다.
- 처리할 수 있을 때만 잡는다. 기록만 하고 다시 던지지 않는다.

## 5. 테스트

- 이름은 결과를 문장으로 쓴다. 예: `맞는 예비 이미지가 없으면 틀린 사진 대신 글로만 알려준다`
- 바깥 서비스와 시계만 가짜로 바꾸고 DB는 진짜를 쓴다.

## 6. Git

- `main`은 항상 동작한다. `feat/...`, `fix/...` 브랜치에서 작업하고 PR로 합친다.
- 커밋은 [Conventional Commits](https://www.conventionalcommits.org/ko/v1.0.0/) 형식이다. 설명은 한국어로 쓴다.

```
feat(outfits): 월별 조회를 추가한다
fix(weather): 자정 기온이 빠지던 문제를 고친다
```

type: `feat` 기능, `fix` 버그, `refactor` 동작이 그대로인 정리, `test`, `docs`, `chore`, `ci`, `build`, `perf`, `style`, `revert`

## 7. 자동으로 검사하는 것

사람이 기억하지 않아도 되도록 커밋할 때와 GitHub에서 검사한다.

| 규칙                                          | 도구                                            |
| --------------------------------------------- | ----------------------------------------------- |
| 모양 (따옴표, 줄 길이 80)                     | Prettier 기본값 + NestJS 템플릿 설정            |
| 타입과 흔한 실수                              | TypeScript strict, typescript-eslint            |
| 순환 import 금지, 기능끼리 부르는 방향        | `import/no-cycle`, `import/no-restricted-paths` |
| 컨트롤러 → 리포지토리 금지, domain은 순수하게 | `no-restricted-imports`                         |
| 함수 50줄, 파일 300줄, 중첩 4단계             | ESLint 기본값                                   |
| 갈림길(복잡도) 10개                           | ESLint 기본값 20보다 엄격하게                   |
| 파일과 폴더 이름                              | `eslint-plugin-check-file`                      |
| 커밋 메시지                                   | commitlint                                      |

문서로만 지키는 것: 이름 짓기, 주석, 함수가 한 가지 일을 하는지, 서비스가 HTTP를 모르는지.

## 8. 기본값과 다르게 정한 것

- **oxlint 대신 ESLint.** 요즘 NestJS 템플릿은 oxlint를 쓴다. 폴더 방향, 순환 import, 파일 이름 규칙을 공개된 플러그인으로 바로 걸 수 있어서 ESLint를 골랐다.
- **ORM 없이 SQL.** 테이블이 5개이고, 두 번 만들지 않게 막는 `ON CONFLICT` 같은 PostgreSQL 기능을 직접 쓴다. 테이블이 늘어 반복이 많아지면 다시 정한다.
- **class-validator 대신 zod.** 요즘 NestJS가 스키마 검사를 기본 기능으로 지원하고, 환경변수 검사에도 같이 쓴다.
- **복잡도 10.** 이 개념을 만든 McCabe가 권한 값이다.

## 9. 참고한 자료

- [NestJS 공식 문서, Modules](https://docs.nestjs.com/modules)
- [NestJS 공식 템플릿](https://github.com/nestjs/typescript-starter)과 그 안의 구조 가이드 (1, 2, 4장의 바탕)
- [bulletproof-react](https://github.com/alan2207/bulletproof-react) (기능끼리 한 방향으로만 부르기)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices) (오류 처리, 테스트)
- [clean-code-typescript](https://github.com/labs42io/clean-code-typescript) (함수와 이름)
- [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html) (이름 있는 export)

커밋 형식은 2026-12-30에 최근 커밋 50개씩 세어 정했다. nest, immich, AFFiNE, angular, nestjs-boilerplate는 50개 모두, novu는 48개가 Conventional Commits였다. expo(4개), bluesky(0개)처럼 쓰지 않는 곳도 있다.
