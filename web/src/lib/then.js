// 그때와 지금 (시안 45 C, concept 11-157): 한 달 넘게 지난 대화 가운데 많이 튕겼던 사람을 다시 만나 같은 말을 들어요. 그때 튕긴 수와 오늘 튕긴 수를 견줘요
// 상대 말(뜻 맞히기)만 견줘요. 다시 들어도 쌓은 층과 금은 그대로예요. 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { isReviewWord, talkById } from '../content/build.js';
import { meanLine } from './tell.js';

export const THEN_DAYS = 30; // 이만큼 지난 대화만 (서버 PlayController.then과 같게)
export const THEN_MIN = 4; // 세 번 넘게 튕긴 대화만
export const THEN_REST = 7; // 일주일에 한 사람
export const THEN_KEEP = 30;

const dayNum = (d) => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5);
export const daysBetween = (a, b) => dayNum(b) - dayNum(a);

/** 서버 줄의 turns "차례:튕김:말투,…" → 상대 말 차례만 [[차례, 말투, 튕김]]. 대사가 바뀌어 안 맞으면 null */
export function hearTurns(talk, text) {
  const out = [];
  for (const x of String(text || '').split(',').filter(Boolean)) {
    const [i, w, v] = x.split(':').map(Number);
    const s = talk?.steps[i];
    if (!s || v < 0) return null; // 둘이 한 판은 옆 사람이 튕긴 것도 섞여 있어요
    if (s.type !== 'them') continue;
    if (v > (s.alts?.length || 0)) return null;
    out.push([i, v || 0, w || 0]);
  }
  return out.length >= 3 ? out : null;
}
export const sumOf = (t, k) => t.reduce((a, x) => a + (x[k] || 0), 0);

/** 견줄 만한 옛 판이 있을지 (기록만 보고. 있을 때만 서버에 물어봐요) */
export const thenMaybe = (plays, today) => (plays || []).some((p) => p.day && p.bounces >= THEN_MIN && daysBetween(p.day, today) >= THEN_DAYS);

/** 오늘 다시 만날 사람 하나 { id, day, turns, n } 또는 null. rows: 서버 /then, done: 지금까지 견준 것 */
export function thenPick(rows, done, today, plays = []) {
  const D = done || [];
  if (D.some((x) => daysBetween(x.day, today) < THEN_REST)) return null; // 일주일에 한 사람
  const list = (rows || []).filter((r) => {
    if (daysBetween(r.day, today) < THEN_DAYS) return false;
    const last = D.filter((x) => x.id === r.talkId);
    if (last.some((x) => (x.low ? daysBetween(x.day, today) < THEN_DAYS : x.was >= r.day))) return false; // 벌써 견준 판
    return !plays.some((p) => p.talkId === r.talkId && p.day && daysBetween(p.day, today) < THEN_REST); // 요 며칠 만난 사람은 쉬어요
  }).map((r) => { const turns = hearTurns(talkById(r.talkId), r.turns); return turns && { id: r.talkId, day: r.day, turns, n: sumOf(turns, 2) }; })
    .filter((r) => r && r.n >= THEN_MIN)
    .sort((a, b) => b.n - a.n || (a.day < b.day ? -1 : a.day > b.day ? 1 : a.id < b.id ? -1 : 1));
  return list[0] || null;
}

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 그 차례에 그날 들은 말 { ja, ko, mean, keys, meanings } */
export function lineAt(talk, i, v) {
  const s = talk.steps[i];
  const a = v ? s.alts[v - 1] : null;
  return a ? { ja: a.ja, ko: a.ko, mean: a.mean, keys: a.keys, meanings: a.meanings || s.meanings } : { ja: s.line.ja, ko: s.line.ko, mean: s.line.mean, keys: s.keys, meanings: s.meanings };
}

/** 같은 말 그대로, 보기 차례만 바꾼 문제들. only: 이 차례만 */
export function thenQuestions(id, turns, seed, only = null) {
  const talk = talkById(id);
  return turns.filter(([i]) => !only || only.includes(i)).map(([i, v]) => {
    const l = lineAt(talk, i, v);
    let options = shuffleR(l.meanings, rng(`then:${id}:${i}:${seed}`));
    if (options.join() === l.meanings.join()) options = [...options.slice(1), options[0]];
    const tell = Object.fromEntries(options.map((m) => [m, meanLine(m, id)]).filter(([, t]) => t));
    return { i, talk: id, who: talk.steps[i].who || 1, ja: l.ja, say: l.ja, ko: l.ko, mean: l.mean, keys: l.keys, options, answer: l.mean, tell };
  });
}

/** 다시 들은 결과 → 남길 기록. 그때보다 더 튕겼으면 low (견주는 화면 대신 놓친 단어만) */
export function thenResult(pick, wrongs, today) {
  const t = pick.turns.map(([i, v, w], k) => [i, v, w, wrongs[k] || 0]);
  return { id: pick.id, was: pick.day, day: today, t, ...(sumOf(t, 3) > sumOf(t, 2) ? { low: 1 } : {}) };
}
export const keepThen = (list, r) => [r, ...(list || []).filter((x) => !(x.id === r.id && x.day === r.day))].slice(0, THEN_KEEP);
/** 지금 대사로 펼칠 수 있는 기록만 (대사가 바뀌면 빼요) */
export const thenShown = (list) => (list || []).filter((r) => {
  const talk = talkById(r.id);
  return !r.low && talk && r.t.every(([i, v]) => talk.steps[i]?.type === 'them' && v <= (talk.steps[i].alts?.length || 0));
});

/** 놓친 문제의 단어 (대화에서처럼 핵심 단어 하나) */
export const thenWords = (qs) => [...new Map(qs.map((q) => q.keys.find(isReviewWord)).filter(Boolean).map((w) => [w.key, { key: w.key, ko: w.ko, mean: w.mean, say: w.say }])).values()];

const TIMES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두'];
export const timesText = (n) => (TIMES[n] ? `${TIMES[n]} 번` : `${n}번`);
/** "한 달 전에" · "석 달 전에" · "작년에" */
export function agoText(day, today) {
  const m = Math.floor(daysBetween(day, today) / 30);
  return m >= 12 ? '일 년도 더 전에' : `${m === 3 ? '석' : m === 4 ? '넉' : TIMES[m]} 달 전에`;
}
/** 견주는 화면 제목 */
export function thenTitle(r) {
  const [a, b] = [sumOf(r.t, 2), sumOf(r.t, 3)];
  if (!b) return `${timesText(a)} 튕기던 말이 이제 다 들려요`;
  return b < a ? `튕김이 ${a}번에서 ${b}번으로 줄었어요` : '그때만큼 튕겼어요';
}
export const wrongText = (w) => (w ? `${w}번 튕김` : '한 번에 맞힘');
