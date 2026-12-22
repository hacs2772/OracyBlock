// 귀로만 판 (시안 31 A, concept 11-142): 상대 말풍선의 한글 발음 · 일본어 글자를 가리고 소리로만 알아들어요
//  - 시작 창 "어떻게 할까요?"와 내 정보 › 듣기에서 켜요 (이 기기에 기억). 대화 10개를 끝낸 뒤부터 시작 창에 보여요
//  - 막히면 [글자 보기]로 그 차례만 글자를 열어요 (튕김으로 세지 않음). 대답하기 판은 상대 말 뜻을 보여 주니까 가리지 않아요
//  - 글자를 둘 넘게 열지 않고 끝내면 작품에 "귀" 도장 · 도전 "귀로만 n판 끝내기"
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)

/** 시작 창에 귀로만 줄이 보이는 끝낸 대화 수 */
export const EAR_UNLOCK = 10;
/** 글자를 이만큼까지 열어도 도장 */
export const EAR_PEEK_OK = 2;

/** 시작 창에 보여 줄지: 대화를 충분히 했거나 이미 켜 두었을 때 */
export const earRowShown = (finished, on) => !!on || (finished || 0) >= EAR_UNLOCK;

/** 이 판에서 귀로만이 쓰이는지 (대답하기 판은 상대 말 뜻이 보여서 안 써요) */
export const earActive = (on, mode) => !!on && mode !== 'reply';

/** 한 판 기록에 "귀" 도장이 붙는지: { ear: 귀로 알아들은 차례 수, earPeek: 글자를 연 차례 수 } */
export const earStamp = (p) => !!p && (p.ear || 0) > 0 && (p.earPeek || 0) <= EAR_PEEK_OK && !p.crooked;

/** 귀 도장이 붙은 장소들 (작품 모음) */
export function earDone(plays) {
  const s = new Set();
  for (const p of plays || []) if (earStamp(p)) s.add(p.talkId);
  return s;
}

/** 대화 끝 한 줄: "귀로만 8차례 중 7" + 도장 */
export function earSummary({ n = 0, peek = 0, all = 0 } = {}, crooked = false) {
  const total = Math.max(all, n + peek);
  return { total, n, peek, stamp: earStamp({ ear: n, earPeek: peek, crooked }) };
}
