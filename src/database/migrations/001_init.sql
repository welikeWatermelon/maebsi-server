CREATE TABLE forecast_snapshot (
  issued_at  timestamptz PRIMARY KEY,
  hourly     jsonb       NOT NULL,
  fetched_at timestamptz NOT NULL
);

CREATE TABLE observation (
  observed_at timestamptz PRIMARY KEY,
  temperature integer     NOT NULL
);

-- 이미지를 못 만들었거나 새벽에 예보가 바뀌었을 때 쓰는 옷차림
CREATE TABLE spare_outfit (
  image_id    uuid        PRIMARY KEY,
  category    text        NOT NULL,
  weather_key text        NOT NULL,
  items       jsonb       NOT NULL,
  approved_at timestamptz,
  created_at  timestamptz NOT NULL
);

CREATE TABLE daily_outfit (
  date        date        NOT NULL,
  category    text        NOT NULL,
  status      text        NOT NULL CHECK (status IN ('GENERATING', 'READY', 'FALLBACK', 'TEXT_ONLY')),
  version     integer     NOT NULL DEFAULT 0,
  weather_key text,
  weather     jsonb,
  issued_at   timestamptz,
  items       jsonb,
  combo_id    text,
  image_id    uuid,
  updated_at  timestamptz NOT NULL,
  -- 같은 날짜와 카테고리를 두 번 만들지 않게 막는 마지막 안전장치
  PRIMARY KEY (date, category)
);

CREATE TABLE device (
  id                    uuid        PRIMARY KEY,
  secret_hash           bytea       NOT NULL UNIQUE,
  category              text        NOT NULL,
  notify_time           time        NOT NULL,
  notifications_enabled boolean     NOT NULL,
  push_token            text        UNIQUE,
  push_environment      text        CHECK (push_environment IN ('SANDBOX', 'PRODUCTION')),
  -- 로그인은 출시 이후에 붙인다. 지금은 항상 비어 있다.
  member_id             uuid,
  created_at            timestamptz NOT NULL
);
