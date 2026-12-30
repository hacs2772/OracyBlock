// 저녁 알림으로 한마디 듣기 (시안 43 C, concept 11-155): 알림에 만난 사람이 한 말 하나를 실어 보내고, 누르면 그 말 하나만 맞혀요
// 서버는 이 파일로 만든 backend/src/main/resources/push-lines.json에서 말을 골라요 (scripts/push-lines.mjs, check-core.mjs가 같은지 지켜요)
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { GAME_TALKS, isReviewWord } from '../content/build.js';
import { threeLines } from './people.js';

/** 알림 제목에 쓰는 이름: "게스트하우스 아주머니". 장소는 첫 낱말만, 겹치면 사람만 */
export function lineName(talk) {
  if (talk.phone) return talk.partner;
  const place = talk.place.replace(/ (첫날|둘째 날|셋째 날)$/, '').split(',')[0].trim();
  return talk.partner.split(' ').some((w) => place.includes(w)) || place.length > 9 ? `${talk.partner}, ${place}` : `${place} ${talk.partner}`;
}

/** 그 사람이 한 말 가운데 알림에 실을 것 (많아야 셋): [{ i 차례, ja, ko, mean, options 뜻 다섯, word 복습할 단어, casual }] */
export function oneLines(talk) {
  return threeLines(talk).filter((l) => l.who === 1).map((l) => {
    const step = talk.steps.find((s) => s.type === 'them' && s.line.ja === l.ja && !s.when);
    const word = (step.keys || step.line.keys || []).find(isReviewWord);
    return word && step.meanings.length === 5 && l.ko.length <= 40 ? { i: step.idx, ja: l.ja, ko: l.ko, mean: l.mean, options: step.meanings, word, casual: !!step.casual } : null;
  }).filter(Boolean);
}
export const oneLine = (talk, i) => oneLines(talk).find((l) => l.i === Number(i)) || null;

/** 서버가 읽는 표: { 대화: [이름, [[차례, 한글 발음], …]] } */
export function pushTable() {
  const out = {};
  for (const t of GAME_TALKS) {
    const ls = oneLines(t);
    if (ls.length) out[t.id] = [lineName(t), ls.map((l) => [l.i, l.ko])];
  }
  return out;
}
