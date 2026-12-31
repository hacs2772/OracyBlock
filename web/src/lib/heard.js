// 방금 들은 말 찾기 (시안 35 A, concept 11-146): 귀에 남은 소리를 한글로 적으면, 비슷한 소리가 나는 말을 찾아요
// 대화의 상대 말(오사카 말 같은 동네 말도) + 점원 말 + 안내 방송 + 흔히 듣는 말(content/common.js)에서 찾아요. 모두 앱 안에 있어서 인터넷이 없어도 돼요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { GAME_TALKS, talkById } from '../content/build.js';
import { DIALECT_LINES, DIALECT_NAME } from '../content/dialect.js';
import { COMMON_LINES, COMMON_PLACES, commonAnswers, commonOptions } from '../content/common.js';
import { CLERK_LINES, CLERK_ANS, CLERK_PLACES, CLERK_PLACE_NAME, clerkQuestion } from './clerk.js';
import { ANN_LINES, ANN_PLACES, ANN_PLACE_NAME, annQuestion } from './announce.js';

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const FIRST = { ㄱ: 'k', ㄲ: 'k', ㅋ: 'k', ㄴ: 'n', ㄷ: 't', ㄸ: 't', ㅌ: 't', ㄹ: 'r', ㅁ: 'm', ㅂ: 'p', ㅃ: 'p', ㅍ: 'p', ㅅ: 's', ㅆ: 's', ㅇ: '', ㅈ: 'c', ㅉ: 'c', ㅊ: 'c', ㅎ: 'h' };
const VOWEL = { ㅏ: 'a', ㅐ: 'e', ㅑ: 'ya', ㅒ: 'ye', ㅓ: 'o', ㅔ: 'e', ㅕ: 'yo', ㅖ: 'ye', ㅗ: 'o', ㅘ: 'wa', ㅙ: 'we', ㅚ: 'we', ㅛ: 'yo', ㅜ: 'u', ㅝ: 'wo', ㅞ: 'we', ㅟ: 'wi', ㅠ: 'yu', ㅡ: 'u', ㅢ: 'i', ㅣ: 'i' };

/**
 * 한글 → 소리 글자들 { s: 소리, at: 원래 글자 자리 }
 * 예사소리 · 된소리 · 거센소리는 같은 소리로, 받침은 ㄴ·ㅁ·ㅇ만 남기고, 긴소리(-)와 띄어쓰기는 지나쳐요. 같은 소리가 이어지면 하나로
 */
export function soundsOf(text) {
  const s = [], at = [];
  [...String(text || '')].forEach((ch, i) => {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c >= 11172) return;
    const last = c % 28;
    const r = FIRST[CHO[Math.floor(c / 588)]] + VOWEL[JUNG[Math.floor((c % 588) / 28)]] + (last === 4 || last === 16 || last === 21 ? 'n' : '');
    for (const x of r) if (s[s.length - 1] !== x) { s.push(x); at.push(i); }
  });
  return { s, at };
}

// 소리 글자를 번호로 (줄이 이천 개가 넘어서, 글자를 칠 때마다 빨리 찾게)
const SOUND = 'aeiouykstcnhrpmw';
const N = SOUND.length;
const PAIRS = ['sc', 'ou', 'mnp']; // 귀에 비슷하게 들리는 소리는 반만 다른 것으로
const COST = Array.from({ length: N * N }, (_, i) => {
  const a = SOUND[Math.floor(i / N)], b = SOUND[i % N];
  return a === b ? 0 : PAIRS.some((p) => p.includes(a) && p.includes(b)) ? 0.5 : 1;
});
const nums = (s) => s.map((x) => SOUND.indexOf(x));
const SKIP = 0.8;
const SIZE = 400;
let P = new Float64Array(SIZE), R = new Float64Array(SIZE), S = new Int32Array(SIZE), T = new Int32Array(SIZE);

