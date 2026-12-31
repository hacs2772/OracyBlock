// 만난 사람 (시안 32 A, concept 11-143): 끝낸 대화의 상대를 한 줄씩. 같은 사람(사흘 이야기 · 같은 곳 같은 이름)은 한 줄로 묶어요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { talkById, isReviewWord } from '../content/build.js';
import { SAID } from '../content/said.js';
import { latestByTalk, meetPlan, dueMeets } from './progress.js';
import { arcState, MEETS, meetState } from './arcs.js';

export const personKey = (t0) => {
  const t = t0.meet ? talkById(t0.meet) || t0 : t0; // 두 번째 만남은 첫 만남과 한 줄로 (concept 11-145)
  if (t.ride) return 'ride'; // 신칸센 세 구간은 한 사람 (concept 11-149)
  return t.arc ? 'arc:' + t.arc : t.place + '|' + t.partner;
};
export const saidOf = (talkId) => SAID[talkId] || '';

/**
 * 만난 사람 목록 (plays: 서버 /progress의 끝낸 대화, 최근 것이 앞)
 * [{ key, talk: 가장 최근에 만난 대화, talks: 이 사람과 끝낸 대화들(오래된 것부터), said, day: 마지막으로 만난 날,
 *    due: 오늘 다시 만날 날인지, next: { talk, again } 다시 만나기를 누르면 갈 대화 }]
 * 오늘 다시 만날 사람이 앞, 그다음은 최근에 만난 순서
 */
export function metPeople(plays, today) {
  const plan = meetPlan(plays);
  const dueIds = new Map(dueMeets(plays, today).map((m, i) => [m.talk.id, i]));
  const map = new Map();
  for (const [id, p] of latestByTalk(plays)) { // 최근 것부터
    const t = talkById(id);
    if (!t) continue;
    const k = personKey(t);
    const g = map.get(k);
    if (g) g.talks.unshift(t);
    else map.set(k, { key: k, talk: t, talks: [t], day: p.day || '' });
  }
  return [...map.values()].map((g) => {
    if (g.talk.arc) { g.talks.sort((a, b) => a.day - b.day); g.talk = g.talks[g.talks.length - 1]; }
    if (g.talk.ride) { g.talks.sort((a, b) => a.ride - b.ride); g.talk = g.talks[g.talks.length - 1]; }
    // 또 만났네요: 첫 만남이 앞, 열렸고 아직 안 했으면 다음은 두 번째 만남
    if (g.talks.some((t) => t.meet)) { g.talks.sort((a, b) => !!a.meet - !!b.meet); g.talk = g.talks[g.talks.length - 1]; }
    const mt = g.talks.map((t) => MEETS.get(t.id)).find(Boolean);
    const ms = mt ? meetState(mt, plays, today) : null;
    const second = ms && ms.open && !ms.done ? mt : null;
    const arc = g.talk.arc ? arcState(g.talk.arc, plays, today) : null;
    const dueTalk = g.talks.filter((t) => dueIds.has(t.id)).sort((a, b) => dueIds.get(a.id) - dueIds.get(b.id))[0];
    const go = arc?.next || second || dueTalk || g.talk;
    const due = !!(dueTalk || arc?.next || second);
    return { ...g, said: saidOf(g.talk.id), due, order: dueTalk ? dueIds.get(dueTalk.id) : -1, next: { talk: go, again: arc?.next || second ? 0 : (plan.get(go.id)?.meets || 0) + 1 } };
  }).sort((a, b) => b.due - a.due || (a.due ? a.order - b.order : 0) || (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
}

/** 그 사람이 한 말 셋 (가지 대사 빼고, 단어가 많은 말부터 골라 나온 차례대로) [{ ja, ko, mean, who }] */
export function threeLines(talk) {
  const all = talk.steps.map((s, i) => ({ s, i })).filter((x) => x.s.type === 'them' && !x.s.when);
  return all.sort((a, b) => (b.s.keys || b.s.line.keys || []).length - (a.s.keys || a.s.line.keys || []).length || b.s.line.ko.length - a.s.line.ko.length || a.i - b.i)
    .slice(0, 3).sort((a, b) => a.i - b.i)
    .map(({ s }) => ({ ja: s.line.ja, ko: s.line.ko, mean: s.line.mean, who: s.who || 1 }));
}

/** 그 사람에게 들은 단어 넷: 한 말 셋에 나온 핵심 단어부터 (concept 11-159) */
export function heardWords(talk) {
  const keys = talk.steps.filter((s) => s.type === 'them' && !s.when).map((s) => ({ s, k: s.line.keys }));
  const three = new Set(threeLines(talk).map((l) => l.ja));
  const map = new Map();
  for (const { k } of [...keys.filter((x) => three.has(x.s.line.ja)), ...keys]) for (const w of k) if (isReviewWord(w) && !map.has(w.key)) map.set(w.key, w);
  return [...map.values()].slice(0, 4);
}

/** 시작 창 "지난번에": 전에 끝낸 대화면 { said, day }, 아니면 null */
export function lastTime(talkId, plays) {
  const p = latestByTalk(plays).get(talkId);
  return p && saidOf(talkId) ? { said: saidOf(talkId), day: p.day || '' } : null;
}
