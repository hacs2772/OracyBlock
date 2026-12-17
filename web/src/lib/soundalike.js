// 닮은 소리 귀 (concept 11-138): 한 박 차이로 뜻이 바뀌는 짝을 가려 들어요
// 길게 끄는 소리(-) · 작은 쯔(ㅅ받침) · 흐린 소리(카/가 · 타/다). 단어 하나 → 그 단어가 든 짧은 말
// 보기는 뜻 5개, 짝의 뜻이 꼭 같이 있어요. 듣기 전에는 달라지는 자리를 ▢로 가려요 (글자로 답이 보이지 않게)
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

export const SND_N = 10;
export const SND_KINDS = [
  ['long', '길게 끄는 소리', '길게 -'],
  ['tsu', '작은 쯔', '작은 쯔'],
  ['dak', '흐린 소리', '흐린 소리'],
];

/**
 * [종류, 가린 모양(?가 ▢), 짝 a, 짝 b, 한 줄 도움말]
 * 짝 = [가나, 한글 발음, 뜻, 말(일본어), 말 읽기(가나, 소리 낼 때), 말 한글 발음, 말 뜻]
 * 말 한글 발음에는 단어 한글 발음이 그대로 들어 있어요 (가릴 때 찾아요)
 */
export const SND_PAIRS = [
  ['long', '오바?상', ['おばさん', '오바상', '아주머니', '隣のおばさんです', 'となりのおばさんです', '토나리노 오바상데스', '옆집 아주머니예요'], ['おばあさん', '오바-상', '할머니', 'おばあさん、ここにどうぞ', 'おばあさん、ここにどうぞ', '오바-상, 코꼬니 도-조', '할머니, 여기 앉으세요'], '길게 끌면 한 세대 위예요'],
  ['long', '오지?상', ['おじさん', '오지상', '아저씨', 'おじさん、ビールください', 'おじさん、ビールください', '오지상, 비-루 쿠다사이', '아저씨, 맥주 주세요'], ['おじいさん', '오지-상', '할아버지', 'おじいさんは元気です', 'おじいさんはげんきです', '오지-상와 겡끼데스', '할아버지는 건강하세요'], '길게 끌면 한 세대 위예요'],
  ['long', '비?루', ['ビル', '비루', '빌딩', 'あのビルの二階です', 'あのビルのにかいです', '아노 비루노 니까이데스', '저 빌딩 2층이에요'], ['ビール', '비-루', '맥주', 'ビール、もう一杯', 'ビール、もういっぱい', '비-루, 모- 입빠이', '맥주 한 잔 더'], '맥주는 길게 비-루'],
  ['long', '카?도', ['かど', '카도', '모퉁이', 'その角を右です', 'そのかどをみぎです', '소노 카도오 미기데스', '그 모퉁이에서 오른쪽이에요'], ['カード', '카-도', '카드', 'カードで払えますか', 'カードではらえますか', '카-도데 하라에마스까', '카드로 낼 수 있어요?'], '카드는 길게 카-도'],
  ['long', '토?리', ['とり', '토리', '새', '鳥がいますね', 'とりがいますね', '토리가 이마스네', '새가 있네요'], ['とおり', '토-리', '길', 'この通りをまっすぐです', 'このとおりをまっすぐです', '코노 토-리오 맛스구데스', '이 길을 쭉 가세요'], '길을 말할 땐 길게 토-리'],
  ['long', '치?즈', ['ちず', '치즈', '지도', '地図、ありますか', 'ちず、ありますか', '치즈, 아리마스까', '지도 있어요?'], ['チーズ', '치-즈', '치즈', 'チーズ、入れますか', 'チーズ、いれますか', '치-즈, 이레마스까', '치즈 넣을까요?'], '먹는 치즈는 길게 치-즈'],
  ['long', '이?에', ['いえ', '이에', '집', '家はソウルです', 'いえはソウルです', '이에와 소-루데스', '집은 서울이에요'], ['いいえ', '이-에', '아니요', 'いいえ、大丈夫です', 'いいえ、だいじょうぶです', '이-에, 다이죠-부데스', '아니요, 괜찮아요'], '아니요는 길게 이-에'],
  ['tsu', '키?떼', ['きて', '키떼', '와 줘', 'こっちに来て', 'こっちにきて', '콧찌니 키떼', '이쪽으로 와'], ['きって', '킷떼', '우표', '切手、ありますか', 'きって、ありますか', '킷떼, 아리마스까', '우표 있어요?'], '한 박 쉬면 우표'],
  ['tsu', '이?따', ['いた', '이따', '있었어', '昨日、ここにいた', 'きのう、ここにいた', '키노-, 코꼬니 이따', '어제 여기 있었어'], ['いった', '잇따', '갔어', '昨日、京都に行った', 'きのう、きょうとにいった', '키노-, 쿄-또니 잇따', '어제 교토에 갔어'], '한 박 쉬면 갔어'],
  ['tsu', '오?또', ['おと', '오또', '소리', 'いい音ですね', 'いいおとですね', '이- 오또데스네', '좋은 소리네요'], ['おっと', '옷또', '남편', '夫と来ました', 'おっとときました', '옷또또 키마시따', '남편이랑 왔어요'], '한 박 쉬면 남편'],
  ['tsu', '사?끼', ['さき', '사끼', '먼저', 'お先にどうぞ', 'おさきにどうぞ', '오사끼니 도-조', '먼저 하세요'], ['さっき', '삭끼', '아까', 'さっき食べました', 'さっきたべました', '삭끼 타베마시따', '아까 먹었어요'], '한 박 쉬면 아까'],
  ['tsu', '카?따', ['かた', '카따', '어깨', '肩が痛いです', 'かたがいたいです', '카따가 이따이데스', '어깨가 아파요'], ['かった', '캇따', '샀어', 'これ、駅で買った', 'これ、えきでかった', '코레, 에끼데 캇따', '이거 역에서 샀어'], '한 박 쉬면 샀어'],
  ['dak', '?엥끼', ['てんき', '텡끼', '날씨', 'いい天気ですね', 'いいてんきですね', '이- 텡끼데스네', '날씨 좋네요'], ['でんき', '뎅끼', '불(전기)', '電気、つけますか', 'でんき、つけますか', '뎅끼, 쯔께마스까', '불 켤까요?'], '흐리게 뎅끼면 전기'],
  ['dak', '카?', ['かき', '카끼', '굴', 'かき、食べたことある？', 'かき、たべたことある？', '카끼, 타베따 코또 아루?', '굴 먹어 봤어?'], ['かぎ', '카기', '열쇠', '鍵、どうぞ', 'かぎ、どうぞ', '카기, 도-조', '열쇠 여기요'], '흐리게 카기면 열쇠'],
  ['dak', '?라이', ['くらい', '쿠라이', '어두워요', 'ちょっと暗いですね', 'ちょっとくらいですね', '춋또 쿠라이데스네', '좀 어둡네요'], ['ぐらい', '구라이', '쯤', '十分ぐらいです', 'じゅっぷんぐらいです', '쥽뿡구라이데스', '10분쯤이에요'], '흐리게 구라이면 쯤'],
  ['dak', '마?', ['まと', '마또', '과녁', '的に当たった！', 'まとにあたった！', '마또니 아땃따!', '과녁에 맞았다!'], ['まど', '마도', '창문', '窓側の席です', 'まどがわのせきです', '마도가와노 세끼데스', '창가 자리예요'], '흐리게 마도면 창문'],
  ['dak', '?루', ['さる', '사루', '원숭이', '猿がいますよ', 'さるがいますよ', '사루가 이마스요', '원숭이가 있어요'], ['ざる', '자루', '소쿠리', 'ざるそば、ください', 'ざるそば、ください', '자루소바, 쿠다사이', '자루소바 주세요'], '흐리게 자루면 소쿠리(자루소바)'],
];

