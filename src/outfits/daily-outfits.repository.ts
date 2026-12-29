import { Injectable } from '@nestjs/common';
import { addDays } from '../common/utils/korean-time.js';
import { DatabaseService } from '../database/database.service.js';
import type { DayWeather } from '../weather/domain/day-weather.js';
import type { Category } from './domain/category.js';
import type {
  DailyOutfit,
  DayPlan,
  Look,
  LookStatus,
} from './domain/daily-outfit.js';
import { type Outfit, toComboId } from './domain/outfit-item.js';
import { formatWeatherKey } from './domain/weather-key.js';

/** 준비가 끝난 줄. GENERATING이 아니면 모든 열이 채워져 있다. */
interface FinishedRow {
  date: string;
  category: Category;
  status: LookStatus;
  version: number;
  weather_key: string;
  weather: DayWeather;
  issued_at: Date;
  items: Outfit;
  image_id: string | null;
}

@Injectable()
export class DailyOutfitsRepository {
  constructor(private readonly db: DatabaseService) {}

  /**
   * 이 날짜와 카테고리를 만들 차례를 얻는다. 한 문장이라 동시에 불러도 한쪽만 true가 된다.
   * staleBefore보다 오래 GENERATING인 것은 만들다 서버가 멈춘 것이라 다시 가져온다.
   */
  async claim(
    date: string,
    category: Category,
    time: { now: Date; staleBefore: Date },
  ): Promise<boolean> {
    const rows = await this.db.query(
      `INSERT INTO daily_outfit AS d (date, category, status, updated_at) VALUES ($1, $2, 'GENERATING', $3)
       ON CONFLICT (date, category) DO UPDATE SET updated_at = $3
         WHERE d.status = 'GENERATING' AND d.updated_at <= $4
       RETURNING date`,
      [date, category, time.now, time.staleBefore],
    );
    return rows.length === 1;
  }

  async save(
    plan: DayPlan,
    category: Category,
    look: Look,
    now: Date,
  ): Promise<void> {
    await this.db.query(
      `UPDATE daily_outfit SET status = $3, version = version + 1, weather_key = $4, weather = $5,
         issued_at = $6, items = $7, combo_id = $8, image_id = $9, updated_at = $10
       WHERE date = $1 AND category = $2`,
      [
        plan.date,
        category,
        look.status,
        formatWeatherKey(plan.key),
        JSON.stringify(plan.weather),
        plan.issuedAt,
        JSON.stringify(look.outfit),
        toComboId(look.outfit),
        look.imageId,
        now,
      ],
    );
  }

  async findFinished(date: string): Promise<DailyOutfit[]> {
    const rows = await this.db.query<FinishedRow>(
      `SELECT * FROM daily_outfit WHERE date = $1 AND status <> 'GENERATING' ORDER BY category`,
      [date],
    );
    return rows.map(toDailyOutfit);
  }

  /** from부터 to까지. 날짜 순서대로. */
  async findFinishedBetween(
    range: { from: string; to: string },
    category: Category,
  ): Promise<DailyOutfit[]> {
    const rows = await this.db.query<FinishedRow>(
      `SELECT * FROM daily_outfit
       WHERE date BETWEEN $1 AND $2 AND category = $3 AND status <> 'GENERATING' ORDER BY date`,
      [range.from, range.to, category],
    );
    return rows.map(toDailyOutfit);
  }

  async findOne(
    date: string,
    category: Category,
  ): Promise<DailyOutfit | undefined> {
    return (await this.findFinished(date)).find(
      (outfit) => outfit.category === category,
    );
  }

  /** date 앞 며칠 동안 나온 comboId. 가장 최근 것이 앞에 온다. */
  async findRecentComboIds(
    date: string,
    category: Category,
    days: number,
  ): Promise<string[]> {
    const rows = await this.db.query<{ combo_id: string }>(
      `SELECT combo_id FROM daily_outfit
       WHERE category = $1 AND date < $2 AND date >= $3 AND combo_id IS NOT NULL ORDER BY date DESC`,
      [category, date, addDays(date, -days)],
    );
    return rows.map((row) => row.combo_id);
  }
}

function toDailyOutfit(row: FinishedRow): DailyOutfit {
  return {
    date: row.date,
    category: row.category,
    status: row.status,
    version: row.version,
    weatherKey: row.weather_key,
    weather: row.weather,
    issuedAt: row.issued_at,
    outfit: row.items,
    imageId: row.image_id,
  };
}
