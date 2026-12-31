// 자기 전 5분 (시안 49 C, concept 11-161): 불 끄고 누워서 듣기만. 오늘 만난 사람들 말이 천천히 나오고, 점점 느리고 작아지다가 저절로 끝나요
// 한 줄 = 상대 말 → 쉼 → 뜻 → 쉼. 튕김도 점수도 없고, 다음 날 아침 홈에서 하나만 살짝 물어봐요
// "소리로 듣기"(listen.js)는 공부하듯 이어 듣는 것, 이건 잠들 때까지. 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { talkById, wordChoices } from '../content/build.js';
import { listenLines } from './listen.js';
import { latestByTalk } from './progress.js';
import { thenQuestions } from './then.js';

/** 고르는 것 셋 (설정 nightWhat · nightMin · nightBg에 남아서 다음부터는 바로 시작) */
export const NIGHT_WHAT = [['met', '오늘 만난 사람'], ['miss', '놓친 단어']];
export const NIGHT_MIN = [5, 10, 15];
export const NIGHT_BG = [['brick', '브릭 소리'], ['rain', '빗소리'], ['none', '없이']];

export const NIGHT_FROM = 21; // 밤 9시부터 홈 "오늘 더"에 한 줄
export const NIGHT_TO = 4; // 새벽 4시 전까지는 아직 어젯밤

const shift = (day, n) => new Date(new Date(day + 'T00:00:00Z').getTime() + n * 864e5).toISOString().slice(0, 10);
export const isNight = (hour) => hour >= NIGHT_FROM || hour < NIGHT_TO;
/** 이 밤이 며칠 밤인지 (자정이 넘어도 어제 밤) */
export const nightDay = (day, hour) => (hour < NIGHT_TO ? shift(day, -1) : day);

export const FEW = 3; // 오늘 만난 사람이 없으면 요즘 만난 세 사람

/** 들을 대화: 그날 끝낸 것. 없으면 가장 최근에 끝낸 셋 { talks, today: 오늘 만난 사람인지 } */
export function nightTalks(plays, day) {
  const last = [...latestByTalk(plays || []).values()].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
  const now = last.filter((p) => p.day >= day);
  const talks = (now.length ? now : last.slice(0, FEW)).map((p) => talkById(p.talkId)).filter(Boolean);
  return { talks, today: now.length > 0 };
}

/** 사람 말 → 들을 줄 [{ talk, i, who, ja, ko, mean }]. 여러 사람이면 번갈아: 첫 사람 첫 줄 · 둘째 사람 첫 줄 … (한국말을 물어보는 줄은 빼요) */
export function nightLines(talks) {
  const per = talks.map((t) => listenLines(t).filter((l) => !t.steps[l.turn]?.kr).map((l) => ({ talk: t.id, i: l.turn, who: l.who, ja: l.them.ja, ko: l.them.ko, mean: l.them.mean })));
  const out = [];
  for (let k = 0; per.some((p) => p[k]); k++) for (const p of per) if (p[k]) out.push(p[k]);
  return out;
}
/** 놓친 단어 → 들을 줄. 많이 놓친 것부터 스무 개 */
export const nightWordLines = (words) => (words || []).filter((w) => w.missed > 0 && w.say).sort((a, b) => b.missed - a.missed || (a.key < b.key ? -1 : 1)).slice(0, 20).map((w) => ({ word: w.key, ja: w.say, ko: w.ko, mean: w.mean }));

/** n번째에 들을 줄: 끝까지 가면 처음부터 다시 */
export const nightAt = (lines, n) => lines[n % lines.length];

/**
 * 지금 얼마나 느리고 작게 (p = 0 시작 ~ 1 끝): { vol 말소리, bg 뒤에 까는 소리, rate 빠르기, pause 말 뒤 쉼, gap 다음 말까지 쉼 (ms) }
 * 앞 사분의 일은 그대로, 그다음부터 천천히 줄어요. 끝에도 완전히 없어지지는 않게
 */
export function nightPace(p) {
  const x = Math.max(0, Math.min(1, (p - 0.25) / 0.75));
  return { vol: 1 - 0.75 * x, bg: 1 - 0.85 * x, rate: 0.85 - 0.15 * x, pause: Math.round(2200 + 1300 * x), gap: Math.round(3000 + 4000 * x) };
}
/** 남은 시간 (분): 1분 아래는 0 */
export const nightLeft = (totalMs, usedMs) => Math.ceil(Math.max(0, totalMs - usedMs) / 60000);

/**
 * 다음 날 아침에 물어볼 말: 잠들기 전에 들었을 처음 여섯 줄 가운데 가장 짧은 것. { id, i } 또는 { word } 또는 null
 * 뜻 보기 다섯이 있는 줄만
 */
export function morningPick(heard) {
  const ok = heard.slice(0, 6).filter((l) => l.word || talkById(l.talk)?.steps[l.i]?.meanings?.length === 5);
  const best = [...ok].sort((a, b) => a.ko.length - b.ko.length)[0];
  if (!best) return null;
  return best.word ? { word: { key: best.word, say: best.ja, ko: best.ko, mean: best.mean } } : { id: best.talk, i: best.i };
}

/** 아침 문제: { ja, ko, mean, options, talk?, who? } 또는 null. night = { day, pick, done }. 다음 날 하루만 물어봐요 */
export function morningAsk(night, today, hour) {
  if (!night?.pick || night.done || hour < NIGHT_TO || shift(night.day, 1) !== today) return null;
  const { id, i, word } = night.pick;
  if (word) return { ja: word.say, ko: word.ko, mean: word.mean, options: wordChoices(word, night.day) };
  const s = talkById(id)?.steps[i];
  if (!s || s.meanings?.length !== 5) return null;
  const q = thenQuestions(id, [[i, 0, 0]], 'night:' + night.day)[0];
  return { ja: q.ja, ko: q.ko, mean: q.mean, options: q.options, talk: id, who: q.who };
}