const side = (p, k) => {
  const s = p[k === 'a' ? 2 : 3];
  return { kana: s[0], ko: s[1], mean: s[2], ja: s[3], say: s[4], lineKo: s[5], lineMean: s[6] };
};
/** 짝 하나: { kind, mask, a, b, tip } */
export const sndPair = (p) => ({ kind: p[0], mask: p[1], a: side(p, 'a'), b: side(p, 'b'), tip: p[4] });
export const SND = SND_PAIRS.map(sndPair);

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 가린 모양을 말 속에 넣어요: "토나리노 오바상데스" → "토나리노 오바▢상데스" (못 찾으면 단어 자리를 통째로) */
export function maskLine(lineKo, wordKo, mask) {
  const i = lineKo.indexOf(wordKo);
  if (i < 0) return lineKo;
  return lineKo.slice(0, i) + mask + lineKo.slice(i + wordKo.length);
}
/** 화면에 보일 가린 모양 (? 자리에 ▢) */
export const boxed = (s) => String(s).replace('?', '▢');

/**
 * 한 판: 짝 5개 × (단어 하나 + 그 단어가 든 말 하나) = 10문제. 단어 다섯이 먼저, 그다음 말 다섯 (말은 단어와 다른 쪽일 때가 많아요)
 * kind를 주면 그 종류만 (모자라면 다른 종류로 채워요). 문제 { kind, pairNo, form: 'word'|'line', side, say, shown, options(뜻 5), answer, pair }
 */
