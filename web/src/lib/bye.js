// 헤어질 때 한마디 (concept 11-103): 옆자리 대화는 내리는 역 · 먼저 일어나는 순간에 끝나요
//  - 상대의 작별 인사를 듣고 어울리는 대답을 골라요 (보기는 한글 발음만)
//  - 대답 여섯 가지. 틀린 보기는 이 순간에 안 맞는 인사 4개 (다른 작별 대답은 같이 안 나와요: 둘 다 맞을 수 있어서)
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { meanMap } from './tell.js';

/** 대답 여섯 가지: 키 → { ja, kana, ko, mean, when } */
export const BYE_REPLY = {
  arigato: { ja: 'ありがとうございます！', kana: 'ありがとうございます', ko: '아리가또- 고자이마스!', mean: '고마워요!', when: '좋은 말 · 선물을 받으면' },
  kochira: { ja: 'こちらこそ！', kana: 'こちらこそ', ko: '코찌라꼬소!', mean: '저야말로요!', when: '즐거웠어요 · 고마웠어요에' },
  sochira: { ja: 'そちらも！', kana: 'そちらも', ko: '소찌라모!', mean: '그쪽도요!', when: '조심히 가요 · 좋은 하루에' },
  mata: { ja: 'また来ます！', kana: 'またきます', ko: '마따 키마스!', mean: '또 올게요!', when: '또 와요에' },
  tanoshi: { ja: '楽しかったです！', kana: 'たのしかったです', ko: '타노시깟따데스!', mean: '즐거웠어요!', when: '어땠어요?에' },
  genki: { ja: 'お元気で！', kana: 'おげんきで', ko: '오겡끼데!', mean: '잘 지내요!', when: '이제 헤어질 때' },
};
export const BYE_ORDER = Object.keys(BYE_REPLY);

/** 이 순간에 안 맞는 말 (틀린 보기): 술자리 · 숙소 · 기차에서 들을 법하지만 헤어질 때는 아닌 말 (concept 11-108) */
export const BYE_OFF = [
  { ja: 'いただきます', ko: '이따다끼마스', mean: '잘 먹겠습니다' },
  { ja: 'はじめまして', ko: '하지메마시떼', mean: '처음 뵙겠습니다' },
  { ja: 'よろしくお願いします', ko: '요로시꾸 오네가이시마스', mean: '잘 부탁해요' },
  { ja: 'お邪魔します', ko: '오쟈마시마스', mean: '실례합니다 (들어갈 때)' },
  { ja: '乾杯！', ko: '캄빠이!', mean: '건배!' },
  { ja: 'お会計、お願いします', ko: '오까이께-, 오네가이시마스', mean: '계산해 주세요' },
];

