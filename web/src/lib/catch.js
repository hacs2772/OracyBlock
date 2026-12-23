// 들리면 탁 (concept 11-137): 잡을 단어 하나를 정하고, 상대 말이 흐르는 동안 그 단어가 들리는 순간 큰 브릭을 눌러요
// 한 판 10줄 중 3줄은 그 단어가 안 나와요 (안 누르면 맞음). 판정은 말이 끝난 뒤 그 줄의 길이로 단어 자리를 셈해서
// 어느 휴대폰에서나 같아요 (말소리 중간 알림은 휴대폰마다 달라서 쓰지 않아요)
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { GAME_TALKS, LEVEL_RATE, isReviewWord, sceneOf } from '../content/build.js';

export const CATCH_N = 10;
export const CATCH_ABSENT = 3;
/** 단어가 나오기 전 이만큼 먼저 눌러도 "딱 그때" (초) */
export const CATCH_EARLY = 0.35;
/** 단어가 끝나고 이만큼 안에 누르면 "딱 그때" (초, 듣고 누르는 데 걸리는 시간) */
export const CATCH_ON = 1.0;
/** 그 뒤 이만큼까지는 "조금 늦었어요" (잡은 걸로 쳐요) */
export const CATCH_LATE = 2.4;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const HANGUL = /[가-힣]/;
/** 한글 발음의 소리 길이: 글자 하나 = 한 박, 받침(っ · ん) = 한 박 더, "-" = 한 박, 쉼표 · 마침표 = 쉼 한 박 */
export function beats(s) {
  let n = 0;
  for (const ch of String(s || '')) {
    if (HANGUL.test(ch)) n += 1 + ((ch.charCodeAt(0) - 0xac00) % 28 ? 1 : 0);
    else if (ch === '-') n += 1;
    else if (/[,.!?、。！？]/.test(ch)) n += 1;
  }
  return n;
}

/** 줄 안에서 단어가 차지하는 자리 (0~1): { from, to }. 없으면 null */
export function wordSpan(ko, word) {
  const i = String(ko).indexOf(word);
  if (i < 0) return null;
  const all = beats(ko) || 1;
  const before = beats(ko.slice(0, i));
  return { from: before / all, to: (before + beats(word)) / all };
}

const kanaOf = (k) => String(k.say || k.key || '');
const forms = (k) => [...new Set([k.say, k.key, ...(k.variants || [])].filter(Boolean))];
const KANA = /^[ぁ-んァ-ヶー]{2,16}$/;

/** 쓸 수 있는 상대 말 [{ talk, level, step, ja, ko, mean, keys }] */
let LINES = null;
function lines() {
  if (LINES) return LINES;
  LINES = [];
  for (const t of GAME_TALKS) {
    if (t.day > 1 || t.ride) continue;
    for (const s of t.steps) {
      if (s.type !== 'them' || s.when || !s.line?.ko) continue;
      LINES.push({ talk: t.id, level: t.level, who: s.who, ja: s.line.ja, ko: s.line.ko, mean: s.line.mean, keys: s.keys || [] });
    }
  }
  return LINES;
}

/** 잡을 단어 후보: 핵심 단어 중 서로 다른 줄 7개 이상에 나오는 것 [{ kana, ko, mean, forms, n }] */
let WORDS = null;
export function catchWords() {
  if (WORDS) return WORDS;
  const by = new Map();
  for (const l of lines()) {
    for (const k of l.keys) {
      const kana = kanaOf(k);
      if (!KANA.test(kana) || !k.ko || !k.mean || beats(k.ko) < 2 || !isReviewWord({ say: kana })) continue;
      if (!l.ko.includes(k.ko)) continue;
      const w = by.get(kana) || { kana, ko: k.ko, mean: k.mean, forms: new Set(), lines: new Set() };
      forms(k).forEach((f) => w.forms.add(f));
      w.lines.add(l.ja);
      by.set(kana, w);
    }
  }
  WORDS = [...by.values()]
    .map((w) => ({ kana: w.kana, ko: w.ko, mean: w.mean, forms: [...w.forms], n: w.lines.size }))
    .filter((w) => w.n >= CATCH_N - CATCH_ABSENT)
    .sort((a, b) => b.n - a.n || a.kana.localeCompare(b.kana));
  return WORDS;
}

