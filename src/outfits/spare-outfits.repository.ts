import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { Category } from './domain/category.js';
import type { Outfit } from './domain/outfit-item.js';
import type { SpareOutfit } from './domain/spare-outfit.js';

interface SpareRow {
  image_id: string;
  category: Category;
  weather_key: string;
  items: Outfit;
  approved_at: Date | null;
}

@Injectable()
export class SpareOutfitsRepository {
  constructor(private readonly db: DatabaseService) {}

  async save(
    { imageId, category, weatherKey, outfit }: SpareOutfit,
    now: Date,
  ): Promise<void> {
    await this.db.query(
      `INSERT INTO spare_outfit (image_id, category, weather_key, items, created_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [imageId, category, weatherKey, JSON.stringify(outfit), now],
    );
  }

  /** 이미 승인한 것은 세지 않고, 새로 승인한 개수를 돌려준다. */
  async approve(imageIds: string[], now: Date): Promise<number> {
    const rows = await this.db.query(
      `UPDATE spare_outfit SET approved_at = $2
       WHERE approved_at IS NULL AND image_id = ANY($1::uuid[]) RETURNING image_id`,
      [imageIds, now],
    );
    return rows.length;
  }

  async findAll(): Promise<SpareOutfit[]> {
    const rows = await this.db.query<SpareRow>(
      'SELECT * FROM spare_outfit ORDER BY category, weather_key, created_at',
    );
    return rows.map(toSpareOutfit);
  }

  async findApproved(
    category: Category,
    weatherKey: string,
  ): Promise<SpareOutfit[]> {
    const rows = await this.db.query<SpareRow>(
      `SELECT * FROM spare_outfit
       WHERE category = $1 AND weather_key = $2 AND approved_at IS NOT NULL ORDER BY created_at, image_id`,
      [category, weatherKey],
    );
    return rows.map(toSpareOutfit);
  }
}

function toSpareOutfit(row: SpareRow): SpareOutfit {
  return {
    imageId: row.image_id,
    category: row.category,
    weatherKey: row.weather_key,
    outfit: row.items,
    isApproved: row.approved_at !== null,
  };
}
