// 내 이름이 불릴 때 (concept 11-133): 호텔 · 식당 줄 · 약국에서 일본 사람이 부르는 내 이름을 알아들어요
//  - 내 정보에서 넣은 한글 이름 → 일본식 소리 (김지훈 → キム様 키무 사마 · ジフンさん 지훈 상)
//  - 이름은 이 기기에만 남아요. 서버로 보내지 않아요 (복습 단어에도 이름은 넣지 않아요)
//  - 연습 "내 이름 귀"(/myname): 내 이름 · 다른 사람 이름이 들어간 말을 듣고 뜻 5지선다
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (scripts/check-core.mjs)

const H0 = 0xac00;
const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

const isHangul = (c) => c >= '\uac00' && c <= '\ud7a3'; // 한글 음절
function split(c) {
  const n = c.charCodeAt(0) - H0;
  return { cho: CHO[Math.floor(n / 588)], jung: JUNG[Math.floor((n % 588) / 28)], jong: JONG[n % 28] };
}
const join = (cho, jung, jong = '') => String.fromCharCode(H0 + CHO.indexOf(cho) * 588 + JUNG.indexOf(jung) * 28 + JONG.indexOf(jong));

// 자음 → 소리 줄. 낱말 첫머리는 맑게(カ · タ · パ), 가운데는 흐리게(ガ · ダ · バ)
const CONS = { ㄱ: ['k', 'g'], ㄲ: ['k', 'k'], ㅋ: ['k', 'k'], ㄴ: ['n', 'n'], ㄷ: ['t', 'd'], ㄸ: ['t', 't'], ㅌ: ['t', 't'], ㄹ: ['r', 'r'], ㅁ: ['m', 'm'], ㅂ: ['p', 'b'], ㅃ: ['p', 'p'], ㅍ: ['p', 'p'], ㅅ: ['s', 's'], ㅆ: ['s', 's'], ㅇ: ['', ''], ㅈ: ['j', 'j'], ㅉ: ['ch', 'ch'], ㅊ: ['ch', 'ch'], ㅎ: ['h', 'h'] };
const VOW = { ㅏ: 'a', ㅐ: 'e', ㅑ: 'ya', ㅒ: 'ye', ㅓ: 'o', ㅔ: 'e', ㅕ: 'yo', ㅖ: 'ye', ㅗ: 'o', ㅘ: 'wa', ㅙ: 'we', ㅚ: 'we', ㅛ: 'yo', ㅜ: 'u', ㅝ: 'wo', ㅞ: 'we', ㅟ: 'wi', ㅠ: 'yu', ㅡ: 'u', ㅢ: 'ui', ㅣ: 'i' };
// 받침 → 따로 붙는 소리 (ㄴ · ㅇ = ン, ㅁ = ム, ㄹ = ル, ㄱ = ク, ㅂ = プ, 나머지 = ッ)
const FINAL = { ㄱ: 'k', ㄲ: 'k', ㅋ: 'k', ㄳ: 'k', ㄺ: 'k', ㄴ: 'N', ㄵ: 'N', ㄶ: 'N', ㅇ: 'N', ㅁ: 'm', ㄻ: 'm', ㄹ: 'r', ㄼ: 'r', ㄽ: 'r', ㄾ: 'r', ㅀ: 'r', ㅂ: 'p', ㅄ: 'p', ㄿ: 'p' };
const LIAISON = { ㄱ: 'ㄱ', ㄲ: 'ㄲ', ㄴ: 'ㄴ', ㄷ: 'ㄷ', ㄹ: 'ㄹ', ㅁ: 'ㅁ', ㅂ: 'ㅂ', ㅅ: 'ㅅ', ㅆ: 'ㅆ', ㅈ: 'ㅈ', ㅊ: 'ㅊ', ㅌ: 'ㅌ', ㅍ: 'ㅍ', ㅎ: '' };