/** 적은 소리 q(번호)가 줄 L 어디쯤에서 가장 비슷하게 나오는지 { d: 다른 정도(0 = 똑같음), a, b: 그 자리의 첫 · 끝 글자 } */
function nearest(q, L) {
  const n = q.length, m = Math.min(L.n.length, SIZE - 1);
  for (let j = 0; j <= m; j++) { P[j] = 0; S[j] = j; } // 줄 어디에서 시작해도 돼요
  for (let i = 1; i <= n; i++) {
    const row = q[i - 1] * N;
    R[0] = i; T[0] = 0;
    for (let j = 1; j <= m; j++) {
      const same = P[j - 1] + COST[row + L.n[j - 1]], drop = P[j] + SKIP, more = R[j - 1] + SKIP;
      if (same <= drop && same <= more) { R[j] = same; T[j] = S[j - 1]; } else if (drop <= more) { R[j] = drop; T[j] = S[j]; } else { R[j] = more; T[j] = T[j - 1]; }
    }
    [P, R] = [R, P]; [S, T] = [T, S];
  }
  let e = 1;
  for (let j = 2; j <= m; j++) if (P[j] < P[e]) e = j;
  return { d: P[e] / n, a: L.at[S[e]] ?? 0, b: L.at[e - 1] ?? 0 };
}

const KANA = /^[ぁ-んァ-ヶー]{1,16}$/; // 서버 복습 단어 규칙 (DrillController.KEY)
const wordOf = (kana, ko, mean) => (KANA.test(kana || '') && ko && mean ? { key: 'hrd:' + kana, ko, mean, say: kana } : null);

/** 상대 말 다음 내 차례의 대답 (둘까지) */
function answersAfter(talk, turn) {
  // 내가 물어보는 대화 (concept 11-150)는 다음 차례가 다른 질문이라, 대답을 들은 뒤 맞장구를 알려 줘요
  if (talk.asks) return [{ ja: 'そうなんですね！', ko: '소-난데스네!', mean: '그렇군요!' }];
  const me = talk.turns.find((t) => t.me && t.idx > turn.idx && (!t.when || t.when === turn.when));
  if (me?.kr) return [{ ja: '韓国語では、こう言います', ko: '캉코꾸고데와, 코- 이-마스', mean: '한국말로는 이렇게 말해요' }]; // 한국말로 알려 주는 차례 (concept 11-161)
  return (me?.me || []).slice(0, 2).map((o) => ({ ja: o.natural.ja, ko: o.natural.ko, mean: o.natural.mean }));
}
/** 그 줄의 뜻 보기 다섯 (대화 화면과 같은 것). 보기 만들기는 오래 걸려서 한 판을 할 때만 */
function meaningsOf(talkId, idx, alt) {
  const s = talkById(talkId).steps[idx];
  return alt < 0 ? s.meanings : s.alts[alt].meanings;
}

let ROWS = null;
let BY_KO = null;
/**
 * 찾을 말 모두 (처음 찾을 때 한 번만 만들어요). 발음이 똑같은 말은 하나로
 * { ko, ja, mean, place: 어디서 듣는 말, talk: 얼굴 · 목소리, ann: 방송이면 true, word: 복습 단어 또는 null, big: 크게 보여 줄 단어, answers, todo, quiz(seed): 듣기 문제 보기 다섯 }
 */
