// 숫자 귀 (concept 11-93): 가격 · 시간 · 번호 · 며칠을 듣고 숫자 고르기
// 대사를 따로 쓰지 않고 숫자 단어 조각을 이어 문제를 만들어요 (웹·앱 같이 씀, 브라우저 기능 없음)
// 조각 = { ja: 히라가나, ko: 한글 발음, mean: 뜻 }. 말풍선은 조각을 띄어 써서 숫자 덩어리가 보이게
// 한글 발음은 앱 표기대로: 긴 소리 "-", 말 중간 か·た행은 된소리, つ=쯔, っ는 받침, 조각 끝 ん은 ㅇ

/** 문제 종류 */
export const NUM_KINDS = [
  ['mix', '섞어서'],
  ['price', '가격'],
  ['time', '시간'],
  ['no', '번호'],
  ['date', '며칠'],
];
export const numKind = (k) => (NUM_KINDS.some(([x]) => x === k) ? k : 'mix');
const ASK = { price: '얼마라고 했을까요?', time: '몇 시라고 했을까요?', no: '몇 번이라고 했을까요?', date: '며칠이라고 했을까요?' };
export const NUM_ROUND = 10;

const p = (ja, ko, mean) => ({ ja, ko, mean });
const ONE = [null, p('いち', '이찌', '1'), p('に', '니', '2'), p('さん', '산', '3'), p('よん', '욘', '4'), p('ご', '고', '5'), p('ろく', '로꾸', '6'), p('なな', '나나', '7'), p('はち', '하찌', '8'), p('きゅう', '큐-', '9')];
const TEN = [null, p('じゅう', '쥬-', '10'), p('にじゅう', '니쥬-', '20'), p('さんじゅう', '산쥬-', '30'), p('よんじゅう', '욘쥬-', '40'), p('ごじゅう', '고쥬-', '50'), p('ろくじゅう', '로꾸쥬-', '60'), p('ななじゅう', '나나쥬-', '70'), p('はちじゅう', '하찌쥬-', '80'), p('きゅうじゅう', '큐-쥬-', '90')];
const HUN = [null, p('ひゃく', '햐꾸', '100'), p('にひゃく', '니햐꾸', '200'), p('さんびゃく', '삼뱌꾸', '300'), p('よんひゃく', '욘햐꾸', '400'), p('ごひゃく', '고햐꾸', '500'), p('ろっぴゃく', '롭뺘꾸', '600'), p('ななひゃく', '나나햐꾸', '700'), p('はっぴゃく', '합뺘꾸', '800'), p('きゅうひゃく', '큐-햐꾸', '900')];
const THO = [null, p('せん', '셍', '1,000'), p('にせん', '니셍', '2,000'), p('さんぜん', '산젱', '3,000'), p('よんせん', '욘셍', '4,000'), p('ごせん', '고셍', '5,000'), p('ろくせん', '로꾸셍', '6,000'), p('ななせん', '나나셍', '7,000'), p('はっせん', '핫셍', '8,000'), p('きゅうせん', '큐-셍', '9,000')];
const MAN = [null, p('いちまん', '이찌망', '10,000'), p('にまん', '니망', '20,000')];
const HOUR = [null, p('いちじ', '이찌지', '1시'), p('にじ', '니지', '2시'), p('さんじ', '산지', '3시'), p('よじ', '요지', '4시'), p('ごじ', '고지', '5시'), p('ろくじ', '로꾸지', '6시'), p('しちじ', '시찌지', '7시'), p('はちじ', '하찌지', '8시'), p('くじ', '쿠지', '9시'), p('じゅうじ', '쥬-지', '10시'), p('じゅういちじ', '쥬-이찌지', '11시'), p('じゅうにじ', '쥬-니지', '12시')];
const MIN = { 5: p('ごふん', '고훙', '5분'), 10: p('じゅっぷん', '쥽뿡', '10분'), 15: p('じゅうごふん', '쥬-고훙', '15분'), 20: p('にじゅっぷん', '니쥽뿡', '20분'), 30: p('はん', '항', '30분 (반)'), 40: p('よんじゅっぷん', '욘쥽뿡', '40분'), 45: p('よんじゅうごふん', '욘쥬-고훙', '45분'), 50: p('ごじゅっぷん', '고쥽뿡', '50분') };
const MONTH = [null, p('いちがつ', '이찌가쯔', '1월'), p('にがつ', '니가쯔', '2월'), p('さんがつ', '상가쯔', '3월'), p('しがつ', '시가쯔', '4월'), p('ごがつ', '고가쯔', '5월'), p('ろくがつ', '로꾸가쯔', '6월'), p('しちがつ', '시찌가쯔', '7월'), p('はちがつ', '하찌가쯔', '8월'), p('くがつ', '쿠가쯔', '9월'), p('じゅうがつ', '쥬-가쯔', '10월'), p('じゅういちがつ', '쥬-이찌가쯔', '11월'), p('じゅうにがつ', '쥬-니가쯔', '12월')];
const DAY_SPECIAL = { 1: ['ついたち', '쯔이따찌'], 2: ['ふつか', '후쯔까'], 3: ['みっか', '믹까'], 4: ['よっか', '욕까'], 5: ['いつか', '이쯔까'], 6: ['むいか', '무이까'], 7: ['なのか', '나노까'], 8: ['ようか', '요-까'], 9: ['ここのか', '코꼬노까'], 10: ['とおか', '토-까'], 14: ['じゅうよっか', '쥬-욕까'], 20: ['はつか', '하쯔까'], 24: ['にじゅうよっか', '니쥬-욕까'] };
const DAY_ONE = [null, ['いち', '이찌'], ['に', '니'], ['さん', '산'], ['よん', '욘'], ['ご', '고'], ['ろく', '로꾸'], ['しち', '시찌'], ['はち', '하찌'], ['く', '쿠']];
function dayPiece(d) {
  if (DAY_SPECIAL[d]) return p(DAY_SPECIAL[d][0], DAY_SPECIAL[d][1], `${d}일`);
  const t = Math.floor(d / 10), o = d % 10;
  const tj = ['', 'じゅう', 'にじゅう', 'さんじゅう'][t], tk = ['', '쥬-', '니쥬-', '산쥬-'][t];
  const [oj, ok] = o ? DAY_ONE[o] : ['', ''];
  return p(`${tj}${oj}にち`, `${tk}${ok}니찌`, `${d}일`);
}

