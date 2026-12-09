// 이번 주 내 귀 (concept 11-120): 월요일부터 일주일 동안 내 탑 탭 맨 위에 지난주를 한 장으로
// 만난 사람 · 들은 말 · 알아들은 비율 · 새로 알아들은 단어 5개 · 아직 놓치는 단어 3개 · 그 주 작품
// 지난주에 대화를 하나도 안 했으면 null (빈 칸 · 0 표시 없이 카드를 안 보여요)
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { talkById, isReviewWord } from '../content/build.js';
import { parseBricks } from './progress.js';

export const WEEK_NEW = 5;
export const WEEK_MISS = 3;

const dayNum = (d) => Math.round(new Date(d + 'T00:00:00Z').getTime() / 864e5);
const numDay = (n) => new Date(n * 864e5).toISOString().slice(0, 10);

/** 지난주 월요일 ~ 일요일 { from, to } (today 'YYYY-MM-DD') */
export function lastWeek(today) {
  const n = dayNum(today);
  const dow = (new Date(n * 864e5).getUTCDay() + 6) % 7; // 월 0 … 일 6
  const mon = n - dow - 7;
  return { from: numDay(mon), to: numDay(mon + 6) };
}

/** '12월 1일 ~ 7일' (달이 바뀌면 '11월 30일 ~ 12월 6일') */
export function weekLabel({ from, to }) {
  const [, fm, fd] = from.split('-').map(Number);
  const [, tm, td] = to.split('-').map(Number);
  return fm === tm ? `${fm}월 ${fd}일 ~ ${td}일` : `${fm}월 ${fd}일 ~ ${tm}월 ${td}일`;
}

const short = (w) => (w.ko.replace(/[-\s]/g, '').length < 2 ? 1 : 0);
const wordOf = (k) => ({ key: k.key, ko: k.ko, mean: k.mean, say: k.say });

/**
 * plays: 서버 기록 (새것부터), today: 'YYYY-MM-DD'
 * → null 또는 { from, to, label, people, lines, heard, acc(0~100 또는 null), fresh: [단어], missed: [단어], works: [{ talk, play }] }
 * people = 그 주에 끝낸 대화 수 (같은 사람은 한 번), lines · heard = 들은 상대 말 · 알아들은 말 (대화마다 그 주 마지막 기록)
 * fresh = 그 주에 처음 만난 사람의 말 중 알아들은 말의 단어 (모자라면 그 주 다른 대화에서), missed = 그 주 마지막 기록에서 놓친 말의 단어
 */
export function weekSummary(plays, today) {
  const range = lastWeek(today);
  const inWeek = (p) => p.day && p.day >= range.from && p.day <= range.to;
  const before = new Set((plays || []).filter((p) => p.day && p.day < range.from).map((p) => p.talkId));
  const latest = new Map();
  for (const p of plays || []) if (inWeek(p) && !latest.has(p.talkId) && talkById(p.talkId)) latest.set(p.talkId, p);
  if (!latest.size) return null;
  let lines = 0, heard = 0;
  const fresh = new Map(), more = new Map(), missed = new Map();
  for (const [id, p] of latest) {
    const talk = talkById(id);
    const bricks = parseBricks(p.bricks);
    if (bricks.length !== talk.steps.length + 1) continue; // 대사가 바뀌기 전 기록 (내 귀 지도와 같게)
    talk.steps.forEach((s, i) => {
      const b = bricks[i];
      if (s.type !== 'them' || !b || b.path) return; // 대답하기 판에서 저절로 넘어간 말은 들은 걸로 안 쳐요
      const miss = b.gone || b.missing || b.tilt;
      lines++;
      if (!miss) heard++;
      const into = miss ? missed : before.has(id) ? more : fresh;
      for (const k of (s.keys || []).filter(isReviewWord)) if (!into.has(k.key)) into.set(k.key, wordOf(k));
    });
  }
  for (const k of missed.keys()) { fresh.delete(k); more.delete(k); }
  // 한 글자짜리("이-" 좋다)보다 두 글자 넘는 단어를 먼저 (같은 묶음 안에서만, 처음 만난 사람 말이 먼저인 건 그대로)
  const full = (list) => [...list].sort((a, b) => short(a) - short(b));
  const freshList = [...full(fresh.values()), ...full([...more.values()].filter((w) => !fresh.has(w.key)))].slice(0, WEEK_NEW);
  return {
    ...range,
    label: weekLabel(range),
    people: latest.size,
    lines, heard,
    acc: lines ? Math.round((100 * heard) / lines) : null,
    fresh: freshList,
    missed: full(missed.values()).slice(0, WEEK_MISS),
    works: [...latest].reverse().map(([id, play]) => ({ talk: talkById(id), play })),
  };
}
