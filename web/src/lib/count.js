// 세는 말 귀 (시안 40 B, concept 11-151): "삼본"을 듣고 긴 브릭이 셋 놓인 그림을 골라요. 무엇을 세느냐에 따라 숫자 소리가 바뀌는 다섯 가지
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

const NUM_KO = ['한', '두', '세', '네', '다섯'];
const NUM_ONE = ['하나', '둘', '셋', '넷', '다섯'];
/**
 * 세는 말 다섯 묶음: name 소리 이름, what 무엇을, ex 보기, words 하나부터 다섯까지 [일본어 소리, 한글 발음], mean(n) 단어 뜻
 */
export const COUNT_FAMS = [
  { id: 'any', name: '쯔', what: '아무거나', ex: '귤, 빵', mean: (n) => `${NUM_KO[n - 1]} 개`,
    words: [['ひとつ', '히또쯔'], ['ふたつ', '후따쯔'], ['みっつ', '밋쯔'], ['よっつ', '욧쯔'], ['いつつ', '이쯔쯔']] },
  { id: 'flat', name: '마이', what: '납작한 것', ex: '표, 접시', mean: (n) => `${NUM_KO[n - 1]} 장`,
    words: [['いちまい', '이찌마이'], ['にまい', '니마이'], ['さんまい', '삼마이'], ['よんまい', '욤마이'], ['ごまい', '고마이']] },
  { id: 'long', name: '혼 · 본 · 뽄', what: '길쭉한 것', ex: '병, 꼬치', mean: (n) => `길쭉한 것 ${NUM_ONE[n - 1]}`,
    words: [['いっぽん', '입뽄'], ['にほん', '니혼'], ['さんぼん', '삼본'], ['よんほん', '욘혼'], ['ごほん', '고혼']] },
  { id: 'cup', name: '하이 · 바이 · 빠이', what: '잔과 그릇', ex: '맥주, 라멘', mean: (n) => `${NUM_KO[n - 1]} 잔`,
    words: [['いっぱい', '입빠이'], ['にはい', '니하이'], ['さんばい', '삼바이'], ['よんはい', '욘하이'], ['ごはい', '고하이']] },
  { id: 'man', name: '리 · 닝', what: '사람', ex: '혼자, 둘이서', mean: (n) => `${NUM_KO[n - 1]} 명`,
    words: [['ひとり', '히또리'], ['ふたり', '후따리'], ['さんにん', '산닝'], ['よにん', '요닝'], ['ごにん', '고닝']] },
];
export const countFam = (id) => COUNT_FAMS.find((f) => f.id === id);

