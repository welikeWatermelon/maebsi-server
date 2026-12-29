export const CATEGORIES = ['MINIMAL', 'CASUAL'] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_NAMES: Record<Category, string> = {
  MINIMAL: '미니멀',
  CASUAL: '캐주얼',
};