/** 상대 작별 인사 [ja, ko, mean, 대답, [핵심 단어 가나, 한글, 뜻]] */
export const BYE_LINES = [
  ['じゃあ、いい旅行を！', '쟈-, 이- 료꼬-오!', '그럼 좋은 여행 되세요!', 'arigato', ['りょこう', '료꼬-', '여행']],
  ['日本、楽しんでくださいね。', '니홍, 타노신데 쿠다사이네', '일본 즐기다 가세요', 'arigato', ['たのしんで', '타노신데', '즐기세요']],
  ['風邪ひかないでね。', '카제 히까나이데네', '감기 걸리지 마요', 'arigato', ['かぜ', '카제', '감기']],
  ['日本語、がんばってね。', '니홍고, 감밧떼네', '일본어 힘내요', 'arigato', ['がんばって', '감밧떼', '힘내요']],
  ['これ、どうぞ。おみやげ。', '코레, 도-조. 오미야게', '이거 받아요. 기념품이에요', 'arigato', ['おみやげ', '오미야게', '기념품']],
  ['楽しかったです。', '타노시깟따데스', '즐거웠어요', 'kochira', ['たのしかった', '타노시깟따', '즐거웠어요']],
  ['話せてよかったです。', '하나세떼 요깟따데스', '이야기 나눠서 좋았어요', 'kochira', ['はなせて', '하나세떼', '이야기 나눠서']],
  ['ありがとうございました。', '아리가또- 고자이마시따', '고마웠어요', 'kochira', ['ありがとう', '아리가또-', '고마워요']],
  ['会えてうれしかったです。', '아에떼 우레시깟따데스', '만나서 반가웠어요', 'kochira', ['うれしかった', '우레시깟따', '기뻤어요']],
  ['お気をつけて。', '오끼오 쯔께떼', '조심히 가세요', 'sochira', ['おきをつけて', '오끼오 쯔께떼', '조심히 가세요']],
  ['いい一日を。', '이- 이찌니찌오', '좋은 하루 보내요', 'sochira', ['いちにち', '이찌니찌', '하루']],
  ['ゆっくり休んでね。', '육꾸리 야슨데네', '푹 쉬어요', 'sochira', ['やすんで', '야슨데', '쉬어요']],
  ['また来てね！', '마따 키떼네!', '또 와요!', 'mata', ['きてね', '키떼네', '와요']],
  ['また日本に来てくださいね。', '마따 니혼니 키떼 쿠다사이네', '또 일본에 오세요', 'mata', ['また', '마따', '또']],
  ['今度は北海道もどう？', '콘도와 혹까이도-모 도-?', '다음엔 홋카이도도 어때요?', 'mata', ['こんど', '콘도', '다음에']],
  ['どうでした、日本？', '도-데시따, 니홍?', '일본 어땠어요?', 'tanoshi', ['どうでした', '도-데시따', '어땠어요']],
  ['今日はどうだった？', '쿄-와 도-닷따?', '오늘 어땠어?', 'tanoshi', ['どうだった', '도-닷따', '어땠어']],
  ['この町、気に入った？', '코노 마찌, 키니 잇따?', '이 동네 마음에 들었어?', 'tanoshi', ['きにいった', '키니 잇따', '마음에 들었어']],
  ['じゃあ、元気でね。', '쟈-, 겡끼데네', '그럼 잘 지내', 'genki', ['げんきで', '겡끼데', '잘 지내']],
  ['ここで降ります。じゃあ。', '코꼬데 오리마스. 쟈-.', '저 여기서 내려요. 그럼', 'genki', ['おります', '오리마스', '내려요']],
  ['もう会えないかもね。', '모- 아에나이까모네', '이제 못 만날지도 모르겠네', 'genki', ['あえない', '아에나이', '못 만나']],
];

export const BYE_TALKS = ['shinkansen', 'farewell', 'izakaya', 'bar', 'onsen'];
export const BYE_ROUND = 10;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 인사 하나 → 문제 { ja, ko, mean, say, reply, talk, key, word, options: [ko × 5], answer } */
export function byeQuestion(line, seed, talk) {
  const [ja, ko, mean, reply, kw] = line;
  const r = rng('bq:' + seed);
  const R = BYE_REPLY[reply];
  return {
    ja, ko, mean, say: ja, reply, talk,
    key: { key: 'bye:' + kw[0], ko: kw[1], mean: kw[2], say: kw[0] },
    word: { key: 'bye:' + R.kana, ko: R.ko.replace(/!$/, ''), mean: R.mean.replace(/!$/, ''), say: R.ja },
    options: shuffleR([R.ko, ...shuffleR(BYE_OFF, r).slice(0, 4).map((o) => o.ko)], r),
    tell: meanMap(BYE_OFF),
    answer: R.ko,
  };
}

/** 한 판 10문제 (여섯 대답이 고르게) */
export function byeRound(day, n = 0) {
  const r = rng(`bye:${day}:${n}`);
  const groups = shuffleR(BYE_ORDER, r).map((k) => shuffleR(BYE_LINES.filter((l) => l[3] === k), r));
  const picked = [];
  for (let k = 0; picked.length < BYE_ROUND && k < 200; k++) {
    const g = groups[k % groups.length];
    const l = g[Math.floor(k / groups.length)];
    if (l) picked.push(l);
  }
  // 같은 대답이 연달아 나오지 않게
  const out = shuffleR(picked, r);
  for (let i = 1; i < out.length; i++) {
    if (out[i][3] !== out[i - 1][3]) continue;
    const j = out.findIndex((x, k) => k > i && x[3] !== out[i - 1][3] && (!out[i + 1] || x[3] !== out[i + 1][3]));
    if (j > 0) [out[i], out[j]] = [out[j], out[i]];
  }
  return out.map((l, i) => byeQuestion(l, `${day}:${n}:${i}`, BYE_TALKS[Math.floor(r() * BYE_TALKS.length)]));
}

/** 놓친 문제 → 복습 단어 (내 대답 + 상대 말 핵심 단어) */
export function byeWords(qs) {
  const map = new Map();
  for (const q of qs) { map.set(q.word.key, q.word); map.set(q.key.key, q.key); }
  return [...map.values()];
}
