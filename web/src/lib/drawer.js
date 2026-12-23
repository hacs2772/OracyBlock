// 단어 서랍 (시안 31 C, concept 11-142): 대화에서 들은 핵심 단어가 장소 서랍 여섯(장소 한 판과 같은 묶음)에 브릭 하나씩
//  - 내 레벨 이하 대화와 끝낸 대화의 단어만 (레벨이 오르면 서랍이 커져요)
//  - 칸 하나 = 단어 하나. 모은 단어(내 단어 목록에 있음) · 놓친 단어(아직 복습할 것) · 빈 칸(아직 안 해 본 대화의 단어)
//  - 빈 칸은 "이 대화에서 나와요": 그 단어가 나오는 대화 하나 (안 해 본 것 먼저, 남은 단어는 해 본 대화를 다시)
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { talkWords, isReviewWord, SEASON_TALKS } from '../content/build.js';
import { PLACE_BOARDS, boardTalks } from './place.js';

/** 막대 칸 수 (서랍 목록의 브릭 막대) */
export const DRAWER_CELLS = 20;

const cache = new Map();
/** 서랍 하나의 단어: [{ w, talks: [대화 id …] }] (처음 나오는 대화 순서) */
export function drawerWords(board) {
  if (cache.has(board)) return cache.get(board);
  const map = new Map();
  for (const t of boardTalks(board)) {
    for (const w of talkWords(t)) {
      if (!isReviewWord(w)) continue;
      if (!map.has(w.key)) map.set(w.key, { w, talks: [] });
      const e = map.get(w.key);
      if (!e.talks.includes(t.id)) e.talks.push(t.id);
    }
  }
  const out = [...map.values()];
  cache.set(board, out);
  return out;
}

/**
 * 빈 칸 단어를 들으러 갈 대화 (내 레벨 이하 · 지금 계절 · 사흘 이야기 첫날만). 여행 꼭 만날 곳 → 안 해 본 대화 → 해 본 대화(다른 말투 · 다른 대답에서 나와요)
 * 갈 수 있는 대화가 없으면 null (계절이 아니거나 레벨이 높음)
 */
function goTalk(talkIds, ctx) {
  const can = talkIds.map((id) => ctx.byId.get(id)).filter((t) => t && t.level <= ctx.level && (!SEASON_TALKS[t.id] || SEASON_TALKS[t.id].includes(ctx.month)));
  const fresh = can.filter((t) => !ctx.done.has(t.id) && !(t.day > 1) && !t.ride);
  return fresh.find((t) => ctx.prefer.has(t.id)) || fresh[0] || can.find((t) => ctx.done.has(t.id)) || null;
}

/**
 * 서랍 여섯
 * words: 내 단어 목록 (서버 /words: { key, stage, missed }) · doneIds: 끝낸 대화 id들
 * 반환: [{ board, name, total, got, miss, heard, cells: { got, miss }, items: [{ key, ko, mean, say, state: 'got'|'miss'|'empty', talk }] }]
 */
export function drawers(words, doneIds, { level = 1, month = 1, prefer = [] } = {}) {
  const mine = new Map((words || []).map((w) => [w.key, w]));
  const done = new Set(doneIds || []);
  const ctx = { done, level, month, prefer: new Set(prefer), byId: new Map() };
  for (const [b] of PLACE_BOARDS) for (const t of boardTalks(b)) ctx.byId.set(t.id, t);
  return PLACE_BOARDS.map(([board, name]) => {
    // 내 레벨 이하 대화 · 끝낸 대화의 단어만 (레벨이 오르면 서랍이 커져요)
    const items = drawerWords(board).filter(({ w, talks }) => mine.has(w.key) || talks.some((id) => done.has(id) || (ctx.byId.get(id)?.level || 9) <= level)).map(({ w, talks }) => {
      const m = mine.get(w.key);
      const state = !m ? 'empty' : m.missed > 0 && m.stage === 0 ? 'miss' : 'got';
      return { key: w.key, ko: w.ko, mean: w.mean, say: w.say, state, talk: state === 'empty' ? goTalk(talks, ctx) : null };
    });
    // 모은 단어 → 놓친 단어 → 빈 칸 (빈 칸은 여행 꼭 만날 곳 대화 → 안 해 본 대화 → 해 본 대화 → 지금 못 가는 것)
    const rank = (x) => (x.state === 'got' ? 0 : x.state === 'miss' ? 1 : !x.talk ? 5 : done.has(x.talk.id) ? 4 : ctx.prefer.has(x.talk.id) ? 2 : 3);
    items.sort((a, b) => rank(a) - rank(b));
    const got = items.filter((x) => x.state === 'got').length;
    const miss = items.filter((x) => x.state === 'miss').length;
    const total = items.length;
    const cells = (n) => (n <= 0 ? 0 : Math.max(1, Math.round((n / Math.max(1, total)) * DRAWER_CELLS)));
    const all = Math.min(DRAWER_CELLS, cells(got + miss));
    const cm = Math.min(all, cells(miss));
    // heard = 들어 본 단어 (모은 + 놓친). 막대는 들어 본 만큼 채우고 그중 놓친 몫은 코랄
    return { board, name, total, got, miss, heard: got + miss, cells: { got: all - cm, miss: cm }, items };
  });
}

/** 빈 칸 하나를 누르면: 그 대화에서 들을 수 있는 이 서랍의 빈 칸 단어들 */
export function emptyIn(drawer, talkId) {
  return drawer.items.filter((x) => x.state === 'empty' && x.talk?.id === talkId);
}

/** 서랍 전체 합: 모은 단어 · 놓친 단어 (같은 단어가 여러 서랍에 있어도 한 번) */
export function drawerTotals(list) {
  const got = new Set(), miss = new Set();
  for (const d of list) for (const x of d.items) { if (x.state === 'got') got.add(x.key); if (x.state === 'miss') miss.add(x.key); }
  return { got: got.size, miss: miss.size };
}
