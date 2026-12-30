// 한 달, 한 해 돌아보기 (시안 44 C, concept 11-156): 있는 기록으로 달마다(한 해) · 주마다(한 달) 쌓은 층과 만난 사람을 세요
// 탑이 떨어졌어도 쌓았던 층은 다 세요. 쉬어 간 칸은 바닥판만 있어요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { talkById, isReviewWord } from '../content/build.js';
import { parseBricks } from './progress.js';
import { personKey, saidOf } from './people.js';

/** 이만큼은 끝낸 대화가 있어야 돌아볼 것이 있어요 */
export const RECAP_MIN = 3;
/** 가장 높은 칸이 브릭 여덟 개를 넘지 않게 */
export const RECAP_TALL = 8;
/** 홈에 나오는 때: 한 해는 12월 25일 ~ 1월 10일, 한 달은 매달 1일 ~ 5일 */
export const YEAR_FROM = 25;
export const YEAR_TO = 10;
export const MONTH_TO = 5;

const pad = (n) => String(n).padStart(2, '0');
const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const prevMonth = (y, m) => (m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`);

/** 오늘 홈에 보일 돌아보기: 'YYYY'(한 해) | 'YYYY-MM'(지난달) | null */
export function recapNow(today) {
  const [y, m, d] = today.split('-').map(Number);
  if (m === 12 && d >= YEAR_FROM) return String(y);
  if (m === 1 && d <= YEAR_TO) return String(y - 1);
  return d <= MONTH_TO ? prevMonth(y, m) : null;
}

export const isYear = (id) => String(id).length === 4;
export const goodId = (id) => /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(String(id || ''));

/** '올해' · '2025년' · '12월' (해가 다르면 '2025년 12월') */
export function recapName(id, today) {
  const y = today.slice(0, 4);
  if (isYear(id)) return id === y ? '올해' : `${id}년`;
  return (id.slice(0, 4) === y || prevMonth(...today.split('-').slice(0, 2).map(Number)) === id ? '' : `${id.slice(0, 4)}년 `) + `${Number(id.slice(5))}월`;
}

/** 돌아볼 수 있는 것들 [해 (새것부터), 달 (새것부터, 여섯까지)]. days = 끝낸 대화의 날짜들 */
export function recapList(days) {
  const count = (n) => {
    const c = new Map();
    for (const d of days) if (d) c.set(d.slice(0, n), (c.get(d.slice(0, n)) || 0) + 1);
    return [...c].filter(([, k]) => k >= RECAP_MIN).map(([id]) => id).sort().reverse();
  };
  return { years: count(4), months: count(7).slice(0, 6) };
}
export const recapReady = (days, id) => days.filter((d) => d && d.startsWith(id)).length >= RECAP_MIN;

/** 칸 나누기 [{ key, label: 막대 아래, title: '11월에는', from, to }] */
function columns(id, days, today) {
  if (isYear(id)) {
    const first = Number(days[0].slice(5, 7));
    const last = id === today.slice(0, 4) ? Number(today.slice(5, 7)) : 12;
    if (first < last) {
      return Array.from({ length: last - first + 1 }, (_, i) => {
        const m = first + i;
        return { key: `${id}-${pad(m)}`, label: String(m), title: `${m}월에는`, from: `${id}-${pad(m)}-01`, to: `${id}-${pad(m)}-31`, month: m };
      });
    }
    id = `${id}-${pad(first)}`; // 한 달만 쓴 해는 그 달을 주마다
  }
  const [y, m] = id.split('-').map(Number);
  const end = lastDay(y, m);
  const upto = id === today.slice(0, 7) ? Number(today.slice(8)) : end;
  return [1, 8, 15, 22, 29].filter((a) => a <= upto).map((a) => {
    const b = a === 29 ? end : a + 6;
    return { key: `${id}-${pad(a)}`, label: a === b ? `${a}일` : `${a}~${b}`, title: a === b ? `${m}월 ${a}일에는` : `${a}일부터 ${b}일까지`, from: `${id}-${pad(a)}`, to: `${id}-${pad(b)}` };
  });
}

const long = (w) => (w.ko.replace(/[-\s]/g, '').length < 2 ? 1 : 0);

/**
 * rows: 끝낸 대화를 오래된 것부터 [{ talkId, day, bricks? }], floors: 탑에 쌓인 브릭 [{ day }], id: 'YYYY' | 'YYYY-MM'
 * → null 또는 { id, floors, people, first: 처음 알아들은 단어, from, to, unit: 브릭 한 칸이 몇 층, cols: [{ key, label, title, floors, h, people, word, wordN, who, whoN }] }
 * people = 새로 만난 사람 (그 기간에 처음 만난 칸에서 한 번만), word = 자주 들은 말 (앞 칸과 겹치지 않게), who = 가장 자주 만난 사람 (같으면 가장 나중에)
 */
export function recapOf(rows, floors, id, today) {
  const mine = (rows || []).filter((r) => r.day && r.day.startsWith(id) && talkById(r.talkId));
  if (!mine.length) return null;
  const cols = columns(id, mine.map((r) => r.day), today);
  const met = new Set();
  const usedWord = new Set();
  const out = cols.map((c) => {
    const inCol = (x) => x.day >= c.from && x.day <= c.to;
    const plays = mine.filter(inCol);
    const n = (floors || []).filter(inCol).length;
    let people = 0;
    const who = new Map();
    const words = new Map();
    plays.forEach((r, at) => {
      const talk = talkById(r.talkId);
      const k = personKey(talk);
      if (!met.has(k)) { met.add(k); people++; }
      const w = who.get(k) || { n: 0 };
      who.set(k, { n: w.n + 1, talk, at });
      for (const s of talk.steps) {
        if (s.type !== 'them' || s.when) continue;
        for (const x of s.keys || []) {
          if (!isReviewWord(x)) continue;
          const g = words.get(x.key) || { w: x, n: 0, at: 0 };
          words.set(x.key, { ...g, n: g.n + 1, at });
        }
      }
    });
    const best = [...who.values()].sort((a, b) => b.n - a.n || b.at - a.at)[0] || null;
    const word = [...words.values()].filter((x) => !usedWord.has(x.w.key)).sort((a, b) => b.n - a.n || long(a.w) - long(b.w) || b.at - a.at)[0] || null;
    if (word) usedWord.add(word.w.key);
    return {
      key: c.key, label: c.label, title: c.title, month: c.month || null, talks: plays.length, floors: n, people,
      word: word ? { ko: word.w.ko, mean: word.w.mean, say: word.w.say } : null, wordN: word?.n || 0,
      who: best ? { talk: best.talk, said: saidOf(best.talk.id) } : null, whoN: best?.n || 0,
    };
  });
  const unit = Math.max(1, Math.ceil(Math.max(...out.map((c) => c.floors)) / RECAP_TALL));
  for (const c of out) c.h = Math.ceil(c.floors / unit);
  return {
    id, unit, cols: out, from: mine[0].day, to: mine[mine.length - 1].day,
    floors: out.reduce((a, c) => a + c.floors, 0), people: met.size, first: firstHeard(mine),
  };
}

/** 그 기간에 처음 알아들은 말의 단어. 브릭 기록이 있는 줄만 봐요 */
function firstHeard(rows) {
  for (const r of rows) {
    if (!r.bricks) continue;
    const talk = talkById(r.talkId);
    const b = parseBricks(r.bricks);
    if (b.length !== talk.steps.length + 1) continue;
    for (let i = 0; i < talk.steps.length; i++) {
      const s = talk.steps[i];
      if (s.type !== 'them' || b[i].gone || b[i].path || b[i].missing || b[i].tilt) continue;
      const w = (s.keys || []).find((k) => isReviewWord(k) && !long(k));
      if (w) return { ko: w.ko, mean: w.mean, say: w.say };
    }
  }
  return null;
}

/** 막대 색 (styles.css :root 색 이름). 달은 1월부터, 한 달은 주마다 */
const MONTH_TONE = ['sky', 'sakura', 'art-leaf', 'mint', 'coral', 'art-violet', 'sky', 'mint', 'art-white', 'sunset-1', 'red', 'art-violet'];
const WEEK_TONE = ['coral', 'sky', 'mint', 'sakura', 'art-violet'];
export const recapTone = (c, i) => `var(--${c.month ? MONTH_TONE[c.month - 1] : WEEK_TONE[i % 5]})`;

/** '2026년 5월부터 12월' · '2026년 11월' */
export function recapSpan(r) {
  const [y, a] = r.from.split('-').map(Number);
  const b = Number(r.to.split('-')[1]);
  return a === b ? `${y}년 ${a}월` : `${y}년 ${a}월부터 ${b}월`;
}
