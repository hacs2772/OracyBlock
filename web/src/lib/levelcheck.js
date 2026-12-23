// 2분 듣고 내 레벨 찾기 (concept 11-137): Lv1부터 레벨마다 상대 말 두 줄을 그 레벨 빠르기로 듣고 뜻 고르기
// 한 레벨에서 둘 다 놓치면 거기서 멈추고, 그 아래 레벨을 권해요. 고르기는 한 번 (다시 고르기 없음), 브릭은 없어요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { GAME_TALKS, LEVEL_RATE, READY_LEVELS, SEASON_TALKS } from '../content/build.js';

/** 레벨마다 듣는 줄 수 */
export const LC_PER = 2;
/** 다시 재 보기를 권하는 날 수 */
export const LC_AGAIN_DAYS = 30;
/** 기록은 최근 몇 번까지 */
export const LC_KEEP = 6;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const month = (day) => Number(String(day).slice(5, 7)) || 0;

/** 문제로 쓸 수 있는 차례: 조건 없는 상대 말이고 뜻 보기가 다섯 */
const usable = (s) => s.type === 'them' && !s.when && s.line && s.line.mean && (s.meanings || []).length === 5;

/**
 * 한 판: 레벨마다 LC_PER줄 (서로 다른 대화에서). 아직 안 한 대화가 먼저, 철이 지난 계절 대화 · 사흘 이야기 뒷날은 빼요
 * done: 끝낸 대화 id 모음
 */
export function levelCheckRound(day, n = 0, { done = [] } = {}) {
  const r = rng(`lvc:${day}:${n}`);
  const did = new Set(done);
  const m = month(day);
  const inSeason = (t) => !SEASON_TALKS[t.id] || SEASON_TALKS[t.id].includes(m);
  const out = [];
  for (const lv of READY_LEVELS) {
    const talks = GAME_TALKS.filter((t) => t.level === lv && !t.opener && !(t.day > 1) && !t.ride && inSeason(t) && t.steps.some(usable));
    const order = [...shuffleR(talks.filter((t) => !did.has(t.id)), r), ...shuffleR(talks.filter((t) => did.has(t.id)), r)];
    for (const t of order.slice(0, LC_PER)) {
      // 첫 인사는 너무 쉬워서, 되도록 둘째 상대 말부터
      const steps = t.steps.filter(usable);
      const s = steps.length > 1 ? steps[1 + Math.floor(r() * (steps.length - 1))] : steps[0];
      out.push({
        level: lv, talk: t.id, place: t.place, who: s.who,
        ja: s.line.ja, ko: s.line.ko, mean: s.line.mean, say: s.line.ja, casual: s.casual,
        options: s.meanings, answer: s.line.mean,
        rate: LEVEL_RATE[lv] || 1,
      });
    }
  }
  return out;
}

/** 레벨마다 맞힌 수 [{ level, ok, asked }] (marks: 문제 순서대로 true/false) */
export function levelOks(qs, marks) {
  const by = new Map();
  marks.forEach((m, k) => {
    const lv = qs[k]?.level;
    if (!lv) return;
    const v = by.get(lv) || { level: lv, ok: 0, asked: 0 };
    v.asked += 1;
    if (m) v.ok += 1;
    by.set(lv, v);
  });
  return [...by.values()].sort((a, b) => a.level - b.level);
}

/** 한 레벨을 다 듣고 둘 다 놓쳤으면 멈춰요 (다음 문제 번호 k 앞에서 물어봐요) */
export function levelCheckStop(qs, marks) {
  const k = marks.length;
  if (k >= qs.length) return true;
  const last = qs[k - 1];
  if (!last || qs[k].level === last.level) return false;
  const oks = levelOks(qs, marks).find((v) => v.level === last.level);
  return !!oks && oks.asked >= LC_PER && oks.ok === 0;
}

/**
 * 결과: 둘 다 놓친 레벨(stop)의 바로 아래 레벨을 권해요. 끝까지 갔으면 마지막 레벨
 * { rec, stop } (stop: 멈춘 레벨, 없으면 null)
 */
export function levelVerdict(qs, marks) {
  const oks = levelOks(qs, marks);
  const miss = oks.find((v) => v.asked >= LC_PER && v.ok === 0);
  if (miss) return { rec: Math.max(1, miss.level - 1), stop: miss.level, oks };
  const top = oks.length ? oks[oks.length - 1].level : 1;
  return { rec: top, stop: null, oks };
}

const dayNum = (d) => Math.floor(Date.parse(String(d) + 'T00:00:00Z') / 86400000);

/** 저장한 기록에 이번 결과 더하기 (최근 LC_KEEP번) */
export const addCheck = (checks, day, rec) => [...(checks || []), { day, rec }].slice(-LC_KEEP);

/** 마지막으로 잰 기록 */
export const lastCheck = (checks) => ((checks || []).length ? checks[checks.length - 1] : null);

/** 마지막으로 잰 지 며칠 (잰 적 없으면 null) */
export function daysSinceCheck(checks, today) {
  const l = lastCheck(checks);
  return l ? dayNum(today) - dayNum(l.day) : null;
}

/** 홈에서 한 번 권할까: 대화를 하나 이상 끝냈고, 잰 적이 없고, 닫지 않았을 때 */
export const offerCheck = ({ checks, finished = 0, dismissed = false }) => finished >= 1 && !(checks || []).length && !dismissed;

/** 기록 칸 한 줄: 지난번과 이번 { now, before } (두 번 이상 쟀을 때만 before) */
export function checkTrend(checks) {
  const c = checks || [];
  if (!c.length) return null;
  const now = c[c.length - 1];
  const before = c.length > 1 ? c[c.length - 2] : null;
  return { now, before };
}
