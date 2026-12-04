// 길 귀 (concept 11-98): 길을 물었더니 이렇게 대답해요. 어떻게 가라고 했는지 작은 지도 5개 중에서 골라요
//  - 듣는 단어: 맛스구(똑바로) · 히또쯔메/후따쯔메/밋쯔메(첫/두/세 번째) · 싱고-(신호등) · 카도(모퉁이) · 미기/히다리(오른쪽/왼쪽) · 쯔끼아따리(막다른 곳)
//  - 길: 's' 이 길로 똑바로 · '2r' 두 번째에서 오른쪽 · 'er' 끝까지 가서 오른쪽
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core). 지도 그림은 화면 쪽(RoadMap)에서 그려요

/** 가는 곳 [ja, 가나, 한글 발음, 뜻] */
export const ROAD_DEST = [
  ['駅', 'えき', '에끼', '역'],
  ['コンビニ', 'コンビニ', '콤비니', '편의점'],
  ['ホテル', 'ホテル', '호떼루', '호텔'],
  ['バス停', 'バスてい', '바스떼-', '버스 정류장'],
  ['トイレ', 'トイレ', '토이레', '화장실'],
];
/** 몇 번째 */
export const ROAD_NTH = [null,
  ['一つ目', 'ひとつめ', '히또쯔메', '첫 번째'],
  ['二つ目', 'ふたつめ', '후따쯔메', '두 번째'],
  ['三つ目', 'みっつめ', '밋쯔메', '세 번째'],
];
export const ROAD_MARK = {
  signal: ['信号', 'しんごう', '싱고-', '신호등'],
  corner: ['角', 'かど', '카도', '모퉁이'],
};
export const ROAD_DIR = {
  r: ['右', 'みぎ', '미기', '오른쪽'],
  l: ['左', 'ひだり', '히다리', '왼쪽'],
};
const STRAIGHT = ['まっすぐ', 'まっすぐ', '맛스구', '똑바로'];
const END = ['突き当たり', 'つきあたり', '쯔끼아따리', '막다른 곳'];

/** 상대 얼굴 (길을 알려 주는 사람) */
export const ROAD_TALKS = ['busstop', 'platform', 'gate', 'park', 'konbini', 'hotel'];
export const ROAD_ROUND = 10;

export const ROAD_HINT = {
  dir: '미기 = 오른쪽 · 히다리 = 왼쪽',
  nth: '히또쯔메 = 첫 번째 · 후따쯔메 = 두 번째 · 밋쯔메 = 세 번째',
  end: '쯔끼아따리 = 길이 끝나는 곳',
  straight: '맛스구 = 똑바로 · 코노 미찌 = 이 길',
};

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const opp = (d) => (d === 'r' ? 'l' : 'r');

/** 길 키 → { kind: 's' | 'n' | 'e', n, dir } */
export function roadParse(k) {
  if (k === 's') return { kind: 's' };
  if (k[0] === 'e') return { kind: 'e', dir: k[1] };
  return { kind: 'n', n: Number(k[0]), dir: k[1] };
}

/** 틀린 보기 후보 (가까운 것부터). tee = 지도 위쪽이 막혀 있음 */
function nearRoutes(ans, tee) {
  const p = roadParse(ans);
  const all = ['1r', '1l', '2r', '2l', '3r', '3l', 's', ...(tee ? ['er', 'el'] : [])];
  let first = [];
  if (p.kind === 'n') first = [p.n + opp(p.dir), ...[p.n - 1, p.n + 1].filter((x) => x >= 1 && x <= 3).map((x) => x + p.dir)];
  if (p.kind === 'e') first = ['e' + opp(p.dir), '3' + p.dir];
  if (p.kind === 's') first = tee ? ['er', 'el'] : ['3r', '3l'];
  return { first: first.filter((k) => k !== ans && all.includes(k)), rest: all.filter((k) => k !== ans && !first.includes(k)) };
}

const TEMPLATES = ['go', 'go', 'go', 'go', 'turn', 'turn', 'turn', 'end', 'end', 'this'];

