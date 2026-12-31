// 어디에 있나 귀 (시안 46 B, concept 11-158): 우에 · 시따 · 요꼬 · 나까 · 우시로를 듣고 물건이 있는 그림을 골라요
// 그림 자리는 문제마다 바뀌고 글로 적어 두지 않아요. 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { hearMap } from './tell.js';

/** 다섯 자리. { key, answer: 뜻(보기 이름), ko: 표에 크게 보이는 말, say: 들려줄 말, also: 같은 자리의 다른 말 } */
export const POS_KINDS = [
  { key: 'up', answer: '위', ko: '우에', say: 'うえ', also: '' },
  { key: 'under', answer: '밑', ko: '시따', say: 'した', also: '' },
  { key: 'side', answer: '옆', ko: '요꼬', say: 'よこ', also: '토나리' },
  { key: 'in', answer: '안', ko: '나까', say: 'なか', also: '' },
  { key: 'back', answer: '뒤', ko: '우시로', say: 'うしろ', also: '우라' },
];
export const posKind = (k) => POS_KINDS.find((x) => x.key === k);
/** 자리 말: 소리 → [한글, 뜻] */
export const POS_WORDS = { うえ: ['우에', '위'], した: ['시따', '밑, 아래'], よこ: ['요꼬', '옆'], となり: ['토나리', '바로 옆'], なか: ['나까', '안'], うしろ: ['우시로', '뒤'], うら: ['우라', '뒤쪽'] };

