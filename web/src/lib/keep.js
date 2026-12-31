// 탑 지키기 (concept 11-147): 휴대폰에만 있던 것을 서버에도 두고, 두 휴대폰에서 따로 바뀌었으면 합쳐요
//  - 무엇을 보내는지는 여기 적힌 것이 전부예요. 내 이름 · 옆 사람 이름 · 고른 목소리 · 알림 · 로그인은 보내지 않아요
//  - 합치기는 셋을 견줘요: 지난번에 같이 저장한 것(base) · 이 휴대폰(mine) · 서버(theirs)
//    한쪽만 바뀌었으면 바뀐 쪽, 둘 다 바뀌었으면 아래 규칙. base가 없으면(처음) 아무것도 안 한 상태(기본값)를 base로 써요
// 여기는 규칙만. 저장하고 보내는 일은 lib/keepSync.js

/** 값 하나씩 */
export const KEEP_FIELDS = ['level', 'seenIntro', 'seenTour', 'seenGame', 'introDay', 'levelCheckOffer', 'seenHelp', 'trip', 'ear', 'today10', 'dayTrip', 'ride', 'dayDone', 'lastDrill', 'levelChecks', 'tripMemos', 'heard', 'whenEar', 'endEar', 'voices', 'thenNow', 'comeback', 'night'];
/** 보내지 않는 설정: 휴대폰마다 달라요 */
export const KEEP_NOT_SETTINGS = ['voice', 'push'];
/** 로그아웃하면 이 휴대폰에서 비우는 것 (다음에 로그인하면 계정에서 다시 와요) */
export const KEEP_MINE = ['trip', 'ear', 'today10', 'dayTrip', 'ride', 'dayDone', 'lastDrill', 'levelChecks', 'tripMemos', 'heard', 'whenEar', 'endEar', 'voices', 'thenNow', 'comeback', 'night', 'levelCheckOffer'];
export const KEEP_MINE_SETTINGS = ['intro', 'chNick'];
const HEARD_KEEP = 60;
const THEN_KEEP = 30; // lib/then.js와 같게

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
/** 속까지 같은지 (없는 칸과 undefined는 같아요) */
export function same(a, b) {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return (a ?? null) === (b ?? null);
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every((k) => same(a[k], b[k]));
}

/** 휴대폰 상태에서 서버에 둘 것만 뽑기 */
export function pickKeep(state) {
  const out = {};
  for (const k of KEEP_FIELDS) if (state[k] !== undefined) out[k] = state[k];
  const s = {};
  for (const [k, v] of Object.entries(state.settings || {})) if (!KEEP_NOT_SETTINGS.includes(k) && v !== undefined) s[k] = v;
  out.settings = s;
  return out;
}

/** 아직 아무것도 안 한 사람(소개만 본 사람)은 서버에 줄을 만들지 않아요 */
export function worthKeeping(data, defs) {
  return !same({ ...data, seenIntro: 0, seenTour: 0, introDay: 0 }, { ...defs, seenIntro: 0, seenTour: 0, introDay: 0 });
}

// ---- 둘 다 바뀌었을 때의 규칙 (m = 이 휴대폰, t = 서버, b = 지난번) ----
const later = (key) => (m, t) => (String(t?.[key] || '') > String(m?.[key] || '') ? t : m);
const either = (m, t) => !!(m || t);
const both = (m, t) => (m === false || t === false ? false : m);
const STEP = { talk: 0, words: 1, drill: 2, done: 3 };
const courseRule = (m, t) => {
  if (!m || !t || m.day !== t.day) return later('day')(m, t);
  return (STEP[t.step] ?? 0) > (STEP[m.step] ?? 0) ? t : m;
};
const dayTripRule = (m, t) => {
  if (!m || !t) return m || t;
  if (m.area === t.area && same(m.ids, t.ids)) return { ...m, done: [...new Set([...(m.done || []), ...(t.done || [])])].sort() };
  return later('day')(m, t);
};

