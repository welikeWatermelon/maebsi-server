import { expect, it } from 'vitest';
import { findColor } from './color-names.js';

it('이름 맨 앞의 색을 찾는다. 두 단어인 색도 구분한다', () => {
  expect(findColor('그레이 가디건')).toBe('#8F9499');
  expect(findColor('라이트 그레이 반팔 티셔츠')).toBe('#CDCFD2');
});

it('모르는 색이면 옷 목록을 만들 때 바로 알 수 있다', () => {
  expect(() => findColor('형광 티셔츠')).toThrow('형광 티셔츠');
});
