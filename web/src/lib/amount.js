// 얼마나 귀 (시안 41 B, concept 11-152): 전부 · 거의 · 반 · 조금 · 전혀. 듣고 브릭 네 칸이 얼마나 찼는지 골라요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

/** 다섯 단계: 0 텅 빔 ~ 4 꽉 참. name 짧은 이름, about 그림 설명, words 그 단계의 말 */
export const AMOUNT_STEPS = [
  { n: 0, name: '전혀', about: '텅 비었어요', words: ['zenzen', 'hitotsumo', 'mattaku'] },
  { n: 1, name: '조금', about: '한 칸만 찼어요', words: ['chotto', 'sukoshi', 'hitokuchi', 'hotondonai'] },
  { n: 2, name: '반', about: '반이 찼어요', words: ['hanbun', 'hanbunko'] },
  { n: 3, name: '거의', about: '한 칸 빼고 다 찼어요', words: ['hotondo', 'daitai', 'hobo'] },
  { n: 4, name: '전부', about: '꽉 찼어요', words: ['zenbu', 'minna', 'marugoto'] },
];
/** 말 하나: id → [일본어 소리, 한글 발음, 뜻] */
const WORDS = {
  zenzen: ['ぜんぜん', '젠젠', '전혀'], hitotsumo: ['ひとつも', '히또쯔모', '하나도'], mattaku: ['まったく', '맛따꾸', '전혀'],
  chotto: ['ちょっと', '춋또', '조금'], sukoshi: ['すこし', '스꼬시', '조금'], hitokuchi: ['ひとくち', '히또꾸찌', '한입'], hotondonai: ['ほとんどない', '호똔도 나이', '거의 없다'],
  hanbun: ['はんぶん', '함붕', '반'], hanbunko: ['はんぶんこ', '함붕꼬', '반씩 나누기'],
  hotondo: ['ほとんど', '호똔도', '거의'], daitai: ['だいたい', '다이따이', '대부분'], hobo: ['ほぼ', '호보', '거의'],
  zenbu: ['ぜんぶ', '젬부', '전부'], minna: ['みんな', '민나', '모두'], marugoto: ['まるごと', '마루고또', '통째로'],
};
/** 얼마나 말 하나 { id, n, ko, mean, say } */
export const amountWord = (id) => {
  const [say, ko, mean] = WORDS[id];
  return { id, n: AMOUNT_STEPS.find((s) => s.words.includes(id)).n, ko, mean, say };
};

