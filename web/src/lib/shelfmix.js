// 칸마다 섞어서 한 판 (시안 37 A, concept 11-148): 연습장 한 칸의 연습에서 골고루 열 문제. 전에 놓친 말이 먼저 나와요
// 문제는 원래 연습이 만든 것 그대로 (q.dr = 연습 키). 화면이 연습마다 원래 모양으로 보여 줘요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { fastRound, fastWords } from './fast.js';
import { gapRound, gapWords } from './gap.js';
import { loanRound, loanWords } from './loan.js';
import { sndRound, sndWords } from './soundalike.js';
import { twoRound, twoWords } from './twomean.js';
import { hntRound, hntWords } from './hint.js';
import { endRound, endWords } from './ending.js';
import { casRound, casWords } from './casual.js';
import { numRound, numWords } from './numbers.js';
import { whenRound, whenWords } from './when.js';
import { nameRound, nameWords } from './names.js';
import { mynameRound, mynameWords } from './myname.js';
import { clerkRound, clerkWords } from './clerk.js';
import { menuRound, menuWords } from './menu.js';
import { annRound, annWords } from './announce.js';
import { roadRound, roadWords } from './road.js';
import { AIZ, aizRound, aizWords } from './aizuchi.js';
import { PRS_REPLY, prsRound, prsWords } from './praise.js';
import { FOLLOW_Q, followRound, followWords } from './follow.js';
import { countRound, countWords } from './count.js';
import { amountRound, amountWords } from './amount.js';
import { whichRound, whichWords } from './which.js';
import { gaveRound, gaveWords } from './gave.js';
import { posRound, posWords } from './pos.js';
import { tasteRound, tasteWords } from './taste.js';
import { mimicRound, mimicWords } from './mimic.js';
import { yetRound, yetWords } from './yet.js';
import { weaRound, weaWords } from './weather.js';
import { mayRound, mayWords } from './may.js';
import { whoRound, whoWords } from './who.js';
import { abkRound, abkWords } from './askback.js';
import { onewordRound, onewordWords } from './oneword.js';
import { BYE_REPLY, byeRound, byeWords } from './bye.js';
import { introRound, introWords } from './intro.js';
import { storyRound, storyWords } from './story.js';
import { whereRound, whereWords } from './where.js';

export const SHELF_MIX_N = 10;
const SND_TALKS = ['konbini', 'cafe', 'izakaya', 'park', 'hotel'];

/** 연습마다 [문제 만들기(day, n, 나에 대한 것), 놓친 문제 → 복습 단어]. need: 그것이 있어야 섞어요 */
const DR = {
  fast: [(d, n) => fastRound(d, n), fastWords],
  gap: [(d, n, me) => gapRound(me.done, me.level, d, n), gapWords],
  loan: [(d, n) => loanRound('mix', d, n), loanWords],
  snd: [(d, n) => sndRound(d, n).map((q, i) => ({ ...q, ko: q.shown, ja: '', talk: SND_TALKS[i % SND_TALKS.length] })), (qs) => sndWords(qs, qs.map(() => 'miss'))],
  two: [(d, n) => twoRound(d, n), twoWords],
  hnt: [(d, n) => hntRound(d, n), hntWords],
  end: [(d, n) => endRound(d, n), endWords],
  cas: [(d, n) => casRound(d, n).map((q) => ({ ...q, casual: true })), casWords],
  numbers: [(d, n) => numRound('mix', d, n).map((q) => ({ ...q, mean: q.answer })), numWords],
  cnt: [(d, n) => countRound(d, n), countWords],
  amt: [(d, n) => amountRound(d, n), amountWords],
  who: [(d, n) => whoRound(d, n), whoWords],
  wch: [(d, n) => whichRound(d, n), whichWords],
  gve: [(d, n) => gaveRound(d, n), gaveWords],
  pos: [(d, n) => posRound(d, n), posWords],
  tst: [(d, n) => tasteRound(d, n), tasteWords],
  mim: [(d, n) => mimicRound(d, n), mimicWords],
  yet: [(d, n) => yetRound(d, n), yetWords],
  wea: [(d, n) => weaRound(d, n), weaWords],
  may: [(d, n) => mayRound(d, n), mayWords],
  whn: [(d, n) => whenRound(d, n), whenWords],
  name: [(d, n) => nameRound(d, n), nameWords],
  myn: [(d, n, me) => mynameRound(me.call, d, n), mynameWords, 'call'],
  clk: [(d, n) => clerkRound('mix', d, n), clerkWords],
  menu: [(d, n) => menuRound('mix', d, n).map((q) => ({ ...q, after: q.word.say })), menuWords],
  ann: [(d, n) => annRound('mix', d, n), annWords],
  road: [(d, n) => roadRound(d, n), roadWords],
  aiz: [(d, n) => aizRound(d, n).map((q) => ({ ...q, after: AIZ[q.react].ja })), aizWords],
  prs: [(d, n) => prsRound(d, n).map((q) => ({ ...q, after: PRS_REPLY[q.reply].ja })), prsWords],
  fol: [(d, n) => followRound(d, n).map((q) => ({ ...q, after: FOLLOW_Q[q.ask].ja })), followWords],
  abk: [(d, n) => abkRound(d, n), abkWords],
  one: [(d, n) => onewordRound(d, n), onewordWords],
  bye: [(d, n) => byeRound(d, n).map((q) => ({ ...q, after: BYE_REPLY[q.reply].ja })), byeWords],
  intro: [(d, n, me) => introRound(me.intro, d, n).map((q) => ({ ...q, after: q.mine.ja })), introWords, 'intro'],
  sty: [(d, n) => storyRound(d, n), storyWords],
  where: [(d, n, me) => whereRound(d, n, me.done).map((q) => ({ ...q, have: new Set(me.done) })), whereWords],
};

