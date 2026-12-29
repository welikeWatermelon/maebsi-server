# maebsi-server

서울 날씨에 맞는 옷차림을 매일 밤 준비해 앱에 주는 서버. Node.js 22, NestJS, PostgreSQL 16.

지금은 **가짜 날씨와 간단한 옷 그림**로 동작한다. 기상청, Gemini, 푸시는 아직 연결하지 않았다.

## 실행

모두 내 Windows 컴퓨터의 PowerShell에서, 이 폴더 안에서 친다. Node.js 22.12 이상과 Docker Desktop이 필요하다.

처음 한 번:

```powershell
npm ci
Copy-Item .env.example .env
notepad .env          # PGPASSWORD에 개발용 비밀번호를 정해서 적는다
docker compose up -d  # PostgreSQL
npm run prepare-day   # 오늘 추천을 바로 만든다
```

매번:

```powershell
npm run start:dev
```

확인: 브라우저에서 http://localhost:3000/v1/recommendations/today?category=MINIMAL

| 명령                     | 하는 일                                                  |
| ------------------------ | -------------------------------------------------------- |
| `npm run lint`           | 린트와 모양 검사                                         |
| `npm run typecheck`      | 타입 검사                                                |
| `npm test`               | 단위 테스트. DB가 없어도 된다                            |
| `npm run test:e2e`       | API 테스트. `.env`의 DB에 임시 스키마를 만들고 지운다    |
| `npm run spares -- list` | 예비 옷차림 보기. `create-winter`, `approve <id>`도 있다 |

## 구조

```
src/
├── main.ts, app.module.ts, app.setup.ts
├── weather/    예보 수집, 아침·낮·저녁 날씨 계산
├── images/     이미지 만들기, 저장
├── outfits/    옷 고르기, 전날 밤 준비, 조회 API
├── devices/    기기 등록, 알림 설정
├── health/     서버 상태 확인
├── clock/ config/ database/ jobs/   여러 기능이 쓰는 기반
├── common/     오류 처리, 한국 시간 계산
└── cli/        손으로 돌리는 명령
```

기능끼리는 `devices → outfits → weather, images` 방향으로만 부른다.

| 바꿀 것               | 볼 곳                                                          |
| --------------------- | -------------------------------------------------------------- |
| 옷 목록               | `outfits/domain/wardrobe/`                                     |
| 옷 고르는 규칙        | `outfits/domain/outfit-picker.ts`                              |
| 기온 구간, 눈·비 판단 | `outfits/domain/weather-key.ts`                                |
| 추천 문장             | `outfits/domain/outfit-message.ts`                             |
| 작업 시각             | `outfits/outfits.scheduler.ts`, `weather/weather.scheduler.ts` |
| 기상청 연결           | `weather/interfaces/`를 구현하고 `weather.module.ts`에서 교체  |
| Gemini 연결           | `images/interfaces/`를 구현하고 `images.module.ts`에서 교체    |
| 오류 코드와 문구      | `common/exceptions/error-codes.ts`                             |
| 테이블                | `database/migrations/`에 다음 번호 파일을 추가                 |

## Spring과 비교하면

| Spring                    | 여기                                      |
| ------------------------- | ----------------------------------------- |
| `@Configuration`          | `*.module.ts`                             |
| `@RestController`         | `*.controller.ts`                         |
| `@Service`, `@Repository` | `@Injectable()`                           |
| `@Valid`                  | `@Body({ schema })`                       |
| `@RestControllerAdvice`   | `common/filters/all-exceptions.filter.ts` |
| `@Scheduled`              | `@Cron`                                   |
| Flyway                    | `database/migrations/`                    |

규칙은 [docs/conventions.md](docs/conventions.md)에 있다.
