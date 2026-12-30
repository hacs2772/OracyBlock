// 점원 말 귀 (concept 11-105): 계산대 · 식당 · 호텔 점원이 묻는 정해진 말을 듣고 뜻을 골라요
//  - 장소 여섯 곳 × 여섯 마디. 장소를 고르면 그 장소 여섯 문제, 섞어서는 10문제
//  - 틀린 보기는 같은 장소의 다른 질문 뜻 (같은 이야기 거리는 같이 안 나와요)
//  - 맞힌 뒤: 핵심 단어 크게 + "이렇게 대답해요" (CLERK_ANS). 놓친 핵심 단어는 복습 (clk:가나)
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { hearMap } from './tell.js';

/** 장소: [키, 이름, 무대 그림 대화] */
export const CLERK_PLACES = [
  ['konbini', '편의점', 'konbini'],
  ['food', '식당 · 이자카야', 'izakaya'],
  ['cafe', '카페', 'cafe'],
  ['hotel', '호텔', 'hotel'],
  ['station', '역 · 표', 'platform'],
  ['shop', '가게 계산대', 'omiyage'],
];
export const CLERK_PLACE_NAME = Object.fromEntries(CLERK_PLACES.map(([k, n]) => [k, n]));

/** 대답: 키 → { ja, ko, mean } */
export const CLERK_ANS = {
  yes: { ja: 'はい、お願いします', ko: '하이, 오네가이시마스', mean: '네, 부탁해요' },
  no: { ja: '大丈夫です', ko: '다이죠-부데스', mean: '괜찮아요 (필요 없어요)' },
  nai: { ja: 'ないです', ko: '나이데스', mean: '없어요' },
  card: { ja: 'カードで', ko: '카-도데', mean: '카드로요' },
  cash: { ja: '現金で', ko: '겡낀데', mean: '현금으로요' },
  two: { ja: '二人です', ko: '후따리데스', mean: '두 명이에요' },
  one: { ja: '一人です', ko: '히또리데스', mean: '한 명이에요' },
  iie: { ja: 'いいえ', ko: '이-에', mean: '아니요' },
  hai: { ja: 'はい', ko: '하이', mean: '네' },
  beer: { ja: 'ビールで', ko: '비-루데', mean: '맥주로요' },
  water: { ja: 'お水で', ko: '오미즈데', mean: '물로요' },
  more: { ja: 'もう少し', ko: '모- 스꼬시', mean: '조금만 더요 (아직이요)' },
  betsu: { ja: '別々で', ko: '베쯔베쯔데', mean: '따로요' },
  here: { ja: 'ここで', ko: '코꼬데', mean: '여기서 먹을게요' },
  togo: { ja: '持ち帰りで', ko: '모찌까에리데', mean: '가져갈게요' },
  m: { ja: 'Mで', ko: '에무데', mean: 'M으로요' },
  s: { ja: 'Sで', ko: '에스데', mean: 'S로요' },
  hot: { ja: 'ホットで', ko: '홋또데', mean: '따뜻한 걸로요' },
  ice: { ja: 'アイスで', ko: '아이스데', mean: '차가운 걸로요' },
  yoyaku: { ja: '予約しています', ko: '요야꾸 시떼 이마스', mean: '예약했어요' },
  name: { ja: 'キムです', ko: '키무데스', mean: '(내 이름)이에요' },
  douzo: { ja: 'はい、どうぞ', ko: '하이, 도-조', mean: '네, 여기요' },
  wakari: { ja: 'わかりました', ko: '와까리마시따', mean: '알겠어요' },
  kyoto: { ja: '京都まで', ko: '쿄-또마데', mean: '교토까지요' },
  kata: { ja: '片道で', ko: '카따미찌데', mean: '편도로요' },
  oufuku: { ja: '往復で', ko: '오-후꾸데', mean: '왕복으로요' },
  shitei: { ja: '指定席で', ko: '시떼-세끼데', mean: '지정석으로요' },
  jiyu: { ja: '自由席で', ko: '지유-세끼데', mean: '자유석으로요' },
  mado: { ja: '窓側で', ko: '마도가와데', mean: '창가로요' },
  tsuro: { ja: '通路側で', ko: '쯔-로가와데', mean: '통로 쪽으로요' },
  present: { ja: 'プレゼントです', ko: '프레젠또데스', mean: '선물이에요' },
  arigato: { ja: 'ありがとうございます', ko: '아리가또- 고자이마스', mean: '고마워요' },
  miru: { ja: '見てるだけです', ko: '미떼루다께데스', mean: '그냥 보는 거예요' },
};