/** 신칸센 긴 대화 (concept 11-149): 같은 번째 여행이면 끝낸 구간을 합치고, 아니면 더 많이 탄 쪽 */
const rideRule = (m, t) => {
  if (!m || !t) return m || t;
  if ((m.trips || 0) !== (t.trips || 0)) return (t.trips || 0) > (m.trips || 0) ? t : m;
  const last = later('day')(m, t);
  return { ...last, done: [...new Set([...(m.done || []), ...(t.done || [])])].sort(), mem: last.mem?.length ? last.mem : m.mem?.length ? m.mem : t.mem || [] };
};

/** 칸마다 따로 견주기 { 키: 값 }. 한쪽에서 지운 칸은 지워요 */
export function mergeMap(b, m, t, rule) {
  const B = isObj(b) ? b : {};
  const M = isObj(m) ? m : {};
  const T = isObj(t) ? t : {};
  const out = {};
  for (const k of new Set([...Object.keys(M), ...Object.keys(T)])) {
    const v = one(B[k], M[k], T[k], (x, y) => (x === undefined ? y : y === undefined ? x : rule(x, y, B[k])));
    if (v !== undefined && v !== null) out[k] = v;
  }
  return out;
}
/** 목록 합치기: key(칸)가 같으면 한 줄. 지난번에는 있었는데 한쪽에서 없어졌으면 지운 거예요 */
export function mergeList(b, m, t, key, rule, sort) {
  const by = (l) => new Map((Array.isArray(l) ? l : []).map((x) => [key(x), x]));
  const B = by(b);
  const M = by(m);
  const T = by(t);
  const out = [];
  for (const k of new Set([...M.keys(), ...T.keys()])) {
    const inM = M.has(k);
    const inT = T.has(k);
    if (inM && inT) out.push(one(B.get(k), M.get(k), T.get(k), rule));
    else if (!B.has(k)) out.push(inM ? M.get(k) : T.get(k));
    else if (inM && !same(M.get(k), B.get(k))) out.push(M.get(k)); // 저쪽에서 지웠지만 여기서 고쳤으면 남겨요
    else if (inT && !same(T.get(k), B.get(k))) out.push(T.get(k));
  }
  return sort ? out.map((x, i) => [x, i]).sort((p, q) => sort(p[0], q[0]) || p[1] - q[1]).map((p) => p[0]) : out;
}
/** 값 하나 견주기 */
function one(b, m, t, rule) {
  if (same(m, t)) return m;
  if (same(m, b)) return t;
  if (same(t, b)) return m;
  return rule(m, t, b);
}

const newer = (key) => (p, q) => (String(q[key] || '') > String(p[key] || '') ? 1 : String(q[key] || '') < String(p[key] || '') ? -1 : 0);
const heardKey = (x) => (x.ko ? 'k:' + x.ko : 'r:' + x.raw);
/** 말끝 귀 [놓친 수, 들은 수]: 두 휴대폰에서 더 들은 만큼 더해요 */
const countRule = (m, t, b) => [0, 1].map((i) => Math.max(0, (m?.[i] || 0) + (t?.[i] || 0) - (b?.[i] || 0)));

const RULES = {
  level: (b, m, t) => one(b, m, t, (x) => x),
  seenIntro: (b, m, t) => either(m, t),
  seenTour: (b, m, t) => either(m, t),
  seenGame: (b, m, t) => either(m, t),
  introDay: (b, m, t) => (String(t || '') > String(m || '') ? t : m),
  levelCheckOffer: (b, m, t) => both(m, t),
  seenHelp: (b, m, t) => ({ ...(isObj(t) ? t : {}), ...(isObj(m) ? m : {}) }),
  trip: (b, m, t) => one(b, m, t, (x, y) => (!x ? y : !y ? x : later('date')(x, y))),
  ear: (b, m, t) => one(b, m, t, (x) => x),
  today10: (b, m, t) => one(b, m, t, courseRule),
  dayTrip: (b, m, t) => one(b, m, t, dayTripRule),
  ride: (b, m, t) => one(b, m, t, rideRule),
  dayDone: (b, m, t) => mergeMap(b, m, t, (x, y) => (y > x ? y : x)),
  lastDrill: (b, m, t) => mergeMap(b, m, t, later('day')),
  levelChecks: (b, m, t) => mergeList(b, m, t, (x) => x.day + ':' + x.rec, (x) => x, (p, q) => -newer('day')(p, q)),
  tripMemos: (b, m, t) => mergeList(b, m, t, (x) => x.date, later('at'), newer('date')),
  heard: (b, m, t) => mergeList(b, m, t, heardKey, (x, y) => (x.rv === 'ok' ? x : y.rv === 'ok' ? { ...x, rv: 'ok' } : x), newer('day')).slice(0, HEARD_KEEP),
  voices: (b, m, t) => mergeMap(b, m, t, later('day')),
  comeback: (b, m, t) => later('day')(m, t),
  night: (b, m, t) => one(b, m, t, (x, y) => (!x ? y : !y ? x : x.day === y.day ? { ...x, done: !!(x.done || y.done) } : later('day')(x, y))),
  thenNow: (b, m, t) => mergeList(b, m, t, (x) => x.id + ':' + x.day, (x) => x, newer('day')).slice(0, THEN_KEEP),
  whenEar: (b, m, t) => orNull(mergeMap(b, m, t, (x) => x), m, t),
  endEar: (b, m, t) => orNull(mergeMap(b, m, t, countRule), m, t),
};
const orNull = (map, m, t) => (m || t ? map : null);

