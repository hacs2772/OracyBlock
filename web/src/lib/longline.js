// 긴 말 잡기 (시안 32 C, concept 11-143): 상대가 길게 말해도 단어 둘만 건지면 무슨 얘기인지 알아요
// 긴 말을 듣고(글자는 고른 다음에) 단어 브릭 다섯 중 들린 둘을 골라요. 하나만 맞으면 남은 단어가 나오는 토막만 다시 들려줘요
// 문제는 대화의 상대 말에서 (새 대사 없음). 서버 연습 'lng'
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { GAME_TALKS, LEVEL_RATE, isReviewWord, sceneOf } from '../content/build.js';
import { beats } from './catch.js';

export const LONG_N = 10;
export const LONG_OPTS = 5;
/** 긴 말: 한글 발음 소리 길이(박)가 이만큼 넘는 말 */
export const LONG_BEATS = 20;

const KANA = /^[ぁ-んァ-ヶー]{2,16}$/;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 소리 견주기용: 빈칸 · 긴 소리 · 된소리 차이를 없애요 (캇따 = 카타) */
const TENSE = { 1: 0, 4: 3, 8: 7, 10: 9, 13: 12, 15: 0, 16: 3, 17: 7, 14: 12 }; // ㄲㅋ→ㄱ ㄸㅌ→ㄷ ㅃㅍ→ㅂ ㅆ→ㅅ ㅉㅊ→ㅈ
export function plainSound(s) {
  let out = '';
  for (const ch of String(s || '')) {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) continue;
    const cho = Math.floor(c / 588);
    out += String.fromCharCode(0xac00 + (TENSE[cho] ?? cho) * 588 + Math.floor((c % 588) / 28) * 28);
  }
  return out;
}
/** 한 글자만 다르거나 하나가 다른 하나 안에 들어 있으면 닮은 소리 (보기에 같이 넣지 않아요) */
export function soundsNear(a, b) {
  const x = plainSound(a), y = plainSound(b);
  if (!x || !y || x.includes(y) || y.includes(x)) return true;
  if (x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) d++;
  return d <= 1 && x.length > 1;
}

const forms = (k) => [...new Set([k.say, ...(k.variants || []), k.key].filter(Boolean))];
/** 그 단어를 문제로 쓸 수 있는지 (가나 · 한 박 넘음 · 조사 아님 · 말 속에 그대로 있음) */
const usable = (k, l) => KANA.test(k.say || '') && k.ko && k.mean && beats(k.ko) >= 2 && isReviewWord(k) && l.ko.includes(k.ko) && forms(k).some((f) => l.ja.includes(f));

/** 긴 상대 말 전부 [{ talk, level, who, ja, ko, mean, words: [{ kana, ko, mean, forms }] }] (처음 한 번만 계산) */
let LINES = null;
export function longLines() {
  if (LINES) return LINES;
  LINES = [];
  const seen = new Set();
  for (const t of GAME_TALKS) {
    if (t.day > 1 || t.ride) continue;
    for (const s of t.steps) {
      if (s.type !== 'them') continue;
      for (const l of [s.line, ...s.alts.map((a) => ({ ...a, mean: a.mean || s.line.mean }))]) {
        if (!l.ko || !l.mean || seen.has(l.ja) || beats(l.ko) < LONG_BEATS) continue;
        const words = [];
        for (const k of l.keys || []) {
          if (!usable(k, l) || words.some((w) => soundsNear(w.ko, k.ko) || w.mean === k.mean)) continue;
          words.push({ kana: k.say, ko: k.ko, mean: k.mean, forms: forms(k) });
        }
        if (words.length < 2) continue;
        seen.add(l.ja);
        LINES.push({ talk: t.id, level: t.level, who: s.who, ja: l.ja, ko: l.ko, mean: l.mean, words });
      }
    }
  }
  return LINES;
}

/** 말을 쉼표 · 마침표에서 끊은 토막 중 그 단어가 나오는 것 (없으면 말 전체) */
export function pieceWith(ja, word) {
  const raw = String(ja).match(/[^、。！？!?]+[、。！？!?]*/g) || [ja];
  const parts = [];
  for (const p of raw) { // 너무 짧은 토막("残高、")은 뒤 토막과 붙여요
    if (parts.length && parts[parts.length - 1].length < 6) parts[parts.length - 1] += p;
    else parts.push(p);
  }
  return parts.find((p) => word.forms.some((f) => p.includes(f))) || ja;
}

