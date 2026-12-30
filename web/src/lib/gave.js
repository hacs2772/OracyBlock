// 누가 줬나 귀 (시안 44 B, concept 11-156): 주고받는 말을 듣고 물건이 누구에게서 누구에게 갔는지 그림으로 골라요
// 모랏따 · 쿠레따 · 아게루 · 쵸-다이 · 코-깡 · 카리루 · 카스. 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

const josa = (w, a, b) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);

/** 방향을 정하는 말: id → { ko, say, mean, rule } */
export const GAVE_WORDS = {
  mora: { ko: '모랏따', say: 'もらった', mean: '받았다', rule: '말한 사람에게 와요' },
  kure: { ko: '쿠레따', say: 'くれた', mean: '줬다', rule: '말한 사람에게 와요' },
  age: { ko: '아게루', say: 'あげる', mean: '주다', rule: '남에게 나가요' },
  cho: { ko: '쵸-다이', say: 'ちょうだい', mean: '줘', rule: '듣는 내가 줘요' },
  kari: { ko: '카리루 · 카스', say: 'かりる', mean: '빌리다 · 빌려주다', rule: '카리따 와요, 카시따 나가요' },
  kou: { ko: '코-깡', say: 'こうかん', mean: '교환', rule: '서로 바꿔요' },
};

/** 다른 한 사람의 얼굴 */
export const GAVE_FACE = { 친구: 'student', 언니: 'youngW2', 형: 'youngM', 여동생: 'kidG', 남동생: 'kidB', 어머니: 'grandma', 이웃: 'auntie2', 점장님: 'master' };
/** 말하는 사람과 얼굴이 비슷할 때 대신 쓰는 얼굴 (둘이 같아 보이면 화살표를 못 읽어요) */
const GAVE_TWIN = [['student', ['youngW', 'student'], 'bob'], ['youngM', ['youngM'], 'office2'], ['kidB', ['driver'], 'youngM'], ['auntie2', ['auntie', 'auntie2'], 'auntie3'], ['youngW2', ['youngW2'], 'bob']];
export const gaveFace = (other, by) => GAVE_TWIN.find(([k, w]) => k === GAVE_FACE[other] && w.includes(by))?.[2] || GAVE_FACE[other];

/**
 * [방향을 정하는 말, 대화(말하는 얼굴), 다른 한 사람, 일본어, 한글, 뜻, 꼭 들을 덩어리 [소리, 한글, 뜻], 표시: c 반말]
 * 여덟 줄씩: 친구 → 말한 사람 · 말한 사람 → 친구 · 말한 사람 → 나 · 나 → 말한 사람 · 서로 바꿈
 */
