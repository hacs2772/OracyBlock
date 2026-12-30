// 이어 묻기 (concept 11-107): 상대 이야기를 듣고, 아직 말하지 않은 것을 묻는 짧은 질문을 골라요
//  - 이미 들은 단어(언제 · 어디 · 누구랑 …)를 알아들어야 맞힐 수 있어서 듣기 연습이 돼요
//  - 보기: 맞는 질문 1 + 이미 말한 것을 다시 묻는 질문 2 + 이 자리에 안 맞는 말 2 (아직 안 말한 다른 질문은 보기에 넣지 않아요: 둘 다 맞을 수 있어서)
//  - 맞힌 뒤: "이미 들었어요" 단어 / "아직 몰라요" 단어. 놓친 것은 복습 (fol:가나)
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { meanMap } from './tell.js';

/** 이어 묻는 말: 키 → { ja, ko, mean, word: [가나, 한글, 뜻] } */
export const FOLLOW_Q = {
  doko: { ja: 'どこですか？', ko: '도꼬데스까?', mean: '어디예요?', word: ['どこ', '도꼬', '어디'] },
  itsu: { ja: 'いつですか？', ko: '이쯔데스까?', mean: '언제예요?', word: ['いつ', '이쯔', '언제'] },
  dareto: { ja: '誰とですか？', ko: '다레또데스까?', mean: '누구랑이요?', word: ['だれと', '다레또', '누구랑'] },
  nande: { ja: 'どうしてですか？', ko: '도-시떼데스까?', mean: '왜요?', word: ['どうして', '도-시떼', '왜'] },
  dou: { ja: 'どうでしたか？', ko: '도-데시따까?', mean: '어땠어요?', word: ['どうでした', '도-데시따', '어땠어요'] },
  nankai: { ja: '何回目ですか？', ko: '낭까이메데스까?', mean: '몇 번째예요?', word: ['なんかいめ', '낭까이메', '몇 번째'] },
  dono: { ja: 'どのくらいですか？', ko: '도노 쿠라이데스까?', mean: '얼마나요?', word: ['どのくらい', '도노 쿠라이', '얼마나'] },
  nani: { ja: '何ですか？', ko: '난데스까?', mean: '뭐예요?', word: ['なに', '나니', '뭐'] },
};

/** 이 자리에 안 맞는 말 (틀린 보기): 술자리 · 온천 · 기차에서 들을 법하지만 이어 묻는 말은 아닌 것 (concept 11-108) */
export const FOLLOW_OFF = [
  { ja: 'いただきます', ko: '이따다끼마스', mean: '잘 먹겠습니다' },
  { ja: '乾杯！', ko: '캄빠이!', mean: '건배!' },
  { ja: 'はじめまして', ko: '하지메마시떼', mean: '처음 뵙겠습니다' },
  { ja: 'お先に失礼します', ko: '오사끼니 시쯔레-시마스', mean: '먼저 실례할게요' },
  { ja: 'ごちそうさまでした', ko: '고찌소-사마데시따', mean: '잘 먹었습니다' },
];