export function heardRows() {
  if (ROWS) return ROWS;
  ROWS = [];
  BY_KO = new Map();
  const add = (r) => { if (!BY_KO.has(r.ko)) { const L = soundsOf(r.ko); r.L = { n: nums(L.s), at: L.at }; BY_KO.set(r.ko, r); ROWS.push(r); } };
  for (const l of CLERK_LINES) {
    const [ja, ko, mean, place, , [kana, wko, wmean], ans] = l;
    add({ ja, ko, mean, place: CLERK_PLACE_NAME[place], talk: CLERK_PLACES.find((p) => p[0] === place)[2], word: wordOf(kana, wko, wmean), big: { ko: wko, mean: wmean, say: kana }, answers: ans.slice(0, 2).map((k) => CLERK_ANS[k]), quiz: (seed) => clerkQuestion(l, seed).options });
  }
  for (const l of ANN_LINES) {
    const [ja, ko, mean, place, , [[kana, wko, wmean]], todo] = l;
    add({ ja, ko, mean, place: `${ANN_PLACE_NAME[place]} 방송`, ann: true, talk: ANN_PLACES.find((p) => p[0] === place)[2], word: wordOf(kana, wko, wmean), big: { ko: wko, mean: wmean, say: kana }, answers: [], todo, quiz: (seed) => annQuestion(l, seed).options });
  }
  for (const l of COMMON_LINES) {
    const [ja, ko, mean, place, , [kana, wko, wmean], todo] = l;
    const answers = commonAnswers(l);
    add({ ja, ko, mean, place: COMMON_PLACES[place][0], talk: COMMON_PLACES[place][1], word: wordOf(kana, wko, wmean), big: { ko: wko, mean: wmean, say: kana }, answers, ...(answers.length ? {} : { todo }), quiz: (seed) => commonOptions(l, seed) });
  }
  for (const t of GAME_TALKS) for (const u of t.turns) {
    if (!u.them) continue;
    const answers = answersAfter(t, u);
    [u.them, ...(u.them.alt || [])].forEach((line, i) => {
      const k = (line.keys || []).find((x) => KANA.test(x.key.split('|')[0])) || line.keys?.[0];
      if (!k) return;
      add({ ja: line.ja, ko: line.ko, mean: line.mean, place: t.place, who: t.partner, talk: t.id, word: wordOf(k.key.split('|')[0], k.ko, k.mean), big: { ko: k.ko, mean: k.mean, say: k.say }, answers, quiz: () => meaningsOf(t.id, u.idx, i - 1) });
    });
    // 동네 말: 뜻은 원래 줄과 같아요
    for (const [d, lines] of Object.entries(DIALECT_LINES)) {
      const line = lines[`${t.id}:${u.idx}`];
      const k = line?.keys.find((x) => KANA.test(x.key.split('|')[0]));
      if (k) add({ ja: line.ja, ko: line.ko, mean: u.them.mean, place: `${t.place} · ${DIALECT_NAME[d]}`, who: t.partner, talk: t.id, word: wordOf(k.key.split('|')[0], k.ko, k.mean), big: { ko: k.ko, mean: k.mean, say: k.say }, answers, quiz: () => meaningsOf(t.id, u.idx, -1) });
    }
  }
  return ROWS;
}
export const rowOf = (ko) => { heardRows(); return BY_KO.get(ko) || null; };

/** 이보다 짧으면 아직 찾지 않아요 (소리 글자 수) */
export const HEARD_MIN = 3;
export const HEARD_SHOW = 6;
/** 눌러 볼 수 있는 보기 */
export const HEARD_TRY = ['후쿠로', '아타타메마스카', '도코카라', '마모나쿠'];

export const canFind = (text) => soundsOf(text).s.length >= HEARD_MIN;

/** 비슷한 소리가 나는 줄들 [{ row, d, a, b }] (가까운 순서). 짧게 적을수록 더 꼭 맞아야 해요 */
function search(text) {
  const q = nums(soundsOf(text).s);
  if (q.length < HEARD_MIN) return [];
  const short = q.length < 7;
  const limit = short ? 0.17 : 0.26;
  const hits = [];
  for (const row of heardRows()) {
    const h = nearest(q, row.L);
    if (h.d > limit) continue;
    // 똑같지 않으면, 낱말 머리에서 시작하는 것만. 짧게 적었으면 쉼표를 넘는 것도 빼요 (엉뚱한 자리가 우연히 비슷한 것 빼기)
    const mid = h.a > 0 && /[가-힣-]/.test(row.ko[h.a - 1]);
    if (short ? h.d > 0 && (mid || /[,.?!]/.test(row.ko.slice(h.a, h.b))) : mid && h.d > 0.1) continue;
    // 앞 낱말 끝소리가 겹쳐 칠해졌으면 떼어 내요 ("콤방와. 아따따메…"의 "와. ")
    const lead = /^[^,.?!]{0,1}[,.?!]\s*|^[^가-힣]+/.exec(row.ko.slice(h.a, h.b + 1));
    hits.push({ row, d: h.d, a: h.a + (lead ? lead[0].length : 0), b: h.b });
  }
  return hits.sort((x, y) => x.d - y.d || x.row.ko.length - y.row.ko.length);
}