// 가타카나 표: 줄 × 모음
const ROW = {
  '': ['ア', 'イ', 'ウ', 'エ', 'オ'], k: ['カ', 'キ', 'ク', 'ケ', 'コ'], g: ['ガ', 'ギ', 'グ', 'ゲ', 'ゴ'], s: ['サ', 'シ', 'ス', 'セ', 'ソ'],
  j: ['ジャ', 'ジ', 'ジュ', 'ジェ', 'ジョ'], ch: ['チャ', 'チ', 'チュ', 'チェ', 'チョ'], t: ['タ', 'ティ', 'トゥ', 'テ', 'ト'], d: ['ダ', 'ディ', 'ドゥ', 'デ', 'ド'],
  n: ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'], h: ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ'], p: ['パ', 'ピ', 'プ', 'ペ', 'ポ'], b: ['バ', 'ビ', 'ブ', 'ベ', 'ボ'],
  m: ['マ', 'ミ', 'ム', 'メ', 'モ'], r: ['ラ', 'リ', 'ル', 'レ', 'ロ'],
};
const VI = { a: 0, i: 1, u: 2, e: 3, o: 4 };
const SMALL = { a: 'ァ', i: 'ィ', u: 'ゥ', e: 'ェ', o: 'ォ', ya: 'ャ', yu: 'ュ', yo: 'ョ' };
const RAW_Y = { ya: 'ヤ', yu: 'ユ', yo: 'ヨ', ye: 'イェ', wa: 'ワ', wo: 'ウォ', we: 'ウェ', wi: 'ウィ', ui: 'ウィ' };

/** 소리 하나(줄 c, 모음 v) → 가타카나 */
function kanaOf(c, v) {
  if (VI[v] != null) return ROW[c][VI[v]];
  if (c === '') return RAW_Y[v];
  if (v === 'ui') return ROW[c][1];
  if (v === 'ye') return c === 'j' || c === 'ch' ? ROW[c][3] : ROW[c][3];
  if (v[0] === 'y') {
    if (c === 'j' || c === 'ch') return ROW[c][VI[v[1]] === 0 ? 0 : VI[v[1]]];
    const base = c === 't' ? 'テ' : c === 'd' ? 'デ' : ROW[c][1];
    return base + SMALL[v];
  }
  // w + 모음: ㅈ · ㅊ 뒤 ㅚ · ㅞ는 그냥 "에" (최 → チェ)
  if (v === 'we' && (c === 'j' || c === 'ch')) return ROW[c][3];
  const w = v.slice(1);
  if (c === 'h') return 'フ' + SMALL[w];
  return ROW[c][2] + SMALL[w];
}

// 일본식 소리의 한글 적기 (이 앱의 한글 발음 규칙: 가운데 맑은소리는 된소리 · 카행 첫머리는 ㅋ)
const HCONS = { '': ['ㅇ', 'ㅇ'], k: ['ㅋ', 'ㄲ'], g: ['ㄱ', 'ㄱ'], s: ['ㅅ', 'ㅅ'], j: ['ㅈ', 'ㅈ'], ch: ['ㅊ', 'ㅉ'], t: ['ㅌ', 'ㄸ'], d: ['ㄷ', 'ㄷ'], n: ['ㄴ', 'ㄴ'], h: ['ㅎ', 'ㅎ'], p: ['ㅍ', 'ㅃ'], b: ['ㅂ', 'ㅂ'], m: ['ㅁ', 'ㅁ'], r: ['ㄹ', 'ㄹ'] };
const HVOW = { a: 'ㅏ', i: 'ㅣ', u: 'ㅜ', e: 'ㅔ', o: 'ㅗ', ya: 'ㅑ', yu: 'ㅠ', yo: 'ㅛ', ye: 'ㅖ', wa: 'ㅘ', wo: 'ㅝ', we: 'ㅞ', wi: 'ㅟ', ui: 'ㅢ' };
function hangulOf(c, v, first) {
  let vv = v;
  if (v === 'ui' && c) vv = 'i';
  if (v === 'we' && (c === 'j' || c === 'ch')) vv = 'e';
  if (c === 's' && vv === 'u') return '스';
  if ((c === 'j' || c === 'ch') && vv[0] === 'y') vv = vv.slice(1);
  if (c === 't' && vv === 'u') return first ? '투' : '뚜';
  return join(HCONS[c][first ? 0 : 1], HVOW[vv]);
}

/**
 * 한글 이름 조각 → 소리 [{ c, v } | { n } | { q }] (일본 사람이 읽는 대로)
 * surname: 성이면 첫소리를 맑게 (정 → チョン, 박 → パク)
 */
