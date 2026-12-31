// 맛 귀 (시안 47 B, concept 11-159): 아마이 · 카라이 · 숏빠이 · 슷빠이 · 니가이를 듣고 맛을 골라요
// 다섯 맛의 자리는 늘 같아요. "빨갛지만 달아요"처럼 음식만 보고 찍으면 틀리는 말(t)도 섞어요
// 짠맛은 늘 숏빠이로만 (카라이도 짜다는 뜻으로 쓰여서 헷갈려요). 안 달아요 같은 말은 안 써요. 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { hearMap } from './tell.js';

/** 다섯 맛. { key, answer: 보기, ko · say: 맛 말, mean: 단어 뜻 } */
export const TASTE_KINDS = [
  { key: 'sweet', answer: '달아요', ko: '아마이', say: 'あまい', mean: '달다' },
  { key: 'hot', answer: '매워요', ko: '카라이', say: 'からい', mean: '맵다' },
  { key: 'salty', answer: '짜요', ko: '숏빠이', say: 'しょっぱい', mean: '짜다' },
  { key: 'sour', answer: '셔요', ko: '슷빠이', say: 'すっぱい', mean: '시다' },
  { key: 'bitter', answer: '써요', ko: '니가이', say: 'にがい', mean: '쓰다' },
];
export const tasteKind = (k) => TASTE_KINDS.find((x) => x.key === k);
/** 거의 똑같이 들리는 둘 [맛, 무엇이 그런 맛인지] */
export const TASTE_NEAR = [['salty', '소금, 간장'], ['sour', '레몬, 매실']];

/** [맛, 대화(말하는 얼굴), 일본어, 한글, 뜻, 표시: c 반말 · t 음식만 보면 틀리는 말]. 맛마다 여덟 줄 */
export const TASTE_LINES = [
  ['sweet', 'cafe', 'このコーヒー、甘いね', '코노 코-히-, 아마이네', '이 커피, 다네', 'ct'],
  ['sweet', 'izakaya', '赤いけど、甘いですよ', '아까이께도, 아마이데스요', '빨갛지만 달아요', 't'],
  ['sweet', 'okonomiyaki', 'このソース、甘いよ', '코노 소-스, 아마이요', '이 소스, 달아', 'c'],
  ['sweet', 'sushi', '卵焼き、甘いですよ', '타마고야끼, 아마이데스요', '달걀말이가 달아요', ''],
  ['sweet', 'asaichi', 'このみかん、甘いよ！', '코노 미깡, 아마이요!', '이 귤, 달아!', 'ct'],
  ['sweet', 'minato', '塩トマト、甘いよ', '시오 토마또, 아마이요', '소금 토마토가 달아', 'ct'],
  ['sweet', 'sakagura', 'このお酒、甘いなあ', '코노 오사께, 아마이나-', '이 술, 다네', 'ct'],
  ['sweet', 'kissa', '豆のお菓子、甘いですよ', '마메노 오까시, 아마이데스요', '콩 과자가 달아요', ''],

  ['hot', 'ramen', '赤いスープ、辛いよ', '아까이 스-뿌, 카라이요', '빨간 국물, 매워', 'c'],
  ['hot', 'sushi', 'わさび、入れすぎた！辛い！', '와사비, 이레스기따! 카라이!', '와사비를 너무 넣었어! 매워!', 'c'],
  ['hot', 'udon', 'この大根、辛いね', '코노 다이꽁, 카라이네', '이 무, 맵네', 'ct'],
  ['hot', 'ramen', '白いけど、辛いよ', '시로이께도, 카라이요', '하얗지만 매워', 'ct'],
  ['hot', 'cafe', 'このカレー、辛いですよ', '코노 카레-, 카라이데스요', '이 카레, 매워요', ''],
  ['hot', 'yakiniku', 'この肉、ちょっと辛いね', '코노 니꾸, 춋또 카라이네', '이 고기, 좀 맵네', 'c'],
  ['hot', 'motsunabe', 'みそ味だけど、辛いです', '미소아지다께도, 카라이데스', '된장 맛인데 매워요', 't'],
  ['hot', 'omiyage', 'このお菓子、辛いですよ', '코노 오까시, 카라이데스요', '이 과자, 매워요', 't'],

  ['salty', 'ramen', 'スープ、ちょっとしょっぱいね', '스-뿌, 춋또 숏빠이네', '국물이 좀 짜네', 'c'],
  ['salty', 'sushi', 'しょうゆ、かけすぎた。しょっぱい！', '쇼-유, 카께스기따. 숏빠이!', '간장을 너무 뿌렸어. 짜!', 'c'],
  ['salty', 'asaichi', 'この魚、しょっぱいよ', '코노 사까나, 숏빠이요', '이 생선, 짜', 'c'],
  ['salty', 'izakaya', 'この漬物、しょっぱいなあ', '코노 쯔께모노, 숏빠이나-', '이 절임, 짜네', 'c'],
  ['salty', 'bar', 'チーズがしょっぱいですね', '치-즈가 숏빠이데스네', '치즈가 짜네요', ''],
  ['salty', 'cafe', 'このクッキー、しょっぱいね', '코노 쿡끼-, 숏빠이네', '이 쿠키, 짜네', 'ct'],
  ['salty', 'ekiben', 'おにぎり、しょっぱいですね', '오니기리, 숏빠이데스네', '주먹밥이 짜네요', ''],
  ['salty', 'beach', 'スイカに塩？しょっぱいよ！', '스이까니 시오? 숏빠이요!', '수박에 소금? 짜!', 'ct'],

  ['sour', 'kissa', 'この梅干し、すっぱいですよ', '코노 우메보시, 슷빠이데스요', '이 매실장아찌, 셔요', ''],
  ['sour', 'izakaya', 'レモン、すっぱい！', '레몽, 슷빠이!', '레몬, 셔!', 'c'],
  ['sour', 'kotatsu', 'このみかん、すっぱいね', '코노 미깡, 슷빠이네', '이 귤, 시네', 'ct'],
  ['sour', 'ichigo', 'このいちご、まだすっぱいです', '코노 이찌고, 마다 슷빠이데스', '이 딸기, 아직 셔요', 't'],
  ['sour', 'ramen', '酢を入れすぎた。すっぱい！', '스오 이레스기따. 슷빠이!', '식초를 너무 넣었어. 셔!', 'c'],
  ['sour', 'asaichi', 'この漬物、すっぱいですね', '코노 쯔께모노, 슷빠이데스네', '이 절임, 시네요', 't'],
  ['sour', 'motsunabe', 'このスープ、すっぱいよ', '코노 스-뿌, 슷빠이요', '이 국물, 셔', 'ct'],
  ['sour', 'cafe', 'ヨーグルト、すっぱいなあ', '요-구루또, 슷빠이나-', '요구르트가 시네', 'c'],

  ['bitter', 'sado', 'このお茶、苦いですね', '코노 오쨔, 니가이데스네', '이 차, 쓰네요', ''],
  ['bitter', 'cafe', 'ここのコーヒー、苦いよ', '코꼬노 코-히-, 니가이요', '여기 커피, 써', 'c'],
  ['bitter', 'okisoba', 'ゴーヤは苦いですよ', '고-야와 니가이데스요', '여주는 써요', ''],
  ['bitter', 'drugstore', 'この薬、苦い！', '코노 쿠스리, 니가이!', '이 약, 써!', 'c'],
  ['bitter', 'valentine', 'チョコだけど、苦いね', '쵸꼬다께도, 니가이네', '초콜릿인데 쓰네', 'ct'],
  ['bitter', 'bar', 'このビール、苦いなあ', '코노 비-루, 니가이나-', '이 맥주, 쓰네', 'c'],
  ['bitter', 'yakiniku', 'この野菜、ちょっと苦いです', '코노 야사이, 춋또 니가이데스', '이 채소, 좀 써요', ''],
  ['bitter', 'okonomiyaki', '焦げたところ、苦いよ', '코게따 토꼬로, 니가이요', '탄 데는 써', 'c'],
];

