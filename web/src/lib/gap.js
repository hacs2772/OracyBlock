// 빈칸 귀 (concept 11-121): 문장 속 단어 하나가 "삐-"로 가려져도 아는 말만 잡아서 뜻을 골라요
// 대화의 상대 말로 만들어요 (새 대사 없음). 끝낸 대화의 말을 먼저
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { GAME_TALKS, sceneOf, similar } from '../content/build.js';

export const GAP_ROUND = 10;
export const GAP_MARK = '○○';
/** 빈칸으로 쓰지 않는 말 (조사) */
const PARTICLE = new Set(['から', 'まで', 'で', 'に', 'は', 'が', 'を', 'の', 'と', 'も', 'へ', 'ね', 'よ', 'か']);
const KANA = /^[ぁ-んァ-ヶー]{1,16}$/;
const hangul = (s) => String(s).replace(/[^가-힣]/g, '').length;
const cleanMean = (m) => String(m).replace(/\s*\(.*?\)\s*/g, '').trim();

/**
 * 상대 말 하나에서 가릴 단어를 골라요 (없으면 null)
 * 조건: 일본어 · 한글 발음 · 뜻에 그 단어가 그대로 있고, 가린 뒤에도 발음 5자 · 뜻 5자 넘게 남아요 ("○○ 가요?"처럼 남는 게 없으면 안 써요)
 */
export function gapOf(line) {
  for (const k of line.keys || []) {
    if (PARTICLE.has(k.say) || !KANA.test(k.say)) continue;
    const v = (k.variants || [k.say]).find((x) => line.ja.includes(x));
    const m = cleanMean(k.mean);
    if (!v || !line.ko.includes(k.ko) || !m || !line.mean.includes(m)) continue;
    const ko = line.ko.split(k.ko);
    const mean = line.mean.replace(m, GAP_MARK);
    if (hangul(ko.join('')) < 5 || hangul(mean) < 5) continue;
    const ja = line.ja.split(v);
    return {
      word: { key: 'gap:' + k.say, ko: k.ko, mean: k.mean, say: k.say },
      ja: [ja[0], ja.slice(1).join(v)],
      ko: [ko[0], ko.slice(1).join(k.ko)],
      mean,
      caught: (line.keys || []).filter((x) => x !== k && !PARTICLE.has(x.say) && KANA.test(x.say) && line.ko.includes(x.ko)).map((x) => ({ key: 'gap:' + x.say, ko: x.ko, mean: x.mean, say: x.say })),
    };
  }
  return null;
}

/** 빈칸을 만들 수 있는 상대 말 전부 [{ talk, idx, line, gap }] (처음 한 번만 계산) */
let all = null;
export function gapLines() {
  if (all) return all;
  all = [];
  for (const talk of GAME_TALKS) {
    for (const s of talk.steps) {
      if (s.type !== 'them') continue;
      const gap = gapOf(s.line);
      if (gap) all.push({ talk, idx: s.idx, line: s.line, gap });
    }
  }
  return all;
}

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 문제 하나: 틀린 보기는 같은 대화 → 같은 장소 묶음 → 어디서나의 다른 빈칸 문장 (뜻이 비슷한 말 · 같은 모양은 빼요) */
export function gapQuestion(item, seed) {
  const r = rng('gq:' + seed);
  const { talk, line, gap } = item;
  const scene = sceneOf(talk.id);
  const tiers = [
    (x) => x.talk.id === talk.id,
    (x) => scene && sceneOf(x.talk.id) === scene,
    () => true,
  ];
  const wrong = [];
  for (const tier of tiers) {
    for (const x of shuffleR(gapLines().filter(tier), r)) {
      if (wrong.length >= 4) break;
      if (x.line === line || x.gap.mean === gap.mean || wrong.some((w) => w.gap.mean === x.gap.mean)) continue;
      // 긴 보기는 빼요: 정답보다 길거나 14자 넘으면 (두 줄짜리 보기가 쌓이면 SE 화면 밖으로, 길이로 찍기도 쉬워요)
      if (hangul(x.gap.mean) > Math.min(14, Math.max(12, hangul(gap.mean)))) continue;
      if (similar(x.line, line) || wrong.some((w) => similar(w.line, x.line))) continue;
      // 가린 뒤 남은 뜻끼리도 비슷하면 빼요 ("○○ 불러 드릴까요?" · "○○ 빌려 드릴까요?")
      const gm = (m) => ({ mean: m.replace(GAP_MARK, '') });
      if (similar(gm(x.gap.mean), gm(gap.mean)) || wrong.some((w) => similar(gm(w.gap.mean), gm(x.gap.mean)))) continue;
      wrong.push(x);
    }
  }
  return {
    ja: gap.ja.join(GAP_MARK), ko: gap.ko.join('삐-'), say: line.ja, mean: line.mean,
    gap: { ja: gap.ja, ko: gap.ko },
    talk: talk.id, idx: item.idx,
    word: gap.word, caught: gap.caught,
    options: shuffleR([gap.mean, ...wrong.map((w) => w.gap.mean)], r),
    answer: gap.mean,
    after: line.ja, afterThem: true,
  };
}

/**
 * 한 판 10문제: 끝낸 대화(doneIds)의 말 먼저, 모자라면 내 레벨 이하 대화에서. 한 대화에서 두 줄까지
 */
export function gapRound(doneIds, level, day, n = 0) {
  const r = rng(`gap:${day}:${n}`);
  const done = new Set(doneIds || []);
  const pick = [];
  const per = new Map();
  const take = (list) => {
    for (const x of list) {
      if (pick.length >= GAP_ROUND) return;
      if ((per.get(x.talk.id) || 0) >= 2 || pick.includes(x)) continue;
      per.set(x.talk.id, (per.get(x.talk.id) || 0) + 1);
      pick.push(x);
    }
  };
  take(shuffleR(gapLines().filter((x) => done.has(x.talk.id)), r));
  take(shuffleR(gapLines().filter((x) => !done.has(x.talk.id) && x.talk.level <= Math.max(1, level || 1)), r));
  take(shuffleR(gapLines(), r));
  return pick.map((x, i) => gapQuestion(x, `${day}:${n}:${i}`));
}

/** 놓친 문제 → 복습 단어: 잡아야 했던 말(caught), 없으면 가린 단어 */
export function gapWords(qs) {
  const map = new Map();
  for (const q of qs) for (const w of q.caught.length ? q.caught : [q.word]) map.set(w.key, w);
  return [...map.values()];
}