export function sndRound(day, n = 0, { kind = null } = {}) {
  const r = rng(`snd:${day}:${n}:${kind || ''}`);
  const idx = SND.map((_, i) => i);
  const first = shuffleR(idx.filter((i) => !kind || SND[i].kind === kind), r);
  const rest = kind ? shuffleR(idx.filter((i) => SND[i].kind !== kind), r) : [];
  let pick = [...first, ...rest].slice(0, SND_N / 2);
  if (!kind) {
    // 세 종류가 다 나오게: 고른 다섯에 없는 종류가 있으면 마지막 것과 바꿔요
    for (const [k] of SND_KINDS) {
      if (pick.some((i) => SND[i].kind === k)) continue;
      const add = first.find((i) => SND[i].kind === k && !pick.includes(i));
      const counts = (kk) => pick.filter((i) => SND[i].kind === kk).length;
      const drop = [...pick].reverse().find((i) => counts(SND[i].kind) > 1);
      if (add != null && drop != null) pick = pick.map((i) => (i === drop ? add : i));
    }
  }
  const means = (i) => [SND[i].a.mean, SND[i].b.mean];
  const options = (i, sd, r2) => {
    const p = SND[i];
    const answer = p[sd].mean;
    const other = p[sd === 'a' ? 'b' : 'a'].mean;
    const pool = shuffleR(idx.filter((j) => j !== i), r2);
    const same = pool.filter((j) => SND[j].kind === p.kind);
    const extra = [];
    for (const j of [...same, ...pool]) {
      for (const m of shuffleR(means(j), r2)) if (extra.length < 3 && m !== answer && m !== other && !extra.includes(m)) extra.push(m);
      if (extra.length >= 3) break;
    }
    return { answer, options: shuffleR([answer, other, ...extra], r2) };
  };
  const qs = [];
  for (const form of ['word', 'line']) {
    for (const i of pick) {
      const p = SND[i];
      const sd = r() < 0.5 ? 'a' : 'b';
      const s = p[sd];
      const o = options(i, sd, r);
      qs.push({
        kind: p.kind, pairNo: i, form, side: sd,
        say: form === 'word' ? s.kana : s.say,
        shown: form === 'word' ? boxed(p.mask) : boxed(maskLine(s.lineKo, s.ko, p.mask)),
        ...o,
      });
    }
  }
  return qs;
}

/** 종류마다 맞힌 수 { long: [ok, total], ... } (marks: 'ok' | 'miss') */
export function sndByKind(qs, marks) {
  const out = {};
  for (const [k] of SND_KINDS) out[k] = [0, 0];
  qs.forEach((q, i) => { if (marks[i] == null) return; out[q.kind][1]++; if (marks[i] === 'ok') out[q.kind][0]++; });
  return out;
}
/** 가장 약한 종류 (모두 다 맞혔거나 둘 이상 문제를 안 했으면 null) */
export function sndWeak(qs, marks) {
  const by = sndByKind(qs, marks);
  const rows = SND_KINDS.map(([k]) => [k, by[k][1] ? by[k][0] / by[k][1] : 1, by[k][1]]).filter((x) => x[2] >= 2 && x[1] < 1);
  rows.sort((x, y) => x[1] - y[1]);
  return rows[0]?.[0] || null;
}
/** 복습 단어: 놓친 문제의 단어 (짝 둘 다 아니고 들은 쪽만) */
export function sndWords(qs, marks) {
  const seen = new Set();
  const out = [];
  qs.forEach((q, i) => {
    if (marks[i] !== 'miss') return;
    const s = SND[q.pairNo][q.side];
    if (seen.has(s.kana)) return;
    seen.add(s.kana);
    out.push({ key: 'snd:' + s.kana, ko: s.ko, mean: s.mean, say: s.kana });
  });
  return out;
}
