// 내 대화 다시 보기 (concept 11-138): 끝낸 대화를 메신저 기록처럼. 상대 말 · 내 대답 · 상대가 맞받는 말 모두 한글 발음 + 뜻
// 기록(브릭)에는 어떤 대답을 골랐는지 없어서, 가지(when)는 실제로 끼운 브릭으로 찾고 나머지는 첫 대답으로 보여 줘요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { cellOf } from '../content/art.js';

/** 브릭 모습 → 기록 표시: 'miss'(놓침: 두 번 튕김 · 놓친 단어) | 'tilt'(어색한 대답) | '' */
const markOf = (cell) => (cell === 'empty' || cell === 'miss' ? 'miss' : cell === 'tilt' ? 'tilt' : '');

/**
 * talk(GAME_TALKS 하나) + bricks(parseBricks) → { rows, missed }
 * rows: { key, side: 'them' | 'me', who(1|2, 상대만), ja, ko, mean, mark, step(차례 번호), react(맞받는 말이면 true), auto(알아듣기 판에서 저절로 한 대답), phrase(내 대답: 바로 쓰기 key) }
 * missed: 놓친 차례 수 (고치기로 갈 수 있는 것)
 */
export function talkLog(talk, bricks) {
  const steps = talk?.steps || [];
  const list = bricks || [];
  // 실제로 끼운 차례(저절로 넘어간 빈자리가 아님)의 가지 = 지나간 가지가 확실해요
  const sure = new Set();
  steps.forEach((s, i) => { if (s.when && list[i] && !(list[i].gone && list[i].path)) sure.add(s.when); });
  // 앞 구간에서 한 대답으로 갈라지는 대화(신칸센, concept 11-149): 어느 가지였는지 브릭에서 찾아요
  const tags = (talk?.mem || []).map((f) => f.find((k) => sure.has(k)) || f[0]);
  const rows = [];
  let missed = 0;
  let prevWho = 1;
  steps.forEach((s, i) => {
    if (s.when && !tags.includes(s.when)) return; // 안 지나간 가지
    const b = list[i];
    if (!b) return;
    const mark = markOf(cellOf(b));
    if (mark === 'miss') missed += 1;
    if (s.type === 'them') {
      prevWho = s.who || 1;
      rows.push({ key: 't' + s.idx, side: 'them', who: prevWho, ja: s.line.ja, ko: s.line.ko, mean: s.line.mean, mark, step: i, react: false, auto: false });
      return;
    }
    const oi = Math.max(0, s.options.findIndex((o) => o.go && sure.has(o.go)));
    const o = s.options[oi];
    if (o.go && !tags.includes(o.go)) tags.push(o.go);
    const auto = !!(b.gone && b.path); // 알아듣기 판: 내 대답은 저절로
    rows.push({ key: 'm' + s.idx, side: 'me', ja: o.natural.ja, ko: o.natural.ko, mean: s.kr ? '' : o.natural.mean, mark: auto ? '' : mark, step: i, react: false, auto, kr: !!s.kr, phrase: s.kr ? '' : `${talk.id}:${s.idx}:${oi}` });
    if (o.react) {
      const w1 = o.react.who || prevWho || 1;
      rows.push({ key: 'r' + s.idx, side: 'them', who: w1, ja: o.react.ja, ko: o.react.ko, mean: o.react.mean, mark: '', step: i, react: true, auto: false });
      if (o.react2) rows.push({ key: 'q' + s.idx, side: 'them', who: o.react2.who || 3 - w1, ja: o.react2.ja, ko: o.react2.ko, mean: o.react2.mean, mark: '', step: i, react: true, auto: false });
    }
  });
  return { rows, missed };
}
