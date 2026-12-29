import type { Category } from '../category.js';
import { CASUAL_WARDROBE } from './casual-wardrobe.js';
import { MINIMAL_WARDROBE } from './minimal-wardrobe.js';
import type { CategoryWardrobe } from './wardrobe.types.js';

export const WARDROBE: Record<Category, CategoryWardrobe> = {
  MINIMAL: MINIMAL_WARDROBE,
  CASUAL: CASUAL_WARDROBE,
};
