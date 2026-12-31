// 오랜만에 왔을 때 (시안 46 C, concept 11-158): 일주일 넘게 쉬고 온 날은 예전에 한 번에 알아듣던 말 다섯으로 귀부터 풀고, 밀린 단어는 며칠에 나눠요
// 귀 풀기는 층으로 세지 않고, 탑이 떨어지는 규칙도 그대로예요. 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { talkById } from '../content/build.js';
import { latestByTalk, parseBricks } from './progress.js';
import { speedOf } from './speed.js';
import { daysBetween, thenQuestions } from './then.js';

export const BACK_DAYS = 7; // 이만큼 쉬었다 오면
export const BACK_LINES = 5;
export const BACK_MIN = 3; // 알아듣던 말이 이보다 적으면 권하지 않아요

/** 마지막으로 무언가 한 날 (대화 · 복습 · 연습). 없으면 null */
export function lastDay({ plays, activeDays, lastDrill }) {
  const days = [...(plays || []).map((p) => p.day), ...(activeDays || []), ...Object.values(lastDrill || {}).map((x) => x?.day)].filter(Boolean).sort();
  return days[days.length - 1] || null;
}

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 이 대화에서 한 번에 알아들은 상대 말의 차례들. 짧은 말부터 */
export function clearTurns(play) {
  const talk = talkById(play.talkId);
  // 앞에서 내가 고른 대로 말이 달라지는 대화는 떼어 놓으면 어색해요
  if (!talk || talk.guess || talk.asks || talk.ride || talk.mem) return [];
  const bricks = parseBricks(play.bricks);
  if (bricks.length !== talk.steps.length + 1) return [];
  return talk.steps.map((s, i) => [s, bricks[i], i])
    .filter(([s, b]) => s.type === 'them' && !s.when && s.meanings?.length === 5 && b.tone === 'mint' && !b.missing && !b.gone && !b.tilt && !b.path)
    .sort((a, b) => a[0].line.ko.length - b[0].line.ko.length || a[2] - b[2]).map(([, , i]) => i);
}

/** 귀 풀 말 다섯 [{ id, i }]: 되도록 다 다른 사람 */
export function backLines(plays, seed) {
  const talks = shuffleR([...latestByTalk(plays).values()].map((p) => [p.talkId, clearTurns(p)]).filter(([, t]) => t.length), rng('back:' + seed));
  const out = [];
  for (let k = 0; k < 3 && out.length < BACK_LINES; k++) {
    for (const [id, t] of talks) if (t[k] != null && out.length < BACK_LINES) out.push({ id, i: t[k] });
  }
  return out;
}

/** 오늘 귀 풀기를 권할지: { gap, lines } 또는 null. comeback: { day, skip? } 지난번에 권한 날 */
export function comebackOf({ plays, activeDays, lastDrill, comeback, today }) {
  const last = lastDay({ plays, activeDays, lastDrill });
  if (!last) return null;
  const gap = daysBetween(last, today);
  if (gap < BACK_DAYS || (comeback?.day && daysBetween(comeback.day, today) < BACK_DAYS)) return null;
  const lines = backLines(plays, today);
  return lines.length >= BACK_MIN ? { gap, lines } : null;
}

/** 듣던 말 그대로, 보기 차례만 바꾼 문제들 */
export const backQuestions = (lines, seed) => lines.map(({ id, i }) => thenQuestions(id, [[i, 0, 0]], 'back:' + seed)[0]);

/**
 * 밀린 단어 나누기: 하루 몫보다 많을 때만. { total, today, days: [오늘, 내일, …] } 또는 null
 * doneToday: 오늘 벌써 맞혀 본 수. 하루 몫을 넘지 않게 고르게 나눠요
 */
export function spreadWords(total, speed, doneToday = 0) {
  const per = speedOf(speed).review;
  const left = Math.max(0, per - doneToday);
  if (total <= (left || per)) return null;
  const first = Math.min(left, total);
  const rest = total - first;
  const n = Math.ceil(rest / per);
  const days = [first, ...Array.from({ length: n }, (_, k) => Math.floor(rest / n) + (k < rest % n ? 1 : 0))];
  // 오늘 몫도 고르게: 마지막 날에 한두 개만 남지 않게 (37개 = 10 · 9 · 9 · 9)
  if (left === per) {
    const m = days.length;
    return { total, today: Math.ceil(total / m), days: days.map((_, k) => Math.floor(total / m) + (k < total % m ? 1 : 0)) };
  }
  return { total, today: first, days };
}
export const DAY_WORD = ['오늘', '내일', '모레', '글피'];
/** 화면에 보일 줄: 나흘까지는 하루씩, 더 있으면 "그 뒤로" 한 줄 [[이름, 개수, 며칠]] */
export function spreadRows(days) {
  const from = days[0] === 0 ? 1 : 0;
  const rows = days.map((n, k) => [DAY_WORD[k], n, 1]).slice(from);
  if (days.length <= 4) return rows;
  const rest = days.slice(3);
  return [...days.slice(0, 3).map((n, k) => [DAY_WORD[k], n, 1]).slice(from), [`그 뒤 ${rest.length}일`, rest.reduce((a, b) => a + b, 0), rest.length]];
}
/** 자주 놓치던 단어부터 */
export const byMissed = (due) => [...due].sort((a, b) => (b.missed || 0) - (a.missed || 0) || (a.dueDay < b.dueDay ? -1 : a.dueDay > b.dueDay ? 1 : 0));
