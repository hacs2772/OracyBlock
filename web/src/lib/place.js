// 장소 한 판 (concept 11-111): 장소 판을 하나 고르면 그곳 대화들에서 상대 말만 뽑아 10문제
// 끝낸 대화의 말이 먼저 나와요 (다시 들어도 알아듣는지). 틀린 보기는 대화 화면과 같은 것 (같은 장소에서 들을 법한 말, concept 11-108)
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { meanLine } from './tell.js';
import { GAME_TALKS, sceneOf, SEASON_TALKS } from '../content/build.js';

/** [키, 이름, 장소 묶음(build.js SCENES), 묶음 밖 대화] */
export const PLACE_BOARDS = [
  ['ride', '탈것', ['ride'], []],
  ['food', '먹고 마시는 곳', ['drink', 'eat', 'cafe'], []],
  ['shop', '가게 · 시장', ['shop', 'market'], ['hairsalon', 'laundry', 'mthair', 'mtlaundry']],
  ['stay', '숙소 · 온천', ['stay', 'bath', 'phone'], []], // 전화로 듣기는 숙소 판에 (concept 11-141)
  ['sights', '관광지', ['sights'], []],
  ['nature', '자연 · 체험', ['nature', 'farm', 'snow'], []],
];
export const PLACE_ROUND = 10;
export const placeBoard = (k) => (PLACE_BOARDS.some((b) => b[0] === k) ? k : PLACE_BOARDS[0][0]);
export const PLACE_NAME = Object.fromEntries(PLACE_BOARDS.map((b) => [b[0], b[1]]));

/** 대화가 들어 있는 판 */
export function boardOf(talkId) {
  const sc = sceneOf(talkId);
  const b = PLACE_BOARDS.find(([, , scenes, extra]) => scenes.includes(sc) || extra.includes(talkId));
  return b ? b[0] : null;
}
/** 판 안의 대화들 */
export const boardTalks = (board) => GAME_TALKS.filter((t) => boardOf(t.id) === board);

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const KANA = /^[ぁ-んァ-ヶー]{1,16}$/; // 서버 복습 단어 규칙 (DrillController.KEY)
const kanaOf = (k) => String(k.key || '').split('|')[0];
/** 상대 말의 핵심 단어 → 복습 단어 (서버가 받는 모양만) */
const toWords = (keys) => (keys || []).filter((k) => KANA.test(kanaOf(k)) && k.ko && k.mean).map((k) => ({ key: 'plc:' + kanaOf(k), ko: k.ko, mean: k.mean, say: k.say || kanaOf(k) }));

/** 대화의 상대 차례 하나 → 문제 */
export function placeQuestion(talk, step) {
  const line = step.line;
  return {
    ja: line.ja, ko: line.ko, mean: line.mean, say: line.ja,
    talk: talk.id, place: talk.place, casual: step.casual,
    keys: toWords(step.keys),
    options: step.meanings,
    tell: Object.fromEntries(step.meanings.filter((m) => m !== line.mean).map((m) => [m, meanLine(m, talk.id)])),
    answer: line.mean,
  };
}

/** 문제로 쓸 수 있는 차례: 조건이 붙지 않고(when) 복습 단어가 있는 상대 말 */
const usable = (s) => s.type === 'them' && !s.when && toWords(s.keys).length > 0;

const month = (day) => Number(String(day).slice(5, 7)) || 0;

/**
 * 한 판: 끝낸 대화 → 내 레벨까지의 대화 → 나머지 순서로 대화 10개, 대화마다 상대 말 하나.
 * 계절이 안 맞는 대화(겨울에 벚꽃)는 끝낸 것만 나와요. 대화가 10개보다 적으면 한 대화에서 두 번
 * done: 끝낸 대화 id 모음, maxLevel: 내 레벨
 */
export function placeRound(board, day, n = 0, { done = [], maxLevel = 5 } = {}) {
  const b = placeBoard(board);
  const r = rng(`plc:${b}:${day}:${n}`);
  const did = new Set(done);
  const m = month(day);
  const inSeason = (t) => !SEASON_TALKS[t.id] || SEASON_TALKS[t.id].includes(m);
  const talks = boardTalks(b).filter((t) => t.steps.some(usable) && (did.has(t.id) || (inSeason(t) && !(t.day > 1) && !t.ride))); // 사흘 이야기 뒷날은 끝낸 것만
  const order = [
    ...shuffleR(talks.filter((t) => did.has(t.id)), r),
    ...shuffleR(talks.filter((t) => !did.has(t.id) && t.level <= maxLevel), r),
    ...shuffleR(talks.filter((t) => !did.has(t.id) && t.level > maxLevel), r),
  ];
  const picks = [];
  const used = new Set();
  for (let pass = 0; picks.length < PLACE_ROUND && pass < 3; pass++) {
    for (const t of order) {
      if (picks.length >= PLACE_ROUND) break;
      const steps = shuffleR(t.steps.filter((s) => usable(s) && !used.has(t.id + ':' + s.idx)), r);
      if (!steps.length) continue;
      used.add(t.id + ':' + steps[0].idx);
      picks.push(placeQuestion(t, steps[0]));
    }
  }
  return shuffleR(picks, r);
}

/**
 * 놓친 말만 한 판 (concept 11-113): missed [{ talkId, idx }] 중 이 판의 말 먼저 (10개까지), 모자라면 보통 한 판으로 채워요
 */
export function placeMissRound(board, missed, day, n = 0, opts = {}) {
  const b = placeBoard(board);
  const r = rng(`plcm:${b}:${day}:${n}`);
  const seen = new Set();
  const qs = [];
  for (const m of shuffleR(missed || [], r)) {
    const t = GAME_TALKS.find((x) => x.id === m.talkId);
    if (!t || boardOf(t.id) !== b || seen.has(m.talkId + ':' + m.idx)) continue;
    const s = t.steps.find((x) => x.idx === m.idx);
    if (!s || !usable(s)) continue;
    seen.add(m.talkId + ':' + m.idx);
    qs.push(placeQuestion(t, s));
    if (qs.length >= PLACE_ROUND) break;
  }
  for (const q of placeRound(b, day, n, opts)) {
    if (qs.length >= PLACE_ROUND) break;
    if (!qs.some((x) => x.talk === q.talk && x.ja === q.ja)) qs.push(q);
  }
  return qs;
}

/** 놓친 말 → 복습 단어 (첫 핵심 단어) */
export function placeWords(qs) {
  const map = new Map();
  for (const q of qs) if (q.keys[0]) map.set(q.keys[0].key, q.keys[0]);
  return [...map.values()];
}
