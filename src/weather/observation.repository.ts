import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { Observation } from './domain/forecast.js';

interface ObservationRow {
  observed_at: Date;
  temperature: number;
}

@Injectable()
export class ObservationRepository {
  constructor(private readonly db: DatabaseService) {}

  async save({ observedAt, temperature }: Observation): Promise<void> {
    await this.db.query(
      `INSERT INTO observation (observed_at, temperature) VALUES ($1, $2)
       ON CONFLICT (observed_at) DO UPDATE SET temperature = $2`,
      [observedAt, Math.round(temperature)],
    );
  }

  async findLatest(): Promise<Observation | undefined> {
    const [row] = await this.db.query<ObservationRow>(
      'SELECT observed_at, temperature FROM observation ORDER BY observed_at DESC LIMIT 1',
    );
    return row && { observedAt: row.observed_at, temperature: row.temperature };
  }

  async deleteBefore(limit: Date): Promise<void> {
    await this.db.query('DELETE FROM observation WHERE observed_at < $1', [
      limit,
    ]);
  }
}
