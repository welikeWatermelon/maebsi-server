import { readdir, readFile } from 'node:fs/promises';
import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationShutdown,
  type OnModuleInit,
} from '@nestjs/common';
import pg from 'pg';
import { type AppConfig, appConfig } from '../config/app.config.js';

// date 열을 JS Date로 바꾸면 시간대 때문에 하루가 밀릴 수 있어 글자 그대로 받는다.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

const MIGRATIONS_DIR = new URL('./migrations/', import.meta.url);
/** 서버 두 대가 동시에 켜져도 마이그레이션은 한쪽만 돌게 하는 잠금 번호. 값에 뜻은 없다. */
const MIGRATION_LOCK = 727_001;

export interface Queryable {
  /** T는 SQL이 돌려주는 열의 모양이다. repository에서만 정한다. */
  query<T extends pg.QueryResultRow>(
    sql: string,
    params?: unknown[],
  ): Promise<T[]>;
}

/** 접속 정보는 PGHOST, PGUSER, PGPASSWORD, PGDATABASE 환경변수에서 읽는다. */
@Injectable()
export class DatabaseService
  implements Queryable, OnModuleInit, OnApplicationShutdown
{
  private readonly logger = new Logger(DatabaseService.name);
  private readonly pool: pg.Pool;

  constructor(@Inject(appConfig.KEY) { databaseSchema }: AppConfig) {
    this.pool = new pg.Pool({
      max: 5,
      ...(databaseSchema && { options: `-c search_path=${databaseSchema}` }),
    });
    // 쉬고 있던 연결이 끊겨도 서버가 죽지 않게 한다. 다음 요청에서 새로 연결한다.
    this.pool.on('error', (error) => {
      this.logger.error(`DB 연결이 끊겼습니다: ${error.message}`);
    });
  }

  async onModuleInit(): Promise<void> {
    await this.migrate();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }

  async query<T extends pg.QueryResultRow>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    return (await this.pool.query<T>(sql, params)).rows;
  }

  async transaction<T>(work: (tx: Queryable) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    let brokenBy: Error | undefined;
    try {
      await client.query('BEGIN');
      const result = await work({
        query: async <R extends pg.QueryResultRow>(
          sql: string,
          params: unknown[] = [],
        ) => (await client.query<R>(sql, params)).rows,
      });
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch((rollbackError: unknown) => {
        brokenBy = rollbackError as Error;
      });
      throw error;
    } finally {
      // 롤백도 안 된 연결은 다시 쓰지 않고 버린다.
      client.release(brokenBy);
    }
  }

  /** 아직 적용하지 않은 SQL 파일만 이름 순서대로 실행한다. */
  private async migrate(): Promise<void> {
    const files = (await readdir(MIGRATIONS_DIR))
      .filter((file) => file.endsWith('.sql'))
      .sort();
    await this.transaction(async (tx) => {
      await tx.query('SELECT pg_advisory_xact_lock($1)', [MIGRATION_LOCK]);
      await tx.query(
        'CREATE TABLE IF NOT EXISTS schema_migration (name text PRIMARY KEY)',
      );
      const rows = await tx.query<{ name: string }>(
        'SELECT name FROM schema_migration',
      );
      const applied = new Set(rows.map((row) => row.name));
      for (const file of files.filter((name) => !applied.has(name))) {
        await tx.query(await readFile(new URL(file, MIGRATIONS_DIR), 'utf8'));
        await tx.query('INSERT INTO schema_migration (name) VALUES ($1)', [
          file,
        ]);
      }
    });
  }
}