export const GAVE_LINES = [
  ['mora', 'guesthouse', '친구', 'これ、友達にもらったの', '코레, 토모다찌니 모랏따노', '이거 친구한테 받았어', ['もらった', '모랏따', '받았다'], 'c'],
  ['kure', 'elevator', '언니', 'この帽子、姉がくれたの', '코노 보-시, 아네가 쿠레따노', '이 모자, 언니가 줬어', ['くれた', '쿠레따', '줬다'], 'c'],
  ['mora', 'busstop', '이웃', 'りんご、隣の人にもらいました', '링고, 토나리노 히또니 모라이마시따', '사과, 이웃한테 받았어요', ['もらいました', '모라이마시따', '받았어요'], ''],
  ['kure', 'konbini', '점장님', '店長がコーヒーをくれたんです', '텐쵸-가 코-히-오 쿠레딴데스', '점장님이 커피를 줬어요', ['くれたんです', '쿠레딴데스', '줬어요'], ''],
  ['kari', 'cafe', '친구', 'この傘、友達に借りたの', '코노 카사, 토모다찌니 카리따노', '이 우산, 친구한테 빌렸어', ['かりた', '카리따', '빌렸다'], 'c'],
  ['mora', 'farewell', '어머니', '母に手紙をもらいました', '하하니 테가미오 모라이마시따', '어머니한테 편지를 받았어요', ['もらいました', '모라이마시따', '받았어요'], ''],
  ['kure', 'highway', '친구', '友達が切符をくれたよ', '토모다찌가 킵뿌오 쿠레따요', '친구가 표를 줬어', ['くれた', '쿠레따', '줬다'], 'c'],
  ['kari', 'photo', '형', 'カメラは兄に借りました', '카메라와 아니니 카리마시따', '카메라는 형한테 빌렸어요', ['かりました', '카리마시따', '빌렸어요'], ''],

  ['age', 'elevator', '친구', 'この傘、友達にあげるの', '코노 카사, 토모다찌니 아게루노', '이 우산, 친구한테 줄 거야', ['あげる', '아게루', '주다'], 'c'],
  ['age', 'izakaya', '여동생', 'チョコは妹にあげたよ', '쵸꼬와 이모-또니 아게따요', '초콜릿은 여동생한테 줬어', ['あげた', '아게따', '줬다'], 'c'],
  ['age', 'bar', '친구', '古い服は、友達にあげました', '후루이 후꾸와, 토모다찌니 아게마시따', '오래된 옷은 친구한테 줬어요', ['あげました', '아게마시따', '줬어요'], ''],
  ['kari', 'guesthouse', '친구', '自転車、友達に貸したの', '지뗀샤, 토모다찌니 카시따노', '자전거, 친구한테 빌려줬어', ['かした', '카시따', '빌려줬다'], 'c'],
  ['age', 'photo', '어머니', 'この花は、母にあげるんです', '코노 하나와, 하하니 아게룬데스', '이 꽃은 어머니한테 줄 거예요', ['あげるんです', '아게룬데스', '줄 거예요'], ''],
  ['kari', 'taxi', '남동생', '車は今、弟に貸してます', '쿠루마와 이마, 오또-또니 카시떼마스', '차는 지금 남동생한테 빌려줬어요', ['かしてます', '카시떼마스', '빌려줬어요'], ''],
  ['age', 'plane', '이웃', 'お菓子は、隣の人にあげました', '오까시와, 토나리노 히또니 아게마시따', '과자는 이웃한테 줬어요', ['あげました', '아게마시따', '줬어요'], ''],
  ['kari', 'highway', '친구', 'あの本は、友達に貸してるよ', '아노 홍와, 토모다찌니 카시떼루요', '그 책은 친구한테 빌려줬어', ['かしてる', '카시떼루', '빌려줬다'], 'c'],

  ['age', 'train', '친구', '飴、よかったらあげるよ', '아메, 요깟따라 아게루요', '사탕, 괜찮으면 줄게', ['あげる', '아게루', '주다'], 'c'],
  ['age', 'izakaya', '친구', 'これ、あげます。どうぞ', '코레, 아게마스. 도-조', '이거 줄게요. 받으세요', ['あげます', '아게마스', '줄게요'], ''],
  ['kari', 'guesthouse', '언니', '傘、貸してあげるよ', '카사, 카시떼 아게루요', '우산, 빌려줄게', ['かしてあげる', '카시떼 아게루', '빌려줄게'], 'c'],
  ['age', 'onsen', '이웃', 'みかん、一つあげるね', '미깡, 히또쯔 아게루네', '귤, 하나 줄게', ['あげる', '아게루', '주다'], 'c'],
  ['kari', 'hotel', '친구', 'ペンなら、貸しますよ', '펜나라, 카시마스요', '펜이라면 빌려줄게요', ['かします', '카시마스', '빌려줄게요'], ''],
  ['age', 'busstop', '친구', 'この地図、あげますよ', '코노 치즈, 아게마스요', '이 지도, 줄게요', ['あげます', '아게마스', '줄게요'], ''],
  ['kari', 'konbini', '점장님', '充電器、貸しましょうか？', '쥬-뎅끼, 카시마쇼-까?', '충전기, 빌려줄까요?', ['かしましょう', '카시마쇼-', '빌려줄게요'], ''],
  ['age', 'karaoke', '친구', '多いから、半分あげるよ', '오-이까라, 함붕 아게루요', '많으니까 반 줄게', ['あげる', '아게루', '주다'], 'c'],

  ['cho', 'elevator', '친구', 'それ、一つちょうだい', '소레, 히또쯔 쵸-다이', '그거, 하나 줘', ['ちょうだい', '쵸-다이', '줘'], 'c'],
  ['cho', 'kidinn', '친구', 'お水、ちょうだい', '오미즈, 쵸-다이', '물 줘', ['ちょうだい', '쵸-다이', '줘'], 'c'],
  ['kure', 'karaoke', '친구', 'えっ、これくれるの？', '엣, 코레 쿠레루노?', '어, 이거 나 주는 거야?', ['くれる', '쿠레루', '(나에게) 주다'], 'c'],
  ['kari', 'guesthouse', '언니', 'ごめん、ペン貸して', '고멘, 펜 카시떼', '미안, 펜 좀 빌려줘', ['かして', '카시떼', '빌려줘'], 'c'],
  ['mora', 'shinkansen', '친구', 'この地図、もらってもいいですか？', '코노 치즈, 모랏떼모 이-데스까?', '이 지도, 제가 받아도 돼요?', ['もらっても', '모랏떼모', '받아도'], ''],
  ['kure', 'train', '친구', '写真、くれてありがとう', '샤싱, 쿠레떼 아리가또-', '사진 줘서 고마워', ['くれて', '쿠레떼', '줘서'], 'c'],
  ['kari', 'gate', '형', '充電器、借りてもいいですか？', '쥬-뎅끼, 카리떼모 이-데스까?', '충전기, 빌려도 돼요?', ['かりても', '카리떼모', '빌려도'], ''],
  ['kari', 'taxi', '친구', 'その地図、貸してください', '소노 치즈, 카시떼 쿠다사이', '그 지도 좀 빌려주세요', ['かしてください', '카시떼 쿠다사이', '빌려주세요'], ''],

  ['kou', 'train', '친구', '友達と交換したの', '토모다찌또 코-깡 시따노', '친구랑 바꿨어', ['こうかん', '코-깡', '교환'], 'c'],
  ['kou', 'cafe', '언니', '姉と服を交換しました', '아네또 후꾸오 코-깡 시마시따', '언니랑 옷을 바꿨어요', ['こうかん', '코-깡', '교환'], ''],
  ['kou', 'izakaya', '친구', '席を友達と交換したよ', '세끼오 토모다찌또 코-깡 시따요', '자리를 친구랑 바꿨어', ['こうかん', '코-깡', '교환'], 'c'],
  ['kou', 'elevator', '여동생', 'お弁当、妹と取りかえっこしたの', '오벤또-, 이모-또또 토리까엑꼬시따노', '도시락, 여동생이랑 바꿔 먹었어', ['とりかえっこ', '토리까엑꼬', '서로 바꾸기'], 'c'],
  ['kou', 'shinkansen', '친구', '写真を友達と交換しました', '샤싱오 토모다찌또 코-깡 시마시따', '사진을 친구랑 바꿨어요', ['こうかん', '코-깡', '교환'], ''],
  ['kou', 'farewell', '어머니', '母と、手紙を交換しました', '하하또, 테가미오 코-깡 시마시따', '어머니와 편지를 주고받았어요', ['こうかん', '코-깡', '교환'], ''],
  ['kou', 'gate', '남동생', '弟と部屋を取りかえました', '오또-또또 헤야오 토리까에마시따', '남동생이랑 방을 바꿨어요', ['とりかえました', '토리까에마시따', '바꿨어요'], ''],
  ['kou', 'guesthouse', '친구', '指輪を、友達と交換したの', '유비와오, 토모다찌또 코-깡 시따노', '반지를 친구랑 바꿨어', ['こうかん', '코-깡', '교환'], 'c'],
];