/** 점원 말 [ja, ko, mean, 장소, 이야기 거리, [핵심 단어 가나, 한글, 뜻], [대답 키 …]] */
export const CLERK_LINES = [
  ['袋、ご利用ですか？', '후꾸로, 고리요-데스까?', '봉투 쓰시겠어요?', 'konbini', 'bag', ['ふくろ', '후꾸로', '봉투'], ['yes', 'no']],
  ['お弁当、温めますか？', '오벤또-, 아따따메마스까?', '도시락 데워 드릴까요?', 'konbini', 'warm', ['あたためますか', '아따따메마스까', '데울까요'], ['yes', 'no']],
  ['お箸、おつけしますか？', '오하시, 오쯔께시마스까?', '젓가락 넣어 드릴까요?', 'konbini', 'chopsticks', ['おはし', '오하시', '젓가락'], ['yes', 'no']],
  ['ポイントカードはお持ちですか？', '포인또 카-도와 오모찌데스까?', '포인트 카드 있으세요?', 'konbini', 'card', ['ポイントカード', '포인또 카-도', '포인트 카드'], ['nai']],
  ['レシートはご利用ですか？', '레시-또와 고리요-데스까?', '영수증 드릴까요?', 'konbini', 'receipt', ['レシート', '레시-또', '영수증'], ['yes', 'no']],
  ['お支払いは？', '오시하라이와?', '계산은 어떻게 하세요?', 'konbini', 'pay', ['しはらい', '시하라이', '계산'], ['card', 'cash']],
  ['何名様ですか？', '남메-사마데스까?', '몇 분이세요?', 'food', 'people', ['なんめいさま', '남메-사마', '몇 분'], ['two', 'one']],
  ['おたばこは吸われますか？', '오따바꼬와 스와레마스까?', '담배 피우세요?', 'food', 'smoke', ['おたばこ', '오따바꼬', '담배'], ['iie', 'hai']],
  ['お飲み物はどうなさいますか？', '오노미모노와 도- 나사이마스까?', '마실 건 뭘로 하시겠어요?', 'food', 'drink', ['のみもの', '노미모노', '마실 것'], ['beer', 'water']],
  ['ご注文はお決まりですか？', '고츄-몽와 오끼마리데스까?', '주문 정하셨어요?', 'food', 'order', ['ちゅうもん', '츄-몽', '주문'], ['hai', 'more']],
  ['ラストオーダーです。', '라스또 오-다-데스', '마지막 주문 받아요', 'food', 'last', ['ラストオーダー', '라스또 오-다-', '마지막 주문'], ['no', 'yes']],
  ['お会計、ご一緒でよろしいですか？', '오까이께-, 고잇쇼데 요로시-데스까?', '계산 같이 하실래요?', 'food', 'pay', ['いっしょ', '잇쇼', '같이'], ['hai', 'betsu']],
  ['店内でお召し上がりですか？', '텐나이데 오메시아가리데스까?', '드시고 가세요?', 'cafe', 'here', ['てんない', '텐나이', '가게 안'], ['here', 'togo']],
  ['サイズはいかがなさいますか？', '사이즈와 이까가 나사이마스까?', '사이즈는 어떻게 하시겠어요?', 'cafe', 'size', ['サイズ', '사이즈', '크기'], ['m', 's']],
  ['ホットとアイス、どちらにしますか？', '홋또또 아이스, 도찌라니 시마스까?', '따뜻한 거랑 차가운 거, 어느 걸로?', 'cafe', 'hot', ['ホット', '홋또', '따뜻한 것'], ['hot', 'ice']],
  ['ミルクとお砂糖はお使いですか？', '미루꾸또 오사또-와 오쯔까이데스까?', '우유랑 설탕 쓰세요?', 'cafe', 'sugar', ['さとう', '사또-', '설탕'], ['yes', 'no']],
  ['できあがりましたら、お呼びします。', '데끼아가리마시따라, 오요비시마스', '다 되면 불러 드릴게요', 'cafe', 'call', ['およびします', '오요비시마스', '불러 드릴게요'], ['hai']],
  ['お先にお会計どうぞ。', '오사끼니 오까이께- 도-조', '먼저 계산해 주세요', 'cafe', 'pay', ['おさきに', '오사끼니', '먼저'], ['hai']],
  ['チェックインですか？', '첵꾸인데스까?', '체크인하세요?', 'hotel', 'checkin', ['チェックイン', '첵꾸잉', '체크인'], ['yoyaku']],
  ['お名前をお願いします。', '오나마에오 오네가이시마스', '성함 부탁드려요', 'hotel', 'name', ['なまえ', '나마에', '이름'], ['name']],
  ['パスポートをお願いします。', '파스뽀-또오 오네가이시마스', '여권 보여 주세요', 'hotel', 'passport', ['パスポート', '파스뽀-또', '여권'], ['douzo']],
  ['朝食は七時からです。', '쵸-쇼꾸와 시찌지까라데스', '아침 식사는 7시부터예요', 'hotel', 'breakfast', ['ちょうしょく', '쵸-쇼꾸', '아침 식사'], ['wakari']],
  ['お荷物、お預かりしましょうか？', '오니모쯔, 오아즈까리 시마쇼-까?', '짐 맡아 드릴까요?', 'hotel', 'bag', ['にもつ', '니모쯔', '짐'], ['yes', 'no']],
  ['チェックアウトは十時です。', '첵꾸아우또와 쥬-지데스', '체크아웃은 10시예요', 'hotel', 'checkout', ['チェックアウト', '첵꾸아우또', '체크아웃'], ['wakari']],
  ['どちらまでですか？', '도찌라마데데스까?', '어디까지 가세요?', 'station', 'where', ['どちらまで', '도찌라마데', '어디까지'], ['kyoto']],
  ['片道ですか、往復ですか？', '카따미찌데스까, 오-후꾸데스까?', '편도예요, 왕복이에요?', 'station', 'way', ['おうふく', '오-후꾸', '왕복'], ['kata', 'oufuku']],
  ['指定席と自由席、どちらにしますか？', '시떼-세끼또 지유-세끼, 도찌라니 시마스까?', '지정석이랑 자유석, 어느 걸로?', 'station', 'seat', ['していせき', '시떼-세끼', '지정석'], ['shitei', 'jiyu']],
  ['窓側と通路側、どちらがいいですか？', '마도가와또 쯔-로가와, 도찌라가 이-데스까?', '창가랑 통로 쪽, 어디가 좋아요?', 'station', 'window', ['まどがわ', '마도가와', '창가'], ['mado', 'tsuro']],
  ['乗り換えは次の駅です。', '노리까에와 쯔기노 에끼데스', '갈아타는 건 다음 역이에요', 'station', 'change', ['のりかえ', '노리까에', '갈아타기'], ['wakari']],
  ['この電車は急行です。', '코노 덴샤와 큐-꼬-데스', '이 열차는 급행이에요', 'station', 'express', ['きゅうこう', '큐-꼬-', '급행'], ['wakari']],
  ['ご自宅用ですか？', '고지따꾸요-데스까?', '집에서 쓰실 거예요?', 'shop', 'gift', ['じたくよう', '지따꾸요-', '집에서 쓸 것'], ['hai', 'present']],
  ['プレゼント用にお包みしますか？', '프레젠또요-니 오쯔쯔미 시마스까?', '선물 포장해 드릴까요?', 'shop', 'gift', ['つつみ', '쯔쯔미', '포장'], ['yes', 'no']],
  ['免税になさいますか？', '멘제-니 나사이마스까?', '면세로 하시겠어요?', 'shop', 'tax', ['めんぜい', '멘제-', '면세'], ['yes', 'no']],
  ['ご試着されますか？', '고시짜꾸 사레마스까?', '입어 보시겠어요?', 'shop', 'try', ['しちゃく', '시짜꾸', '입어 보기'], ['yes', 'no']],
  ['こちら、お試しください。', '코찌라, 오따메시 쿠다사이', '이거 한번 드셔 보세요', 'shop', 'taste', ['おためし', '오따메시', '맛보기'], ['arigato']],
  ['ほかに何かお探しですか？', '호까니 나니까 오사가시데스까?', '다른 거 찾으시는 거 있어요?', 'shop', 'look', ['さがし', '사가시', '찾기'], ['no', 'miru']],
];