/** [자리, 어디(desk 책상 · box 상자 · shop 건물), 물건, 대화(말하는 얼굴), 일본어, 한글, 뜻, 자리 말, 표시: c 반말]. 자리마다 여덟 줄 */
export const POS_LINES = [
  ['up', 'desk', 'key', 'guesthouse', '鍵は机の上にあるよ', '카기와 쯔꾸에노 우에니 아루요', '열쇠는 책상 위에 있어', 'うえ', 'c'],
  ['up', 'desk', 'cup', 'cafe', 'お茶、テーブルの上ですよ', '오쨔, 테-부루노 우에데스요', '차는 테이블 위에 있어요', 'うえ', ''],
  ['up', 'desk', 'book', 'guesthouse3', '本は机の上に置いたよ', '홍와 쯔꾸에노 우에니 오이따요', '책은 책상 위에 뒀어', 'うえ', 'c'],
  ['up', 'box', 'hat', 'flea', '帽子は箱の上ですよ', '보-시와 하꼬노 우에데스요', '모자는 상자 위에 있어요', 'うえ', ''],
  ['up', 'box', 'cat', 'catcafe', '猫、箱の上で寝てるよ', '네꼬, 하꼬노 우에데 네떼루요', '고양이가 상자 위에서 자고 있어', 'うえ', 'c'],
  ['up', 'shop', 'wc', 'konbini', 'トイレは、この上ですよ', '토이레와, 코노 우에데스요', '화장실은 이 위예요', 'うえ', ''],
  ['up', 'shop', 'cup', 'gate', 'カフェは駅の上にあります', '카훼와 에끼노 우에니 아리마스', '카페는 역 위에 있어요', 'うえ', ''],
  ['up', 'shop', 'med', 'hotel', '薬局は、このビルの上です', '약꾜꾸와, 코노 비루노 우에데스', '약국은 이 건물 위층이에요', 'うえ', ''],

  ['under', 'desk', 'bag', 'guesthouse', 'かばんは机の下だよ', '카방와 쯔꾸에노 시따다요', '가방은 책상 밑이야', 'した', 'c'],
  ['under', 'desk', 'umb', 'ramen', '傘はテーブルの下にありますよ', '카사와 테-부루노 시따니 아리마스요', '우산은 테이블 밑에 있어요', 'した', ''],
  ['under', 'desk', 'cat', 'catcafe', '猫、机の下にいるよ', '네꼬, 쯔꾸에노 시따니 이루요', '고양이가 책상 밑에 있어', 'した', 'c'],
  ['under', 'box', 'key', 'omiyage', '鍵は箱の下にありましたよ', '카기와 하꼬노 시따니 아리마시따요', '열쇠는 상자 밑에 있었어요', 'した', ''],
  ['under', 'box', 'book', 'flea', '本、箱の下に落ちてるよ', '홍, 하꼬노 시따니 오찌떼루요', '책이 상자 밑에 떨어져 있어', 'した', 'c'],
  ['under', 'shop', 'wc', 'izakaya', 'トイレは、この下だよ', '토이레와, 코노 시따다요', '화장실은 이 아래야', 'した', 'c'],
  ['under', 'shop', 'cup', 'gate', 'カフェは駅の下にあります', '카훼와 에끼노 시따니 아리마스', '카페는 역 아래에 있어요', 'した', ''],
  ['under', 'shop', 'med', 'hotel', '薬局はビルの下ですよ', '약꾜꾸와 비루노 시따데스요', '약국은 건물 아래층이에요', 'した', ''],

  ['side', 'desk', 'bag', 'izakaya', 'かばん、机の横に置いてね', '카방, 쯔꾸에노 요꼬니 오이떼네', '가방은 책상 옆에 둬', 'よこ', 'c'],
  ['side', 'desk', 'umb', 'cafe', '傘はテーブルの横ですよ', '카사와 테-부루노 요꼬데스요', '우산은 테이블 옆에 있어요', 'よこ', ''],
  ['side', 'desk', 'cat', 'guesthouse3', '猫が机の横にいるよ', '네꼬가 쯔꾸에노 요꼬니 이루요', '고양이가 책상 옆에 있어', 'よこ', 'c'],
  ['side', 'box', 'hat', 'yukata', '帽子は箱の横にありますよ', '보-시와 하꼬노 요꼬니 아리마스요', '모자는 상자 옆에 있어요', 'よこ', ''],
  ['side', 'box', 'book', 'flea', '本は箱の横だよ', '홍와 하꼬노 요꼬다요', '책은 상자 옆이야', 'よこ', 'c'],
  ['side', 'shop', 'wc', 'konbini', 'トイレは店の隣です', '토이레와 미세노 토나리데스', '화장실은 가게 바로 옆이에요', 'となり', ''],
  ['side', 'shop', 'med', 'platform', '薬局は駅の隣にありますよ', '약꾜꾸와 에끼노 토나리니 아리마스요', '약국은 역 바로 옆에 있어요', 'となり', ''],
  ['side', 'shop', 'bus', 'busstop', 'バス停はホテルの横ですよ', '바스떼-와 호떼루노 요꼬데스요', '버스 정류장은 호텔 옆이에요', 'よこ', ''],

  ['in', 'desk', 'key', 'guesthouse', '鍵は引き出しの中だよ', '카기와 히끼다시노 나까다요', '열쇠는 서랍 안이야', 'なか', 'c'],
  ['in', 'desk', 'book', 'hotel', '本は引き出しの中にありますよ', '홍와 히끼다시노 나까니 아리마스요', '책은 서랍 안에 있어요', 'なか', ''],
  ['in', 'desk', 'phone', 'guesthouse3', '携帯、机の中にあったよ', '케-따이, 쯔꾸에노 나까니 앗따요', '휴대폰은 책상 안에 있었어', 'なか', 'c'],
  ['in', 'box', 'hat', 'omiyage', '帽子は箱の中ですよ', '보-시와 하꼬노 나까데스요', '모자는 상자 안에 있어요', 'なか', ''],
  ['in', 'box', 'cat', 'catcafe', '猫が箱の中にいるよ', '네꼬가 하꼬노 나까니 이루요', '고양이가 상자 안에 있어', 'なか', 'c'],
  ['in', 'shop', 'wc', 'konbini', 'トイレは店の中にありますよ', '토이레와 미세노 나까니 아리마스요', '화장실은 가게 안에 있어요', 'なか', ''],
  ['in', 'shop', 'cup', 'platform', 'カフェは駅の中ですよ', '카훼와 에끼노 나까데스요', '카페는 역 안이에요', 'なか', ''],
  ['in', 'shop', 'med', 'hotel', '薬局はホテルの中にあります', '약꾜꾸와 호떼루노 나까니 아리마스', '약국은 호텔 안에 있어요', 'なか', ''],

  ['back', 'desk', 'umb', 'ramen', '傘は机の後ろだよ', '카사와 쯔꾸에노 우시로다요', '우산은 책상 뒤야', 'うしろ', 'c'],
  ['back', 'desk', 'bag', 'cafe', 'かばん、テーブルの後ろにありますよ', '카방, 테-부루노 우시로니 아리마스요', '가방은 테이블 뒤에 있어요', 'うしろ', ''],
  ['back', 'desk', 'cat', 'catcafe', '猫、机の後ろに隠れてるよ', '네꼬, 쯔꾸에노 우시로니 카꾸레떼루요', '고양이가 책상 뒤에 숨어 있어', 'うしろ', 'c'],
  ['back', 'box', 'hat', 'yukata', '帽子は箱の後ろですよ', '보-시와 하꼬노 우시로데스요', '모자는 상자 뒤에 있어요', 'うしろ', ''],
  ['back', 'box', 'book', 'flea', '本、箱の後ろに落ちてるよ', '홍, 하꼬노 우시로니 오찌떼루요', '책이 상자 뒤에 떨어져 있어', 'うしろ', 'c'],
  ['back', 'shop', 'wc', 'izakaya', 'トイレは店の裏ですよ', '토이레와 미세노 우라데스요', '화장실은 가게 뒤쪽이에요', 'うら', ''],
  ['back', 'shop', 'bus', 'busstop', 'バス停は駅の後ろにあります', '바스떼-와 에끼노 우시로니 아리마스', '버스 정류장은 역 뒤에 있어요', 'うしろ', ''],
  ['back', 'shop', 'cup', 'park', 'カフェはこのビルの裏だよ', '카훼와 코노 비루노 우라다요', '카페는 이 건물 뒤쪽이야', 'うら', 'c'],
];

