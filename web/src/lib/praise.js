// 받아넘기기 (concept 11-110): 칭찬 · 고마움 · 사과 · 잘 부탁해요 · 안부를 들으면 정해진 한마디로 받아요
//  - 한마디 다섯 가지. 상대 말을 듣고 어울리는 한마디를 골라요 (보기는 한글 발음만)
//  - 틀린 보기 = 이 말엔 분명히 틀린 다른 한마디 1개 + 그 자리에서 들을 법하지만 대답은 아닌 인사 3개 (concept 11-108)
//    둘 다 맞을 수 있는 한마디는 같이 안 나와요 ("고마워요"에 이에이에 · 코찌라꼬소)
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { meanMap } from './tell.js';

/** 한마디: 키 → { ja, kana, ko, mean, when, wrong: 틀린 보기로 써도 되는 다른 한마디 } */
export const PRS_REPLY = {
  iie: { ja: 'いえいえ、まだまだです', kana: 'まだまだ', ko: '이에이에, 마다마다데스', mean: '아니에요, 아직 멀었어요', when: '칭찬을 들으면', wrong: ['douita', 'daijobu'] },
  douita: { ja: 'どういたしまして', kana: 'どういたしまして', ko: '도-이따시마시떼', mean: '천만에요', when: '"고마워요"를 들으면', wrong: ['okage'] },
  daijobu: { ja: '大丈夫です', kana: 'だいじょうぶ', ko: '다이죠-부데스', mean: '괜찮아요', when: '"미안해요"를 들으면', wrong: ['douita', 'okage'] },
  kochira: { ja: 'こちらこそ', kana: 'こちらこそ', ko: '코찌라꼬소', mean: '저야말로요', when: '"잘 부탁해요" · "반가워요"를 들으면', wrong: ['douita', 'daijobu'] },
  okage: { ja: 'おかげさまで', kana: 'おかげさまで', ko: '오까게사마데', mean: '덕분에요', when: '"잘 지냈어요?" · "잘됐어요?"를 들으면', wrong: ['douita', 'iie'] },
};
export const PRS_ORDER = Object.keys(PRS_REPLY);

/** 그 자리에서 들을 법하지만 대답은 아닌 인사 (틀린 보기) */
export const PRS_OFF = [
  { ja: 'いただきます', ko: '이따다끼마스', mean: '잘 먹겠습니다' },
  { ja: 'いってきます', ko: '잇떼끼마스', mean: '다녀오겠습니다' },
  { ja: 'お先に失礼します', ko: '오사끼니 시쯔레-시마스', mean: '먼저 실례할게요' },
  { ja: 'お会計、お願いします', ko: '오까이께-, 오네가이시마스', mean: '계산해 주세요' },
  { ja: 'おやすみなさい', ko: '오야스미나사이', mean: '안녕히 주무세요' },
];

