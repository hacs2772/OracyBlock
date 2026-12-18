// 여행 날짜에 맞춘 추천 (concept 11-87): 출발 날짜 · 가는 곳 → "여행까지 n일" + 여행에서 꼭 만날 곳 6곳
// 웹과 앱(Expo)이 같이 쓰는 규칙 묶음이라 브라우저 기능을 쓰지 않아요 (scripts/check-core.mjs)
import { talkById, talkPhrases, SEASON_TALKS } from '../content/build.js';
import { latestByTalk } from './progress.js';
import { dayNum } from './tower.js';
import { localDay } from './day.js';

/** 가는 곳 [열쇠, 이름]. ''은 아직 몰라요 */
export const TRIP_AREAS = [['tokyo', '도쿄'], ['osaka', '오사카'], ['kansai', '교토 · 나라'], ['fukuoka', '후쿠오카'], ['hokkaido', '홋카이도'], ['okinawa', '오키나와'], ['', '아직 몰라요']];
export const AREA_NAME = Object.fromEntries(TRIP_AREAS.filter(([k]) => k));
/** 짧은 이름 (홈 상태 줄 "4일째 · 오늘은 교토", concept 11-141) */
export const areaShort = (k) => (k === 'kansai' ? '교토' : AREA_NAME[k] || '');
export const TRIP_AFTER = 7; // 출발하고 7일 동안은 "여행 중", 그 뒤에는 저절로 사라져요
export const TRIP_AHEAD = 366; // 1년 안 날짜만
// 여행지 두 곳 이상 (concept 11-141): trip.legs = [{ area, days }] (오사카 3일 → 교토 2일). trip.area는 늘 첫 곳
export const LEGS_MAX = 3;
export const LEG_DAYS_MAX = 14;

// 여행에서 꼭 만날 곳: 칸마다 후보 대화 (레벨 낮은 것부터). 내 레벨에 가장 가까운 것을 골라요
const MUST = [
  ['비행기 · 공항', ['plane', 'gate', 'nyukoku', 'baggage', 'zeikan', 'charge', 'airbus']],
  ['이동', ['taxi', 'train', 'shinkansen', 'platform', 'busstop', 'shinkansen2', 'highway']],
  ['숙소', ['elevator', 'guesthouse', 'hotel', 'guesthouse2', 'kotatsu', 'kitchen', 'ryokan', 'guesthouse3']],
  ['가게', ['konbini', 'drugstore', 'omiyage', 'flea']],
  ['밥 · 술', ['izakaya', 'ramen', 'udon', 'izakaya2', 'sushi', 'izakaya3', 'yatai', 'nomikai']],
  ['구경 · 놀거리', ['photo', 'park', 'themepark', 'summit', 'aquarium', 'tenbo', 'shrine', 'panda', 'karaoke2', 'seichi', 'bijutsu', 'record']], // 좋아하는 것 이야기도 (concept 11-141)
];
// 가는 곳을 고르면 "구경" 칸이 그 지역에서 만날 곳으로 바뀌어요
const AREA_MUST = {
  tokyo: ['tenbo', 'arcade', 'karaoke'],
  osaka: ['okonomiyaki', 'kushikatsu', 'osaka'],
  kansai: ['nara', 'photo', 'sado', 'shukubo'],
  fukuoka: ['ramen', 'yatai'],
  hokkaido: ['snowbus', 'skirental', 'skilift', 'yuki'],
  okinawa: ['okisoba', 'makishi', 'snorkel', 'shisa', 'minyo'], // concept 11-140
};
// 여행 달에 따라 바뀌는 지역 (concept 11-133): 홋카이도는 4~11월이면 여름 칸
const AREA_SUMMER = { hokkaido: ['lavender', 'otaru', 'jingisukan'] };
const AREA_EXTRA = { fukuoka: ['dazaifu', 'motsunabe'] }; // 제철이면 먼저
const WINTER = [12, 1, 2, 3];

/** 지역 칸 { name, ids, all }: 여행 달(1~12)에 맞춰요. all = 끝낸 걸로 셀 대화 (다른 계절 것도) */
export function areaSlot(area, month) {
  if (!AREA_MUST[area]) return null;
  const all = [...(AREA_EXTRA[area] || []), ...AREA_MUST[area], ...(AREA_SUMMER[area] || [])];
  if (AREA_SUMMER[area] && month && !WINTER.includes(month)) return { name: AREA_NAME[area] + ' 여름', ids: AREA_SUMMER[area], all };
  const ids = [...(AREA_EXTRA[area] || []), ...AREA_MUST[area]];
  return { name: AREA_NAME[area] + (AREA_SUMMER[area] && month ? ' 겨울' : ''), ids, all };
}
/** 그 달에 맞는 대화인지 (계절 없는 대화는 늘 맞아요) */
const fits = (id, month) => !month || !SEASON_TALKS[id] || SEASON_TALKS[id].includes(month);
/** 여행 날짜 창에 보일 지역 칸: { name, places: ['라벤더 밭', ...] } (그 달에 맞는 곳만) */
export function areaPlaces(area, month) {
  const a = areaSlot(area, month);
  if (!a) return null;
  return { name: a.name, places: a.ids.filter((id) => fits(id, month)).map((id) => talkById(id)?.place).filter(Boolean) };
}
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