function morae(word, surname) {
  const sy = [...word].filter(isHangul).map(split);
  // 이어 읽기: 받침 + ㅇ → 받침이 다음 소리로 (현우 → 혀누 → ヒョヌ)
  for (let i = 0; i + 1 < sy.length; i++) {
    if (sy[i].jong && sy[i].jong !== 'ㅇ' && sy[i + 1].cho === 'ㅇ' && LIAISON[sy[i].jong] != null) {
      const l = LIAISON[sy[i].jong];
      sy[i + 1] = { ...sy[i + 1], cho: l || 'ㅇ' };
      sy[i] = { ...sy[i], jong: '' };
    }
  }
  const out = [];
  sy.forEach((s, i) => {
    const prevJong = i > 0 ? sy[i - 1].jong : '';
    const first = i === 0;
    // 성 첫머리는 맑게(パク · チョン), 이름은 첫머리도 흐리게(ダヨン · ギョンス): 일본에서 흔히 쓰는 대로
    let c = CONS[s.cho][(first && surname) || ['ㄱ', 'ㄷ', 'ㅂ', 'ㅅ'].includes(prevJong) ? 0 : 1];
    if (first && surname && s.cho === 'ㅈ') c = 'ch';
    out.push({ c, v: VOW[s.jung] });
    const f = FINAL[s.jong];
    if (f === 'N') out.push({ n: true });
    else if (f) out.push({ c: f === 'm' ? 'm' : f === 'r' ? 'r' : f === 'k' ? 'k' : 'p', v: 'u', fin: true });
    else if (s.jong) out.push({ q: true });
  });
  return out;
}

/** 소리 → { ja: 가타카나, ko: 한글 적기 } */
function spell(ms) {
  let ja = '';
  const ko = [];
  ms.forEach((m, i) => {
    if (m.n) {
      ja += 'ン';
      const last = ko.length - 1;
      if (last >= 0) { const s = split(ko[last]); if (!s.jong) ko[last] = join(s.cho, s.jung, 'ㄴ'); }
      return;
    }
    if (m.q) {
      ja += 'ッ';
      const last = ko.length - 1;
      if (last >= 0) { const s = split(ko[last]); if (!s.jong) ko[last] = join(s.cho, s.jung, 'ㅅ'); }
      return;
    }
    ja += kanaOf(m.c, m.v);
    ko.push(hangulOf(m.c, m.v, i === 0));
  });
  return { ja, ko: ko.join('') };
}

// 두 글자 성
const TWO = ['남궁', '황보', '제갈', '선우', '독고', '사공', '서문', '동방', '어금', '망절'];
// 일본에서 흔히 쓰는 표기 (규칙과 다른 것만)
const FAMILY_FIX = { 최: ['チェ', '체'], 이: ['イ', '이'], 리: ['リ', '리'], 노: ['ノ', '노'] };

/** 한글 이름 → { family, given } 한글 (성은 첫 글자, 남궁 · 황보 같은 두 글자 성은 둘) */
export function splitName(name) {
  const s = [...String(name || '')].filter(isHangul).join('');
  if (s.length < 2) return null;
  const n = s.length >= 3 && TWO.includes(s.slice(0, 2)) ? 2 : 1;
  return { family: s.slice(0, n), given: s.slice(n) };
}

/** 한글 조각 하나 → 일본식 소리 { ja, ko } */
export function nameSound(part, surname = false) {
  if (surname && FAMILY_FIX[part]) return { ja: FAMILY_FIX[part][0], ko: FAMILY_FIX[part][1] };
  return spell(morae(part, surname));
}

// 고쳐 쓴 한글 소리 → 가타카나 (내 정보에서 "키무"를 "기무"로 고치면 ギム)
const KCONS = { ㅇ: '', ㄱ: 'g', ㅋ: 'k', ㄲ: 'k', ㄴ: 'n', ㄷ: 'd', ㅌ: 't', ㄸ: 't', ㄹ: 'r', ㅁ: 'm', ㅂ: 'b', ㅍ: 'p', ㅃ: 'p', ㅅ: 's', ㅆ: 's', ㅈ: 'j', ㅊ: 'ch', ㅉ: 'ch', ㅎ: 'h' };
const KVOW = { ㅏ: 'a', ㅐ: 'e', ㅑ: 'ya', ㅒ: 'ye', ㅓ: 'o', ㅔ: 'e', ㅕ: 'yo', ㅖ: 'ye', ㅗ: 'o', ㅘ: 'wa', ㅙ: 'we', ㅚ: 'we', ㅛ: 'yo', ㅜ: 'u', ㅝ: 'wo', ㅞ: 'we', ㅟ: 'wi', ㅠ: 'yu', ㅡ: 'u', ㅢ: 'ui', ㅣ: 'i' };
export function kanaFromKo(ko) {
  let out = '';
  for (const ch of String(ko || '')) {
    if (ch === '-' || ch === 'ー') { out += 'ー'; continue; }
    if (!isHangul(ch)) continue;
    const s = split(ch);
    out += kanaOf(KCONS[s.cho], KVOW[s.jung]);
    if (['ㄴ', 'ㅇ', 'ㅁ'].includes(s.jong)) out += 'ン';
    else if (s.jong === 'ㄹ') out += 'ル';
    else if (s.jong) out += 'ッ';
  }
  return out;
}