/** 상대 이야기 [ja, ko, mean, 맞는 질문, { 이미 말한 질문: [가나, 한글, 뜻] }] */
export const FOLLOW_STORIES = [
  ['来月、京都に行くんです。', '라이게쯔, 쿄-또니 이꾼데스', '다음 달에 교토에 가요', 'dareto', { itsu: ['らいげつ', '라이게쯔', '다음 달'], doko: ['きょうと', '쿄-또', '교토'] }],
  ['昨日、友達と大阪に行きました。', '키노-, 토모다찌또 오-사까니 이끼마시따', '어제 친구랑 오사카에 갔어요', 'dou', { itsu: ['きのう', '키노-', '어제'], dareto: ['ともだち', '토모다찌', '친구'], doko: ['おおさか', '오-사까', '오사카'] }],
  ['毎年、家族と北海道に行くんです。', '마이또시, 카조꾸또 혹까이도-니 이꾼데스', '매년 가족이랑 홋카이도에 가요', 'dono', { itsu: ['まいとし', '마이또시', '매년'], dareto: ['かぞく', '카조꾸', '가족'], doko: ['ほっかいどう', '혹까이도-', '홋카이도'] }],
  ['先週、一人で富士山に登ったんです。', '센슈-, 히또리데 후지산니 노봇딴데스', '지난주에 혼자 후지산에 올랐어요', 'dou', { itsu: ['せんしゅう', '센슈-', '지난주'], dareto: ['ひとりで', '히또리데', '혼자'], doko: ['ふじさん', '후지상', '후지산'] }],
  ['十年前から、この店に毎週来てるんです。', '쥬-넴마에까라, 코노 미세니 마이슈- 키떼룬데스', '10년 전부터 이 가게에 매주 와요', 'nande', { itsu: ['じゅうねんまえ', '쥬-넴마에', '10년 전'], doko: ['みせ', '미세', '가게'] }],
  ['去年、娘と韓国に行きました。', '쿄넹, 무스메또 캉코꾸니 이끼마시따', '작년에 딸이랑 한국에 갔어요', 'dou', { itsu: ['きょねん', '쿄넹', '작년'], dareto: ['むすめ', '무스메', '딸'], doko: ['かんこく', '캉코꾸', '한국'] }],
  ['明日、会社の人と釣りに行くんです。', '아시따, 카이샤노 히또또 쯔리니 이꾼데스', '내일 회사 사람이랑 낚시 가요', 'doko', { itsu: ['あした', '아시따', '내일'], dareto: ['かいしゃのひと', '카이샤노 히또', '회사 사람'] }],
  ['週末、彼女と映画を見ました。', '슈-마쯔, 카노죠또 에-가오 미마시따', '주말에 여자 친구랑 영화 봤어요', 'dou', { itsu: ['しゅうまつ', '슈-마쯔', '주말'], dareto: ['かのじょ', '카노죠', '여자 친구'] }],
  ['来週、一人で沖縄に行きます。', '라이슈-, 히또리데 오끼나와니 이끼마스', '다음 주에 혼자 오키나와에 가요', 'dono', { itsu: ['らいしゅう', '라이슈-', '다음 주'], dareto: ['ひとりで', '히또리데', '혼자'], doko: ['おきなわ', '오끼나와', '오키나와'] }],
  ['毎朝、犬と公園を歩くんです。', '마이아사, 이누또 코-엥오 아루꾼데스', '매일 아침 개랑 공원을 걸어요', 'dono', { itsu: ['まいあさ', '마이아사', '매일 아침'], dareto: ['いぬ', '이누', '개'], doko: ['こうえん', '코-엥', '공원'] }],
  ['夏休みに、家族とハワイに行きました。', '나쯔야스미니, 카조꾸또 하와이니 이끼마시따', '여름휴가에 가족이랑 하와이에 갔어요', 'dou', { itsu: ['なつやすみ', '나쯔야스미', '여름휴가'], dareto: ['かぞく', '카조꾸', '가족'], doko: ['ハワイ', '하와이', '하와이'] }],
  ['昨日の夜、一人でカラオケに行きました。', '키노-노 요루, 히또리데 카라오께니 이끼마시따', '어젯밤 혼자 노래방에 갔어요', 'dou', { itsu: ['きのうのよる', '키노-노 요루', '어젯밤'], dareto: ['ひとりで', '히또리데', '혼자'], doko: ['カラオケ', '카라오께', '노래방'] }],
  ['お正月は、いつも実家に帰ります。', '오쇼-가쯔와, 이쯔모 직까니 카에리마스', '설에는 늘 본가에 가요', 'dono', { itsu: ['おしょうがつ', '오쇼-가쯔', '설'], doko: ['じっか', '직까', '본가'] }],
  ['この前、初めて韓国料理を作りました。', '코노 마에, 하지메떼 캉코꾸료-리오 쯔꾸리마시따', '얼마 전에 처음으로 한국 요리를 만들었어요', 'nani', { itsu: ['このまえ', '코노 마에', '얼마 전'], nankai: ['はじめて', '하지메떼', '처음'] }],
  ['去年から、妻と二人でパン屋をやってるんです。', '쿄넹까라, 쯔마또 후따리데 팡야오 얏떼룬데스', '작년부터 아내랑 둘이서 빵집을 해요', 'doko', { itsu: ['きょねん', '쿄넹', '작년'], dareto: ['つま', '쯔마', '아내'] }],
];

export const FOLLOW_TALKS = ['bar', 'izakaya', 'yatai', 'onsen', 'shinkansen'];
export const FOLLOW_ROUND = 10;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const toWord = (w) => ({ key: 'fol:' + w[0], ko: w[1], mean: w[2], say: w[0] });

/** 이야기 하나 → 문제 { ja, ko, mean, say, ask, talk, heard: [단어], unknown: 단어, options: [ko × 5], answer } */
export function followQuestion(story, seed, talk) {
  const [ja, ko, mean, ask, said] = story;
  const r = rng('fq:' + seed);
  const again = shuffleR(Object.keys(said), r).slice(0, 2).map((k) => FOLLOW_Q[k].ko);
  const off = shuffleR(FOLLOW_OFF, r).slice(0, 4 - again.length).map((o) => o.ko);
  return {
    ja, ko, mean, say: ja, ask, talk,
    heard: Object.values(said).map(toWord),
    unknown: toWord(FOLLOW_Q[ask].word),
    options: shuffleR([FOLLOW_Q[ask].ko, ...again, ...off], r),
    tell: meanMap([...Object.values(FOLLOW_Q), ...FOLLOW_OFF]),
    answer: FOLLOW_Q[ask].ko,
  };
}

/** 한 판 10문제 (같은 질문이 연달아 덜 나오게) */
export function followRound(day, n = 0) {
  const r = rng(`fol:${day}:${n}`);
  const picked = shuffleR(FOLLOW_STORIES, r).slice(0, FOLLOW_ROUND);
  for (let i = 1; i < picked.length; i++) {
    if (picked[i][3] !== picked[i - 1][3]) continue;
    const j = picked.findIndex((x, k) => k > i && x[3] !== picked[i - 1][3]);
    if (j > 0) [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked.map((s, i) => followQuestion(s, `${day}:${n}:${i}`, FOLLOW_TALKS[Math.floor(r() * FOLLOW_TALKS.length)]));
}

/** 놓친 문제 → 복습 단어 (물어야 했던 말 + 이야기 단어) */
export function followWords(qs) {
  const map = new Map();
  for (const q of qs) { map.set(q.unknown.key, q.unknown); for (const w of q.heard) map.set(w.key, w); }
  return [...map.values()];
}
