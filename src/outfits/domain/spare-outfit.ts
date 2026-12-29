import type { Category } from './category.js';
import type { Outfit } from './outfit-item.js';

/** 미리 만들어 두는 옷차림. 사람이 승인해야 쓰인다. */
export interface SpareOutfit {
  imageId: string;
  category: Category;
  weatherKey: string;
  outfit: Outfit;
  isApproved: boolean;
}