export const GAVE_ROUND = 10;
export const GAVE_MIN = 5;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 늘 같은 차례의 보기 다섯 [누가, 누구에게] (o = 다른 한 사람, w = 말한 사람, i = 나) */
export const GAVE_WAY = [['o', 'w'], ['w', 'o'], ['w', 'i'], ['i', 'w'], ['w', 'o']];
export const wayText = (at, o) => [`${o}${josa(o, '이', '가')} 이 사람에게`, `이 사람이 ${o}에게`, '이 사람이 나에게', '내가 이 사람에게', `${o}${josa(o, '과', '와')} 서로`][at];

/** 줄 → 문제. 보기 차례는 늘 같아요 */
export function gaveQuestion(line) {
  const [kind, talk, other, ja, ko, mean, [say, wko, wmean], flag] = line;
  const at = Math.floor(GAVE_LINES.indexOf(line) / 8);
  const options = GAVE_WAY.map((_, i) => wayText(i, other));
  return { kind, talk, other, at, ja, say: ja, ko, mean, casual: flag.includes('c'), word: { say, ko: wko, mean: wmean }, options, answer: options[at] };
}

const wayOf = (l) => Math.floor(GAVE_LINES.indexOf(l) / 8);
/** 섞되, 같은 방향이 잇달아 나오지 않게 */
function weave(list, r) {
  const left = shuffleR(list, r);
  const out = [];
  while (left.length) {
    const count = (l) => left.filter((x) => wayOf(x) === wayOf(l)).length;
    const ok = left.filter((l) => !out.length || wayOf(l) !== wayOf(out[out.length - 1])).sort((a, b) => count(b) - count(a));
    const x = ok[0] || left[0];
    left.splice(left.indexOf(x), 1);
    out.push(x);
  }
  return out;
}

/** 한 판 10문제: 다섯 방향을 둘씩. "한 판 더"를 네 번 하면 마흔 줄을 다 만나요 */
export function gaveRound(day, n = 0) {
  const list = [0, 1, 2, 3, 4].flatMap((g) => { const at = shuffleR([0, 1, 2, 3], rng(`gve:${day}:${g}`))[n % 4]; return GAVE_LINES.slice(g * 8 + at * 2, g * 8 + at * 2 + 2); });
  return weave(list, rng(`gve:${day}:${n}`)).map(gaveQuestion);
}

/** 놓친 말만 한 판: 놓친 말이 나오는 줄로 다섯 ~ 여덟 문제 */
export function gaveAgain(kinds, day, n = 0) {
  const r = rng(`gve2:${day}:${n}:${kinds.join()}`);
  const same = kinds.flatMap((k) => shuffleR(GAVE_LINES.filter((l) => l[0] === k), r).slice(0, kinds.length < 2 ? 4 : 2)).slice(0, 7);
  const rest = shuffleR(GAVE_LINES.filter((l) => !kinds.includes(l[0])), r);
  return weave([...same, ...rest.slice(0, Math.max(1, GAVE_MIN - same.length))], r).map(gaveQuestion);
}

/** 놓친 문제 → 복습 단어 */
export const gaveWords = (qs) => [...new Map(qs.map((q) => ['gve:' + q.word.say, { key: 'gve:' + q.word.say, ko: q.word.ko, mean: q.word.mean, say: q.word.say }])).values()];
export const missedGave = (qs, marks) => [...new Set(qs.filter((_, i) => marks[i] === 'miss').map((q) => q.kind))];
