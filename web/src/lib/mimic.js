// 흉내말 귀 (시안 48 B, concept 11-160): 사꾸사꾸 · 자-자- · 페꼬페꼬 · 도끼도끼처럼 소리나 모양을 흉내 낸 말을 듣고 무슨 뜻인지 골라요
// 스무 마디를 두 사람씩. 틀린 보기에는 뜻이 비슷한 흉내말(near)을 안 넣고, 같은 묶음에서 둘을 섞어 앞말만 듣고 찍지 못하게 해요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { hearMap } from './tell.js';

export const MIMIC_GROUPS = [['eat', '먹을 때'], ['sky', '날씨 · 풍경'], ['body', '몸'], ['mind', '마음 · 말']];
/** { key, g: 묶음, say, ko, mean: 단어 뜻, answer: 보기, near: 뜻이 가까워서 함께 안 나오는 말 } */
export const MIMIC_WORDS = [
  ['saku', 'eat', 'さくさく', '사꾸사꾸', '바삭바삭', '바삭바삭', ''],
  ['fuwa', 'eat', 'ふわふわ', '후와후와', '폭신폭신', '폭신폭신', 'mochi toro'],
  ['mochi', 'eat', 'もちもち', '모찌모찌', '쫄깃쫄깃', '쫄깃쫄깃', 'fuwa'],
  ['toro', 'eat', 'とろとろ', '토로토로', '사르르', '사르르 녹아요', 'fuwa'],
  ['atsu', 'eat', 'あつあつ', '아쯔아쯔', '뜨끈뜨끈', '뜨끈뜨끈', 'poka mushi'],
  ['zaa', 'sky', 'ざーざー', '자-자-', '비가 쏴쏴', '비가 쏟아져요', 'shito'],
  ['shito', 'sky', 'しとしと', '시또시또', '비가 부슬부슬', '비가 부슬부슬 와요', 'zaa'],
  ['poka', 'sky', 'ぽかぽか', '포까포까', '따뜻따뜻', '기분 좋게 따뜻해요', 'atsu mushi'],
  ['mushi', 'sky', 'むしむし', '무시무시', '후텁지근', '푹푹 쪄요', 'atsu poka'],
  ['kira', 'sky', 'きらきら', '키라키라', '반짝반짝', '반짝반짝', ''],
  ['peko', 'body', 'ぺこぺこ', '페꼬페꼬', '배고픔', '배가 고파요', ''],
  ['kuta', 'body', 'くたくた', '쿠따꾸따', '녹초', '녹초가 됐어요', 'fura'],
  ['gussuri', 'body', 'ぐっすり', '굿스리', '푹 잠', '푹 자요', ''],
  ['kara', 'body', 'からから', '카라까라', '목이 바짝', '목이 말라요', ''],
  ['fura', 'body', 'ふらふら', '후라후라', '어질어질', '어질어질', 'kuta'],
  ['doki', 'mind', 'どきどき', '도끼도끼', '두근두근', '두근두근 떨려요', 'waku'],
  ['waku', 'mind', 'わくわく', '와꾸와꾸', '신남', '신나서 기다려져요', 'doki niko'],
  ['niko', 'mind', 'にこにこ', '니꼬니꼬', '싱글벙글', '싱글벙글 웃어요', 'waku'],
  ['ira', 'mind', 'いらいら', '이라이라', '짜증', '짜증이 나요', ''],
  ['pera', 'mind', 'ぺらぺら', '페라페라', '말이 술술', '말이 술술 나와요', ''],
].map(([key, g, say, ko, mean, answer, near]) => ({ key, g, say, ko, mean, answer, near: near ? near.split(' ') : [] }));
export const mimicWord = (k) => MIMIC_WORDS.find((x) => x.key === k);
export const mimicOf = (answer) => MIMIC_WORDS.find((x) => x.answer === answer);