/** 세 쪽을 견줘 하나로. base가 없으면 defs(아무것도 안 한 상태)를 써요. 모르는 칸(더 새 판이 만든 것)은 그대로 둬요 */
export function mergeKeep(base, mine, theirs, defs) {
  const b = base || defs || {};
  const t = isObj(theirs) ? theirs : {};
  const out = { ...t };
  for (const k of KEEP_FIELDS) {
    const tv = t[k] === undefined ? (defs || {})[k] : t[k];
    out[k] = RULES[k](b[k], mine[k], tv);
  }
  const ds = defs?.settings || {};
  const s = {};
  for (const k of new Set([...Object.keys(ds), ...Object.keys(mine.settings || {}), ...Object.keys(t.settings || {})])) {
    if (KEEP_NOT_SETTINGS.includes(k)) continue;
    const at = (x) => (x?.settings && x.settings[k] !== undefined ? x.settings[k] : ds[k]);
    const v = one(at(b), at(mine), at(t), (x) => x);
    if (v !== undefined) s[k] = v;
  }
  out.settings = s;
  return out;
}

/** 합친 것을 휴대폰 상태로. 로그인한 사람의 레벨은 계정 것을 따라요 */
export function keepPatch(state, data, { member = false } = {}) {
  const patch = {};
  for (const k of KEEP_FIELDS) {
    if (k === 'level' && member) continue;
    if (data[k] !== undefined && !same(state[k], data[k])) patch[k] = data[k];
  }
  const s = { ...state.settings };
  let changed = false;
  for (const [k, v] of Object.entries(data.settings || {})) {
    if (KEEP_NOT_SETTINGS.includes(k) || same(s[k], v)) continue;
    s[k] = v;
    changed = true;
  }
  if (changed) patch.settings = s;
  return patch;
}

/** 로그아웃 · 탈퇴 · 다른 사람 로그인: 앞사람 것을 비운 상태 */
export function emptyMine(state, defs) {
  const patch = {};
  for (const k of KEEP_MINE) patch[k] = defs[k];
  const s = { ...state.settings };
  for (const k of KEEP_MINE_SETTINGS) delete s[k];
  return { ...patch, settings: s };
}

/** 옮기기 번호는 세 자리씩 띄워서 "482 913" */
export const codeText = (code) => String(code || '').replace(/\D/g, '').slice(0, 6).replace(/^(\d{3})(\d)/, '$1 $2');
export const codeDigits = (text) => String(text || '').replace(/\D/g, '').slice(0, 6);

/** 마지막 저장: "오늘 오후 8시 12분" · "어제 오전 9시 5분" · "12월 3일" (now · at: Date) */
export function savedText(at, now) {
  if (!at || Number.isNaN(at.getTime())) return '';
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(now) - midnight(at)) / 86400000);
  if (days > 1) return `${at.getMonth() + 1}월 ${at.getDate()}일`;
  const h = at.getHours();
  return `${days === 1 ? '어제' : '오늘'} ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시 ${at.getMinutes()}분`;
}