/** 칸마다 섞이는 연습 (손으로 하는 연습 · 지도 말고 화면이 다른 것은 따로 해요) */
export const SHELF_MIX = {
  sound: ['fast', 'gap', 'snd', 'loan', 'mim'],
  mean: ['two', 'wch', 'gve', 'hnt', 'end', 'cas', 'tst', 'wea'],
  num: ['numbers', 'who', 'cnt', 'amt', 'whn', 'yet', 'name', 'myn'],
  place: ['clk', 'may', 'menu', 'pos', 'ann', 'road'],
  reply: ['aiz', 'prs', 'fol', 'abk', 'one', 'bye', 'intro'],
  long: ['sty', 'where'],
};
/** 지금 섞을 수 있는 연습 (내 이름 · 내 소개를 아직 안 넣었으면 빼요) */
export const mixDrills = (shelf, me = {}) => (SHELF_MIX[shelf] || []).filter((k) => !DR[k][2] || me[DR[k][2]]);

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 서버 단어장에서 전에 놓친 단어 키 (오래 외운 것은 빼요) */
export const missedKeys = (words) => new Set((words || []).filter((w) => w.missed > 0 && !(w.stage >= 3)).map((w) => w.key));

const idOf = (q) => `${q.dr}|${q.say}|${q.scene || ''}|${q.qn || ''}`;

/**
 * 한 판 10문제: 연습마다 똑같이 나누고, 같은 연습이 연달아 나오지 않게
 * me: { done: 끝낸 대화 id들, level, call: 내 이름(myCall), intro: 내 소개, missed: Set(놓친 단어 키) }
 */
export function shelfMixRound(shelf, day, n = 0, me = {}) {
  const who = { done: [], level: 1, missed: new Set(), ...me };
  const r = rng(`shelf:${shelf}:${day}:${n}`);
  const keys = shuffleR(mixDrills(shelf, who), r);
  const quota = Object.fromEntries(keys.map((k, i) => [k, Math.floor(SHELF_MIX_N / keys.length) + (i < SHELF_MIX_N % keys.length ? 1 : 0)]));
  const used = new Set();
  const pool = {};
  for (const k of keys) {
    const [make, words] = DR[k];
    const want = k === 'sty' ? 3 : k === 'where' && keys.includes('sty') ? 4 : quota[k];
    const hit = (u) => words(u).some((w) => who.missed.has(w.key));
    // 문제를 세 판쯤 만들어 놓고 전에 놓친 말이 든 것을 앞으로. 모자라면 더 찾아봐요
    const hits = [];
    const rest = [];
    let prefix = '';
    for (let x = 0; x < 12 && (x < 3 || (hits.length < want && [...who.missed].some((m) => m.startsWith(prefix)))); x++) {
      const qs = make(day, 100 + n * 12 + x, who).map((q) => ({ ...q, dr: k }));
      prefix ||= words(qs)[0].key.split(':')[0] + ':';
      // 이야기 귀는 이야기 하나에 물음 둘이라 둘씩 묶어요
      const units = k === 'sty' ? qs.filter((q) => q.qn === 1).map((q) => [q, qs[qs.indexOf(q) + 1]]) : qs.map((q) => [q]);
      for (const u of units) {
        if (used.has(idOf(u[0]))) continue;
        used.add(idOf(u[0]));
        if (hit(u)) hits.push(u.map((q) => ({ ...q, again: true })));
        else rest.push(u);
      }
    }
    pool[k] = [...hits, ...rest].slice(0, want);
  }
  // 많이 남은 연습부터 하나씩, 바로 앞과 다른 연습으로. 연습마다 놓쳤던 말이 앞에 있어요
  const out = [];
  let prev = null;
  while (out.length < SHELF_MIX_N) {
    const left = shuffleR(keys.filter((k) => pool[k].length), r).sort((a, b) => pool[b].length - pool[a].length);
    if (!left.length) break;
    prev = left.find((k) => k !== prev) || left[0];
    out.push(...pool[prev].shift());
  }
  return out.slice(0, SHELF_MIX_N);
}

/** 놓친 문제 → 복습 단어 (연습마다 원래 규칙 그대로) */
export function shelfMixWords(qs) {
  const map = new Map();
  for (const k of new Set(qs.map((q) => q.dr))) for (const w of DR[k][1](qs.filter((q) => q.dr === k))) map.set(w.key, w);
  return [...map.values()];
}

/** 끝 화면: 연습마다 맞힌 수 [{ dr, ok, total }] (약한 것 먼저) */
export function shelfMixScore(qs, marks) {
  const out = {};
  qs.forEach((q, i) => {
    const o = (out[q.dr] ||= { dr: q.dr, ok: 0, total: 0 });
    o.total++;
    if (marks[i] === 'ok') o.ok++;
  });
  return Object.values(out).sort((a, b) => a.ok / a.total - b.ok / b.total);
}
