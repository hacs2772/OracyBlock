// 사용자가 직접 쓴 글자(닉네임)를 큰 글씨(도현체)로 보여도 되는지
// 도현체 = 한글 2350자(KS X 1001) + 아래 EXTRA. 없는 글자가 하나라도 있으면 그 글자만 다른 글꼴로 보여서 어색해요
// → 그럴 때는 이름 전체를 기본 글꼴로 (scripts/check-font.mjs가 display-chars.txt와 맞는지 봐요)
export const EXTRA = '굠굥귯꺆꺍꺔꺟껒꼄꾱꿹꿿뀰땨똣똭똰똿뙁뙇뙐뚭뛣뛱뜌릐먄뷁뾱쀍쁴삉샾쉞쉣슌슙쌰쌱쌸쎠쏼쑝쒯쓔씡왭웱읭졶졿쥽쥿쨥쪈쪌쪕쪙쪠쫜쫩쫭쬬쬭쬰쬲쯘챡챱챳촵쵝춉춋췟츍캨컄켘쿅킈킿톽퇑퉵퉷튭퐐핳햏헑헿혬혻홓흏캽햑';

let have = null;
/** KS X 1001 한글 2350자: EUC-KR 0xB0A1~0xC8FE 를 풀면 나와요 (표를 따로 싣지 않아요) */
export function ksHangul() {
  const bytes = [];
  for (let a = 0xb0; a <= 0xc8; a++) for (let b = 0xa1; b <= 0xfe; b++) bytes.push(a, b);
  const s = new TextDecoder('euc-kr').decode(new Uint8Array(bytes));
  return [...s].filter((c) => c >= '\uac00' && c <= '\ud7a3');
}

export function inDisplayFont(text) {
  try {
    if (!have) have = new Set([...ksHangul(), ...EXTRA]);
  } catch {
    return true; // 못 세면 그대로 큰 글씨
  }
  for (const c of String(text || '')) if (c >= '\uac00' && c <= '\ud7a3' && !have.has(c)) return false;
  return true;
}

/** 닉네임 글꼴: 큰 글씨에 다 있으면 도현체, 아니면 기본 글꼴을 굵게 */
export const nameFont = (text) => (inDisplayFont(text) ? { fontFamily: 'var(--display)' } : { fontFamily: 'var(--body)', fontWeight: 800 });