/** [말, 대화(말하는 얼굴), 일본어, 한글, 뜻, 표시: c 반말]. 말마다 두 줄 */
export const MIMIC_LINES = [
  ['saku', 'cafe', 'このクッキー、サクサク！', '코노 쿡끼-, 사꾸사꾸!', '이 쿠키, 바삭바삭해!', 'c'],
  ['saku', 'izakaya', '天ぷら、サクサクですね', '템뿌라, 사꾸사꾸데스네', '튀김이 바삭바삭하네요', ''],
  ['fuwa', 'cafe', 'このパン、ふわふわ！', '코노 팡, 후와후와!', '이 빵, 폭신폭신해!', 'c'],
  ['fuwa', 'ryokan', '布団、ふわふわですよ', '후똥, 후와후와데스요', '이불이 폭신폭신해요', ''],
  ['mochi', 'ramen', '麺がもちもちだね', '멩가 모찌모찌다네', '면이 쫄깃쫄깃하네', 'c'],
  ['mochi', 'kissa', 'このパン、もちもちですよ', '코노 팡, 모찌모찌데스요', '이 빵, 쫄깃쫄깃해요', ''],
  ['toro', 'cafe', 'チーズがとろとろ！', '치-즈가 토로토로!', '치즈가 사르르 녹아!', 'c'],
  ['toro', 'izakaya', 'このお肉、とろとろですよ', '코노 오니꾸, 토로토로데스요', '이 고기, 사르르 녹아요', ''],
  ['atsu', 'okonomiyaki', 'あつあつだよ。気をつけて', '아쯔아쯔다요. 키오 쯔께떼', '뜨끈뜨끈해. 조심해', 'c'],
  ['atsu', 'udon', 'うどん、あつあつですね', '우동, 아쯔아쯔데스네', '우동이 뜨끈뜨끈하네요', ''],

  ['zaa', 'izakaya', '外、ザーザーだよ', '소또, 자-자-다요', '밖에 비가 쏟아져', 'c'],
  ['zaa', 'taxi', '朝からザーザーですね', '아사까라 자-자-데스네', '아침부터 비가 쏟아지네요', ''],
  ['shito', 'rain', '外は、しとしとですね', '소또와, 시또시또데스네', '밖에 비가 부슬부슬 오네요', ''],
  ['shito', 'park', '今日は、しとしとだね', '쿄-와, 시또시또다네', '오늘은 비가 부슬부슬 오네', 'c'],
  ['poka', 'park', '今日はぽかぽかだね', '쿄-와 포까포까다네', '오늘은 따뜻하네', 'c'],
  ['poka', 'onsen', '体がぽかぽかですね', '카라다가 포까포까데스네', '몸이 따뜻하네요', ''],
  ['mushi', 'platform', '中はむしむしするね', '나까와 무시무시스루네', '안은 푹푹 찌네', 'c'],
  ['mushi', 'taxi', '今日はむしむししますね', '쿄-와 무시무시시마스네', '오늘은 푹푹 찌네요', ''],
  ['kira', 'tenbo', '見て、キラキラ！', '미떼, 키라키라!', '봐, 반짝반짝해!', 'c'],
  ['kira', 'beach', '海がキラキラですね', '우미가 키라키라데스네', '바다가 반짝반짝하네요', ''],

  ['peko', 'izakaya', 'もう、ぺこぺこ！', '모-, 페꼬페꼬!', '벌써 배가 너무 고파!', 'c'],
  ['peko', 'guesthouse', '朝からぺこぺこです', '아사까라 페꼬페꼬데스', '아침부터 배가 고파요', ''],
  ['kuta', 'summit', '歩いて、もうくたくた', '아루이떼, 모- 쿠따꾸따', '걸었더니 이제 녹초야', 'c'],
  ['kuta', 'bar', '今日はくたくたです', '쿄-와 쿠따꾸따데스', '오늘은 녹초가 됐어요', ''],
  ['gussuri', 'ryokan', 'ゆうべは、ぐっすりでしたか？', '유-베와, 굿스리데시따까?', '어젯밤엔 푹 주무셨어요?', ''],
  ['gussuri', 'shinkansen', 'ずっとぐっすりだったよ', '즛또 굿스리닷따요', '내내 푹 잤어', 'c'],
  ['kara', 'beach', 'もうカラカラ！水ある？', '모- 카라까라! 미즈 아루?', '벌써 목이 말라! 물 있어?', 'c'],
  ['kara', 'summit', '喉がカラカラです', '노도가 카라까라데스', '목이 말라요', ''],
  ['fura', 'sauna', '暑くて、ふらふらするよ', '아쯔꾸떼, 후라후라스루요', '더워서 어질어질해', 'c'],
  ['fura', 'bar', '飲みすぎて、ふらふらです', '노미스기떼, 후라후라데스', '너무 마셔서 어질어질해요', ''],

  ['doki', 'themepark', 'もうすぐだ。ドキドキする！', '모- 스구다. 도끼도끼스루!', '이제 곧이다. 두근두근해!', 'c'],
  ['doki', 'guesthouse', '初めてで、ドキドキします', '하지메떼데, 도끼도끼시마스', '처음이라 두근두근해요', ''],
  ['waku', 'festival', '明日が楽しみ。わくわく！', '아시따가 타노시미. 와꾸와꾸!', '내일이 기대돼. 신나!', 'c'],
  ['waku', 'plane', '旅行の前は、わくわくしますね', '료꼬-노 마에와, 와꾸와꾸시마스네', '여행 전에는 신나서 기다려지죠', ''],
  ['niko', 'park', 'あの子、ずっとにこにこだね', '아노 코, 즛또 니꼬니꼬다네', '저 아이, 내내 싱글벙글이네', 'c'],
  ['niko', 'onsen', 'いつも、にこにこですね', '이쯔모, 니꼬니꼬데스네', '늘 싱글벙글하시네요', ''],
  ['ira', 'gyouretsu', '長いなあ。イライラする', '나가이나-. 이라이라스루', '줄이 기네. 짜증 나', 'c'],
  ['ira', 'taxi', '渋滞は、イライラしますね', '쥬-따이와, 이라이라시마스네', '길이 막히면 짜증이 나죠', ''],
  ['pera', 'plane', '日本語、ペラペラだね！', '니홍고, 페라페라다네!', '일본어가 술술이네!', 'c'],
  ['pera', 'shinkansen', '友達は、ペラペラなんですよ', '토모다찌와, 페라페라난데스요', '친구는 말이 술술 나와요', ''],
];