/** [말, 대화, 일본어, 한글("{}" 자리에 얼마나 말), 뜻, 반말이면 1]. 단계마다 여덟 줄, 앞뒤 줄은 되도록 다른 말 */
export const AMOUNT_LINES = [
  ['zenzen', 'park', '韓国語は、全然わからない', '캉코꾸고와, {} 와까라나이', '한국어는 전혀 몰라', 1],
  ['hitotsumo', 'konbini', 'パンは、一つもありません', '팡와, {} 아리마셍', '빵은 하나도 없어요'],
  ['zenzen', 'bar', '甘いものは、全然食べません', '아마이 모노와, {} 타베마셍', '단것은 전혀 안 먹어요'],
  ['mattaku', 'guesthouse', '昨日は、まったく寝てないの', '키노-와, {} 네떼나이노', '어제는 전혀 못 잤어', 1],
  ['zenzen', 'rain', '今日は、全然寒くないね', '쿄-와, {} 사무꾸나이네', '오늘은 전혀 안 춥네', 1],
  ['hitotsumo', 'tonari', 'お土産、一つも買ってないよ', '오미야게, {} 캇떼나이요', '선물은 하나도 안 샀어', 1],
  ['zenzen', 'hotel', '夜は、全然うるさくないですよ', '요루와, {} 우루사꾸나이데스요', '밤에는 전혀 안 시끄러워요'],
  ['mattaku', 'fuji', '富士山、まったく見えませんね', '후지산, {} 미에마셍네', '후지산이 전혀 안 보이네요'],

  ['chotto', 'nomikai', '今日は、ちょっとだけ飲んだよ', '쿄-와, {}다께 논다요', '오늘은 조금만 마셨어', 1],
  ['sukoshi', 'photo', '韓国語が、少しできます', '캉코꾸고가, {} 데끼마스', '한국어를 조금 할 줄 알아요'],
  ['chotto', 'taxi', 'ここから、ちょっと歩きます', '코꼬까라, {} 아루끼마스', '여기서부터 조금 걸어요'],
  ['hotondonai', 'omiyage', 'クッキーは、もうほとんどないです', '쿡끼-와, 모- {}데스', '쿠키는 이제 거의 없어요'],
  ['chotto', 'izakaya', 'お酒、ちょっと残ってるよ', '오사께, {} 노꼿떼루요', '술이 조금 남았어', 1],
  ['sukoshi', 'yatai', 'からしは、少しだけつけてね', '카라시와, {}다께 쯔께떼네', '겨자는 조금만 찍어', 1],
  ['hitokuchi', 'cafe', 'このケーキ、一口食べる？', '코노 케-끼, {} 타베루?', '이 케이크 한입 먹을래?', 1],
  ['hotondonai', 'platform', '時間が、ほとんどないよ', '지깡가, {}요', '시간이 거의 없어', 1],

  ['hanbun', 'park2', 'これ、半分食べる？', '코레, {} 타베루?', '이거 반 먹을래?', 1],
  ['hanbunko', 'kitchen', 'おまんじゅう、半分こしよう', '오만쥬-, {} 시요-', '만주 반씩 나눠 먹자', 1],
  ['hanbun', 'omiyage', '今日だけ、半分の値段です', '쿄-다께, {}노 네단데스', '오늘만 반값이에요'],
  ['hanbun', 'fuji', 'やっと、半分まで来ました', '얏또, {}마데 키마시따', '이제야 반까지 왔어요'],
  ['hanbun', 'ramen', 'ご飯は、半分にしますか？', '고항와, {}니 시마스까?', '밥은 반만 드릴까요?'],
  ['hanbunko', 'tonari', 'タクシー代、半分こでいい？', '타꾸시-다이, {}데 이-?', '택시비 반씩 내도 돼?', 1],
  ['hanbun', 'izakaya2', 'ビール、まだ半分あるよ', '비-루, 마다 {} 아루요', '맥주 아직 반 있어', 1],
  ['hanbun', 'gate', 'お客さんは、半分降りましたね', '오꺄꾸상와, {} 오리마시따네', '손님이 반은 내렸네요'],

  ['hotondo', 'sushi', '席は、ほとんどいっぱいです', '세끼와, {} 입빠이데스', '자리가 거의 다 찼어요'],
  ['daitai', 'bar', 'お客さんは、だいたい近所の人です', '오꺄꾸상와, {} 킨죠노 히또데스', '손님은 대부분 동네 사람이에요'],
  ['hotondo', 'summit', 'もう、ほとんど着いたよ', '모-, {} 쯔이따요', '이제 거의 다 왔어', 1],
  ['hobo', 'hotel', '工事は、ほぼ終わりました', '코-지와, {} 오와리마시따', '공사는 거의 끝났어요'],
  ['hotondo', 'yatai', '冬は、ほとんど毎日来るよ', '후유와, {} 마이니찌 쿠루요', '겨울에는 거의 매일 와', 1],
  ['daitai', 'guesthouse', '韓国語、だいたいわかるよ', '캉코꾸고, {} 와까루요', '한국어는 대부분 알아들어', 1],
  ['hotondo', 'cafe', 'ケーキは、ほとんど売れました', '케-끼와, {} 우레마시따', '케이크는 거의 다 팔렸어요'],
  ['hobo', 'aquarium', '席は、ほぼ満員です', '세끼와, {} 망인데스', '자리가 거의 꽉 찼어요'],

  ['zenbu', 'omiyage', 'これは、全部売れました', '코레와, {} 우레마시따', '이건 전부 팔렸어요'],
  ['minna', 'nomikai', 'みんな、もう帰ったよ', '{}, 모- 카엣따요', '모두 벌써 집에 갔어', 1],
  ['zenbu', 'kushikatsu', 'これ、全部一人で食べたの？', '코레, {} 히또리데 타베따노?', '이거 전부 혼자 먹었어?', 1],
  ['marugoto', 'cafe', 'りんごが、まるごと入ってますよ', '링고가, {} 하잇떼마스요', '사과가 통째로 들어 있어요'],
  ['zenbu', 'izakaya', 'ここのお酒、全部飲んだよ', '코꼬노 오사께, {} 논다요', '여기 술은 전부 마셔 봤어', 1],
  ['minna', 'park', '孫は、みんな元気よ', '마고와, {} 겡끼요', '손주들은 모두 잘 지내', 1],
  ['zenbu', 'hotel', '荷物は、全部お部屋にあります', '니모쯔와, {} 오헤야니 아리마스', '짐은 전부 방에 있어요'],
  ['marugoto', 'kitchen', 'この魚、まるごと食べられるよ', '코노 사까나, {} 타베라레루요', '이 생선은 통째로 먹을 수 있어', 1],
];
/** 단계마다 여덟 줄 */
const stepLines = (n) => AMOUNT_LINES.filter((l) => amountWord(l[0]).n === n);

