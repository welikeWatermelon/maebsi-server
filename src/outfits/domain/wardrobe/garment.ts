import type { OutfitItem, Slot } from '../outfit-item.js';
import { findColor } from './color-names.js';

type Traits = Partial<Pick<OutfitItem, 'isWaterproof' | 'isLight'>>;
type CreateGarment = (
  name: string,
  prompt: string,
  traits?: Traits,
) => OutfitItem;

export const outer = createGarmentFactory('OUTER');
export const top = createGarmentFactory('TOP');
export const bottom = createGarmentFactory('BOTTOM');
export const shoes = createGarmentFactory('SHOES');
export const accessory = createGarmentFactory('ACCESSORY');

function createGarmentFactory(slot: Slot): CreateGarment {
  return (name, prompt, traits = {}) => ({
    id: prompt.replaceAll(' ', '-'),
    slot,
    name,
    color: findColor(name),
    prompt,
    isWaterproof: false,
    isLight: false,
    ...traits,
  });
}