export const MIMIC_MIN = 5;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 튕긴 뜻은 그 뜻의 흉내말로 바뀌어요 (concept 11-153) */
const TELL = hearMap(MIMIC_WORDS.map((w) => [w.answer, w.say, w.ko]));

/** 틀린 보기 넷: 같은 묶음에서 둘 + 다른 묶음에서 둘. 보기끼리도 뜻이 가까우면 함께 안 넣어요 */
function wrongs(w, r) {
  const out = [];
  const ok = (x) => x !== w && !w.near.includes(x.key) && !out.some((o) => o === x || o.near.includes(x.key));
  for (const x of shuffleR(MIMIC_WORDS.filter((y) => y.g === w.g), r)) if (out.length < 2 && ok(x)) out.push(x);
  for (const x of shuffleR(MIMIC_WORDS.filter((y) => y.g !== w.g), r)) if (out.length < 4 && ok(x) && out.filter((o) => o.g === x.g).length < 1) out.push(x);
  return out;
}

export function mimicQuestion([key, talk, ja, ko, mean, flag], seed = '') {
  const w = mimicWord(key);
  const r = rng(`mimq:${seed}:${ko}`);
  return { kind: key, talk, ja, say: ja, ko, mean, casual: flag.includes('c'), word: { say: w.say, ko: w.ko, mean: w.mean }, options: shuffleR([w, ...wrongs(w, r)], r).map((x) => x.answer), answer: w.answer, tell: TELL };
}

/** 한 판 10문제: 네 묶음을 골고루, 서로 다른 말로. "한 판 더"를 네 번 하면 마흔 줄을 다 만나요 */
export function mimicRound(day, n = 0) {
  const r = rng(`mim:${day}`);
  const by = MIMIC_GROUPS.map(([g]) => shuffleR(MIMIC_WORDS.filter((w) => w.g === g), r));
  const all = [0, 1, 2, 3, 4].flatMap((i) => by.map((ws) => ws[i])); // 묶음을 돌아가며 스무 마디
  const half = n % 2, turn = Math.floor(n / 2) % 2;
  const list = all.slice(half * 10, half * 10 + 10).map((w, i) => MIMIC_LINES.filter((l) => l[0] === w.key)[(i + turn) % 2]);
  return shuffleR(list, rng(`mim:${day}:${n}`)).map((l) => mimicQuestion(l, `${day}:${n}`));
}

/** 놓친 말만 한 판: 다섯 ~ 여덟 문제 */
export function mimicAgain(keys, day, n = 0) {
  const r = rng(`mim2:${day}:${n}:${keys.join()}`);
  const same = keys.flatMap((k) => shuffleR(MIMIC_LINES.filter((l) => l[0] === k), r).slice(0, keys.length < 4 ? 2 : 1)).slice(0, 8);
  const rest = shuffleR(MIMIC_LINES.filter((l) => !keys.includes(l[0])), r);
  return shuffleR([...same, ...rest.slice(0, Math.max(0, MIMIC_MIN - same.length))], r).map((l) => mimicQuestion(l, `a:${day}:${n}`));
}

/** 놓친 문제 → 복습 단어 */
export const mimicWords = (qs) => [...new Map(qs.map((q) => ['mim:' + q.word.say, { key: 'mim:' + q.word.say, ko: q.word.ko, mean: q.word.mean, say: q.word.say }])).values()];
export const missedMimic = (qs, marks) => [...new Set(qs.filter((_, i) => marks[i] === 'miss').map((q) => q.kind))];