/** 문제 하나 */
export function roadQuestion(kind, seed) {
  const r = rng('rq:' + seed);
  const dest = ROAD_DEST[Math.floor(r() * ROAD_DEST.length)];
  const dir = r() < 0.5 ? 'r' : 'l';
  const n = 1 + Math.floor(r() * 3);
  const mark = r() < 0.65 ? 'signal' : 'corner';
  const D = ROAD_DIR[dir]; const N = ROAD_NTH[n]; const M = ROAD_MARK[mark];
  let ja; let ko; let mean; let answer; let parts; let hint;
  if (kind === 'go') {
    ja = `${dest[0]}は、まっすぐ行って、${N[0]}の${M[0]}を${D[0]}です。`;
    ko = `${dest[2]}와, 맛스구 잇떼, ${N[2]}노 ${M[2]}오 ${D[2]}데스`;
    mean = `${dest[3]}은 똑바로 가서 ${N[3]} ${M[3]}에서 ${D[3]}이에요`;
    answer = n + dir; parts = [STRAIGHT, N, M, D]; hint = r() < 0.5 ? ROAD_HINT.dir : ROAD_HINT.nth;
  } else if (kind === 'turn') {
    ja = `${dest[0]}は、${N[0]}の${M[0]}を${D[0]}に曲がってください。`;
    ko = `${dest[2]}와, ${N[2]}노 ${M[2]}오 ${D[2]}니 마갓떼 쿠다사이`;
    mean = `${dest[3]}은 ${N[3]} ${M[3]}에서 ${D[3]}으로 도세요`;
    answer = n + dir; parts = [N, M, D, ['曲がって', 'まがって', '마갓떼', '돌아서']]; hint = ROAD_HINT.nth;
  } else if (kind === 'end') {
    ja = `${dest[0]}は、まっすぐ行って、突き当たりを${D[0]}です。`;
    ko = `${dest[2]}와, 맛스구 잇떼, 쯔끼아따리오 ${D[2]}데스`;
    mean = `${dest[3]}은 똑바로 가서 길 끝에서 ${D[3]}이에요`;
    answer = 'e' + dir; parts = [STRAIGHT, END, D]; hint = ROAD_HINT.end;
  } else {
    ja = `${dest[0]}は、この道をまっすぐです。`;
    ko = `${dest[2]}와, 코노 미찌오 맛스구데스`;
    mean = `${dest[3]}은 이 길로 똑바로 가면 돼요`;
    answer = 's'; parts = [['この道', 'このみち', '코노 미찌', '이 길'], STRAIGHT]; hint = ROAD_HINT.straight;
  }
  const tee = kind === 'end' || r() < 0.35;
  const { first, rest } = nearRoutes(answer, tee);
  const picked = [...shuffleR(first, r).slice(0, 3)];
  for (const k of shuffleR(rest, r)) if (picked.length < 4) picked.push(k);
  const toWord = (w) => ({ key: 'road:' + w[1], ko: w[2], mean: w[3], say: w[1] });
  return {
    kind, ja, ko, mean, say: ja, answer, tee, mark,
    dest: { ja: dest[0], ko: dest[2], mean: dest[3] },
    options: shuffleR([answer, ...picked], r),
    parts: parts.map((w) => ({ ko: w[2], mean: w[3], say: w[1] })),
    words: parts.filter((w) => w !== STRAIGHT || kind === 'this').map(toWord),
    hint,
  };
}

/** 한 판 10문제 */
export function roadRound(day, n = 0) {
  const r = rng(`road:${day}:${n}`);
  const kinds = shuffleR(TEMPLATES, r);
  return kinds.map((k, i) => ({ ...roadQuestion(k, `${day}:${n}:${i}`), talk: ROAD_TALKS[Math.floor(r() * ROAD_TALKS.length)] }));
}

/** 놓친 문제 → 복습 단어 */
export function roadWords(qs) {
  const map = new Map();
  for (const q of qs) for (const w of q.words) map.set(w.key, w);
  return [...map.values()];
}
