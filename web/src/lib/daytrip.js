// 하루 여행 (시안 33 A, concept 11-144): 여행지의 하루를 아침 · 낮 · 저녁 · 밤 네 사람으로 보내요
//  - 만날 사람은 있는 대화에서: 그 도시 것 먼저, 내 레벨에 가까운 것, 안 해 본 것, 제철인 것
//  - 진행은 store.dayTrip { area, ids[4], done[자리 번호], day }. 하루에 다 안 해도 되고, 어느 자리부터 해도 돼요
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { talkById, SEASON_TALKS } from '../content/build.js';
import { TRIP_AREAS, areaShort } from './trip.js';

/** 자리 넷 [하늘 클래스, 이름] */
export const DAY_SLOTS = [['m', '아침'], ['d', '낮'], ['e', '저녁'], ['n', '밤']];
/** 고를 수 있는 도시 [열쇠, 짧은 이름] */
export const DAY_CITIES = TRIP_AREAS.filter(([k]) => k).map(([k]) => [k, areaShort(k)]);

/** 도시마다 아침 · 낮 · 저녁 · 밤에 만날 사람 후보 (앞이 먼저) */
const CITY = {
  tokyo: [['train', 'fvbag'], ['panda', 'kpop', 'seichi', 'arcade'], ['ramen', 'gyouretsu', 'yakiniku'], ['bar', 'tenbo', 'karaoke']],
  osaka: [['kissa'], ['takoline', 'osaka'], ['kushikatsu', 'okonomiyaki'], ['karaoke2', 'gonijikai', 'izakayaduo']],
  kansai: [['goasa', 'shukubo'], ['nara', 'photo', 'sado'], ['ryokanfufu', 'kidinn', 'yuushoku', 'ryokan'], ['telfront', 'onsen', 'sento']],
  fukuoka: [['konbini', 'minato'], ['dazaifu', 'michi', 'record'], ['motsunabe', 'ramen', 'ramenfufu'], ['yatai', 'goshuden', 'gonijikai']],
  hokkaido: [['asaichi', 'snowbus'], ['lavender', 'yukimatsuri', 'otaru', 'skirental', 'fvcar', 'yuki', 'skilift'], ['jingisukan'], ['hotelkey', 'onsen', 'kotatsu']],
  okinawa: [['makishi'], ['snorkel', 'shisa', 'beach'], ['okisoba'], ['minyo']],
};
/** 어느 도시에나 있을 법한 사람 */
const ANY = [
  ['konbini', 'cafe', 'busstop', 'platform', 'goasa'],
  ['photo', 'park', 'inu', 'cafe', 'fvshelf', 'catcafe', 'bijutsu', 'omiyage'],
  ['izakaya', 'udon', 'kankoku', 'sushi', 'izakaya2', 'tonari'],
  ['taxi', 'hotelkey', 'onsen', 'telfront', 'goshuden', 'sento'],
];
const FAR = 2; // 레벨 한 칸 차이
const COMMON = 3; // 그 도시 것이 아닐 때
const DONE = 9; // 벌써 해 본 대화

/** 하루에 만날 네 사람 (대화 넷). month 1~12, plays = 끝낸 대화 */
export function dayPlan(area, level, plays = [], month = 0) {
  const city = CITY[area];
  if (!city) return null;
  const done = new Set(plays.map((p) => p.talkId));
  const turn = DAY_CITIES.findIndex(([k]) => k === area);
  const used = new Set();
  return DAY_SLOTS.map((_, n) => {
    const any = ANY[n].map((_x, i) => ANY[n][(i + turn) % ANY[n].length]); // 도시마다 다른 사람부터
    const best = [...new Set([...city[n], ...any])]
      .filter((id) => !used.has(id) && !talkById(id).meet && (!month || !SEASON_TALKS[id] || SEASON_TALKS[id].includes(month)))
      .map((id, i) => {
        const t = talkById(id);
        const gap = t.level - level;
        return { t, i, cost: Math.abs(gap) * FAR + (gap > 0 ? 0.5 : 0) + (city[n].includes(id) ? 0 : COMMON) + (done.has(id) ? DONE : 0) - (SEASON_TALKS[id] && month ? 0.6 : 0) };
      })
      .sort((a, b) => a.cost - b.cost || a.i - b.i)[0].t;
    used.add(best.id);
    return best;
  });
}

export const newDay = (area, talks, day) => ({ area, ids: talks.map((t) => t.id), done: [], day });

/** 저장된 하루가 쓸 만하면 그대로, 아니면 null (대화가 없어졌거나 모양이 다르면) */
export function dayOf(d) {
  return d && CITY[d.area] && Array.isArray(d.ids) && d.ids.length === DAY_SLOTS.length && d.ids.every((id) => talkById(id)) && Array.isArray(d.done) ? d : null;
}
export const dayTitle = (area) => `${areaShort(area)}에서 하루`;
export const dayFull = (d) => d.done.length >= DAY_SLOTS.length;
/** 다음에 갈 자리 (아침부터 안 한 첫 자리). 다 했으면 -1 */
export const daySlot = (d) => DAY_SLOTS.findIndex((_, n) => !d.done.includes(n));

/** 대화를 끝냈을 때: 이 하루에 있는 대화면 그 자리를 채운 새 하루, 아니면 null */
export function fillDay(d0, talkId) {
  const d = dayOf(d0);
  const n = d ? d.ids.indexOf(talkId) : -1;
  return n < 0 || d.done.includes(n) ? null : { ...d, done: [...d.done, n].sort() };
}
/** 학습 탭 한 줄: "2/4 · 다음은 저녁" */
export function dayLine(d) {
  if (dayFull(d)) return '하루를 다 보냈어요';
  return `${d.done.length}/${DAY_SLOTS.length} · 다음은 ${DAY_SLOTS[daySlot(d)][1]}`;
}
