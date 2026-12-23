// 만난 사람이 보낸 음성 메시지 (시안 37 C, concept 11-148): 이틀에 하나, 끝낸 대화의 상대가 남겨요
//  - 안 들어도 사라지지 않아요. 대신 쌓이지도 않아요 (한 번에 하나만, 듣고 대답하면 이틀 뒤에 다음 것)
//  - 무슨 얘기였는지 5지선다 → 핵심 단어 → 대답 5지선다(발음만) → 돌아오는 말
//  - 들은 기록은 store.voices { 메시지 id: { day, r: 고른 대답, miss: 1 놓침 } } (서버에도 똑같이, lib/keep.js)
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { VOICEMAILS, SHORT } from '../content/voicemail.js';
import { talkById } from '../content/build.js';
import { localDay } from './day.js';

/** 듣고 나서 다음 메시지가 올 때까지 */
export const VOICE_GAP = 2;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const addDays = (day, n) => { const d = new Date(day + 'T00:00:00'); d.setDate(d.getDate() + n); return localDay(d); };

const BY_ID = new Map(VOICEMAILS.map((m) => [m.id, m]));
export const voiceById = (id) => BY_ID.get(id) || null;

/** 짧은 대답 한 줄 { ja, ko, mean }. x: SHORT 키 또는 [일본어, 한글, 뜻] */
const say = (m, x) => { const [ja, ko, mean] = Array.isArray(x) ? x : SHORT[x][m.casual ? 0 : 1]; return { ja, ko, mean }; };
/** 이 메시지에 할 수 있는 대답 둘 */
export const voiceReplies = (m) => m.ok.map((x) => say(m, x));

/** 몇 초짜리인지 (한글 발음 글자 수로 어림) */
export const voiceSecs = (m) => Math.round(m.lines.reduce((n, l) => n + l[1].replace(/[^가-힣-]/g, '').length, 0) / 5.5 + 1.5);

/** 처음 만난 자리: "게스트하우스에서" 처럼 (사흘 이야기 날짜 · "두 번째"는 뺌) */
export const voicePlace = (m) => talkById(m.talk).place.replace(/ (첫날|둘째 날|셋째 날)$/, '').split(',')[0];

/**
 * 지금 와 있는 메시지 하나 (없으면 null). plays: 끝낸 대화 기록(day), heard: store.voices, today: 'YYYY-MM-DD'
 * 끝낸 다음 날부터, 먼저 만난 사람부터. 한 사람의 두 번째 메시지는 다른 사람들 첫 메시지 다음에
 */
export function nextVoice(plays, heard, today) {
  const H = heard || {};
  const last = Object.values(H).reduce((d, h) => (h.day > d ? h.day : d), '');
  if (last && addDays(last, VOICE_GAP) > today) return null;
  const first = new Map();
  for (const p of plays || []) if (p.day && (!first.has(p.talkId) || p.day < first.get(p.talkId))) first.set(p.talkId, p.day);
  const month = Number(today.slice(5, 7));
  const nth = new Map();
  const list = VOICEMAILS.map((m, i) => { const n = nth.get(m.talk) || 0; nth.set(m.talk, n + 1); return { m, i, n, met: first.get(m.talk) }; })
    .filter((x) => x.met && x.met < today && !H[x.m.id] && (!x.m.months || x.m.months.includes(month)));
  list.sort((a, b) => a.n - b.n || (a.met < b.met ? -1 : a.met > b.met ? 1 : a.i - b.i));
  return list[0]?.m || null;
}

/** 문제 둘: { about: { options, answer }, reply: { options: [{ ja, ko, mean, ok }] } }. 맞는 대답은 Lv1~2 대화면 둘, Lv3부터 하나 */
export function voiceQuestion(m) {
  const far = VOICEMAILS.filter((x) => x.id !== m.id && x.talk !== m.talk && !x.cat.some((c) => m.cat.includes(c)));
  const wrong = [];
  for (const x of shuffleR(far, rng('va:' + m.id))) if (wrong.length < 4 && !wrong.some((w) => w.cat.some((c) => x.cat.includes(c)))) wrong.push(x);
  const oks = voiceReplies(m).map((x, r) => ({ ...x, ok: true, r }));
  const rights = talkById(m.talk).level <= 2 ? oks : [shuffleR(oks, rng('vo:' + m.id))[0]];
  const bads = shuffleR(m.no, rng('vn:' + m.id)).slice(0, 5 - rights.length).map((k) => ({ ...say(m, k), ok: false }));
  return {
    about: { options: shuffleR([m.about, ...wrong.map((x) => x.about)], rng('vq:' + m.id)), answer: m.about },
    reply: { options: shuffleR([...rights, ...bads], rng('vr:' + m.id)) },
  };
}

/** 놓친 메시지의 핵심 단어 (오늘 복습에) */
export const voiceWords = (m) => m.keys.map(([, kana, ko, mean]) => ({ key: 'vce:' + kana, ko, mean, say: kana }));

/** 이 사람과 주고받은 음성 (최근 것부터) [{ m, day, reply }] */
export function voicesWith(talkIds, heard) {
  return VOICEMAILS.filter((m) => talkIds.includes(m.talk) && heard?.[m.id])
    .map((m) => ({ m, day: heard[m.id].day, reply: voiceReplies(m)[heard[m.id].r] || voiceReplies(m)[0] }))
    .sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
}
