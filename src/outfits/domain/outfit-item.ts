export type Slot = 'OUTER' | 'TOP' | 'BOTTOM' | 'SHOES' | 'ACCESSORY';

export interface OutfitItem {
  id: string;
  slot: Slot;
  /** 앱에 보이는 이름 */
  name: string;
  /** 대표 색. 예: #28324A */
  color: string;
  /** 이미지 프롬프트에 넣는 영어 표현. 색 + 소재 + 종류. */
  prompt: string;
  /** 비나 눈에도 괜찮은 겉옷이나 신발 */
  isWaterproof: boolean;
  /** 겉옷을 벗어도 한 벌로 괜찮은 얇은 상의 */
  isLight: boolean;
}

/** 입는 순서대로 3~5개 */
export type Outfit = OutfitItem[];

const COMBO_SLOTS: Slot[] = ['OUTER', 'TOP', 'BOTTOM'];

/** 같은 옷차림인지 구분하는 값. 신발과 소품만 다른 것은 같은 옷차림으로 친다. */
export function toComboId(outfit: Outfit): string {
  return comboItemIds(outfit).join('|');
}

export function countSharedItems(outfit: Outfit, comboId: string): number {
  const others = new Set(comboId.split('|'));
  return comboItemIds(outfit).filter((id) => others.has(id)).length;
}

export function findItem(outfit: Outfit, slot: Slot): OutfitItem | undefined {
  return outfit.find((item) => item.slot === slot);
}

function comboItemIds(outfit: Outfit): string[] {
  return outfit
    .filter((item) => COMBO_SLOTS.includes(item.slot))
    .map((item) => item.id);
}