/** [묶음, 몇, 대화, 일본어, 한글("{}" 자리에 세는 말), 뜻, 반말이면 1]. 하나 · 둘 · 셋은 두 줄씩, 넷 · 다섯은 한 줄씩 */
export const COUNT_LINES = [
  ['any', 1, 'park', 'みかん、一つ食べる？', '미깡, {} 타베루?', '귤 하나 먹을래?', 1],
  ['any', 1, 'konbini', '袋は一つでいいですか？', '후꾸로와 {}데 이-데스까?', '봉투는 하나면 될까요?'],
  ['any', 2, 'cafe', 'ケーキは二つですね？', '케-끼와 {}데스네?', '케이크는 두 개죠?'],
  ['any', 2, 'omiyage', '二つ買うと、安いですよ', '{} 카우또, 야스이데스요', '두 개 사면 싸요'],
  ['any', 3, 'yatai', 'たこ焼き、三つ残ってるよ', '타꼬야끼, {} 노꼿떼루요', '타코야키 세 개 남았어', 1],
  ['any', 3, 'hotel', '荷物は三つですか？', '니모쯔와 {}데스까?', '짐은 세 개예요?'],
  ['any', 4, 'guesthouse', 'プリン、四つ買ってきたよ', '푸링, {} 캇떼 키따요', '푸딩 네 개 사 왔어', 1],
  ['any', 5, 'sushi', 'お寿司、あと五つあるよ', '오스시, 아또 {} 아루요', '초밥 아직 다섯 개 있어', 1],
  ['flat', 1, 'gate', '切符は一枚ですか？', '킵뿌와 {}데스까?', '표는 한 장이에요?'],
  ['flat', 1, 'askphoto', '写真、もう一枚撮るね', '샤싱, 모- {} 토루네', '사진 한 장 더 찍을게', 1],
  ['flat', 2, 'platform', '切符は二枚ですね', '킵뿌와 {}데스네', '표는 두 장이죠'],
  ['flat', 2, 'ramen', 'お皿、二枚いりますか？', '오사라, {} 이리마스까?', '접시 두 장 필요해요?'],
  ['flat', 3, 'drugstore', 'このタオル、三枚で千円です', '코노 타오루, {}데 셍엔데스', '이 수건, 세 장에 천 엔이에요'],
  ['flat', 3, 'aquarium', '大人の券、三枚ですね', '오또나노 켕, {}데스네', '어른 표 세 장이죠'],
  ['flat', 4, 'park2', 'クッキー、四枚も食べたの？', '쿡끼-, {}모 타베따노?', '쿠키를 네 장이나 먹었어?', 1],
  ['flat', 5, 'fuji', '写真、五枚も撮ったの？', '샤싱, {}모 톳따노?', '사진을 다섯 장이나 찍었어?', 1],
  ['long', 1, 'rain', '傘、一本貸しましょうか？', '카사, {} 카시마쇼-까?', '우산 하나 빌려줄까요?'],
  ['long', 1, 'izakaya', '焼き鳥、もう一本どう？', '야끼또리, 모- {} 도-?', '닭꼬치 하나 더 어때?', 1],
  ['long', 2, 'izakaya2', 'ビール、二本でいい？', '비-루, {}데 이-?', '맥주 두 병이면 돼?', 1],
  ['long', 2, 'konbini', 'お茶、二本買うと安いですよ', '오쨔, {} 카우또 야스이데스요', '차, 두 병 사면 싸요'],
  ['long', 3, 'kushikatsu', 'ビール、三本ですね？', '비-루, {}데스네?', '맥주 세 병이죠?'],
  ['long', 3, 'kitchen', 'バナナ、三本あるから食べて', '바나나, {} 아루까라 타베떼', '바나나 세 개 있으니까 먹어', 1],
  ['long', 4, 'kushikatsu', '串カツ、もう四本食べたよ', '쿠시까쯔, 모- {} 타베따요', '꼬치튀김, 벌써 네 개 먹었어', 1],
  ['long', 5, 'summit', '水、五本も持ってきたの？', '미즈, {}모 못떼 키따노?', '물을 다섯 병이나 가져왔어?', 1],
  ['cup', 1, 'bar', 'もう一杯飲みませんか？', '모- {} 노미마셍까?', '한 잔 더 안 마실래요?'],
  ['cup', 1, 'yatai', '一杯だけ、付き合ってよ', '{}다께, 쯔끼앗떼요', '한 잔만 같이 마셔 줘', 1],
  ['cup', 2, 'ramen', 'ラーメン、二杯ですね？', '라-멘, {}데스네?', '라멘 두 그릇이죠?'],
  ['cup', 2, 'cafe', 'コーヒー、二杯で五百円です', '코-히-, {}데 고햐꾸엔데스', '커피 두 잔에 500엔이에요'],
  ['cup', 3, 'nomikai', 'ビール、三杯も飲んだの？', '비-루, {}모 논다노?', '맥주를 세 잔이나 마셨어?', 1],
  ['cup', 3, 'ryokan', 'ご飯、三杯食べましたね', '고항, {} 타베마시따네', '밥 세 그릇 드셨네요'],
  ['cup', 4, 'onsen', 'お茶、四杯いれますね', '오쨔, {} 이레마스네', '차 네 잔 따를게요'],
  ['cup', 5, 'tonari', '今日は、もう五杯飲んだよ', '쿄-와, 모- {} 논다요', '오늘은 벌써 다섯 잔 마셨어', 1],
  ['man', 1, 'izakaya', '一人で飲んでるの？', '{}데 논데루노?', '혼자 마시고 있어?', 1],
  ['man', 1, 'sushi', '一人なら、すぐ座れますよ', '{}나라, 스구 스와레마스요', '한 명이면 바로 앉아요'],
  ['man', 2, 'bar', '二人で旅行ですか？', '{}데 료꼬-데스까?', '둘이서 여행이에요?'],
  ['man', 2, 'photo', '二人の写真、撮ろうか？', '{}노 샤싱, 토로-까?', '둘이 있는 사진 찍어 줄까?', 1],
  ['man', 3, 'cafe', '三人なら、こちらへどうぞ', '{}나라, 코찌라에 도-조', '세 명이면 이쪽으로 오세요'],
  ['man', 3, 'park', '子どもが三人いるの', '코도모가 {} 이루노', '아이가 셋 있어', 1],
  ['man', 4, 'nomikai', '四人で来たの？', '{}데 키따노?', '네 명이서 왔어?', 1],
  ['man', 5, 'taxi', '五人だと、乗れませんね', '{}다또, 노레마셍네', '다섯 명이면 못 타요'],
];