/** 이 줄에 단어가 나오나 (일본어 글자 · 한글 발음 둘 다 봐요) */
const hasWord = (l, w) => l.ko.includes(w.ko) || w.forms.some((f) => l.ja.includes(f));

/**
 * 한 판: 단어 하나 + 10줄 (단어가 나오는 줄 7 · 안 나오는 줄 3). 단어 줄은 되도록 서로 다른 대화에서,
 * 안 나오는 줄은 단어 줄과 같은 장소 묶음에서 (그 장소에서 들을 법한 말). maxLevel 위 대화는 모자랄 때만
 * word(가나)를 주면 그 단어로 (한 판 더)
 */
export function catchRound(day, n = 0, { maxLevel = 5, word = null } = {}) {
  const W = catchWords();
  if (!W.length) return null;
  const r = rng(`tak:${day}:${n}`);
  const pick = W[Math.floor(r() * W.length)];
  const w = (word && W.find((x) => x.kana === word)) || pick;
  const all = lines();
  const pickFrom = (pool, k) => {
    const easy = shuffleR(pool.filter((l) => l.level <= maxLevel), r);
    const hard = shuffleR(pool.filter((l) => l.level > maxLevel), r);
    const out = [];
    const talks = new Set();
    for (const pass of [0, 1]) {
      for (const l of [...easy, ...hard]) {
        if (out.length >= k) break;
        if (out.some((o) => o.ja === l.ja) || (pass === 0 && talks.has(l.talk))) continue;
        out.push(l);
        talks.add(l.talk);
      }
    }
    return out;
  };
  const withW = all.filter((l) => l.ko.includes(w.ko));
  const yes = pickFrom(withW, CATCH_N - CATCH_ABSENT);
  const scenes = new Set(yes.map((l) => sceneOf(l.talk)).filter(Boolean));
  const without = all.filter((l) => !hasWord(l, w) && !yes.some((y) => y.ja === l.ja));
  const near = without.filter((l) => scenes.has(sceneOf(l.talk)));
  const no = pickFrom(near.length >= CATCH_ABSENT ? near : without, CATCH_ABSENT);
  const qs = shuffleR([...yes.map((l) => ({ ...l, has: true })), ...no.map((l) => ({ ...l, has: false }))], r)
    .map((l) => ({ ...l, say: l.ja, rate: LEVEL_RATE[l.level] || 1, span: l.has ? wordSpan(l.ko, w.ko) : null }));
  return { word: w, qs };
}

/**
 * 판정: start · end = 말이 시작 · 끝난 때(초), tap = 누른 때(초, 안 눌렀으면 null)
 * 단어 줄: ok(딱 그때) · late(조금 늦게, 잡은 걸로) · early(너무 일찍) · miss(안 누름)
 * 안 나온 줄: quiet(안 누름, 맞음) · wrong(눌렀어요)
 */
export function catchJudge(q, start, end, tap) {
  if (!q.has) return tap == null ? 'quiet' : 'wrong';
  if (tap == null) return 'miss';
  const d = Math.max(0.3, end - start);
  const from = start + q.span.from * d;
  const to = start + q.span.to * d;
  if (tap < from - CATCH_EARLY) return 'early';
  if (tap <= to + CATCH_ON) return 'ok';
  if (tap <= to + CATCH_LATE) return 'late';
  return 'miss';
}
/** 잡은 걸로 치는 판정 */
export const caught = (v) => v === 'ok' || v === 'late' || v === 'quiet';

/** 누른 자리 (0~1, 막대에 빨간 줄로). 말 밖이면 끝에 붙여요 */
export const tapAt = (start, end, tap) => (tap == null ? null : Math.max(0, Math.min(1, (tap - start) / Math.max(0.3, end - start))));

/** 소리가 안 날 때 말 길이 어림 (초): 한 박 0.14초를 빠르기로 나눠요 */
export const guessDur = (q) => Math.max(1.2, (beats(q.ko) * 0.14) / (q.rate || 1));

/** 복습 단어 (놓친 판이 있을 때 잡을 단어 하나) */
export const catchWordsOut = (word, marks) => (marks.some((m) => m === 'miss' || m === 'early' || m === 'wrong') ? [{ key: 'tak:' + word.kana, ko: word.ko, mean: word.mean, say: word.kana }] : []);