export const POS_ROUND = 10;
export const POS_MIN = 5;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 튕긴 그림은 그 자리가 어떻게 들리는지로 바뀌어요 (concept 11-153) */
const TELL = hearMap(POS_KINDS.map((k) => [k.answer, k.say, k.ko]));

/** 줄 → 문제. 보기는 자리 이름이고 화면이 그림으로 그려요. 그림 차례는 문제마다 달라요 */
export function posQuestion(line, r) {
  const [kind, base, item, talk, ja, ko, mean, say, flag] = line;
  const [wko, wmean] = POS_WORDS[say];
  return { kind, base, item, talk, ja, say: ja, ko, mean, casual: flag.includes('c'), word: { say, ko: wko, mean: wmean }, options: shuffleR(POS_KINDS.map((k) => k.answer), r), answer: posKind(kind).answer, tell: TELL };
}

/** 섞되, 같은 자리가 잇달아 나오지 않게 */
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
/** 맞는 그림이 앞 문제와 같은 자리에 있으면 하나 밀어요 (같은 자리만 누르지 않게) */
function spread(qs) {
  qs.forEach((q, i) => { if (i && q.options.indexOf(q.answer) === qs[i - 1].options.indexOf(qs[i - 1].answer)) q.options = [...q.options.slice(1), q.options[0]]; });
  return qs;
}

/** 한 판 10문제: 다섯 자리를 둘씩. "한 판 더"를 네 번 하면 마흔 줄을 다 만나요 */
export function posRound(day, n = 0) {
  const list = POS_KINDS.flatMap((k) => shuffleR(POS_LINES.filter((l) => l[0] === k.key), rng(`pos:${day}:${k.key}`)).slice((n % 4) * 2, (n % 4) * 2 + 2));
  const r = rng(`pos:${day}:${n}`);
  return spread(weave(list, r).map((l) => posQuestion(l, r)));
}

/** 놓친 자리만 한 판: 다섯 ~ 여덟 문제 */
export function posAgain(kinds, day, n = 0) {
  const r = rng(`pos2:${day}:${n}:${kinds.join()}`);
  const same = kinds.flatMap((k) => shuffleR(POS_LINES.filter((l) => l[0] === k), r).slice(0, kinds.length < 2 ? 4 : 2)).slice(0, 7);
  const rest = shuffleR(POS_LINES.filter((l) => !kinds.includes(l[0])), r);
  return spread(weave([...same, ...rest.slice(0, Math.max(1, POS_MIN - same.length))], r).map((l) => posQuestion(l, r)));
}

/** 놓친 문제 → 복습 단어 */
export const posWords = (qs) => [...new Map(qs.map((q) => ['pos:' + q.word.say, { key: 'pos:' + q.word.say, ko: q.word.ko, mean: q.word.mean, say: q.word.say }])).values()];
export const missedPos = (qs, marks) => [...new Set(qs.filter((_, i) => marks[i] === 'miss').map((q) => q.kind))];