export const CLERK_ROUND = 10;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const clerkKind = (k) => (CLERK_PLACE_NAME[k] ? k : 'mix');

/** 점원 말 하나 → 문제 { ja, ko, mean, say, place, talk, key, answers, options: [뜻 × 5], answer } */
export function clerkQuestion(line, seed) {
  const [ja, ko, mean, place, topic, kw, ans] = line;
  const r = rng('kq:' + seed);
  const ok = (l) => l[4] !== topic && l[2] !== mean;
  const same = shuffleR(CLERK_LINES.filter((l) => l[3] === place && ok(l)), r);
  const other = shuffleR(CLERK_LINES.filter((l) => l[3] !== place && ok(l)), r);
  const wrong = [];
  for (const l of [...same, ...other]) if (wrong.length < 4 && !wrong.some((w) => w[4] === l[4])) wrong.push(l);
  return {
    ja, ko, mean, say: ja, place, talk: CLERK_PLACES.find((p) => p[0] === place)[2],
    key: { key: 'clk:' + kw[0], ko: kw[1], mean: kw[2], say: kw[0] },
    answers: ans.map((k) => CLERK_ANS[k]),
    options: shuffleR([mean, ...wrong.map((l) => l[2])], r),
    tell: hearMap(wrong.map((l) => [l[2], l[0], l[1]])),
    answer: mean,
  };
}

/** 한 판: 장소를 고르면 그 장소 여섯 마디, 섞어서는 장소가 고르게 10문제 */
export function clerkRound(kind, day, n = 0) {
  const k = clerkKind(kind);
  const r = rng(`clk:${k}:${day}:${n}`);
  let lines;
  if (k !== 'mix') lines = shuffleR(CLERK_LINES.filter((l) => l[3] === k), r);
  else {
    const by = CLERK_PLACES.map(([p]) => shuffleR(CLERK_LINES.filter((l) => l[3] === p), r));
    const order = shuffleR(by, r);
    lines = [];
    for (let i = 0; lines.length < CLERK_ROUND; i++) lines.push(order[i % order.length][Math.floor(i / order.length)]);
  }
  return lines.map((l, i) => clerkQuestion(l, `${k}:${day}:${n}:${i}`));
}

/** 놓친 문제 → 복습 단어 (핵심 단어) */
export function clerkWords(qs) {
  const map = new Map();
  for (const q of qs) map.set(q.key.key, q.key);
  return [...map.values()];
}
