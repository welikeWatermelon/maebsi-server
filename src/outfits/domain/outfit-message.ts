import {
  type DayWeather,
  type Period,
  periodsOf,
} from '../../weather/domain/day-weather.js';
import { findItem, type Outfit, type OutfitItem } from './outfit-item.js';
import { hasWideGap } from './outfit-picker.js';

const PERIOD_NAMES: Record<Period, string> = {
  MORNING: '아침',
  DAY: '낮',
  EVENING: '저녁',
};
const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const FINAL_CONSONANT_COUNT = 28;

/** 앱의 추천 문구. 예: 저녁에 눈 소식이 있어요. 차콜 울 롱코트에 블랙 방수 부츠를 추천해요. */
export function describeOutfit(weather: DayWeather, outfit: Outfit): string {
  return [
    describeWetness(weather),
    describeItems(outfit),
    describeGap(weather, outfit),
  ]
    .filter((sentence) => sentence !== '')
    .join(' ');
}

/** 위젯에 들어가는 짧은 문구. 예: 차콜 울 롱코트, 블랙 방수 부츠 */
export function describeOutfitShortly(outfit: Outfit): string {
  return listMainItems(outfit)
    .map((item) => item.name)
    .join(', ');
}

function describeWetness(weather: DayWeather): string {
  if (weather.wetness === 'NONE') return '';
  const isRain = weather.wetness === 'RAIN';
  const umbrella = isRain ? ' 우산을 챙기세요.' : '';
  const wetPeriods = periodsOf(weather).filter(
    (period) => period.precipitation !== 'NONE',
  );
  if (wetPeriods.length === 0)
    return `${isRain ? '비가' : '눈이'} 올 수 있어요.${umbrella}`;

  const names = wetPeriods.map((period) => PERIOD_NAMES[period.period]);
  const when =
    names.length === periodsOf(weather).length
      ? '하루 종일'
      : `${names.join('과 ')}에`;
  return `${when} ${isRain ? '비' : '눈'} 소식이 있어요.${umbrella}`;
}

function describeItems(outfit: Outfit): string {
  const [main, shoes] = listMainItems(outfit);
  if (!main || !shoes) return '';
  return `${main.name}에 ${attachObjectParticle(shoes.name)} 추천해요.`;
}

function describeGap(weather: DayWeather, outfit: Outfit): string {
  if (!findItem(outfit, 'OUTER') || !hasWideGap(weather)) return '';
  return `낮에는 ${weather.day.temperature}도까지 올라 겉옷을 벗기 좋아요.`;
}

/** 가장 눈에 띄는 옷(겉옷, 없으면 상의)과 신발 */
function listMainItems(outfit: Outfit): OutfitItem[] {
  return [
    findItem(outfit, 'OUTER') ?? findItem(outfit, 'TOP'),
    findItem(outfit, 'SHOES'),
  ].filter((item) => item !== undefined);
}

/** 마지막 글자의 받침에 따라 을/를을 붙인다. */
export function attachObjectParticle(word: string): string {
  const code = word.charCodeAt(word.length - 1);
  const isHangul = code >= HANGUL_START && code <= HANGUL_END;
  const hasFinalConsonant =
    isHangul && (code - HANGUL_START) % FINAL_CONSONANT_COUNT !== 0;
  return word + (hasFinalConsonant ? '을' : '를');
}