/**
 * 내 이름 설정 → 부를 때 쓰는 것
 * my: { name: '김지훈', fko?, gko? } (fko · gko = 고쳐 쓴 한글 소리) → { name, family, given, f: { ja, ko }, g: { ja, ko } } 또는 null
 */
export function myCall(my) {
  const sp = splitName(my?.name);
  if (!sp) return null;
  const f = my.fko ? { ja: kanaFromKo(my.fko), ko: my.fko } : nameSound(sp.family, true);
  const g = my.gko ? { ja: kanaFromKo(my.gko), ko: my.gko } : nameSound(sp.given);
  if (!f.ja || !g.ja) return null;
  return { name: sp.family + sp.given, ...sp, f, g };
}
/** 이름을 안 넣었을 때 연습에 쓰는 예시 이름 */
export const SAMPLE_NAME = { name: '김지훈' };

// ---------- 대화 속 내 이름 (concept 11-133) ----------
/** 대화 id → [상대 차례 번호, 'f'(성 + 様/さん) | 'g'(이름 + さん), 붙이는 말] — 예약한 곳 · 친해진 사람만 */
export const NAME_IN_TALKS = {
  hotel: [4, 'f', 'sama'],
  ryokan: [0, 'f', 'sama'],
  arckiyo2: [0, 'f', 'san'],
  archaru2: [0, 'g', 'san'],
  telgh: [2, 'f', 'sama'], telyoyaku: [2, 'f', 'sama'], telwasure: [2, 'f', 'sama'], // 전화로 듣기 (concept 11-141)
};
const HONOR = { sama: ['様', ' 사마'], san: ['さん', ' 상'] };
/** 상대 말 앞에 내 이름 붙이기 { ja, ko } (없으면 null). 뜻은 그대로 (뜻 보기 맞히기가 흔들리지 않게) */
export function nameLine(talkId, idx, call) {
  const n = NAME_IN_TALKS[talkId];
  if (!n || n[0] !== idx || !call) return null;
  const who = n[1] === 'f' ? call.f : call.g;
  const [ja, ko] = HONOR[n[2]];
  return { ja: who.ja + ja + '、', ko: who.ko + ko + ', ' };
}

// ---------- 내 이름 귀 (연습) ----------
export const MYNAME_ROUND = 10;
/**
 * 부르는 말 [곳, 얼굴(대화), 누구(f 성 · g 이름 · 다른 사람 키), 붙이는 말, 일본어 뒤, 한글 뒤, 뜻 뒤, 핵심 단어 [가나, 한글, 뜻]]
 * 뜻은 "{이름} 님, …" / "{이름} 씨, …"로 이어져요
 */
