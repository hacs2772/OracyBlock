// 출발 전 한 판 (concept 11-104): 지금까지 한 연습을 두 문제씩 섞은 10문제
//  - 숫자 귀 · 길 귀 · 내 소개(아직 안 골랐으면 반말 귀) · 맞장구 · 되묻기
//  - 문제마다 kind가 있어서 화면이 원래 연습 모양 그대로 보여 줘요
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { meanMap } from './tell.js';
import { numRound, numWords } from './numbers.js';
import { roadRound, roadWords } from './road.js';
import { introRound, introWords } from './intro.js';
import { casRound, casWords } from './casual.js';
import { AIZ, AIZ_STORIES, aizRound, aizWords } from './aizuchi.js';
import { BYE_OFF } from './bye.js';
import { REPAIR } from '../content/talks.js';

/** 연습 이름 · 연습 화면 주소 */
export const MIX_KINDS = {
  num: { name: '숫자 귀', to: '/numbers' },
  road: { name: '길 귀', to: '/road' },
  intro: { name: '내 소개', to: '/intro' },
  cas: { name: '반말 귀', to: '/casual' },
  aiz: { name: '맞장구', to: '/aizuchi' },
  rep: { name: '되묻기', to: null },
};
export const MIX_EACH = 2;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 한 판에 들어갈 연습 다섯 가지 (내 소개를 아직 안 골랐으면 반말 귀) */
export const mixKinds = (introSaved) => ['num', 'road', introSaved ? 'intro' : 'cas', 'aiz', 'rep'];

const REP_ASK = { slow: '너무 빨라요. 천천히 말해 달라고 하려면?', again: '못 들었어요. 한 번 더 부탁하려면?' };

/** 되묻기 문제: 상대가 빠르게 말하고, 나는 되묻기 브릭을 골라요 */
const REP_LINES = AIZ_STORIES.filter((s) => s[1].length <= 18);
export function repQuestion(rep, seed, talk, skip = []) {
  const r = rng('rq:' + seed);
  const list = REP_LINES.filter((s) => !skip.includes(s[0]));
  const [ja, ko, mean] = list[Math.floor(r() * list.length)];
  const R = REPAIR[rep];
  return {
    ja, ko, mean, say: ja, talk, rep,
    rate: rep === 'slow' ? 1.25 : undefined,
    ask: REP_ASK[rep],
    after: R.ack.ja + ja, afterRate: rep === 'slow' ? 0.65 : undefined, afterThem: true,
    options: shuffleR([R.ko, ...shuffleR(BYE_OFF, r).slice(0, 4).map((o) => o.ko)], r),
    tell: meanMap(BYE_OFF),
    answer: R.ko,
  };
}

/** 한 판 10문제: 연습마다 두 문제, 같은 연습이 연달아 나오지 않게 */
export function mixRound(introSaved, day, n = 0) {
  const r = rng(`mix:${day}:${n}`);
  const kinds = mixKinds(introSaved);
  const pool = {
    num: numRound('mix', day, 'm' + n).slice(0, MIX_EACH).map((q) => ({ ...q, mean: q.answer })),
    road: shuffleR(roadRound(day, 'm' + n), r).slice(0, MIX_EACH),
    intro: introSaved ? introRound(introSaved, day, 'm' + n).slice(0, MIX_EACH).map((q) => ({ ...q, after: q.mine.ja })) : [],
    cas: casRound(day, 'm' + n).slice(0, MIX_EACH),
    aiz: aizRound(day, 'm' + n).slice(0, MIX_EACH).map((q) => ({ ...q, after: AIZ[q.react].ja })),
  };
  const used = pool.aiz.map((q) => q.ja); // 맞장구에 나온 이야기는 되묻기에 다시 안 써요
  pool.rep = shuffleR(['slow', 'again'], r).map((k, i) => { const q = repQuestion(k, `${day}:${n}:${i}`, ['izakaya', 'bar', 'yatai'][i], used); used.push(q.ja); return q; });
  // 두 바퀴: 1바퀴 순서를 섞고, 2바퀴는 1바퀴 끝과 다른 것부터
  const lap1 = shuffleR(kinds, r);
  let lap2 = shuffleR(kinds, r);
  if (lap2[0] === lap1[lap1.length - 1]) lap2 = [...lap2.slice(1), lap2[0]];
  return [...lap1, ...lap2].map((k, i) => ({ ...pool[k][i < kinds.length ? 0 : 1], kind: k }));
}

/** 놓친 문제 → 복습 단어 (연습마다 원래 규칙 그대로) */
export function mixWords(qs) {
  const by = (k) => qs.filter((q) => q.kind === k);
  const map = new Map();
  const add = (list) => { for (const w of list) map.set(w.key, w); };
  add(numWords(by('num')));
  add(roadWords(by('road')));
  add(introWords(by('intro')));
  add(casWords(by('cas')));
  add(aizWords(by('aiz')));
  add(by('rep').map((q) => REPAIR[q.rep].word));
  return [...map.values()];
}

/** 끝 화면: 연습마다 맞힌 수 [{ kind, ok, total }] (약한 것 먼저) */
export function mixScore(qs, marks) {
  const out = {};
  qs.forEach((q, i) => {
    const o = (out[q.kind] ||= { kind: q.kind, ok: 0, total: 0 });
    o.total++;
    if (marks[i] === 'ok') o.ok++;
  });
  return Object.values(out).sort((a, b) => a.ok / a.total - b.ok / b.total);
}