/** 1 ~ 29,999 → 조각들 (万 · 千 · 百 · 十 · 一) */
export function numPieces(v) {
  const out = [];
  const m = Math.floor(v / 10000), th = Math.floor(v / 1000) % 10, h = Math.floor(v / 100) % 10, t = Math.floor(v / 10) % 10, o = v % 10;
  if (m) out.push(MAN[m]);
  if (th) out.push(THO[th]);
  if (h) out.push(HUN[h]);
  if (t) out.push(TEN[t]);
  if (o) out.push(ONE[o]);
  return out;
}
const comma = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// 같은 장면에서 나오는 말 (앞 · 뒤). 장소는 그 대화의 작품 · 얼굴을 빌려 써요
const SCENES = {
  price: [
    { talk: 'konbini', range: [100, 2000, 10], pre: ['', ''], post: ['です', '데스'] },
    { talk: 'izakaya', range: [2000, 9000, 100], pre: ['おかいけい、', '오까이께-, '], post: ['です', '데스'] },
    { talk: 'taxi', range: [700, 6000, 10], pre: ['', ''], post: ['に なります', '니 나리마스'] },
    { talk: 'omiyage', range: [500, 5000, 50], pre: ['こちらは ', '코찌라와 '], post: ['です', '데스'] },
    { talk: 'hotel', range: [8000, 24000, 100], pre: ['いっぱく ', '입빠꾸 '], post: ['です', '데스'] },
  ],
  time: [
    { talk: 'busstop', pre: ['つぎの バスは ', '쯔기노 바스와 '], post: ['です', '데스'] },
    { talk: 'platform', pre: ['でんしゃは ', '덴샤와 '], post: ['に でます', '니 데마스'] },
    { talk: 'hotel', pre: ['チェックアウトは ', '첵꾸아우또와 '], post: ['です', '데스'], noMin: true },
    { talk: 'ryokan', pre: ['ちょうしょくは ', '쵸-쇼꾸와 '], post: ['からです', '까라데스'] },
  ],
  no: [
    { talk: 'platform', max: 14, unit: p('ばんせん', '반셍', '번 승강장'), post: ['です', '데스'], show: (n) => `${n}번 승강장` },
    { talk: 'busstop', max: 99, unit: p('ばんの バス', '반노 바스', '번 버스'), post: ['です', '데스'], show: (n) => `${n}번 버스` },
    { talk: 'gate', max: 30, unit: p('ばんゲート', '방게-또', '번 탑승구'), post: ['です', '데스'], show: (n) => `${n}번 탑승구` },
  ],
  date: [
    { talk: 'hotel', pre: ['ごよやくは ', '고요야꾸와 '], post: ['ですね', '데스네'] },
    { talk: 'plane', pre: ['かえりは ', '카에리와 '], post: ['です', '데스'] },
    { talk: 'festival', pre: ['おまつりは ', '오마쯔리와 '], post: ['です', '데스'] },
  ],
};