/**
 * 적은 말 → 비슷한 소리가 나는 말 여섯까지 [{ row, d, a, b }] (칠할 자리 a ~ b)
 * 통째로 꼭 맞는 게 없고 여러 낱말이면, 낱말 하나라도 그대로 들어 있는 말을 먼저 (긴 낱말부터 셋씩)
 */
export function findHeard(text, max = HEARD_SHOW) {
  const all = search(text);
  const best = all[0]?.d ?? 1;
  let hits = all.filter((h) => h.d <= best + 0.13);
  const words = String(text || '').trim().split(/\s+/);
  if (best > 0.15 && words.length > 1) {
    const some = words.filter((w) => soundsOf(w).s.length > HEARD_MIN).sort((a, b) => b.length - a.length)
      .flatMap((w) => search(w).filter((h) => h.d <= 0.07).slice(0, 3));
    hits = [...some, ...hits];
  }
  return hits.filter((h, i) => hits.findIndex((x) => x.row === h.row) === i).slice(0, max);
}

export const HEARD_KEEP = 60;
const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 30);

/** 들은 말 모음에 더하기 (맨 위로). 찾은 말 { ko, mean, day, area, rv } · 못 찾은 말 { raw, day, area }. from: 이 말을 찾기 전에 적어 둔 글자는 빼요 */
export function addHeard(list, item, from = '') {
  const L = Array.isArray(list) ? list : [];
  const old = item.ko && L.find((x) => x.ko === item.ko);
  const rest = L.filter((x) => (item.ko ? x.ko !== item.ko : x.raw !== item.raw) && !(from && x.raw === clean(from)));
  return [{ ...(old?.rv ? { rv: old.rv } : {}), ...item }, ...rest].slice(0, HEARD_KEEP);
}
export const rawItem = (text, day, area) => ({ raw: clean(text), day, ...(area ? { area } : {}) });
export const dropHeard = (list, item) => (list || []).filter((x) => (item.ko ? x.ko !== item.ko : x.raw !== item.raw));
export const markRv = (list, ko, rv) => (list || []).map((x) => (x.ko === ko ? { ...x, rv } : x));

/** 한 판을 할 수 있는 말들 (찾은 말만) */
export const playable = (list) => (list || []).filter((x) => x.ko && rowOf(x.ko)?.word).map((x) => rowOf(x.ko));
/** 이만큼 모이면 "이 말들로 한 판" */
export const HEARD_PLAY = 3;
export const HEARD_ROUND = 10;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 들은 말 모음으로 한 판: 열 개까지, "한 판 더"를 누르면 이어서 다음 말들 */
export function heardRound(list, day, n = 0) {
  const all = playable(list);
  const size = Math.min(HEARD_ROUND, all.length);
  const picked = Array.from({ length: size }, (_, k) => all[(n * size + k) % all.length]);
  return shuffleR(picked, rng(`hrd:${day}:${n}`)).map((r, i) => ({
    ja: r.ja, ko: r.ko, mean: r.mean, say: r.ja, talk: r.talk, ann: !!r.ann, place: r.place, word: r.word, big: r.big, answers: r.answers, todo: r.todo,
    options: shuffleR(r.quiz(`${day}:${n}:${i}`), rng(`hq:${day}:${n}:${i}`)), answer: r.mean,
  }));
}

/** 놓친 문제 → 복습 단어 */
export const heardWords = (qs) => [...new Map(qs.map((q) => [q.word.key, q.word])).values()];