export const MYNAME_LINES = [
  ['호텔', 'hotel', 'f', 'sama', 'お待ちしておりました。', '오마찌시떼 오리마시따', '기다리고 있었어요', ['おまちしておりました', '오마찌시떼 오리마시따', '기다리고 있었어요']],
  ['호텔', 'hotel', 'f', 'sama', 'こちらにお名前をお願いします。', '코찌라니 오나마에오 오네가이시마스', '여기에 이름을 써 주세요', ['なまえ', '나마에', '이름']],
  ['호텔', 'hotel', 'f', 'sama', 'お部屋は三階です。', '오헤야와 상가이데스', '방은 3층이에요', ['へや', '헤야', '방']],
  ['식당 줄', 'gyouretsu', 'f', 'sama', '二名様、どうぞ。', '니메-사마, 도-조', '두 분 들어오세요', ['にめい', '니메-', '두 명']],
  ['식당 줄', 'gyouretsu', 'f', 'sama', 'お席のご用意ができました。', '오세끼노 고요-이가 데끼마시따', '자리가 준비됐어요', ['せき', '세끼', '자리']],
  ['약국', 'drugstore', 'f', 'sama', 'お薬ができました。', '오꾸스리가 데끼마시따', '약 나왔어요', ['おくすり', '오꾸스리', '약']],
  ['병원', 'drugstore', 'f', 'sama', '一番の部屋へどうぞ。', '이찌반노 헤야에 도-조', '1번 방으로 들어오세요', ['いちばん', '이찌반', '1번']],
  ['렌터카', 'highway', 'f', 'sama', '車の準備ができました。', '쿠루마노 쥼비가 데끼마시따', '차 준비됐어요', ['くるま', '쿠루마', '차']],
  ['택배', 'guesthouse', 'f', 'sama', 'お荷物が届いています。', '오니모쯔가 토도이떼 이마스', '짐이 와 있어요', ['にもつ', '니모쯔', '짐']],
  ['료칸', 'ryokan', 'f', 'sama', 'お夕食は六時からです。', '오유-쇼꾸와 로꾸지까라데스', '저녁은 6시부터예요', ['ゆうしょく', '유-쇼꾸', '저녁 식사']],
  ['게스트하우스', 'guesthouse2', 'g', 'san', 'こっちこっち！', '콧찌 콧찌!', '여기 여기!', ['こっち', '콧찌', '이쪽']],
  ['게스트하우스', 'guesthouse2', 'g', 'san', 'また明日ね。', '마따 아시따네', '내일 또 봐요', ['あした', '아시따', '내일']],
  ['술집', 'izakaya', 'g', 'san', '乾杯しよう！', '캄빠이 시요-!', '건배하자!', ['かんぱい', '캄빠이', '건배']],
];
/** 다른 사람 이름 (내 이름이 아닌 걸 알아채기) */
export const OTHER_NAMES = {
  sama: [{ ja: '田中', ko: '타나까', mean: '다나카' }, { ja: '佐藤', ko: '사또-', mean: '사토' }, { ja: '山本', ko: '야마모또', mean: '야마모토' }],
  san: [{ ja: 'ゆき', ko: '유끼', mean: '유키' }, { ja: 'けんた', ko: '켄따', mean: '겐타' }, { ja: 'さくら', ko: '사꾸라', mean: '사쿠라' }],
};
const CALL = { sama: '님', san: '씨' };

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 줄 하나 + 부를 사람 → { ja, ko, mean, nameKey } */
function fill(line, call, other) {
  const [, , who, hon, ja, ko, mean] = line;
  const [hj, hk] = HONOR[hon];
  if (other) return { ja: other.ja + hj + '、' + ja, ko: other.ko + hk + ', ' + ko, mean: `${other.mean} ${CALL[hon]}, ${mean}`, nameKo: other.ko + hk, nameJa: other.ja + hj, nameMean: `${other.mean} ${CALL[hon]}` };
  const p = who === 'f' ? call.f : call.g;
  const kor = who === 'f' ? call.family : call.given;
  return { ja: p.ja + hj + '、' + ja, ko: p.ko + hk + ', ' + ko, mean: `${kor} ${CALL[hon]}, ${mean}`, nameKo: p.ko + hk, nameJa: p.ja + hj, nameMean: `${kor} ${CALL[hon]}` };
}

/**
 * 한 판 10문제: 7개는 내 이름, 3개는 다른 사람 이름
 * 보기 5개 = 정답 + 같은 말 다른 이름(내 이름이 불렸는지가 핵심) + 같은 곳 · 다른 곳 말 3개
 * 문제 { ja, ko, say, mean, talk, place, mine, nameKo, nameJa, nameMean, key, options, answer }
 */
export function mynameRound(call, day, n = 0) {
  const r = rng(`myn:${day}:${n}`);
  const lines = shuffleR(MYNAME_LINES, r).slice(0, MYNAME_ROUND);
  const otherAt = new Set(shuffleR([...Array(MYNAME_ROUND).keys()], r).slice(0, 3));
  return lines.map((line, i) => {
    const hon = line[3];
    const others = OTHER_NAMES[hon];
    const other = otherAt.has(i) ? others[Math.floor(r() * others.length)] : null;
    const q = fill(line, call, other);
    // 헷갈리는 짝: 같은 말인데 다른 사람(정답이 내 이름이면 다른 사람, 정답이 다른 사람이면 내 이름)
    const twin = fill(line, call, other ? null : others[Math.floor(r() * others.length)]).mean;
    const rest = shuffleR(MYNAME_LINES.filter((l) => l !== line && l[6] !== line[6]), r)
      .sort((a, b) => (a[0] === line[0] ? 0 : 1) - (b[0] === line[0] ? 0 : 1))
      .slice(0, 3)
      .map((l, k) => fill(l, call, k === 2 ? OTHER_NAMES[l[3]][Math.floor(r() * 3)] : null).mean);
    const options = shuffleR([q.mean, twin, ...rest], r);
    const kw = line[7];
    return {
      ...q, say: q.ja, talk: line[1], place: line[0], mine: !other,
      key: { key: 'myn:' + kw[0], ko: kw[1], mean: kw[2], say: kw[0] },
      options, answer: q.mean,
    };
  });
}

/** 놓친 문제 → 복습 단어 (핵심 단어만. 이름은 서버에 보내지 않아요) */
export function mynameWords(qs) {
  const map = new Map();
  for (const q of qs) map.set(q.key.key, q.key);
  return [...map.values()];
}
