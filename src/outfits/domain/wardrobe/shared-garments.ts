import { accessory, shoes } from './garment.js';

export const SHOES = {
  chelsea: shoes('블랙 첼시 부츠', 'plain black leather chelsea boots'),
  derby: shoes('블랙 더비 슈즈', 'plain black leather derby shoes'),
  loafer: shoes('블랙 로퍼', 'plain black leather loafers'),
  whiteSneakers: shoes(
    '화이트 가죽 스니커즈',
    'plain white leather low-top sneakers',
  ),
  waterproofBoots: shoes(
    '블랙 방수 부츠',
    'plain black waterproof lug-sole ankle boots',
    {
      isWaterproof: true,
    },
  ),
  waterproofSneakers: shoes(
    '블랙 방수 스니커즈',
    'plain black waterproof low-top sneakers',
    {
      isWaterproof: true,
    },
  ),
  greySneakers: shoes(
    '그레이 러닝 스니커즈',
    'plain grey mesh running sneakers',
  ),
  suedeBoots: shoes('브라운 스웨이드 부츠', 'brown suede chukka boots'),
  canvas: shoes('블랙 캔버스 스니커즈', 'plain black canvas low-top sneakers'),
  sandals: shoes('블랙 레더 샌들', 'plain black leather sandals'),
  rubberSandals: shoes('블랙 고무 샌들', 'plain black rubber sandals', {
    isWaterproof: true,
  }),
};

export const MUFFLERS = {
  grey: accessory('그레이 울 머플러', 'mid-grey wool scarf'),
  black: accessory('블랙 울 머플러', 'black wool scarf'),
  navy: accessory('네이비 니트 머플러', 'navy knitted scarf'),
  cream: accessory('크림 니트 머플러', 'cream knitted scarf'),
};