/** 도시 두 곳 이상이면 [{ area, days, from }] (from = 출발 날부터 며칠째에 들어가는지, 0부터). 한 곳이면 null */
export function tripLegs(trip) {
  if (!trip || !Array.isArray(trip.legs)) return null;
  const legs = trip.legs
    .filter((l) => l && AREA_NAME[l.area] && Number.isInteger(l.days) && l.days >= 1 && l.days <= LEG_DAYS_MAX)
    .slice(0, LEGS_MAX);
  if (legs.length < 2) return null;
  let from = 0;
  return legs.map((l) => {
    const o = { area: l.area, days: l.days, from };
    from += l.days;
    return o;
  });
}

/** 여행 n일째(1부터)에 있는 곳. 출발 전이면 첫 곳, 마지막 곳 날짜가 지나도 마지막 곳 */
export function legOn(legs, dayNo) {
  if (!legs) return null;
  return legs.find((l) => dayNo - 1 >= l.from && dayNo - 1 < l.from + l.days) || (dayNo < 1 ? legs[0] : legs[legs.length - 1]);
}

/**
 * 지금 여행 상태. 날짜가 없거나 여행이 끝났으면(출발하고 7일 넘음, 도시가 여럿이면 다 돈 날 + 7일) null
 * days: 출발까지 남은 날 (0 = 오늘 출발, 음수 = 여행 중)
 * area: 오늘 있는 곳(여러 곳이면 그날 도시, 출발 전이면 첫 곳). areas: 가는 곳 모두. legs: tripLegs()
 */
export function tripState(trip, today = localDay()) {
  if (!trip || !isDay(trip.date)) return null;
  const days = dayNum(trip.date) - dayNum(today);
  const legs = tripLegs(trip);
  const total = legs ? legs.reduce((n, l) => n + l.days, 0) : 0;
  if (days < -(legs ? total - 1 + TRIP_AFTER : TRIP_AFTER) || days > TRIP_AHEAD) return null; // 여러 곳이면 다 돈 날부터 7일
  const first = AREA_NAME[trip.area] ? trip.area : '';
  const dayNo = 1 - days;
  const here = legs ? legOn(legs, dayNo).area : first;
  const areas = legs ? [...new Set(legs.map((l) => l.area))] : first ? [first] : [];
  return { date: trip.date, area: here, areas, legs, days, during: days < 0, month: Number(trip.date.slice(5, 7)) };
}

/** 동네 말을 켤 여행지: 출발 날부터는 그날 도시, 출발 전이면 가는 곳 모두 (content/dialect.js dialectList) */
export const dialectAreas = (t) => (!t ? undefined : t.days <= 0 || !t.legs ? t.area : t.areas);

/** 여행 날짜 창 · 내 정보 한 줄: '오사카 → 교토 · 나라' */
export const routeName = (t) => (t?.legs ? t.legs.map((l) => AREA_NAME[l.area]).join(' → ') : t?.area ? AREA_NAME[t.area] : '');

/** 한 칸 고르기: 후보 중 한 번이라도 끝낸 대화가 있으면 그 칸은 "했어요". 없으면 내 레벨에 가장 가까운 대화 (같으면 낮은 쪽) */
function pickSlot(ids, level, done, used, month, all = ids) {
  const d = all.map(talkById).find((t) => t && !used.has(t.id) && done.has(t.id));
  if (d) return { talk: d, done: true };
  const cands = ids.filter((id) => fits(id, month)).map(talkById).filter((t) => t && !used.has(t.id));
  // 제철 대화(그 달에만 있는 것)가 있으면 그것부터
  const fresh = month ? cands.filter((t) => SEASON_TALKS[t.id]) : [];
  const pool = fresh.length ? fresh : cands;
  const best = [...pool].sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level) || a.level - b.level)[0];
  return best ? { talk: best, done: false } : null;
}

// 도시가 여럿이면 지역 칸이 이 순서로 다른 칸 자리에 들어가요 (6곳은 그대로, concept 11-141)
const AREA_SPOTS = ['구경 · 놀거리', '가게', '이동'];