/** 말 속 단어 자리를 나눠요: [{ t: 글자, on: 단어 번호(-1이면 보통 글자) }] */
export function markWords(ko, words) {
  const at = words.map((w, n) => ({ n, from: ko.indexOf(w.ko), len: w.ko.length })).filter((x) => x.from >= 0).sort((a, b) => a.from - b.from);
  const out = [];
  let i = 0;
  for (const x of at) {
    if (x.from < i) continue;
    if (x.from > i) out.push({ t: ko.slice(i, x.from), on: -1 });
    out.push({ t: ko.slice(x.from, x.from + x.len), on: x.n });
    i = x.from + x.len;
  }
  if (i < ko.length) out.push({ t: ko.slice(i), on: -1 });
  return out;
}

/** 문제 하나: 건질 단어 둘 + 틀린 단어 셋 (같은 장소 묶음에서, 그 말에 없고 소리도 뜻도 안 닮은 것) */
export function longQuestion(l, seed) {
  const r = rng('lq:' + seed);
  const answer = shuffleR(l.words, r).slice(0, 2).sort((a, b) => l.ko.indexOf(a.ko) - l.ko.indexOf(b.ko));
  const scene = sceneOf(l.talk);
  const inLine = plainSound(l.ko);
  const wrong = [];
  const all = longLines();
  for (const tier of [(x) => x.talk !== l.talk && scene && sceneOf(x.talk) === scene, () => true]) {
    for (const w of shuffleR(all.filter(tier).flatMap((x) => x.words), r)) {
      if (wrong.length >= LONG_OPTS - 2) break;
      if (inLine.includes(plainSound(w.ko)) || w.forms.some((f) => l.ja.includes(f))) continue;
      if ([...l.words, ...wrong].some((x) => x.mean === w.mean || soundsNear(x.ko, w.ko))) continue;
      wrong.push(w);
    }
  }
  return {
    talk: l.talk, who: l.who, ja: l.ja, ko: l.ko, mean: l.mean, rate: LEVEL_RATE[l.level] || 1,
    answer, options: shuffleR([...answer, ...wrong], r),
  };
}

/** 한 판 10문제: 내 레벨 이하 대화에서, 한 대화에 하나씩 (모자라면 한 대화에서 더 · 윗 레벨에서) */
export function longRound(day, n = 0, { level = 1, prefer = [] } = {}) {
  const r = rng(`lng:${day}:${n}`);
  const all = longLines();
  const pick = all.filter((l) => prefer.includes(l.ja)).slice(0, LONG_N);
  const talks = new Set(pick.map((l) => l.talk));
  const mine = shuffleR(all.filter((l) => l.level <= level), r);
  const up = shuffleR(all.filter((l) => l.level > level), r).sort((a, b) => a.level - b.level);
  for (const [list, once] of [[mine, true], [mine, false], [up, true]]) {
    for (const l of list) {
      if (pick.length >= LONG_N) break;
      if (pick.includes(l) || (once && talks.has(l.talk))) continue;
      pick.push(l);
      talks.add(l.talk);
    }
  }
  return pick.map((l) => longQuestion(l, `${day}:${n}:${l.ja}`));
}

/**
 * 고른 둘 보기: tried = 앞에서 이미 튕긴 적이 있는지
 * 반환 { got: 맞은 단어들(가나), bad: 틀린 단어들(가나), left: 아직 못 건진 단어 }
 */
export function longJudge(q, picked) {
  const ans = q.answer.map((w) => w.kana);
  return { got: picked.filter((k) => ans.includes(k)), bad: picked.filter((k) => !ans.includes(k)), left: q.answer.filter((w) => !picked.includes(w.kana)) };
}

/** 처음에 건지지 못한 단어 → 복습 (caught: 문제마다 처음에 건진 가나들) */
export function longMissed(qs, caught) {
  const out = new Map();
  qs.forEach((q, i) => q.answer.forEach((w) => { if (!(caught[i] || []).includes(w.kana)) out.set(w.kana, { key: 'lng:' + w.kana, ko: w.ko, mean: w.mean, say: w.kana }); }));
  return [...out.values()];
}