// 헷갈리는 짝: 시간 · 날짜 (소리가 닮은 것)
const HOUR_NEAR = { 1: [7, 11], 7: [1, 4], 4: [9, 7], 9: [4, 5], 2: [12, 10], 12: [2, 10], 11: [1, 7], 10: [2, 12], 3: [8, 5], 5: [9, 3], 6: [8, 9], 8: [6, 3] };
const MIN_NEAR = { 0: [10, 15], 5: [50, 15], 10: [50, 15], 15: [5, 50, 45], 20: [10, 40], 30: [20, 40], 40: [45, 20], 45: [40, 15], 50: [10, 15, 5] };
const DAY_NEAR = { 1: [7, 11], 2: [20, 12], 3: [6, 13], 4: [8, 14, 24], 5: [2, 15], 6: [3, 16], 7: [1, 17], 8: [4, 18], 9: [10, 19], 10: [9, 20], 14: [4, 24, 8], 20: [2, 12, 22], 24: [4, 14, 28] };
const MON_NEAR = { 4: [7, 9], 7: [4, 1], 9: [4, 5], 1: [11, 7], 11: [1, 12], 2: [12, 10], 12: [2, 11], 10: [12, 2], 3: [8, 6], 5: [9, 6], 6: [8, 3], 8: [6, 3] };

/** 같은 이름이면 같은 순서가 나오는 난수 */
export function numRng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483646 + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];
const shuffle = (arr, rnd) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** 틀린 보기 4개: 소리가 닮은 후보부터, 모자라면 가까운 값 */
function fill(answer, near, more, rnd) {
  const out = [];
  for (const x of [...shuffle(near, rnd), ...shuffle(more, rnd)]) {
    if (x !== answer && !out.includes(x)) out.push(x);
    if (out.length === 4) break;
  }
  return out;
}

function priceQ(rnd) {
  const sc = pick(SCENES.price, rnd);
  const [lo, hi, step] = sc.range;
  const v = lo + Math.floor(rnd() * ((hi - lo) / step + 1)) * step;
  const pieces = numPieces(v);
  // 헷갈리는 값: 조각 하나의 자리를 옮기거나(800 ↔ 80 ↔ 8,000) 두 자리를 맞바꾸거나 하나를 빼요
  const digits = [Math.floor(v / 10000), Math.floor(v / 1000) % 10, Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10];
  const val = (d) => d[0] * 10000 + d[1] * 1000 + d[2] * 100 + d[3] * 10 + d[4];
  const near = [];
  for (let i = 0; i < 5; i++) {
    if (!digits[i]) continue;
    for (const j of [i - 1, i + 1]) {
      if (j < 0 || j > 4 || digits[j]) continue;
      const d = [...digits]; d[j] = d[i]; d[i] = 0; near.push(val(d));
    }
    for (let j = i + 1; j < 5; j++) if (digits[j] && digits[j] !== digits[i]) { const d = [...digits]; [d[i], d[j]] = [d[j], d[i]]; near.push(val(d)); }
  }
  const more = [];
  for (let i = 0; i < 5; i++) if (digits[i]) { const d = [...digits]; d[i] = 0; more.push(val(d)); }
  for (let i = 1; i < 5; i++) if (digits[i]) for (const k of [-1, 1, 2]) { const d = [...digits]; d[i] = ((d[i] + k - 1 + 9) % 9) + 1; more.push(val(d)); }
  for (let k = 1; k <= 6; k++) more.push(v + k * step, v - k * step, v * 2, Math.round(v / 2 / step) * step);
  const wrong = fill(v, near.filter((x) => x > 0 && x < 30000), more.filter((x) => x > 0 && x < 30000), rnd);
  return {
    kind: 'price', talk: sc.talk, pre: sc.pre, post: sc.post,
    pieces: [...pieces, p('えん', '엔', '엔')], num: pieces,
    answer: `${comma(v)}엔`, wrong: wrong.map((x) => `${comma(x)}엔`),
  };
}

