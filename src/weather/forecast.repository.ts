import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { ForecastSnapshot, HourlyForecast } from './domain/forecast.js';

interface ForecastRow {
  issued_at: Date;
  hourly: HourlyForecast[];
}

@Injectable()
export class ForecastRepository {
  constructor(private readonly db: DatabaseService) {}

  async exists(issuedAt: Date): Promise<boolean> {
    const rows = await this.db.query(
      'SELECT 1 FROM forecast_snapshot WHERE issued_at = $1',
      [issuedAt],
    );
    return rows.length > 0;
  }

  async save(
    { issuedAt, hourly }: ForecastSnapshot,
    fetchedAt: Date,
  ): Promise<void> {
    await this.db.query(
      `INSERT INTO forecast_snapshot (issued_at, hourly, fetched_at) VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING`,
      [issuedAt, JSON.stringify(hourly), fetchedAt],
    );
  }

  async findLatest(): Promise<ForecastSnapshot | undefined> {
    const [row] = await this.db.query<ForecastRow>(
      'SELECT issued_at, hourly FROM forecast_snapshot ORDER BY issued_at DESC LIMIT 1',
    );
    return row && { issuedAt: row.issued_at, hourly: row.hourly };
  }

  async deleteBefore(limit: Date): Promise<void> {
    await this.db.query('DELETE FROM forecast_snapshot WHERE issued_at < $1', [
      limit,
    ]);
  }
}
