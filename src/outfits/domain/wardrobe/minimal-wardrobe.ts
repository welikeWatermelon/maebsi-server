import { bottom, outer, top } from './garment.js';
import { MUFFLERS, SHOES } from './shared-garments.js';
import type { CategoryWardrobe } from './wardrobe.types.js';

/** 한 구간 안의 옷은 어떤 조합으로 섞여도 어울리는 색으로만 넣는다. */
export const MINIMAL_WARDROBE: CategoryWardrobe = {
  UNDER_M5: {
    outers: [
      outer('블랙 롱 패딩', 'black matte long down coat', {
        isWaterproof: true,
      }),
      outer('차콜 구스다운 파카', 'charcoal grey hooded down parka', {
        isWaterproof: true,
      }),
      outer('네이비 다운 코트', 'dark navy knee-length down coat', {
        isWaterproof: true,
      }),
    ],
    tops: [
      top('아이보리 터틀넥 니트', 'ivory wool turtleneck sweater'),
      top('블랙 터틀넥 니트', 'black fine-knit turtleneck sweater'),
      top('그레이 울 니트', 'mid-grey wool crewneck sweater'),
    ],
    bottoms: [
      bottom('블랙 기모 슬랙스', 'black brushed tapered trousers'),
      bottom('차콜 울 슬랙스', 'charcoal grey wool trousers'),
      bottom('블랙 기모 데님', 'black straight-leg jeans'),
    ],
    shoes: [SHOES.chelsea, SHOES.waterproofBoots],
    accessories: [MUFFLERS.grey, MUFFLERS.black],
  },
  M4_4: {
    outers: [
      outer('차콜 울 롱코트', 'charcoal grey wool long coat'),
      outer('블랙 싱글 울 코트', 'black single-breasted wool coat'),
      outer('블랙 숏 패딩', 'black matte short down jacket', {
        isWaterproof: true,
      }),
      outer('네이비 패딩 파카', 'dark navy hooded padded parka', {
        isWaterproof: true,
      }),
    ],
    tops: [
      top('아이보리 터틀넥 니트', 'ivory wool turtleneck sweater'),
      top('블랙 터틀넥 니트', 'black fine-knit turtleneck sweater', {
        isLight: true,
      }),
      top('그레이 울 니트', 'mid-grey wool crewneck sweater'),
      top(
        '화이트 긴팔 티셔츠',
        'white heavyweight cotton long-sleeve t-shirt',
        { isLight: true },
      ),
    ],
    bottoms: [
      bottom('블랙 울 슬랙스', 'black tapered wool trousers'),
      bottom('차콜 울 슬랙스', 'charcoal grey wool trousers'),
      bottom('생지 데님', 'dark indigo raw denim jeans'),
    ],
    shoes: [SHOES.chelsea, SHOES.derby, SHOES.waterproofBoots],
    accessories: [MUFFLERS.grey, MUFFLERS.black],
  },
  P5_11: {
    outers: [
      outer('네이비 울 코트', 'navy single-breasted wool coat'),
      outer('그레이 울 블루종', 'grey wool blouson jacket'),
      outer('블랙 퀼팅 재킷', 'black quilted jacket', { isWaterproof: true }),
      outer('베이지 발마칸 코트', 'beige water-repellent balmacaan coat', {
        isWaterproof: true,
      }),
    ],
    tops: [
      top('그레이 크루넥 니트', 'light grey crewneck sweater'),
      top('화이트 옥스퍼드 셔츠', 'white oxford cotton shirt', {
        isLight: true,
      }),
      top('블랙 긴팔 티셔츠', 'black cotton long-sleeve t-shirt', {
        isLight: true,
      }),
    ],
    bottoms: [
      bottom('블랙 슬랙스', 'black tapered trousers'),
      bottom('차콜 슬랙스', 'charcoal grey straight trousers'),
      bottom('진청 데님', 'dark blue straight-leg jeans'),
    ],
    shoes: [SHOES.derby, SHOES.chelsea, SHOES.waterproofBoots],
    accessories: [],
  },
  P12_19: {
    outers: [
      outer('네이비 코튼 재킷', 'navy unstructured cotton jacket'),
      outer('그레이 가디건', 'mid-grey knitted cardigan'),
      outer('블랙 나일론 블루종', 'black matte nylon blouson jacket', {
        isWaterproof: true,
      }),
      outer('베이지 트렌치코트', 'beige cotton trench coat', {
        isWaterproof: true,
      }),
    ],
    tops: [
      top('화이트 긴팔 티셔츠', 'white cotton long-sleeve t-shirt', {
        isLight: true,
      }),
      top('화이트 반팔 티셔츠', 'plain white cotton t-shirt', {
        isLight: true,
      }),
      top('블랙 파인 니트', 'black fine-gauge crewneck sweater'),
    ],
    bottoms: [
      bottom('블랙 슬랙스', 'black tapered trousers'),
      bottom('그레이 슬랙스', 'mid-grey straight trousers'),
      bottom('진청 데님', 'dark blue straight-leg jeans'),
    ],
    shoes: [SHOES.loafer, SHOES.whiteSneakers, SHOES.waterproofSneakers],
    accessories: [],
  },
  P20_26: {
    outers: [],
    tops: [
      top('화이트 반팔 티셔츠', 'plain white heavyweight cotton t-shirt'),
      top('블랙 반팔 티셔츠', 'plain black heavyweight cotton t-shirt'),
      top('네이비 반팔 니트', 'navy short-sleeve knit top'),
      top('화이트 코튼 셔츠', 'white relaxed cotton shirt'),
    ],
    bottoms: [
      bottom('블랙 와이드 슬랙스', 'black wide-leg trousers'),
      bottom('베이지 치노 팬츠', 'beige cotton chinos'),
      bottom('그레이 린넨 팬츠', 'light grey linen trousers'),
    ],
    shoes: [SHOES.loafer, SHOES.whiteSneakers, SHOES.waterproofSneakers],
    accessories: [],
  },
  OVER_27: {
    outers: [],
    tops: [
      top('화이트 반팔 티셔츠', 'plain white cotton t-shirt'),
      top('블랙 린넨 반팔 셔츠', 'black linen short-sleeve shirt'),
      top('라이트 그레이 반팔 티셔츠', 'plain light grey cotton t-shirt'),
      top('네이비 반팔 니트', 'navy lightweight short-sleeve knit top'),
    ],
    bottoms: [
      bottom('베이지 버뮤다 팬츠', 'beige knee-length bermuda shorts'),
      bottom('블랙 쇼츠', 'black tailored shorts'),
      bottom('그레이 린넨 팬츠', 'light grey linen trousers'),
    ],
    shoes: [SHOES.whiteSneakers, SHOES.sandals, SHOES.rubberSandals],
    accessories: [],
  },
};