export const TASTE_MIN = 5;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 튕긴 맛은 그 맛이 어떻게 들리는지로 바뀌어요 (concept 11-153) */
const TELL = hearMap(TASTE_KINDS.map((k) => [k.answer, k.say, k.ko]));

export function tasteQuestion([kind, talk, ja, ko, mean, flag]) {
  const k = tasteKind(kind);
  // 辛い는 "쯔라이"로도 읽혀서 들려줄 때는 카라이로 적어요
  return { kind, talk, ja, say: ja.replace('辛い', 'からい'), ko, mean, casual: flag.includes('c'), trick: flag.includes('t'), word: { say: k.say, ko: k.ko, mean: k.mean }, options: TASTE_KINDS.map((x) => x.answer), answer: k.answer, tell: TELL };
}

/** 섞되, 같은 맛이 잇달아 나오지 않게 */
function weave(list, r) {
  const left = shuffleR(list, r);
  const out = [];
  while (left.length) {
    const count = (l) => left.filter((x) => x[0] === l[0]).length;
    const ok = left.filter((l) => !out.length || l[0] !== out[out.length - 1][0]).sort((a, b) => count(b) - count(a));
    const x = ok[0] || left[0];
    left.splice(left.indexOf(x), 1);
    out.push(x);
  }
  return out;
}

/** 한 판 10문제: 다섯 맛을 둘씩. "한 판 더"를 네 번 하면 마흔 줄을 다 만나요 */
export function tasteRound(day, n = 0) {
  const list = TASTE_KINDS.flatMap((k) => shuffleR(TASTE_LINES.filter((l) => l[0] === k.key), rng(`tst:${day}:${k.key}`)).slice((n % 4) * 2, (n % 4) * 2 + 2));
  return weave(list, rng(`tst:${day}:${n}`)).map(tasteQuestion);
}

/** 놓친 맛만 한 판: 다섯 ~ 여덟 문제 */
export function tasteAgain(kinds, day, n = 0) {
  const r = rng(`tst2:${day}:${n}:${kinds.join()}`);
  const same = kinds.flatMap((k) => shuffleR(TASTE_LINES.filter((l) => l[0] === k), r).slice(0, kinds.length < 2 ? 4 : 2)).slice(0, 7);
  const rest = shuffleR(TASTE_LINES.filter((l) => !kinds.includes(l[0])), r);
  return weave([...same, ...rest.slice(0, Math.max(1, TASTE_MIN - same.length))], r).map(tasteQuestion);
}

/** 놓친 문제 → 복습 단어 */
export const tasteWords = (qs) => [...new Map(qs.map((q) => ['tst:' + q.word.say, { key: 'tst:' + q.word.say, ko: q.word.ko, mean: q.word.mean, say: q.word.say }])).values()];
export const missedTaste = (qs, marks) => [...new Set(qs.filter((_, i) => marks[i] === 'miss').map((q) => q.kind))];