/** 상대 말 [ja, 한글 발음, 뜻, 한마디, [핵심 단어 가나, 한글, 뜻], 무대 대화, 반말] */
export const PRS_LINES = [
  ['日本語、お上手ですね！', '니홍고, 오죠-즈데스네!', '일본어 잘하시네요!', 'iie', ['じょうず', '죠-즈', '잘함'], 'izakaya'],
  ['お箸の使い方、上手ですね。', '오하시노 쯔까이까따, 죠-즈데스네', '젓가락질 잘하시네요', 'iie', ['おはし', '오하시', '젓가락'], 'ramen'],
  ['発音、きれいですね。', '하쯔옹, 키레-데스네', '발음이 예쁘네요', 'iie', ['はつおん', '하쯔옹', '발음'], 'cafe'],
  ['浴衣、似合ってますね。', '유까따, 니앗떼마스네', '유카타가 잘 어울리네요', 'iie', ['にあって', '니앗떼', '어울려요'], 'yukata'],
  ['漢字、読めるんですか！すごい！', '칸지, 요메룬데스까! 스고이!', '한자 읽어요? 대단해요!', 'iie', ['かんじ', '칸지', '한자'], 'shrine'],
  ['歌、上手！', '우따, 죠-즈!', '노래 잘한다!', 'iie', ['うた', '우따', '노래'], 'karaoke', true],
  ['拾ってくれて、ありがとうございます。', '히롯떼 쿠레떼, 아리가또- 고자이마스', '주워 줘서 고마워요', 'douita', ['ひろって', '히롯떼', '주워서'], 'train'],
  ['席、ありがとうございます。', '세끼, 아리가또- 고자이마스', '자리 고마워요', 'douita', ['せき', '세끼', '자리'], 'busstop'],
  ['写真、ありがとうございました！', '샤싱, 아리가또- 고자이마시따!', '사진 고마웠어요!', 'douita', ['しゃしん', '샤싱', '사진'], 'photo'],
  ['教えてくれてありがとう。', '오시에떼 쿠레떼 아리가또-', '알려 줘서 고마워', 'douita', ['おしえて', '오시에떼', '알려 줘서'], 'guesthouse', true],
  ['道、教えてくれて助かりました。', '미찌, 오시에떼 쿠레떼 타스까리마시따', '길 알려 줘서 살았어요', 'douita', ['たすかりました', '타스까리마시따', '살았어요'], 'lost'],
  ['ドア、ありがとうございます。', '도아, 아리가또- 고자이마스', '문 잡아 줘서 고마워요', 'douita', ['ドア', '도아', '문'], 'elevator'],
  ['ごめんなさい、遅れました。', '고멘나사이, 오꾸레마시따', '미안해요, 늦었어요', 'daijobu', ['おくれました', '오꾸레마시따', '늦었어요'], 'izakaya2'],
  ['すみません、足を踏んでしまって。', '스미마셍, 아시오 훈데 시맛떼', '죄송해요, 발을 밟아서', 'daijobu', ['あし', '아시', '발'], 'train'],
  ['お待たせしてすみません。', '오마따세시떼 스미마셍', '기다리게 해서 죄송해요', 'daijobu', ['おまたせ', '오마따세', '기다리게 함'], 'sushi'],
  ['ごめん、ビールこぼした！', '고멩, 비-루 코보시따!', '미안, 맥주 쏟았어!', 'daijobu', ['こぼした', '코보시따', '쏟았어'], 'izakaya3', true],
  ['荷物、邪魔ですよね。すみません。', '니모쯔, 쟈마데스요네. 스미마셍', '짐이 걸리죠, 죄송해요', 'daijobu', ['じゃま', '쟈마', '방해'], 'shinkansen'],
  ['狭くてすみません。', '세마꾸떼 스미마셍', '좁아서 죄송해요', 'daijobu', ['せまくて', '세마꾸떼', '좁아서'], 'yatai'],
  ['よろしくお願いします。', '요로시꾸 오네가이시마스', '잘 부탁해요', 'kochira', ['よろしく', '요로시꾸', '잘 (부탁해요)'], 'guesthouse2'],
  ['今日はよろしくね！', '쿄-와 요로시꾸네!', '오늘 잘 부탁해!', 'kochira', ['きょう', '쿄-', '오늘'], 'izakaya3', true],
  ['お会いできてうれしいです。', '오아이데끼떼 우레시-데스', '만나서 반가워요', 'kochira', ['うれしい', '우레시-', '기뻐요'], 'sado'],
  ['隣、よろしくお願いします。', '토나리, 요로시꾸 오네가이시마스', '옆자리 잘 부탁해요', 'kochira', ['となり', '토나리', '옆'], 'plane'],
  ['一緒に回れて楽しいです。', '잇쇼니 마와레떼 타노시-데스', '같이 다녀서 즐거워요', 'kochira', ['いっしょに', '잇쇼니', '같이'], 'themepark'],
  ['来てくれてうれしい！', '키떼 쿠레떼 우레시-!', '와 줘서 기뻐!', 'kochira', ['きてくれて', '키떼 쿠레떼', '와 줘서'], 'birthday', true],
  ['旅行、順調ですか？', '료꼬-, 쥰쬬-데스까?', '여행 잘되고 있어요?', 'okage', ['じゅんちょう', '쥰쬬-', '잘됨'], 'guesthouse'],
  ['風邪、治りましたか？', '카제, 나오리마시따까?', '감기 나았어요?', 'okage', ['なおりました', '나오리마시따', '나았어요'], 'onsen2'],
  ['道、わかりましたか？', '미찌, 와까리마시따까?', '길 찾았어요?', 'okage', ['みち', '미찌', '길'], 'lost'],
  ['昨日はよく眠れましたか？', '키노-와 요꾸 네무레마시따까?', '어제 잘 잤어요?', 'okage', ['ねむれました', '네무레마시따', '잘 잤어요'], 'ryokan'],
  ['お元気でしたか？', '오겡끼데시따까?', '잘 지냈어요?', 'okage', ['げんき', '겡끼', '잘 지냄'], 'izakaya2'],
  ['無事に着きましたか？', '부지니 쯔끼마시따까?', '무사히 도착했어요?', 'okage', ['ぶじ', '부지', '무사히'], 'gate'],
];

export const PRS_ROUND = 10;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 상대 말 하나 → 문제 { ja, ko, mean, say, reply, talk, casual, key, word, options: [ko × 5], answer } */
export function prsQuestion(line, seed) {
  const [ja, ko, mean, reply, kw, talk, casual] = line;
  const r = rng('pq:' + seed);
  const R = PRS_REPLY[reply];
  const other = PRS_REPLY[R.wrong[Math.floor(r() * R.wrong.length)]];
  return {
    ja, ko, mean, say: ja, reply, talk, casual: !!casual,
    key: { key: 'prs:' + kw[0], ko: kw[1], mean: kw[2], say: kw[0] },
    word: { key: 'prs:' + R.kana, ko: R.ko, mean: R.mean, say: R.ja },
    options: shuffleR([R.ko, other.ko, ...shuffleR(PRS_OFF, r).slice(0, 3).map((o) => o.ko)], r),
    tell: meanMap([...Object.values(PRS_REPLY), ...PRS_OFF]),
    answer: R.ko,
  };
}

/** 한 판 10문제 (다섯 한마디가 두 번씩, 같은 한마디가 연달아 덜 나오게) */
export function prsRound(day, n = 0) {
  const r = rng(`prs:${day}:${n}`);
  const picked = PRS_ORDER.flatMap((k) => shuffleR(PRS_LINES.filter((l) => l[3] === k), r).slice(0, 2));
  const out = shuffleR(picked, r);
  for (let i = 1; i < out.length; i++) {
    if (out[i][3] !== out[i - 1][3]) continue;
    const j = out.findIndex((x, k) => k > i && x[3] !== out[i - 1][3] && (!out[i + 1] || x[3] !== out[i + 1][3]));
    if (j > 0) [out[i], out[j]] = [out[j], out[i]];
  }
  return out.map((l, i) => prsQuestion(l, `${day}:${n}:${i}`));
}

/** 놓친 문제 → 복습 단어 (내 한마디 + 상대 말 핵심 단어) */
export function prsWords(qs) {
  const map = new Map();
  for (const q of qs) { map.set(q.word.key, q.word); map.set(q.key.key, q.key); }
  return [...map.values()];
}
