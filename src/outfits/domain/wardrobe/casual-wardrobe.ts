import { bottom, outer, top } from './garment.js';
import { MUFFLERS, SHOES } from './shared-garments.js';
import type { CategoryWardrobe } from './wardrobe.types.js';

/** 한 구간 안의 옷은 어떤 조합으로 섞여도 어울리는 색으로만 넣는다. */
export const CASUAL_WARDROBE: CategoryWardrobe = {
  UNDER_M5: {
    outers: [
      outer('카키 구스다운 파카', 'olive green hooded down parka', {
        isWaterproof: true,
      }),
      outer('블랙 푸퍼 패딩', 'black oversized puffer jacket', {
        isWaterproof: true,
      }),
      outer('네이비 롱 패딩', 'navy long puffer coat', { isWaterproof: true }),
    ],
    tops: [
      top('그레이 기모 후드티', 'heather grey fleece hoodie'),
      top('크림 케이블 니트', 'cream cable-knit sweater'),
      top('블랙 기모 맨투맨', 'black fleece sweatshirt'),
    ],
    bottoms: [
      bottom('진청 기모 데님', 'dark blue straight-leg jeans'),
      bottom('블랙 카고 팬츠', 'black cotton cargo trousers'),
      bottom('차콜 코듀로이 팬츠', 'charcoal corduroy trousers'),
    ],
    shoes: [SHOES.suedeBoots, SHOES.waterproofBoots],
    accessories: [MUFFLERS.navy, MUFFLERS.cream],
  },
  M4_4: {
    outers: [
      outer('카멜 더플 코트', 'camel wool duffle coat'),
      outer('브라운 무스탕 재킷', 'brown shearling-lined jacket'),
      outer('블랙 푸퍼 패딩', 'black oversized puffer jacket', {
        isWaterproof: true,
      }),
      outer('카키 패딩 파카', 'olive green hooded padded parka', {
        isWaterproof: true,
      }),
    ],
    tops: [
      top('그레이 후드티', 'heather grey cotton hoodie', { isLight: true }),
      top('크림 케이블 니트', 'cream cable-knit sweater'),
      top('네이비 맨투맨', 'navy cotton sweatshirt', { isLight: true }),
    ],
    bottoms: [
      bottom('진청 데님', 'dark blue straight-leg jeans'),
      bottom('블랙 카고 팬츠', 'black cotton cargo trousers'),
      bottom('차콜 코듀로이 팬츠', 'charcoal corduroy trousers'),
    ],
    shoes: [SHOES.suedeBoots, SHOES.greySneakers, SHOES.waterproofBoots],
    accessories: [MUFFLERS.navy, MUFFLERS.cream],
  },
  P5_11: {
    outers: [
      outer('블랙 바시티 재킷', 'plain black wool varsity jacket'),
      outer('브라운 코듀로이 재킷', 'brown corduroy trucker jacket'),
      outer('카키 필드 재킷', 'olive green field jacket', {
        isWaterproof: true,
      }),
      outer('네이비 경량 패딩', 'navy lightweight padded jacket', {
        isWaterproof: true,
      }),
    ],
    tops: [
      top('그레이 후드티', 'heather grey cotton hoodie'),
      top('화이트 긴팔 티셔츠', 'white cotton long-sleeve t-shirt', {
        isLight: true,
      }),
      top('크림 맨투맨', 'cream cotton sweatshirt', { isLight: true }),
    ],
    bottoms: [
      bottom('중청 데님', 'mid-blue straight-leg jeans'),
      bottom('블랙 데님', 'black straight-leg jeans'),
      bottom('베이지 치노 팬츠', 'beige cotton chinos'),
    ],
    shoes: [SHOES.greySneakers, SHOES.suedeBoots, SHOES.waterproofSneakers],
    accessories: [],
  },
  P12_19: {
    outers: [
      outer('중청 데님 재킷', 'mid-blue denim trucker jacket'),
      outer('네이비 체크 셔츠 재킷', 'navy checked flannel overshirt'),
      outer('카키 윈드브레이커', 'olive green nylon windbreaker', {
        isWaterproof: true,
      }),
      outer('블랙 바람막이', 'black nylon hooded windbreaker', {
        isWaterproof: true,
      }),
    ],
    tops: [
      top('화이트 반팔 티셔츠', 'plain white cotton t-shirt', {
        isLight: true,
      }),
      top(
        '네이비 스트라이프 티셔츠',
        'navy and white striped long-sleeve t-shirt',
        { isLight: true },
      ),
      top('그레이 맨투맨', 'heather grey cotton sweatshirt'),
    ],
    bottoms: [
      bottom('블랙 데님', 'black straight-leg jeans'),
      bottom('베이지 치노 팬츠', 'beige cotton chinos'),
      bottom('블랙 카고 팬츠', 'black cotton cargo trousers'),
    ],
    shoes: [SHOES.whiteSneakers, SHOES.canvas, SHOES.waterproofSneakers],
    accessories: [],
  },
  P20_26: {
    outers: [],
    tops: [
      top('화이트 반팔 티셔츠', 'plain white oversized cotton t-shirt'),
      top(
        '네이비 스트라이프 반팔 티셔츠',
        'navy and white striped short-sleeve t-shirt',
      ),
      top('라이트 블루 셔츠', 'light blue oversized cotton shirt'),
      top('차콜 반팔 티셔츠', 'plain charcoal washed cotton t-shirt'),
    ],
    bottoms: [
      bottom('중청 와이드 데님', 'mid-blue wide-leg jeans'),
      bottom('베이지 치노 팬츠', 'beige cotton chinos'),
      bottom('블랙 카고 팬츠', 'black cotton cargo trousers'),
    ],
    shoes: [SHOES.whiteSneakers, SHOES.canvas, SHOES.waterproofSneakers],
    accessories: [],
  },
  OVER_27: {
    outers: [],
    tops: [
      top('화이트 반팔 티셔츠', 'plain white oversized cotton t-shirt'),
      top(
        '네이비 스트라이프 반팔 티셔츠',
        'navy and white striped short-sleeve t-shirt',
      ),
      top('민트 반팔 셔츠', 'pale mint short-sleeve camp-collar shirt'),
      top('차콜 반팔 티셔츠', 'plain charcoal washed cotton t-shirt'),
    ],
    bottoms: [
      bottom('중청 데님 쇼츠', 'mid-blue knee-length denim shorts'),
      bottom('베이지 코튼 쇼츠', 'beige cotton shorts'),
      bottom('블랙 나일론 쇼츠', 'black nylon shorts'),
    ],
    shoes: [SHOES.canvas, SHOES.sandals, SHOES.rubberSandals],
    accessories: [],
  },
};