/**
 * 여행에서 꼭 만날 곳 6곳 [{ name, talk, done, area? }]
 * area: 가는 곳 하나 또는 여럿 ['osaka', 'kansai'] (tripState().areas). 지역 칸에는 area가 붙어요
 */
export function mustPlaces(area, level, plays, month) {
  const done = new Set(latestByTalk(plays || []).keys());
  const used = new Set();
  const out = [];
  const areas = (Array.isArray(area) ? area : [area]).filter((a) => AREA_MUST[a]).slice(0, AREA_SPOTS.length);
  const at = new Map(areas.map((a, i) => [AREA_SPOTS[i], a]));
  const slots = MUST.map(([name, ids]) => {
    const a = at.get(name);
    const ar = a && areaSlot(a, month);
    return ar ? [ar.name, ar.ids, ar.all, month, a] : [name, ids, ids];
  });
  // 지역 칸을 먼저 골라요 (공통 칸이 지역 대화를 먼저 가져가지 않게)
  const order = slots.map((x, i) => i).sort((i, j) => (slots[j][4] ? 1 : 0) - (slots[i][4] ? 1 : 0));
  const picked = [];
  for (const i of order) {
    const [name, ids, all, m, a] = slots[i];
    const p = pickSlot(ids, level, done, used, m, all);
    if (!p) continue;
    used.add(p.talk.id);
    picked[i] = { name, ...p, ...(a ? { area: a } : {}) };
  }
  // 지역 칸은 맨 뒤에 가는 순서대로 (한 곳이면 예전처럼 "구경" 자리)
  for (const x of picked) if (x && (!x.area || areas.length < 2)) out.push(x);
  if (areas.length > 1) for (const a of areas) { const x = picked.find((p) => p?.area === a); if (x) out.push(x); }
  return out;
}

/** tripState() 결과로 꼭 만날 곳 (가는 곳 모두) */
export const tripMust = (t, level, plays) => (t ? mustPlaces(t.areas.length ? t.areas : t.area, level, plays, t.month) : []);

// ---------- 여행 다녀와서 "써 본 말" (concept 11-91) ----------
export const MEMO_FROM = 2; // 여행 3일째부터 물어봐요
export const MEMO_UNTIL = 14; // 출발하고 14일 뒤에는 저절로 사라져요 (고르기는 안 해도 돼요)
export const MEMO_KEEP = 5; // 기념판은 최근 여행 5번까지

/** 써 본 말을 물어볼 때인지: { date, area, days } 또는 null (이미 골랐거나 넘어갔으면 null) */
export function memoAsk(trip, memos, today = localDay()) {
  if (!trip || !isDay(trip.date)) return null;
  const days = dayNum(trip.date) - dayNum(today);
  if (days > -MEMO_FROM || days < -MEMO_UNTIL) return null;
  if ((memos || []).some((m) => m.date === trip.date)) return null;
  const legs = tripLegs(trip);
  const area = AREA_NAME[trip.area] ? trip.area : '';
  return { date: trip.date, area, areas: legs ? [...new Set(legs.map((l) => l.area))] : area ? [area] : [], days, month: Number(trip.date.slice(5, 7)) };
}

const longEnough = (ja) => ja.replace(/[、。！？!?…\s]/g, '').length >= 4;

/**
 * 고를 말: 꼭 만날 곳마다 내 대답(써 본 말) · 상대 말(못 알아들은 말). area는 하나 또는 여럿
 * 끝낸 곳은 2개씩, 아직 안 한 곳은 1개씩
 */
export function memoChoices(area, level, plays, month) {
  return mustPlaces(area, level, plays, month).map(({ name, talk, done }) => {
    const n = done ? 2 : 1;
    const seenTurn = new Set();
    const said = talkPhrases(talk).filter((p) => longEnough(p.ja) && !seenTurn.has(p.turn) && seenTurn.add(p.turn)).slice(0, n);
    const heard = talk.steps
      .filter((s) => s.type === 'them' && !s.when)
      .slice(0, n)
      .map((s) => ({ key: `${talk.id}:${s.idx}`, talkId: talk.id, ko: s.line.ko, ja: s.line.ja, mean: s.line.mean, words: s.keys }));
    return { name, talk, done, said, heard };
  });
}

/** 기념판에 남길 것 (최근 것이 앞, MEMO_KEEP개까지) */
export function addMemo(memos, memo) {
  return [memo, ...(memos || []).filter((m) => m.date !== memo.date)].slice(0, MEMO_KEEP);
}

/** 기념판: 장소마다 써 본 말이 있었는지 */
export function memoBoard(memo) {
  const used = memo.used || [];
  return (memo.places || []).map(talkById).filter(Boolean).map((talk) => ({ talk, used: used.some((k) => k.startsWith(talk.id + ':')) }));
}