export const AMOUNT_ROUND = 10;
export const AMOUNT_MIN = 5;
/** 보기는 늘 텅 빔 → 꽉 참 순서 */
const OPTIONS = ['0', '1', '2', '3', '4'];

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 맞힌 뒤 나란히 보여 줄 셋: 한 칸 적은 말 · 이 말 · 한 칸 많은 말. "거의 없다"는 "거의"와 견줘요 */
function nearOf(word) {
  if (word.id === 'hotondonai') return [amountWord('zenzen'), word, amountWord('hotondo')];
  const from = Math.max(0, Math.min(2, word.n - 1));
  return [0, 1, 2].map((d) => (from + d === word.n ? word : amountWord(AMOUNT_STEPS[from + d].words[0])));
}

/** 줄 → 문제 */
export function amountQuestion(line) {
  const [wid, talk, ja, ko, mean, casual] = line;
  const word = amountWord(wid);
  const [pre, post] = ko.split('{}');
  return { id: wid, n: word.n, talk, ja, say: ja, ko: pre + word.ko + post, pre, post, mean, casual: !!casual, word, options: OPTIONS, answer: String(word.n), near: nearOf(word) };
}

/** 섞되, 답 칸이 잇달아 같지 않게 */
function weave(list, r) {
  const left = shuffleR(list, r);
  const out = [];
  while (left.length) {
    const count = (l) => left.filter((x) => amountWord(x[0]).n === amountWord(l[0]).n).length;
    const prev = out.length ? amountWord(out[out.length - 1][0]).n : -1;
    const ok = left.filter((l) => amountWord(l[0]).n !== prev).sort((a, b) => count(b) - count(a));
    const x = ok[0] || left[0];
    left.splice(left.indexOf(x), 1);
    out.push(x);
  }
  return out;
}

/** 한 판 10문제: 다섯 단계가 둘씩. "한 판 더"를 네 번 하면 마흔 줄을 다 만나요 */
export function amountRound(day, n = 0) {
  const list = AMOUNT_STEPS.flatMap((s) => {
    const mine = stepLines(s.n);
    const at = shuffleR([0, 1, 2, 3], rng(`amt:${day}:${s.n}`))[n % 4];
    return [mine[at * 2], mine[at * 2 + 1]];
  });
  return weave(list, rng(`amt:${day}:${n}`)).map(amountQuestion);
}

/** 놓친 말만 한 판: 놓친 말의 줄, 모자라면 같은 단계 줄부터 다섯 문제까지 */
export function amountAgain(ids, day, n = 0) {
  const r = rng(`amt2:${day}:${n}:${ids.join()}`);
  const list = shuffleR(AMOUNT_LINES.filter((l) => ids.includes(l[0])), r).slice(0, AMOUNT_ROUND);
  const steps = new Set(ids.map((id) => amountWord(id).n));
  const rest = shuffleR(AMOUNT_LINES.filter((l) => !list.includes(l)), r).sort((a, b) => steps.has(amountWord(b[0]).n) - steps.has(amountWord(a[0]).n));
  while (list.length < AMOUNT_MIN) list.push(rest.shift());
  return weave(list, r).map(amountQuestion);
}

/** 놓친 문제 → 복습 단어 */
export const amountWords = (qs) => [...new Map(qs.map((q) => ['amt:' + q.word.say, { key: 'amt:' + q.word.say, ko: q.word.ko, mean: q.word.mean, say: q.word.say }])).values()];
export const missedAmounts = (qs, marks) => [...new Set(qs.filter((_, i) => marks[i] === 'miss').map((q) => q.id))];

/** 끝 화면: 많은 것부터 단계마다 이번에 들은 말과 맞힌 수 */
export const amountScore = (qs, marks) => [...AMOUNT_STEPS].reverse().map((step) => {
  const at = qs.map((q, i) => [q, marks[i]]).filter(([q]) => q.n === step.n);
  return { step, words: [...new Set(at.map(([q]) => q.id))].map(amountWord), total: at.length, ok: at.filter(([, m]) => m === 'ok').length };
}).filter((x) => x.total);
