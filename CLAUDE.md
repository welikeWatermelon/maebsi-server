# maebsi-server

- 코드를 쓰기 전에 `docs/conventions.md`를 읽고 따른다.
- 끝내기 전에 `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`를 모두 통과시킨다.
- 린트 규칙을 끄거나 `eslint-disable`을 쓰지 않는다. 규칙이 맞지 않으면 먼저 물어본다.
- 이미 올라간 마이그레이션 파일은 고치지 않는다. 다음 번호의 파일을 추가한다.
- API 키, 비밀번호, 토큰은 코드와 문서에 적지 않고 환경변수로만 쓴다.
- `main`에 바로 커밋하지 않는다. 브랜치를 만들고 PR로 합친다.