function timeQ(rnd) {
  const sc = pick(SCENES.time, rnd);
  const h = 1 + Math.floor(rnd() * 12);
  const m = sc.noMin ? 0 : pick([0, 5, 10, 15, 20, 30, 40, 45, 50], rnd);
  const show = (hh, mm) => (mm ? `${hh}시 ${mm}분` : `${hh}시`);
  const num = [HOUR[h], ...(m ? [MIN[m]] : [])];
  const cands = [];
  for (const hh of HOUR_NEAR[h] || []) cands.push(show(hh, m));
  for (const mm of MIN_NEAR[m] || []) if (!sc.noMin || !mm) cands.push(show(h, mm));
  if (sc.noMin) for (const hh of HOUR_NEAR[h] || []) for (const mm of [30]) cands.push(show(hh, mm));
  const more = [];
  for (const hh of HOUR_NEAR[h] || []) for (const mm of MIN_NEAR[m] || []) more.push(show(hh, mm));
  for (let k = 1; k <= 12; k++) more.push(show(k, m));
  return { kind: 'time', talk: sc.talk, pre: sc.pre, post: sc.post, pieces: num, num, answer: show(h, m), wrong: fill(show(h, m), cands, more, rnd) };
}

function noQ(rnd) {
  const sc = pick(SCENES.no, rnd);
  const n = 1 + Math.floor(rnd() * sc.max);
  const num = numPieces(n);
  const near = [];
  const t = Math.floor(n / 10), o = n % 10;
  if (t && o && t !== o) near.push(o * 10 + t); // 17 ↔ 71
  if (n < 10) near.push(n + 10, n * 10); // 4 ↔ 14 ↔ 40
  if (n >= 10) near.push(n - 10, n + 10);
  if (o === 0 && t) near.push(t, t + 10 === n ? 1 : n + t);
  const more = [];
  for (let k = 1; k <= Math.max(20, sc.max); k++) more.push(k);
  const ok = (x) => x > 0 && x < 100;
  // 맞힌 뒤 한 줄: 자리가 바뀌면 다른 숫자 (쥬-고 = 15 · 고쥬- = 50)
  const pair = t && o ? [n, o * 10 + t] : n < 10 ? [n, n + 10, n * 10] : [n, t];
  const hint = [...new Set(pair)].map((x) => `${numPieces(x).map((y) => y.ko).join(' ')} = ${x}`).join(' · ');
  return { kind: 'no', hint, talk: sc.talk, pre: ['', ''], post: sc.post, pieces: [...num, sc.unit], num, answer: sc.show(n), wrong: fill(n, near.filter(ok), shuffle(more, rnd).slice(0, 12), rnd).map(sc.show) };
}

function dateQ(rnd) {
  const sc = pick(SCENES.date, rnd);
  const mo = 1 + Math.floor(rnd() * 12);
  // 헷갈리기 쉬운 날을 자주 (1~10일 · 14 · 20 · 24)
  const d = rnd() < 0.6 ? pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 20, 24], rnd) : 11 + Math.floor(rnd() * 18);
  const show = (mm, dd) => `${mm}월 ${dd}일`;
  const num = [MONTH[mo], dayPiece(d)];
  const cands = [];
  for (const dd of DAY_NEAR[d] || []) cands.push(show(mo, dd));
  for (const mm of MON_NEAR[mo] || []) cands.push(show(mm, d));
  const more = [];
  for (const dd of [d + 1, d - 1, d + 10, d - 10]) if (dd >= 1 && dd <= 28) more.push(show(mo, dd));
  for (const mm of MON_NEAR[mo] || []) for (const dd of DAY_NEAR[d] || []) more.push(show(mm, dd));
  return { kind: 'date', talk: sc.talk, pre: sc.pre, post: sc.post, pieces: num, num, answer: show(mo, d), wrong: fill(show(mo, d), cands, more, rnd) };
}

const MAKE = { price: priceQ, time: timeQ, no: noQ, date: dateQ };