export const COUNT_ROUND = 10;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 세는 말 하나 { ko, mean, say } */
export const countWord = (fam, n) => {
  const f = countFam(fam);
  const [say, ko] = f.words[n - 1];
  return { ko, mean: f.mean(n), say };
};

/** 줄 → 문제. options: 그림 다섯 장의 개수 '1'~'5'(섞어서), near: 이어서 세면 [n-1, n, n+1] */
export function countQuestion(line, seed) {
  const [fam, n, talk, ja, ko, mean, casual] = line;
  const word = countWord(fam, n);
  const [pre, post] = ko.split('{}');
  const from = Math.max(1, Math.min(3, n - 1));
  return {
    id: fam + n, fam, n, talk, ja, say: ja, ko: pre + word.ko + post, pre, post, mean, casual: !!casual, word,
    options: shuffleR(['1', '2', '3', '4', '5'], rng('cq:' + seed)), answer: String(n),
    near: [0, 1, 2].map((d) => ({ n: from + d, ...countWord(fam, from + d) })),
  };
}

/** 다섯 묶음이 번갈아 나오게 (같은 묶음이 잇달아 나오지 않게) */
function weave(list, r) {
  const by = COUNT_FAMS.map((f) => list.filter((l) => l[0] === f.id));
  const out = [];
  let prev = null;
  while (out.length < list.length) {
    const left = shuffleR(by.filter((b) => b.length), r).sort((a, b) => b.length - a.length);
    const b = left.find((x) => x[0][0] !== prev) || left[0];
    prev = b[0][0];
    out.push(b.shift());
  }
  return out;
}

/** 한 판 10문제: 묶음마다 둘씩(다른 개수로). "한 판 더"를 누를 때마다 이어서 나와서 네 판이면 마흔 줄을 다 만나요 */
export function countRound(day, n = 0) {
  const r = rng(`cnt:${day}:${n}`);
  const list = COUNT_FAMS.flatMap((f) => {
    const mine = COUNT_LINES.filter((l) => l[0] === f.id);
    // 하루 순서: 개수가 다른 줄끼리 둘씩 짝을 지어 섞어요
    const half = [[0, 2, 4, 6].map((i) => mine[i]), [1, 3, 5, 7].map((i) => mine[i])];
    const at = shuffleR([0, 1, 2, 3], rng(`cnt:${day}:${f.id}`))[n % 4];
    return [half[0][at], half[1][(at + 1) % 4]];
  });
  return weave(list, r).map((l, k) => countQuestion(l, `${day}:${n}:${k}`));
}

/** 놓친 말만 한 판: 놓친 세는 말의 줄 모두, 모자라면 같은 묶음의 다른 개수로 다섯 문제까지 */
export const COUNT_MIN = 5;
export function countAgain(ids, day, n = 0) {
  const r = rng(`cnt2:${day}:${n}:${ids.join()}`);
  const list = COUNT_LINES.filter((l) => ids.includes(l[0] + l[1])).slice(0, COUNT_ROUND);
  const fams = new Set(list.map((l) => l[0]));
  const rest = shuffleR(COUNT_LINES.filter((l) => !list.includes(l)), r).sort((a, b) => fams.has(b[0]) - fams.has(a[0]));
  while (list.length < COUNT_MIN) list.push(rest.shift());
  return weave(list, r).map((l, k) => countQuestion(l, `again:${day}:${n}:${k}`));
}

/** 놓친 문제 → 복습 단어 */
export const countWords = (qs) => [...new Map(qs.map((q) => ['cnt:' + q.word.say, { key: 'cnt:' + q.word.say, ...q.word }])).values()];
export const missedCounts = (qs, marks) => [...new Set(qs.filter((_, i) => marks[i] === 'miss').map((q) => q.id))];

/** 끝 화면: 묶음마다 이번 판에 나온 말과 맞힌 수 */
export const countScore = (qs, marks) => COUNT_FAMS.map((f) => {
  const at = qs.map((q, i) => [q, marks[i]]).filter(([q]) => q.fam === f.id);
  return { fam: f, total: at.length, ok: at.filter(([, m]) => m === 'ok').length };
}).filter((x) => x.total);
