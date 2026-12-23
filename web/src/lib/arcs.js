// 사흘 동안 같은 사람 (concept 11-117): 같은 사람을 사흘 동안 만나는 대화 세 개 (talks.js의 arc · day)
// 둘째 날은 첫날 대화를 끝낸 다음 날부터, 셋째 날은 둘째 날을 끝낸 다음 날부터 열려요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { GAME_TALKS } from '../content/build.js';

export const ARC_DAYS = 3;
export const DAY_NAME = ['', '첫째 날', '둘째 날', '셋째 날'];

/** 이야기 이름 → [첫날, 둘째 날, 셋째 날] 대화 */
export const ARCS = (() => {
  const map = new Map();
  for (const t of GAME_TALKS) {
    if (!t.arc) continue;
    const list = map.get(t.arc) || [];
    list[t.day - 1] = t;
    map.set(t.arc, list);
  }
  return map;
})();

/** 대화가 들어 있는 이야기 { arc, day, talks } 또는 null */
export function arcOf(talkId) {
  const t = GAME_TALKS.find((x) => x.id === talkId);
  if (!t || !t.arc || !ARCS.has(t.arc)) return null;
  return { arc: t.arc, day: t.day, talks: ARCS.get(t.arc) };
}

/** 대화마다 처음 끝낸 날 (plays: 서버 /progress의 [{ talkId, day }]) */
function firstDays(plays) {
  const first = new Map();
  for (const p of plays || []) {
    if (!p.day) continue;
    if (!first.has(p.talkId) || p.day < first.get(p.talkId)) first.set(p.talkId, p.day);
  }
  return first;
}

/**
 * 이야기 하나의 지금 상태
 * { arc, talks, done: [날마다 끝낸 날 또는 ''], open: 열린 마지막 날(1~3), next: 오늘 할 대화 또는 null,
 *   wait: 내일 열릴 날(오늘 앞날을 끝냈을 때) 또는 0, finished: 사흘 다 끝냈는지 }
 * 뒷날을 이미 했으면(기록이 잘렸어도) 앞날도 끝낸 걸로 쳐요
 */
export function arcState(arc, plays, today) {
  const talks = ARCS.get(arc);
  if (!talks) return null;
  const first = firstDays(plays);
  const done = talks.map((t) => first.get(t.id) || '');
  for (let i = done.length - 2; i >= 0; i--) if (!done[i] && done[i + 1]) done[i] = done[i + 1];
  let open = 1;
  while (open < talks.length && done[open - 1] && (done[open] || done[open - 1] < today)) open++;
  const finished = done.every(Boolean);
  const cur = talks[open - 1];
  const next = !finished && !done[open - 1] ? cur : null;
  const wait = !finished && done[open - 1] && open < talks.length ? open + 1 : 0;
  return { arc, talks, done, open, next, wait, finished };
}

// ---------- 또 만났네요 (시안 34 B, concept 11-145) ----------
/** 첫 만남을 끝내고 며칠 뒤에 다시 만나는지 */
export const MEET_AFTER = 3; // 서버 알림(PushService SECOND · SECOND_AFTER)도 같아야 해요. 대화를 더하면 npm run fixture
/** 첫 만남 대화 id → 두 번째 만남 대화 */
export const MEETS = new Map(GAME_TALKS.filter((t) => t.meet).map((t) => [t.meet, t]));
const plusDays = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

/** 두 번째 만남의 지금 상태 { talk, first: 첫 만남 끝낸 날 또는 '', open: 열렸는지, done: 했는지 } */
export function meetState(talk, plays, today) {
  const days = firstDays(plays);
  const first = days.get(talk.meet) || '';
  const done = days.has(talk.id);
  return { talk, first, done, open: done || (!!first && plusDays(first, MEET_AFTER) <= today) };
}

/** 홈 "다시 만날 사람": 열렸고 아직 안 한 두 번째 만남, 오래 기다린 순서로 */
export function meetRows(plays, today) {
  return [...MEETS.values()].map((t) => meetState(t, plays, today)).filter((m) => m.open && !m.done).sort((a, b) => (a.first < b.first ? -1 : 1));
}

/** 두 번째 만남이 열렸으면 첫 만남은 1·3·7일 다시 만나기에서 빼요 (같은 사람이 두 줄로 나오지 않게) */
const meetBusyIds = (plays, today) => [...MEETS.values()].filter((t) => meetState(t, plays, today).open).map((t) => t.meet);

/** 아직 열리지 않은 날의 대화인지 (학습 판 · 장소 한 판에서 숨겨요) */
export function arcLocked(talkId, plays, today) {
  const m = GAME_TALKS.find((t) => t.id === talkId && t.meet);
  if (m) return !meetState(m, plays, today).open;
  const a = arcOf(talkId);
  if (!a || a.day === 1) return false;
  return arcState(a.arc, plays, today).open < a.day;
}

/**
 * 홈 "다시 만날 사람" 맨 위 줄: 첫날을 끝냈고 사흘을 다 마치지 않은 이야기
 * [{ arc, day, talk, wait }]: wait면 오늘은 못 하고 내일 열려요 (talk = 내일 만날 대화)
 */
export function arcRows(plays, today) {
  const rows = [];
  for (const arc of ARCS.keys()) {
    const s = arcState(arc, plays, today);
    if (!s.done[0] || s.finished) continue;
    if (s.next) rows.push({ arc, day: s.open, talk: s.next, wait: false });
    else if (s.wait) rows.push({ arc, day: s.wait, talk: s.talks[s.wait - 1], wait: true });
  }
  return rows.sort((a, b) => a.wait - b.wait);
}

/** 사흘을 다 마치지 않은 이야기의 대화 id (다시 만나기 1·3·7일에서 빼요. 다음 날 만남과 겹치지 않게) */
export function arcBusyIds(plays, today) {
  const ids = [];
  for (const arc of ARCS.keys()) {
    const s = arcState(arc, plays, today);
    if (!s.finished) ids.push(...s.talks.map((t) => t.id));
  }
  ids.push(...meetBusyIds(plays, today));
  ids.push(...GAME_TALKS.filter((t) => t.ride).map((t) => t.id)); // 신칸센 긴 대화는 /ride에서 다시 타요 (concept 11-149, 서버 PushService도 같아요)
  return ids;
}