/** 헷갈리기 쉬운 짝 한 줄 (맞힌 뒤에 보여 줘요) */
export function numHint(q) {
  const lines = [];
  for (const pc of q.num) {
    const hun = HUN.indexOf(pc), tho = THO.indexOf(pc), ten = TEN.indexOf(pc);
    const d = hun > 0 ? hun : tho > 0 ? tho : ten > 0 ? ten : 0;
    if (d) { lines.push([TEN[d], HUN[d], THO[d]]); break; }
    const h = HOUR.indexOf(pc);
    if (h > 0 && HOUR_NEAR[h]) { lines.push([pc, HOUR[HOUR_NEAR[h][0]]]); break; }
    const mo = MONTH.indexOf(pc);
    if (mo > 0 && MON_NEAR[mo] && [4, 7, 9].includes(mo)) { lines.push([MONTH[4], MONTH[7], MONTH[9]]); break; }
    if (/일$/.test(pc.mean)) {
      const dd = parseInt(pc.mean, 10);
      if (DAY_NEAR[dd]) { lines.push([pc, dayPiece(DAY_NEAR[dd][0])]); break; }
    }
    if (pc === MIN[10] || pc === MIN[50] || pc === MIN[15] || pc === MIN[5]) { lines.push([MIN[5], MIN[15], MIN[50]]); break; }
  }
  return lines[0] ? lines[0].map((x) => `${x.ko} = ${x.mean}`).join(' · ') : '';
}

/** 문제 하나: 말풍선(한글 발음 · 히라가나), 읽을 말, 보기 5개 */
export function numQuestion(kind, seed) {
  const rnd = numRng('num:' + seed);
  const k = kind === 'mix' ? NUM_KINDS[1 + Math.floor(rnd() * 4)][0] : kind;
  const q = MAKE[k](rnd);
  return {
    ...q,
    // "산젱 합뺘꾸 엔" + "데스" → "산젱 합뺘꾸 엔데스"
    ko: q.pre[1] + q.pieces.map((x, i) => (i === q.pieces.length - 1 && /ん$/.test(x.ja) ? nBefore(x.ko, q.post[1]) : x.ko)).join(' ') + q.post[1],
    ja: q.pre[0] + q.pieces.map((x) => x.ja).join(' ') + q.post[0],
    say: (q.pre[0] + q.pieces.map((x) => x.ja).join('') + q.post[0]).replace(/\s+/g, ''),
    ask: ASK[k],
    options: shuffle([q.answer, ...q.wrong], rnd),
    hint: q.hint || numHint(q),
  };
}

/** 조각 끝 ん(ㅇ받침)이 띄어 쓰지 않은 뒷말과 붙으면 뒷소리에 따라 ㄴ · ㅁ (항 + 니 → 한니, 쥽뿡 + 데스 → 쥽뿐데스) */
function nBefore(ko, next) {
  const last = ko.charCodeAt(ko.length - 1) - 0xac00;
  const n0 = (next || '').charCodeAt(0) - 0xac00;
  if (last < 0 || last > 11171 || last % 28 !== 21 || n0 < 0 || n0 > 11171) return ko;
  const cho = Math.floor(n0 / 588);
  const jong = [2, 3, 4, 5, 9, 10, 12, 13, 14, 16].includes(cho) ? 4 : [6, 7, 8, 17].includes(cho) ? 16 : 21;
  return ko.slice(0, -1) + String.fromCharCode(0xac00 + last - 21 + jong);
}

/** 한 판: 10문제 (같은 날 같은 종류면 같은 문제, "한 판 더"는 n을 올려요) */
export function numRound(kind, day, n = 0) {
  return Array.from({ length: NUM_ROUND }, (_, i) => numQuestion(numKind(kind), `${kind}:${day}:${n}:${i}`));
}

/** 놓친 문제의 숫자 조각 → 복습 단어 */
export function numWords(qs) {
  const m = new Map();
  for (const q of qs) for (const pc of q.num) m.set('num:' + pc.ja, { key: 'num:' + pc.ja, ko: pc.ko, mean: pc.mean, say: pc.ja });
  return [...m.values()];
}

/** 숫자 단어 모두 (복습 틀린 보기용) */
export const NUM_WORDS = [...ONE, ...TEN, ...HUN, ...THO, ...MAN, ...HOUR, ...Object.values(MIN), ...MONTH, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 20, 24].map(dayPiece)]
  .filter(Boolean).map((x) => ({ key: 'num:' + x.ja, ko: x.ko, mean: x.mean, say: x.ja }));

/** 복습에서 숫자 단어의 틀린 보기: 같은 종류(시 · 월 · 일 · 수) 숫자 뜻 4개 */
export function numWordChoices(w, rnd) {
  const kindOf = (m) => (/시$/.test(m) ? 'h' : /분/.test(m) ? 'm' : /월$/.test(m) ? 'mo' : /일$/.test(m) ? 'd' : 'n');
  const same = NUM_WORDS.filter((x) => x.mean !== w.mean && kindOf(x.mean) === kindOf(w.mean));
  return shuffle([w.mean, ...shuffle(same, rnd).slice(0, 4).map((x) => x.mean)], rnd);
}
