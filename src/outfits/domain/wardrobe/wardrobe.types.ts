import type { OutfitItem } from '../outfit-item.js';
import type { Band } from '../weather-key.js';

/** 한 기온 구간에서 고를 수 있는 옷. outers가 비어 있으면 겉옷 없이 입는다. */
export interface BandWardrobe {
  outers: OutfitItem[];
  tops: OutfitItem[];
  bottoms: OutfitItem[];
  shoes: OutfitItem[];
  accessories: OutfitItem[];
}

export type CategoryWardrobe = Record<Band, BandWardrobe>;
