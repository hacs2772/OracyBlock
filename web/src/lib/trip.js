// 여행 날짜에 맞춘 추천 (concept 11-87): 출발 날짜 · 가는 곳 → "여행까지 n일" + 여행에서 꼭 만날 곳 6곳
// 웹과 앱(Expo)이 같이 쓰는 규칙 묶음이라 브라우저 기능을 쓰지 않아요 (scripts/check-core.mjs)
import { talkById } from '../content/build.js';
import { latestByTalk } from './progress.js';
import { dayNum } from './tower.js';
import { localDay } from './day.js';

/** 가는 곳 [열쇠, 이름]. ''은 아직 몰라요 */
export const TRIP_AREAS = [['tokyo', '도쿄'], ['osaka', '오사카'], ['kansai', '교토 · 나라'], ['fukuoka', '후쿠오카'], ['hokkaido', '홋카이도'], ['', '아직 몰라요']];
export const AREA_NAME = Object.fromEntries(TRIP_AREAS.filter(([k]) => k));
export const TRIP_AFTER = 7; // 출발하고 7일 동안은 "여행 중", 그 뒤에는 저절로 사라져요
export const TRIP_AHEAD = 366; // 1년 안 날짜만

// 여행에서 꼭 만날 곳: 칸마다 후보 대화 (레벨 낮은 것부터). 내 레벨에 가장 가까운 것을 골라요
const MUST = [
  ['비행기 · 공항', ['plane', 'gate']],
  ['이동', ['taxi', 'train', 'shinkansen', 'platform', 'busstop', 'shinkansen2', 'highway']],
  ['숙소', ['elevator', 'guesthouse', 'hotel', 'guesthouse2', 'kotatsu', 'kitchen', 'ryokan', 'guesthouse3']],
  ['가게', ['konbini', 'drugstore', 'omiyage', 'flea']],
  ['밥 · 술', ['izakaya', 'ramen', 'udon', 'izakaya2', 'sushi', 'izakaya3', 'yatai', 'nomikai']],
  ['구경', ['photo', 'park', 'themepark', 'summit', 'aquarium', 'tenbo', 'shrine']],
];
// 가는 곳을 고르면 "구경" 칸이 그 지역에서 만날 곳으로 바뀌어요
const AREA_MUST = {
  tokyo: ['tenbo', 'arcade', 'karaoke'],
  osaka: ['okonomiyaki', 'kushikatsu', 'osaka'],
  kansai: ['nara', 'photo', 'sado', 'shukubo'],
  fukuoka: ['ramen', 'yatai'],
  hokkaido: ['snowbus', 'skirental', 'skilift', 'yuki'],
};
const WEEK = '일월화수목금토';

/** 날짜 글자가 맞는지 ('YYYY-MM-DD') */
export const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(dayNum(s));

/** 'YYYY-MM-DD'에 n일 더한 날 */
export function addDays(day, n) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** '2026-12-16' → '12월 16일 (수)' */
export function dayLabel(day) {
  const d = new Date(`${day}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${WEEK[d.getUTCDay()]})`;
}

/**
 * 지금 여행 상태. 날짜가 없거나 여행이 끝났으면(출발하고 7일 넘음) null
 * days: 출발까지 남은 날 (0 = 오늘 출발, 음수 = 여행 중)
 */
export function tripState(trip, today = localDay()) {
  if (!trip || !isDay(trip.date)) return null;
  const days = dayNum(trip.date) - dayNum(today);
  if (days < -TRIP_AFTER || days > TRIP_AHEAD) return null;
  return { date: trip.date, area: AREA_NAME[trip.area] ? trip.area : '', days, during: days < 0, month: Number(trip.date.slice(5, 7)) };
}

/** 한 칸 고르기: 후보 중 한 번이라도 끝낸 대화가 있으면 그 칸은 "했어요". 없으면 내 레벨에 가장 가까운 대화 (같으면 낮은 쪽) */
function pickSlot(ids, level, done, used) {
  const cands = ids.map(talkById).filter((t) => t && !used.has(t.id));
  const d = cands.find((t) => done.has(t.id));
  if (d) return { talk: d, done: true };
  const best = [...cands].sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level) || a.level - b.level)[0];
  return best ? { talk: best, done: false } : null;
}

/** 여행에서 꼭 만날 곳 6곳 [{ name, talk, done }] */
export function mustPlaces(area, level, plays) {
  const done = new Set(latestByTalk(plays || []).keys());
  const used = new Set();
  const out = [];
  const slots = MUST.map(([name, ids]) => (name === '구경' && AREA_MUST[area] ? [AREA_NAME[area], AREA_MUST[area]] : [name, ids]));
  for (const [name, ids] of slots) {
    const p = pickSlot(ids, level, done, used);
    if (!p) continue;
    used.add(p.talk.id);
    out.push({ name, ...p });
  }
  return out;
}
