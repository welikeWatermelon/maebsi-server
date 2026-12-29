/**
 * 옷 이름 맨 앞의 색 이름과 대표 색. 사진이 없는 날 앱이 이 색으로 옷을 보여준다.
 * 바탕이 흰색이라 화이트도 살짝 어둡게 잡는다.
 */
const COLORS: Record<string, string> = {
  '라이트 그레이': '#CDCFD2',
  '라이트 블루': '#A9C4DE',
  그레이: '#8F9499',
  네이비: '#28324A',
  민트: '#BFDCD0',
  베이지: '#D2BE9F',
  브라운: '#6E4B34',
  블랙: '#1E1F22',
  생지: '#2B3350',
  아이보리: '#EDE6D6',
  중청: '#5B7EA6',
  진청: '#33475F',
  차콜: '#45484D',
  카멜: '#B98A56',
  카키: '#5F6248',
  크림: '#EFE6D0',
  화이트: '#F1F1EE',
};

/** 색 이름이 없는 옷은 목록을 만들 때 바로 알 수 있게 예외를 던진다. */
export function findColor(garmentName: string): string {
  const name = Object.keys(COLORS).find((color) =>
    garmentName.startsWith(`${color} `),
  );
  const color = name && COLORS[name];
  if (!color) throw new Error(`색 이름으로 시작하지 않는 옷: ${garmentName}`);
  return color;
}
