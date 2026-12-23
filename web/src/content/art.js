// 브릭 작품 (concept 11-78, 11-82): 대화 하나 = 작품 하나. 차례마다 부품 하나가 실제로 끼우는 방향에서 날아와 제자리에 끼워져요
// 맞히면 진하게 · 비슷하게 맞히면 비뚤게 · 못 맞히면 빈 칸 · 알아듣기 판에서 저절로 나온 내 대답은 흐리게
// 웹과 앱(Expo)이 같이 써요 (브라우저 기능 없이, scripts/check-core.mjs)
//
// 그림은 두 가지: 글자 모눈(DESIGNS, 위 줄부터, 같은 글자가 이어진 칸 = 브릭 하나, "." = 빈 곳)과 조립 작품(BUILDS, 아래)
// 대화마다 차례 수가 달라서(9~15칸), 긴 브릭부터 반으로 나눠 칸 수를 맞춰요 (다 맞히면 빈틈없이 완성)
// 글자 → 색: 색 값은 styles.css :root 의 --이름 (화면에서 var(--이름))
export const ART_TONE = { c: 'coral', r: 'red', m: 'mint', s: 'sky', y: 'yellow', w: 'white', t: 'stone', n: 'navy', d: 'wood', g: 'leaf', p: 'sakura', v: 'violet' };

export const DESIGNS = {
};

// 장소 → 그림 (글자 바꾸기 swap: 같은 그림을 다른 색으로)
const PLACE = {
  plane: 'plane', gate: 'plane', farewell: 'bench', park: 'bench',
  guesthouse: 'house', hotel: 'hotel', laundry: 'laundry', kitchen: 'kitchen', elevator: 'elevator', kotatsu: 'kotatsu', lost: 'signpost',
  izakaya: 'beer', nomikai: 'beer', bar: { d: 'beer', swap: { y: 'd' } }, yatai: 'lantern', sakagura: 'taru', kushikatsu: 'kushi',
  onsen: 'onsen', ashiyu: 'onsen', sauna: 'sauna', ryokan: 'ryokan',
  shinkansen: 'train', platform: 'steam', train: { d: 'train', swap: { s: 'm' } }, seaside: { d: 'steam', swap: { c: 's', s: 'm' } }, ekiben: { d: 'bag', swap: { c: 'r' } },
  taxi: 'taxi', highway: { d: 'coach', swap: { c: 'g' } }, busstop: 'coach', snowbus: { d: 'coach', swap: { c: 'w', s: 'n' } },
  xmasmarket: { d: 'tree', swap: { p: 'g', w: 'y', g: 'w' } }, xmascake: { d: 'cake', swap: { p: 'w', w: 'r', s: 'c' } }, toshikoshi: { d: 'bowl', swap: { y: 'd' } }, joya: { d: 'torii', swap: { r: 'n' } }, yoiotoshi: { d: 'noren', swap: { r: 'n', n: 'r' } },
  osechi: { d: 'bowl', swap: { c: 'r', d: 'y' } }, yukimatsuri: { d: 'snowman', swap: { c: 's' } }, setsubun: { d: 'torii', swap: { r: 'y' } }, valentine: { d: 'cake', swap: { p: 'r', w: 'd' } }, umemi: { d: 'tree', swap: { p: 'w' } },
  hinamatsuri: { d: 'ryokan', swap: { n: 'r' } }, kafun: { d: 'train', swap: { s: 'y' } }, whiteday: { d: 'cake', swap: { p: 'w', w: 's' } }, sotsugyo: { d: 'flower', swap: { y: 'p' } }, bashotori: { d: 'tree', swap: { g: 'd' } },
  kashiwamochi: { d: 'cake', swap: { p: 'g', w: 'w' } }, hahanohi: { d: 'flower', swap: { p: 'r' } }, gwjiyuseki: { d: 'train', swap: { s: 'g' } }, sanja: { d: 'lantern', swap: { r: 'd' } }, shiohigari: { d: 'boat', swap: { s: 'd' } },
  lavender: { d: 'flower', swap: { p: 'v' } }, otaru: { d: 'cup', swap: { c: 's' } }, jingisukan: { d: 'steam', swap: { c: 'd', s: 't' } }, dazaifu: { d: 'torii', swap: { r: 'p' } }, motsunabe: { d: 'bowl', swap: { y: 'r' } },
  planework: { d: 'plane', swap: { c: 's' } }, yuushoku: { d: 'bowl', swap: { c: 'd' } }, sento: { d: 'onsen', swap: { c: 's' } }, kakueki: { d: 'train', swap: { s: 'd' } }, ramenfufu: { d: 'bowl', swap: { y: 'r' } }, ryokanfufu: { d: 'ryokan', swap: { c: 'g' } }, izakayaduo: { d: 'beer', swap: { c: 'y' } }, shinkansenfufu: { d: 'train', swap: { s: 'g' } }, takoline: { d: 'teppan', swap: { c: 'y' } },
  minato: { d: 'boat', swap: { c: 'n' } },
  kankoku: { d: 'beer', swap: { y: 'r' } }, kdrama: { d: 'coach', swap: { c: 'p' } }, kpop: { d: 'star', swap: { y: 'p' } }, hanguru: { d: 'cake', swap: { p: 'd', w: 'y' } }, yakiniku: { d: 'teppan', swap: { c: 'r' } },
  koban: { d: 'house', swap: { r: 's', c: 'n' } }, madoguchi: { d: 'train', swap: { s: 'c' } }, kusuri: { d: 'jar', swap: { r: 'm', d: 'w' } }, hotelkey: { d: 'hotel', swap: { r: 'v' } }, michi: { d: 'signpost', swap: { s: 'c', m: 'g' } }, // 곤란할 때
  nyukoku: { d: 'house', swap: { r: 'n', d: 't' } }, baggage: { d: 'bag', swap: { c: 's', y: 'r' } }, zeikan: { d: 'bag', swap: { c: 'd' } }, charge: { d: 'train', swap: { s: 'y' } }, airbus: { d: 'coach', swap: { c: 's', s: 'y' } }, // 일본에 내리자마자
  okisoba: { d: 'bowl', swap: { c: 'y', p: 'g' } }, makishi: { d: 'fish', swap: { s: 'm' } }, snorkel: { d: 'boat', swap: { c: 's', r: 'y' } }, shisa: { d: 'shiba', swap: { y: 'r' } }, minyo: { d: 'lantern', swap: { r: 'm' } }, // 오키나와
  karaoke2: { d: 'mic', swap: { t: 'p' } }, panda: { d: 'shiba', swap: { y: 'w', w: 'n' } }, seichi: { d: 'train', swap: { s: 'p' } }, bijutsu: { d: 'flower', swap: { p: 's' } }, record: { d: 'ball', swap: { w: 'n', r: 'y' } }, // 좋아하는 것 이야기
  telgh: { d: 'house', swap: { s: 'y' } }, telfront: { d: 'hotel', swap: { r: 's' } }, telyoyaku: { d: 'sushi', swap: { c: 'y' } }, telwasure: { d: 'bag', swap: { c: 'n' } }, teltaxi: { d: 'taxi', swap: { y: 'm' } }, // 전화로 듣기
  kidpark: { d: 'bench', swap: { d: 'c', n: 's' } }, kidtrain: { d: 'train', swap: { s: 'r' } }, kidaqua: { d: 'fish', swap: { s: 'v', n: 's' } }, kidinn: { d: 'ryokan', swap: { y: 'p' } }, kidfish: { d: 'fish', swap: { s: 'r', n: 'y' } }, // 아이가 말 걸 때
  goasa: { d: 'bowl', swap: { c: 'g', y: 'w' } }, gophoto: { d: 'camera', swap: { n: 'v' } }, gonijikai: { d: 'noren', swap: { r: 'm' } }, goshuden: { d: 'taxi', swap: { y: 'n' } }, gomatsuri: { d: 'lantern', swap: { r: 'y' } }, // 같이 가자고 할 때
  fvseat: { d: 'train', swap: { s: 'v' } }, fvbag: { d: 'cup', swap: { c: 'm' } }, fvshelf: { d: 'jar', swap: { r: 'c', d: 'n' } }, fvroad: { d: 'signpost', swap: { s: 'y', m: 'r' } }, fvcar: { d: 'taxi', swap: { y: 'r' } }, // 부탁받을 때
  mttako: { d: 'teppan', swap: { c: 'm' } }, mtkissa: { d: 'creamsoda', swap: { g: 'p', r: 'y' } }, mtpark: { d: 'bench', swap: { p: 'y', d: 'c' } }, mthair: { d: 'scissors', swap: { c: 'm' } }, mtlaundry: { d: 'laundry', swap: { r: 'y', y: 'c', s: 'p' } }, // 또 만났네요
  rltatami: { d: 'ryokan', swap: { y: 'g' } }, rltemple: { d: 'lantern', swap: { r: 'g' } }, rltrash: { d: 'kitchen', swap: { s: 'g' } }, rlsento: { d: 'onsen', swap: { c: 'v' } }, rltrain: { d: 'train', swap: { s: 'w' } }, // 살짝 알려 줄 때
  sqcafe: { d: 'cup', swap: { c: 'p' } }, sqlift: { d: 'elevator', swap: { r: 'y' } }, sqtrain: { d: 'train', swap: { s: 'y', y: 's' } }, sqpub: { d: 'lantern', swap: { r: 'n' } }, sqryokan: { d: 'ryokan', swap: { c: 'y' } }, // 깜짝 놀랐을 때
  phinu: { d: 'shiba', swap: { y: 'd' } }, phmago: 'child', phsakana: { d: 'fish', swap: { s: 'p', n: 'r' } }, phyuki: { d: 'house', swap: { c: 'w', w: 'd' } }, phshinkon: { d: 'taxi', swap: { y: 'm', w: 'p' } }, // 휴대폰 사진 보여 줄 때
  kasa: { d: 'umbrella', swap: { c: 's' } }, sakuranbo: { d: 'fruit', swap: { c: 'r' } }, taifu: { d: 'train', swap: { s: 'n' } }, nashi: { d: 'fruit', swap: { c: 'y' } }, hiyaoroshi: { d: 'cup', swap: { c: 't' } },
  festival: 'lantern', dashi: 'lantern', illumi: { d: 'star', swap: { y: 'm' } }, hanabi: 'firework', tsukimi: 'moon', tenbo: 'tower', hotaru: { d: 'firework', swap: { y: 'm' } },
  konbini: { d: 'bag', swap: { c: 'm' } }, drugstore: { d: 'bag', swap: { c: 's' } }, omiyage: 'bag', flea: { d: 'bag', swap: { c: 'd' } }, osaka: { d: 'bag', swap: { c: 'y' } },
  photo: 'samurai', shrine: 'torii', hatsumode: 'torii', shukubo: { d: 'torii', swap: { r: 'd' } }, kodo: 'samurai',
  ramen: 'bowl', udon: { d: 'bowl', swap: { y: 'w' } }, somen: 'flume', okonomiyaki: 'teppan', asaichi: { d: 'bowl', swap: { y: 'c', c: 'n' } },
  sushi: 'sushi', cafe: 'cup', catcafe: { d: 'cup', swap: { c: 'y' } }, sado: 'teabowl', pottery: { d: 'teabowl', swap: { m: 'd' } }, kakigori: { d: 'teabowl', swap: { m: 'p', t: 's' } },
  shincha: 'sprout', takenoko: 'sprout', taue: { d: 'sprout', swap: { d: 's' } }, matsutake: 'mushroom',
  hairsalon: 'scissors', karaoke: 'mic', arcade: 'robot', themepark: { d: 'robot', swap: { m: 'p', c: 's', s: 'c' } }, birthday: 'cake', baseball: 'ball',
  summit: 'mountain', sansou: 'mountain', skilift: 'lift', skirental: { d: 'mountain', swap: { s: 'n' } }, yuki: 'snowman',
  hanami: 'tree', sakura: 'tree', momiji: { d: 'tree', swap: { p: 'c' } }, yozakura: { d: 'tree', swap: { g: 'n' } }, boat: { d: 'boat', swap: { c: 'p' } }, ferry: 'boat',
  beach: { d: 'umbrella', swap: { c: 'y' } }, rain: 'umbrella', aquarium: 'fish', koinobori: 'koi', nara: 'deer',
  yukata: { d: 'fan', swap: { c: 'v' } }, yakiimo: 'potato', kuri: 'chestnut', ichigo: 'fruit', budou: { d: 'fruit', swap: { c: 'v' } },
  nemophila: { d: 'flower', swap: { y: 's' } }, cosmos: { d: 'flower', swap: { y: 'p' } }, himawari: 'flower', fuji: { d: 'flower', swap: { y: 'v' } },
  koinobori2: 'koi',
  shichigosan: 'candy', shinmai: 'onigiri', ropeway: 'gondola', ajisai: 'hydrangea', umeshu: 'jar', fukubukuro: 'luckybag',
  bento: 'bentobox', askphoto: 'camera', gyouretsu: 'noren', tonari: 'nabe', inu: 'shiba', kissa: 'creamsoda',
  archaru1: 'house', archaru2: 'kitchen', archaru3: { d: 'house', swap: { c: 'g' } }, arckiyo1: 'ryokan', arckiyo2: { d: 'teabowl', swap: { m: 'g' } }, arckiyo3: { d: 'ryokan', swap: { n: 'd' } },
  arcsato1: 'cup', arcsato2: { d: 'bowl', swap: { y: 'd' } }, arcsato3: { d: 'cup', swap: { c: 'n' } },
};

/** 대화 id → { key, swap }. izakaya2 같은 같은 장소 다른 대화는 앞 이름으로 */
export function placeArt(talkId) {
  const id = String(talkId || '');
  const p = PLACE[id] || PLACE[id.replace(/\d+$/, '')] || 'house';
  return typeof p === 'string' ? { key: p, swap: {} } : { key: p.d, swap: p.swap || {} };
}

/** 대화가 지나가는 칸 수: 가지가 아닌 차례 + 가장 긴 가지 + 꼭대기 1 */
export function artSize(talk) {
  const steps = talk?.steps || [];
  const branch = {};
  for (const s of steps) if (s.when) branch[s.when] = (branch[s.when] || 0) + 1;
  return steps.filter((s) => !s.when).length + Math.max(0, ...Object.values(branch)) + 1;
}

/** 글자 모눈 → 브릭 덩어리 (아래 줄부터, 왼쪽부터) */
export function designRuns(design, swap = {}) {
  const rows = design.rows;
  const runs = [];
  rows.forEach((line, i) => {
    const row = rows.length - 1 - i; // 0 = 맨 아래
    let x = 0;
    while (x < line.length) {
      const ch = line[x];
      if (ch === '.') { x++; continue; }
      let e = x;
      while (e < line.length && line[e] === ch) e++;
      const c = swap[ch] || ch;
      runs.push({ row, x, w: e - x, tone: ART_TONE[c] || 'coral' });
      x = e;
    }
  });
  return runs;
}

// 조립 작품 (concept 11-82): 부품마다 브릭 [x, y, 너비, 높이, 글자] (y는 위에서부터), 끼우는 순서대로 적어요
// 부품 이름 뒤 '.'은 덧붙인 무늬(눈 · 창문): 부품 위에 그려지고, 칸을 차지하지 않아요 · 'o'는 둥근 바퀴
// 끼우는 방향은 적지 않아요. 먼저 끼운 부품 위치를 보고 저절로 정해져요 (artDir)
export const BUILDS = {
  // 내가 먼저 말 걸기 (concept 11-92)
  bentobox: {
    name: '역 도시락', w: 12, h: 9,
    parts: [
      [[0, 8, 12, 1, 'd']],
      [[1, 6, 10, 2, 'r'], [2, 6, 3, 1, 'w.'], [6, 6, 2, 1, 'y.'], [8, 6, 2, 1, 'c.']],
      [[1, 5, 10, 1, 'n']],
      [[2, 4, 3, 1, 'w'], [3, 4, 1, 1, 'r.']],
      [[6, 4, 2, 1, 'y']],
      [[8, 4, 2, 1, 'g']],
      [[1, 3, 10, 1, 'd']],
      [[4, 2, 2, 1, 'p']],
    ],
  },
  camera: {
    name: '전망대 카메라', w: 12, h: 11,
    parts: [
      [[0, 10, 12, 1, 't']],
      [[2, 6, 1, 4, 'n']], [[9, 6, 1, 4, 'n']],
      [[5, 6, 2, 4, 'd']],
      [[1, 5, 10, 1, 't']],
      [[1, 2, 10, 3, 'n'], [4, 2, 3, 3, 't.'], [5, 3, 1, 1, 'nf.'], [8, 2, 2, 1, 'w.']],
      [[2, 1, 2, 1, 'r']], [[8, 1, 2, 1, 't']],
    ],
  },
  noren: {
    name: '라멘집 노렌', w: 12, h: 12,
    parts: [
      [[0, 11, 12, 1, 't']],
      [[0, 5, 1, 6, 'd']], [[11, 5, 1, 6, 'd']],
      [[1, 8, 10, 3, 'd'], [2, 8, 3, 2, 'y.'], [7, 8, 3, 2, 'y.']],
      [[1, 5, 9, 2, 'n'], [4, 5, 1, 2, 'w.'], [7, 5, 1, 2, 'w.']],
      [[10, 5, 1, 2, 'c']],
      [[0, 3, 12, 2, 'r']],
      [[2, 2, 8, 1, 'r']],
      [[4, 1, 4, 1, 'w']],
    ],
  },
  nabe: {
    name: '곱창 조림 냄비', w: 12, h: 10,
    parts: [
      [[0, 9, 12, 1, 'd']],
      [[2, 8, 8, 1, 't']],
      [[1, 5, 10, 3, 'n'], [2, 5, 8, 1, 'c.']],
      [[0, 5, 1, 1, 'n']], [[11, 5, 1, 1, 'n']],
      [[2, 4, 8, 1, 'c'], [3, 4, 1, 1, 'wf.'], [6, 4, 1, 1, 'gf.']],
      [[3, 1, 1, 2, 'w']], [[6, 0, 1, 3, 'w']], [[8, 1, 1, 2, 'w']],
    ],
  },
  shiba: {
    name: '시바견', w: 12, h: 10,
    parts: [
      [[0, 9, 12, 1, 'g']],
      [[2, 7, 1, 2, 'y']], [[4, 7, 1, 2, 'y']], [[7, 7, 1, 2, 'y']], [[9, 7, 1, 2, 'y']],
      [[2, 5, 8, 2, 'y'], [3, 6, 5, 1, 'w.'], [3, 5, 1, 1, 'r.']],
      [[10, 3, 1, 2, 'y']],
      [[0, 2, 4, 3, 'y'], [1, 3, 1, 1, 'nf.'], [0, 4, 2, 1, 'w.']],
      [[0, 1, 1, 1, 'y']], [[3, 1, 1, 1, 'y']],
    ],
  },
  creamsoda: {
    name: '크림소다', w: 10, h: 13,
    parts: [
      [[0, 12, 10, 1, 'd']],
      [[2, 11, 6, 1, 'w']],
      [[4, 9, 2, 2, 'w']],
      [[2, 5, 6, 4, 'g'], [3, 6, 1, 1, 'wf.'], [5, 7, 1, 1, 'wf.']],
      [[2, 4, 6, 1, 'w']],
      [[3, 3, 4, 1, 'w']],
      [[5, 2, 1, 1, 'r']],
      [[7, 0, 1, 4, 'r']],
    ],
  },
  candy: {
    name: '치토세 사탕 봉지', w: 10, h: 14,
    parts: [
      [[1, 12, 8, 2, 'c']],
      [[1, 10, 8, 2, 'w'], [3, 10, 4, 1, 'r.']],
      [[1, 8, 8, 2, 'c'], [2, 8, 1, 1, 'yf.'], [6, 9, 1, 1, 'yf.']],
      [[1, 6, 8, 2, 'w'], [4, 6, 2, 1, 'n.']],
      [[2, 5, 6, 1, 'c']],
      [[3, 1, 1, 4, 'r']],
      [[6, 2, 1, 3, 'w']],
      [[3, 0, 1, 1, 'ro']],
    ],
  },
  onigiri: {
    name: '햅쌀 주먹밥', w: 12, h: 11,
    parts: [
      [[0, 10, 12, 1, 'd']],
      [[1, 8, 3, 2, 'w']], [[8, 8, 3, 2, 'w']],
      [[4, 7, 4, 3, 'n']],
      [[2, 6, 2, 2, 'w']], [[8, 6, 2, 2, 'w']],
      [[4, 6, 4, 1, 'w']],
      [[3, 4, 6, 2, 'w'], [5, 4, 2, 1, 'c.']],
      [[4, 3, 4, 1, 'w']],
      [[5, 2, 2, 1, 'w']],
    ],
  },
  gondola: {
    name: '단풍 케이블카', w: 14, h: 12,
    parts: [
      [[0, 11, 14, 1, 'g']],
      [[1, 10, 1, 1, 'd']], [[12, 10, 1, 1, 'd']],
      [[0, 7, 3, 3, 'c']], [[11, 7, 3, 3, 'y']],
      [[0, 1, 14, 1, 'n']],
      [[6, 2, 2, 2, 'n']],
      [[4, 4, 6, 1, 'r']],
      [[4, 5, 6, 3, 'c'], [5, 5, 4, 1, 'w.']],
      [[4, 8, 6, 1, 'n']],
    ],
  },
  hydrangea: {
    name: '수국', w: 12, h: 11,
    parts: [
      [[0, 10, 12, 1, 't']],
      [[1, 8, 10, 2, 'g']],
      [[0, 5, 4, 3, 'v'], [1, 6, 1, 1, 'wf.']],
      [[4, 4, 4, 4, 's'], [5, 5, 1, 1, 'wf.'], [6, 6, 1, 1, 'wf.']],
      [[8, 5, 4, 3, 'p'], [9, 6, 1, 1, 'wf.']],
      [[1, 3, 2, 2, 'v']],
      [[9, 3, 2, 2, 'p']],
      [[5, 2, 2, 2, 's']],
    ],
  },
  jar: {
    name: '매실주 병', w: 10, h: 12,
    parts: [
      [[0, 11, 10, 1, 'd']],
      [[1, 8, 8, 3, 'y'], [2, 9, 1, 1, 'gf.'], [5, 8, 1, 1, 'gf.'], [6, 10, 1, 1, 'gf.']],
      [[1, 5, 8, 3, 'y'], [3, 6, 1, 1, 'gf.'], [6, 5, 1, 1, 'gf.']],
      [[1, 4, 8, 1, 's']],
      [[2, 3, 6, 1, 's']],
      [[2, 1, 6, 2, 'r']],
      [[9, 10, 1, 1, 'go']],
    ],
  },
  luckybag: {
    name: '복주머니', w: 12, h: 12,
    parts: [
      [[0, 11, 12, 1, 't']],
      [[1, 8, 10, 3, 'r'], [4, 8, 4, 2, 'w.']],
      [[2, 6, 8, 2, 'r']],
      [[3, 5, 6, 1, 'y']],
      [[4, 3, 4, 2, 'r']],
      [[3, 1, 2, 2, 'r']], [[7, 1, 2, 2, 'r']],
      [[5, 1, 2, 2, 'y']],
    ],
  },
  mushroom: {
    name: '송이버섯', w: 10, h: 10,
    parts: [
      [[0, 9, 10, 1, 'g']],
      [[4, 5, 2, 4, 'w']],
      [[8, 7, 1, 2, 'w']],
      [[7, 6, 3, 1, 'd']],
      [[1, 3, 8, 2, 'd'], [3, 4, 1, 1, 'wf.']],
      [[2, 2, 6, 1, 'd']],
      [[3, 1, 4, 1, 'd']],
      [[4, 0, 2, 1, 'd']],
    ],
  },
  chestnut: {
    name: '밤', w: 10, h: 10,
    parts: [
      [[2, 9, 6, 1, 'y']],
      [[1, 7, 8, 2, 'd']],
      [[1, 5, 8, 2, 'd'], [3, 5, 1, 1, 'wf.']],
      [[2, 4, 6, 1, 'd']],
      [[3, 3, 4, 1, 'd']],
      [[4, 2, 2, 1, 'd']],
      [[4, 1, 2, 1, 'd']],
      [[4, 0, 1, 1, 'd']],
    ],
  },
  potato: {
    name: '군고구마', w: 10, h: 10,
    parts: [
      [[0, 9, 10, 1, 't']],
      [[1, 8, 8, 1, 't']],
      [[2, 6, 6, 2, 'v'], [4, 6, 2, 2, 'y.']],
      [[1, 7, 1, 1, 'v']], [[8, 7, 1, 1, 'v']],
      [[3, 5, 4, 1, 'v']],
      [[4, 3, 1, 2, 'w']],
      [[3, 2, 2, 1, 'w']],
    ],
  },
  koi: {
    name: '잉어 깃발', w: 12, h: 13,
    parts: [
      [[4, 12, 3, 1, 't']],
      [[5, 1, 1, 11, 'd']],
      [[6, 8, 3, 2, 's'], [6, 8, 1, 1, 'wf.']], [[9, 8, 1, 2, 's']],
      [[6, 5, 4, 2, 'c'], [6, 5, 1, 1, 'wf.']], [[10, 5, 1, 2, 'c']],
      [[6, 2, 5, 2, 'n'], [6, 2, 1, 1, 'wf.']], [[11, 2, 1, 2, 'n']],
      [[5, 0, 1, 1, 'yof']],
    ],
  },
  tower: {
    name: '전망대', w: 10, h: 14,
    parts: [
      [[1, 12, 2, 2, 'r']], [[7, 12, 2, 2, 'r']],
      [[1, 11, 8, 1, 'r']],
      [[2, 9, 6, 2, 'r'], [3, 9, 4, 1, 'w.']],
      [[1, 8, 8, 1, 'w'], [2, 8, 1, 1, 'yf.'], [7, 8, 1, 1, 'yf.']],
      [[2, 6, 6, 2, 'r']],
      [[3, 5, 4, 1, 'w']],
      [[3, 3, 4, 2, 'r'], [4, 3, 2, 1, 'w.']],
      [[4, 2, 2, 1, 'w']],
      [[4, 1, 2, 1, 'r']],
      [[5, 0, 1, 1, 'r']],
    ],
  },
  lift: {
    name: '스키 리프트', w: 14, h: 12,
    parts: [
      [[0, 11, 14, 1, 'w']],
      [[1, 2, 1, 9, 't']],
      [[0, 1, 14, 1, 'n']],
      [[8, 2, 1, 3, 't']],
      [[6, 5, 4, 1, 's']],
      [[9, 3, 1, 2, 's']],
      [[6, 6, 1, 1, 's']],
      [[12, 8, 1, 3, 'd']],
      [[11, 6, 3, 2, 'g']],
      [[12, 5, 1, 1, 'g']],
    ],
  },
  teppan: {
    name: '오코노미야키 철판', w: 12, h: 8,
    parts: [
      [[0, 7, 12, 1, 'n']],
      [[0, 6, 12, 1, 't']],
      [[2, 4, 7, 2, 'd'], [3, 4, 1, 1, 'wf.'], [5, 4, 1, 1, 'wf.'], [7, 4, 1, 1, 'wf.'], [4, 5, 1, 1, 'gf.'], [6, 5, 1, 1, 'gf.']],
      [[9, 5, 2, 1, 't']],
      [[10, 2, 1, 3, 'd']],
      [[4, 3, 3, 1, 'd']],
    ],
  },
  flume: {
    name: '흘려 먹는 소면', w: 14, h: 10,
    parts: [
      [[0, 9, 14, 1, 't']],
      [[12, 5, 1, 4, 'd']], [[7, 6, 1, 3, 'd']], [[3, 7, 1, 2, 'd']],
      [[10, 4, 4, 1, 'g'], [11, 4, 1, 1, 'wf.']],
      [[6, 5, 4, 1, 'g'], [7, 5, 1, 1, 'wf.']],
      [[3, 6, 4, 1, 'g'], [4, 6, 1, 1, 'wf.']],
      [[0, 7, 3, 1, 'g']],
      [[0, 8, 2, 1, 'w']],
      [[12, 3, 2, 1, 's']],
    ],
  },
  ryokan: {
    name: '료칸', w: 14, h: 11,
    parts: [
      [[0, 10, 14, 1, 't']],
      [[1, 7, 4, 3, 'w'], [2, 8, 2, 1, 'd.']], [[9, 7, 4, 3, 'w'], [10, 8, 2, 1, 'd.']],
      [[5, 8, 4, 2, 'd']],
      [[5, 7, 4, 1, 'n'], [6, 7, 2, 1, 'w.']],
      [[13, 8, 1, 1, 'rf']],
      [[0, 6, 14, 1, 'n']],
      [[1, 5, 12, 1, 't']],
      [[2, 4, 10, 1, 'n']],
      [[3, 3, 8, 1, 't']],
      [[4, 2, 6, 1, 'n']],
      [[6, 1, 2, 1, 'y']],
    ],
  },
  sauna: {
    name: '사우나 오두막', w: 12, h: 11,
    parts: [
      [[0, 10, 12, 1, 't']],
      [[1, 6, 10, 4, 'd'], [3, 7, 2, 3, 'w.'], [8, 7, 1, 1, 'yf.']],
      [[0, 5, 12, 1, 'n']],
      [[1, 4, 10, 1, 'n']],
      [[2, 3, 8, 1, 'n']],
      [[8, 1, 1, 2, 't']],
      [[8, 0, 1, 1, 'wof']],
    ],
  },
  taru: {
    name: '술통', w: 10, h: 10,
    parts: [
      [[1, 9, 8, 1, 'd']],
      [[1, 4, 8, 5, 'w'], [1, 4, 8, 1, 'd.'], [1, 8, 8, 1, 'd.'], [3, 5, 4, 3, 'r.']],
      [[2, 3, 6, 1, 'd']],
      [[3, 2, 4, 1, 'd']],
      [[4, 0, 2, 2, 'go']],
    ],
  },
  kushi: {
    name: '쿠시카츠', w: 10, h: 11,
    parts: [
      [[1, 8, 8, 3, 'n'], [3, 9, 4, 1, 'y.']],
      [[0, 7, 10, 1, 'n']],
      [[1, 6, 8, 1, 'd']],
      [[2, 4, 1, 2, 'd']], [[5, 4, 1, 2, 'd']], [[8, 4, 1, 2, 'd']],
      [[1, 2, 3, 2, 'y']],
      [[4, 2, 3, 2, 'y']],
      [[7, 2, 2, 2, 'c']],
      [[2, 1, 1, 1, 'd']],
      [[5, 1, 1, 1, 'd']],
    ],
  },
  hotel: {
    name: '호텔', w: 12, h: 14,
    parts: [
      [[0, 13, 12, 1, 't']],
      [[1, 11, 4, 2, 'w']], [[7, 11, 4, 2, 'w']],
      [[5, 11, 2, 2, 's']],
      [[1, 10, 10, 1, 'r']],
      [[1, 8, 10, 2, 'w'], [2, 8, 1, 1, 'yf.'], [4, 9, 1, 1, 'yf.'], [7, 8, 1, 1, 'yf.'], [9, 9, 1, 1, 'yf.']],
      [[1, 6, 10, 2, 'w'], [3, 6, 1, 1, 'yf.'], [6, 7, 1, 1, 'yf.'], [8, 6, 1, 1, 'yf.']],
      [[1, 4, 10, 2, 'w'], [2, 5, 1, 1, 'yf.'], [5, 4, 1, 1, 'yf.'], [9, 4, 1, 1, 'yf.']],
      [[0, 3, 12, 1, 'n']],
      [[3, 1, 6, 2, 'r'], [4, 2, 4, 1, 'w.']],
      [[5, 0, 2, 1, 'y']],
    ],
  },
  laundry: {
    name: '세탁기', w: 10, h: 11,
    parts: [
      [[1, 9, 8, 2, 'w']],
      [[1, 5, 2, 4, 'w']], [[7, 5, 2, 4, 'w']],
      [[3, 5, 4, 4, 'sof']],
      [[1, 4, 8, 1, 'w']],
      [[1, 2, 8, 2, 't'], [2, 2, 1, 1, 'rf.'], [3, 2, 1, 1, 'mf.'], [6, 3, 2, 1, 'n.']],
      [[6, 1, 2, 1, 's']],
      [[2, 1, 2, 1, 'y']],
    ],
  },
  kitchen: {
    name: '냄비와 부엌', w: 12, h: 10,
    parts: [
      [[0, 8, 12, 2, 'w'], [2, 8, 1, 1, 'yf.'], [9, 8, 1, 1, 'yf.'], [5, 9, 2, 1, 't.']],
      [[2, 7, 8, 1, 'n']],
      [[3, 4, 6, 3, 'r'], [4, 5, 4, 1, 'w.']],
      [[2, 5, 1, 1, 'n']], [[9, 5, 1, 1, 'n']],
      [[3, 3, 6, 1, 't']],
      [[10, 7, 1, 1, 'y']],
      [[5, 2, 2, 1, 'n']],
    ],
  },
  elevator: {
    name: '엘리베이터', w: 10, h: 12,
    parts: [
      [[0, 11, 10, 1, 't']],
      [[1, 3, 1, 8, 't']], [[8, 3, 1, 8, 't']],
      [[2, 3, 3, 8, 's']], [[5, 3, 3, 8, 's']],
      [[9, 6, 1, 2, 'n'], [9, 6, 1, 1, 'yf.']],
      [[1, 2, 8, 1, 't']],
      [[3, 1, 4, 1, 'n'], [4, 1, 1, 1, 'yf.'], [5, 1, 1, 1, 'yf.']],
      [[4, 0, 2, 1, 'y']],
    ],
  },
  kotatsu: {
    name: '고타츠', w: 12, h: 9,
    parts: [
      [[0, 8, 12, 1, 'g']],
      [[1, 5, 10, 3, 'c'], [3, 6, 1, 1, 'wf.'], [6, 5, 1, 1, 'wf.'], [8, 7, 1, 1, 'wf.']],
      [[0, 4, 12, 1, 'd']],
      [[3, 3, 5, 1, 't']],
      [[9, 3, 1, 1, 'w']],
      [[4, 2, 1, 1, 'yof']], [[5, 2, 1, 1, 'yof']], [[6, 2, 1, 1, 'yof']],
      [[5, 1, 1, 1, 'yof']],
    ],
  },
  signpost: {
    name: '골목 이정표', w: 10, h: 12,
    parts: [
      [[3, 11, 4, 1, 't']],
      [[4, 3, 2, 8, 'n']],
      [[1, 7, 3, 1, 's']], [[0, 7, 1, 1, 's']],
      [[6, 5, 3, 1, 'y']], [[9, 5, 1, 1, 'y']],
      [[1, 3, 3, 1, 'm']],
      [[4, 1, 2, 2, 'n'], [4, 1, 2, 1, 'yf.']],
    ],
  },
  scissors: {
    name: '가위', w: 10, h: 10,
    parts: [
      [[1, 8, 3, 2, 'c'], [2, 8, 1, 1, 'wf.']], [[6, 8, 3, 2, 'c'], [7, 8, 1, 1, 'wf.']],
      [[3, 7, 2, 1, 'c']], [[5, 7, 2, 1, 'c']],
      [[4, 5, 2, 2, 't'], [4, 5, 1, 1, 'nf.']],
      [[3, 4, 2, 1, 't']], [[5, 4, 2, 1, 't']],
      [[2, 3, 2, 1, 't']], [[6, 3, 2, 1, 't']],
      [[1, 2, 2, 1, 't']], [[7, 2, 2, 1, 't']],
      [[0, 1, 2, 1, 't']], [[8, 1, 2, 1, 't']],
    ],
  },
  mic: {
    name: '마이크', w: 8, h: 11,
    parts: [
      [[1, 10, 6, 1, 'n']],
      [[3, 7, 2, 3, 'n']],
      [[2, 6, 4, 1, 't']],
      [[3, 4, 2, 2, 'n']],
      [[2, 1, 4, 3, 't'], [3, 2, 1, 1, 'nf.'], [4, 2, 1, 1, 'nf.'], [3, 3, 1, 1, 'nf.'], [4, 3, 1, 1, 'nf.']],
      [[3, 0, 2, 1, 't']],
    ],
  },
  ball: {
    name: '야구공', w: 10, h: 9,
    parts: [
      [[2, 8, 6, 1, 'd']],
      [[3, 7, 4, 1, 'd']],
      [[3, 6, 4, 1, 'w']],
      [[2, 5, 6, 1, 'w'], [2, 5, 1, 1, 'rf.'], [7, 5, 1, 1, 'rf.']],
      [[1, 3, 8, 2, 'w'], [2, 3, 1, 1, 'rf.'], [7, 3, 1, 1, 'rf.'], [1, 4, 1, 1, 'rf.'], [8, 4, 1, 1, 'rf.']],
      [[2, 2, 6, 1, 'w'], [2, 2, 1, 1, 'rf.'], [7, 2, 1, 1, 'rf.']],
      [[3, 1, 4, 1, 'w']],
    ],
  },
  sushi: {
    name: '초밥', w: 12, h: 5,
    parts: [
      [[1, 4, 1, 1, 'd']], [[10, 4, 1, 1, 'd']],
      [[0, 3, 12, 1, 'd']],
      [[1, 2, 4, 1, 'w']], [[7, 2, 4, 1, 'w']],
      [[5, 2, 2, 1, 'p']],
      [[1, 1, 4, 1, 'c'], [2, 1, 1, 1, 'w.']],
      [[7, 1, 4, 1, 'y']],
      [[8, 0, 2, 1, 'n']],
    ],
  },
  deer: {
    name: '사슴', w: 12, h: 11,
    parts: [
      [[3, 9, 1, 2, 'd']], [[8, 9, 1, 2, 'd']],
      [[2, 6, 8, 3, 'd'], [4, 7, 1, 1, 'wf.'], [6, 6, 1, 1, 'wf.'], [7, 8, 1, 1, 'wf.']],
      [[1, 6, 1, 1, 'w']],
      [[8, 4, 2, 2, 'd']],
      [[8, 2, 3, 2, 'd'], [9, 2, 1, 1, 'nf.']],
      [[11, 3, 1, 1, 'n']],
      [[8, 0, 1, 2, 't']],
      [[10, 0, 1, 2, 't']],
    ],
  },
  fan: {
    name: '부채', w: 10, h: 11,
    parts: [
      [[4, 7, 2, 4, 'd']],
      [[1, 5, 8, 2, 'c']],
      [[0, 3, 10, 2, 'c'], [2, 3, 1, 1, 'wf.'], [6, 4, 1, 1, 'wf.'], [8, 3, 1, 1, 'yf.']],
      [[1, 1, 8, 2, 'c'], [3, 2, 1, 1, 'yf.'], [6, 1, 1, 1, 'wf.']],
      [[3, 0, 4, 1, 'c']],
    ],
  },
  child: {
    name: '노란 모자 아이', w: 10, h: 12,
    parts: [
      [[0, 11, 10, 1, 'g']],
      [[3, 9, 1, 2, 'n']], [[6, 9, 1, 2, 'n']],
      [[3, 6, 4, 3, 's'], [3, 7, 4, 1, 'w.']],
      [[2, 6, 1, 2, 's']], [[7, 6, 1, 2, 's']],
      [[2, 3, 6, 3, 'w'], [3, 4, 1, 1, 'nf.'], [6, 4, 1, 1, 'nf.']],
      [[1, 2, 8, 1, 'y']],
      [[2, 1, 6, 1, 'y']],
      [[3, 0, 4, 1, 'y']],
    ],
  },
  snowman: {
    name: '눈사람', w: 10, h: 12,
    parts: [
      [[2, 11, 6, 1, 'w']],
      [[1, 8, 8, 3, 'w'], [4, 8, 1, 1, 'nf.'], [4, 10, 1, 1, 'nf.']],
      [[0, 8, 1, 1, 'd']], [[9, 8, 1, 1, 'd']],
      [[2, 7, 6, 1, 'c']],
      [[3, 5, 4, 2, 'w'], [3, 5, 1, 1, 'nf.'], [5, 5, 1, 1, 'nf.']],
      [[7, 6, 1, 1, 'y']],
      [[2, 4, 6, 1, 'n']],
      [[3, 2, 4, 2, 'n']],
    ],
  },
  moon: {
    name: '달과 경단', w: 12, h: 12,
    parts: [
      [[1, 11, 10, 1, 't']],
      [[2, 10, 6, 1, 't']],
      [[2, 9, 6, 1, 'w']],
      [[3, 8, 4, 1, 'w']],
      [[4, 7, 2, 1, 'w']],
      [[10, 3, 1, 8, 'd']],
      [[9, 1, 3, 2, 'y']],
      [[5, 0, 4, 4, 'yof']],
    ],
  },
  cake: {
    name: '케이크', w: 12, h: 10,
    parts: [
      [[0, 9, 12, 1, 't']],
      [[1, 7, 10, 2, 'p']],
      [[1, 6, 10, 1, 'w']],
      [[2, 4, 8, 2, 'p'], [3, 5, 1, 1, 'cf.'], [8, 5, 1, 1, 'cf.']],
      [[2, 3, 8, 1, 'w']],
      [[3, 2, 1, 1, 'c']], [[8, 2, 1, 1, 'c']],
      [[5, 1, 2, 2, 's']],
      [[5, 0, 2, 1, 'y']],
    ],
  },
  train: {
    name: '신칸센', w: 18, h: 8,
    parts: [
      [[3, 6, 2, 2, 'no']], [[12, 6, 2, 2, 'no']],
      [[1, 5, 15, 1, 't']],
      [[1, 4, 15, 1, 's']],
      [[1, 2, 14, 2, 'w'], [3, 2, 8, 1, 'n.']],
      [[0, 3, 1, 2, 'w']],
      [[16, 4, 2, 1, 'w'], [17, 4, 1, 1, 'yf.']],
      [[15, 3, 2, 1, 'w']],
      [[15, 2, 1, 1, 'w']],
      [[5, 1, 6, 1, 'w']],
      [[7, 0, 2, 1, 't']],
    ],
  },
  bench: {
    name: '나무와 벤치', w: 14, h: 10,
    parts: [
      [[0, 9, 14, 1, 'g']],
      [[2, 6, 1, 3, 'd']],
      [[7, 7, 1, 2, 'n']], [[12, 7, 1, 2, 'n']],
      [[6, 6, 8, 1, 'd']],
      [[7, 4, 1, 2, 'n']], [[12, 4, 1, 2, 'n']],
      [[6, 3, 8, 1, 'd']],
      [[0, 4, 5, 2, 'g'], [1, 4, 1, 1, 'pf.'], [3, 5, 1, 1, 'pf.']],
      [[1, 2, 3, 2, 'g'], [2, 2, 1, 1, 'pf.']],
      [[2, 1, 1, 1, 'g']],
    ],
  },
  lantern: {
    name: '초롱', w: 10, h: 12,
    parts: [
      [[3, 11, 4, 1, 'n']],
      [[2, 10, 6, 1, 'r']],
      [[1, 8, 8, 2, 'r'], [2, 8, 1, 1, 'yf.'], [7, 8, 1, 1, 'yf.']],
      [[1, 6, 8, 2, 'r'], [3, 6, 4, 2, 'w.']],
      [[2, 5, 6, 1, 'r']],
      [[3, 4, 4, 1, 'n']],
      [[4, 2, 2, 2, 'n']],
      [[3, 1, 4, 1, 't']],
    ],
  },
  teabowl: {
    name: '찻사발', w: 12, h: 8,
    parts: [
      [[4, 7, 4, 1, 't']],
      [[3, 6, 6, 1, 't']],
      [[2, 5, 8, 1, 't']],
      [[1, 3, 10, 2, 't'], [2, 3, 1, 1, 'mf.'], [5, 4, 1, 1, 'mf.'], [8, 3, 1, 1, 'mf.']],
      [[0, 2, 12, 1, 't']],
      [[1, 1, 10, 1, 'm']],
      [[3, 0, 6, 1, 'm']],
    ],
  },
  sprout: {
    name: '새싹', w: 12, h: 9,
    parts: [
      [[0, 8, 12, 1, 'd']],
      [[1, 7, 10, 1, 'd']],
      [[5, 4, 1, 3, 'g']],
      [[10, 6, 1, 1, 't']],
      [[2, 4, 3, 1, 'g']],
      [[1, 3, 2, 1, 'g']],
      [[6, 3, 3, 1, 'g']],
      [[8, 2, 2, 1, 'g']],
      [[5, 2, 1, 2, 'g']],
      [[4, 1, 3, 1, 'g']],
    ],
  },
  fish: {
    name: '물고기', w: 12, h: 7,
    parts: [
      [[4, 6, 6, 1, 'n']],
      [[6, 5, 1, 1, 'n']],
      [[4, 5, 2, 1, 's']],
      [[2, 3, 9, 2, 's'], [9, 3, 1, 1, 'wf.']],
      [[4, 2, 5, 1, 's']],
      [[1, 2, 1, 4, 's']],
      [[0, 1, 1, 2, 's']], [[0, 5, 1, 2, 's']],
      [[11, 4, 1, 1, 's']],
      [[6, 1, 2, 1, 's']],
    ],
  },
  umbrella: {
    name: '우산', w: 10, h: 10,
    parts: [
      [[2, 9, 3, 1, 'n']],
      [[2, 8, 1, 1, 'n']],
      [[4, 4, 1, 5, 'n']],
      [[0, 3, 10, 1, 'c'], [2, 3, 2, 1, 'w.'], [6, 3, 2, 1, 'w.']],
      [[1, 2, 8, 1, 'c'], [4, 2, 2, 1, 'w.']],
      [[2, 1, 6, 1, 'c'], [2, 1, 2, 1, 'w.'], [6, 1, 2, 1, 'w.']],
      [[4, 0, 2, 1, 'n']],
    ],
  },
  star: {
    name: '별', w: 11, h: 10,
    parts: [
      [[4, 9, 3, 1, 'n']],
      [[5, 7, 1, 2, 'n']],
      [[3, 5, 5, 2, 'y'], [5, 5, 1, 1, 'wf.']],
      [[2, 7, 2, 1, 'y']], [[7, 7, 2, 1, 'y']],
      [[0, 4, 11, 1, 'y']],
      [[3, 3, 5, 1, 'y']],
      [[4, 2, 3, 1, 'y']],
      [[5, 0, 1, 2, 'y']],
    ],
  },
  firework: {
    name: '불꽃', w: 11, h: 11,
    parts: [
      [[0, 10, 11, 1, 'n']],
      [[4, 8, 3, 2, 't']],
      [[5, 5, 1, 3, 'y']],
      [[4, 2, 3, 3, 'y'], [5, 3, 1, 1, 'rf.'], [2, 1, 1, 1, 'yf.'], [8, 1, 1, 1, 'yf.'], [2, 5, 1, 1, 'yf.'], [8, 5, 1, 1, 'yf.']],
      [[1, 3, 3, 1, 'y']],
      [[7, 3, 3, 1, 'y']],
      [[5, 0, 1, 2, 'y']],
    ],
  },
  bag: {
    name: '쇼핑백', w: 12, h: 11,
    parts: [
      [[1, 10, 10, 1, 'c']],
      [[1, 8, 10, 2, 'c']],
      [[1, 6, 10, 2, 'c'], [3, 7, 6, 1, 'w.']],
      [[1, 5, 10, 1, 'w']],
      [[3, 2, 1, 3, 'n']], [[8, 2, 1, 3, 'n']],
      [[3, 1, 6, 1, 'n']],
      [[5, 0, 2, 1, 'y']],
    ],
  },
  fruit: {
    name: '딸기', w: 10, h: 11,
    parts: [
      [[4, 10, 2, 1, 'c']],
      [[3, 9, 4, 1, 'c']],
      [[2, 7, 6, 2, 'c'], [3, 8, 1, 1, 'yf.'], [6, 7, 1, 1, 'yf.']],
      [[1, 5, 8, 2, 'c'], [2, 5, 1, 1, 'yf.'], [5, 6, 1, 1, 'yf.'], [7, 5, 1, 1, 'yf.']],
      [[1, 4, 8, 1, 'c'], [4, 4, 1, 1, 'yf.']],
      [[1, 3, 3, 1, 'g']], [[6, 3, 3, 1, 'g']],
      [[4, 2, 2, 2, 'g']],
      [[4, 0, 1, 2, 'g']],
    ],
  },
  mountain: {
    name: '산', w: 14, h: 10,
    parts: [
      [[0, 9, 14, 1, 'g']],
      [[1, 7, 12, 2, 's']],
      [[0, 6, 1, 3, 'g']], [[13, 6, 1, 3, 'g']],
      [[2, 5, 10, 2, 's']],
      [[3, 4, 8, 1, 's']],
      [[4, 3, 6, 1, 'w']],
      [[5, 2, 4, 1, 'w']],
      [[11, 4, 2, 1, 'd'], [11, 4, 1, 1, 'yf.']],
      [[6, 1, 2, 1, 'w']],
    ],
  },
  tree: {
    name: '벚나무', w: 12, h: 12,
    parts: [
      [[0, 11, 12, 1, 'g']],
      [[5, 8, 2, 3, 'd']],
      [[1, 6, 10, 2, 'p'], [2, 6, 1, 1, 'wf.'], [8, 7, 1, 1, 'wf.']],
      [[0, 4, 12, 2, 'p'], [4, 5, 1, 1, 'wf.'], [10, 4, 1, 1, 'wf.']],
      [[1, 2, 10, 2, 'p'], [2, 3, 1, 1, 'wf.'], [7, 2, 1, 1, 'wf.']],
      [[3, 1, 6, 1, 'p']],
      [[9, 10, 1, 1, 'p']],
      [[5, 0, 2, 1, 'p']],
    ],
  },
  flower: {
    name: '꽃', w: 10, h: 12,
    parts: [
      [[3, 11, 4, 1, 'd']],
      [[2, 9, 6, 2, 'd']],
      [[4, 6, 1, 3, 'g']],
      [[2, 7, 2, 1, 'g']], [[5, 6, 2, 1, 'g']],
      [[2, 3, 5, 3, 'y'], [4, 4, 1, 1, 'df.']],
      [[1, 4, 1, 1, 'yo']], [[7, 4, 1, 1, 'yo']],
      [[3, 2, 3, 1, 'y']],
      [[4, 1, 1, 1, 'y']],
    ],
  },
  house: {
    name: '게스트하우스', w: 14, h: 11,
    parts: [
      [[0, 10, 14, 1, 't']],
      [[1, 6, 5, 4, 'w'], [2, 7, 2, 1, 's.']],
      [[6, 7, 2, 3, 'd']],
      [[8, 6, 5, 4, 'w'], [9, 7, 2, 1, 's.']],
      [[6, 6, 2, 1, 'w']],
      [[13, 7, 1, 2, 'r']],
      [[0, 7, 1, 1, 'y']],
      [[0, 5, 14, 1, 'c']],
      [[1, 4, 12, 1, 'c']],
      [[3, 3, 8, 1, 'c']],
      [[10, 0, 2, 3, 'n']],
      [[5, 2, 4, 1, 'c']],
    ],
  },
  beer: {
    name: '맥주잔', w: 11, h: 11,
    parts: [
      [[0, 10, 9, 1, 'd']],
      [[1, 9, 7, 1, 'w']],
      [[1, 7, 7, 2, 'y']],
      [[1, 5, 7, 2, 'y']],
      [[1, 3, 7, 2, 'y']],
      [[8, 4, 2, 1, 'w'], [9, 5, 1, 2, 'w'], [8, 7, 2, 1, 'w']],
      [[0, 3, 1, 2, 'w']],
      [[0, 2, 9, 1, 'w']],
      [[1, 1, 6, 1, 'w']],
      [[3, 0, 2, 1, 'w']],
    ],
  },
  bowl: {
    name: '라멘 그릇', w: 14, h: 9,
    parts: [
      [[5, 8, 4, 1, 't']],
      [[2, 7, 10, 1, 'c']],
      [[1, 6, 12, 1, 'c']],
      [[0, 5, 14, 1, 'c']],
      [[1, 4, 12, 1, 'y']],
      [[3, 3, 3, 1, 'w'], [4, 3, 1, 1, 'y.']],
      [[7, 3, 2, 1, 'p']],
      [[4, 2, 6, 1, 'd']],
      [[11, 0, 1, 4, 'n']],
    ],
  },
  torii: {
    name: '도리이', w: 14, h: 11,
    parts: [
      [[0, 10, 4, 1, 't']], [[10, 10, 4, 1, 't']],
      [[1, 5, 2, 5, 'r']], [[11, 5, 2, 5, 'r']],
      [[0, 4, 14, 1, 'r']],
      [[3, 5, 8, 1, 'y']],
      [[4, 6, 1, 1, 'w'], [9, 6, 1, 1, 'w']],
      [[6, 2, 2, 2, 'n']],
      [[1, 1, 12, 1, 'r']],
      [[0, 0, 14, 1, 'n']],
    ],
  },
  cup: {
    name: '커피잔', w: 12, h: 9,
    parts: [
      [[0, 8, 12, 1, 'w']],
      [[3, 7, 6, 1, 'c']],
      [[2, 6, 8, 1, 'c']],
      [[2, 5, 8, 1, 'w']],
      [[2, 4, 8, 1, 'c']],
      [[10, 4, 2, 1, 'c'], [11, 5, 1, 1, 'c'], [10, 6, 2, 1, 'c']],
      [[3, 3, 6, 1, 'd']],
      [[4, 1, 1, 2, 'w']],
      [[7, 0, 1, 3, 'w']],
    ],
  },
  onsen: {
    name: '온천 나무통', w: 12, h: 10,
    parts: [
      [[1, 9, 10, 1, 'n']],
      [[1, 8, 10, 1, 'd']],
      [[1, 7, 10, 1, 'n']],
      [[1, 6, 10, 1, 'd']],
      [[1, 5, 10, 1, 'd']],
      [[0, 5, 1, 2, 'd']], [[11, 5, 1, 2, 'd']],
      [[2, 4, 8, 1, 's']],
      [[3, 3, 5, 1, 'w']],
      [[4, 1, 1, 2, 'w']],
      [[7, 0, 1, 3, 'w']],
    ],
  },
  plane: {
    name: '비행기', w: 20, h: 9,
    parts: [
      [[4, 7, 2, 2, 'no']], [[14, 7, 2, 2, 'no']],
      [[4, 6, 1, 1, 'n']], [[15, 6, 1, 1, 'n']],
      [[2, 3, 15, 3, 'w'], [5, 4, 1, 1, 'sf.'], [7, 4, 1, 1, 'sf.'], [9, 4, 1, 1, 'sf.'], [11, 4, 1, 1, 'sf.'], [13, 4, 1, 1, 'sf.'], [2, 5, 15, 1, 'c.']],
      [[6, 6, 7, 1, 's']],
      [[8, 7, 3, 1, 't']],
      [[17, 3, 1, 3, 'w'], [18, 4, 1, 2, 'w'], [19, 5, 1, 1, 'w'], [17, 3, 1, 1, 's.']],
      [[0, 3, 2, 2, 'w']],
      [[0, 0, 2, 3, 'c']],
    ],
  },
  boat: {
    name: '배', w: 18, h: 11,
    parts: [
      [[3, 10, 12, 1, 'n']],
      [[1, 8, 16, 2, 'c']],
      [[0, 7, 18, 1, 'w']],
      [[5, 4, 7, 3, 'w'], [6, 5, 5, 1, 's.']],
      [[6, 2, 5, 2, 's']],
      [[13, 3, 2, 4, 'y']],
      [[2, 3, 1, 4, 'd']],
      [[3, 3, 2, 1, 'r']],
      [[15, 5, 2, 2, 'co']],
      [[13, 2, 2, 1, 'n']],
    ],
  },
  robot: {
    name: '로봇', w: 14, h: 17,
    parts: [
      [[3, 15, 3, 2, 'n']], [[8, 15, 3, 2, 'n']],
      [[4, 11, 2, 4, 't']], [[8, 11, 2, 4, 't']],
      [[3, 9, 8, 2, 'y']],
      [[3, 6, 8, 3, 'c'], [5, 7, 1, 1, 'yf.'], [7, 7, 1, 1, 'mf.'], [8, 7, 1, 1, 'rf.']],
      [[0, 5, 14, 1, 'n']],
      [[0, 6, 2, 4, 's']], [[12, 6, 2, 4, 's']],
      [[6, 4, 2, 1, 't'], [4, 1, 6, 3, 'm'], [5, 2, 1, 1, 'nf.'], [8, 2, 1, 1, 'nf.']],
      [[3, 2, 1, 1, 'yof']], [[10, 2, 1, 1, 'yof']],
      [[6, 0, 2, 1, 'r']],
    ],
  },
  steam: {
    name: '증기 기관차', w: 22, h: 13,
    parts: [
      [[2, 10, 3, 3, 'no'], [6, 10, 3, 3, 'no']], [[12, 10, 3, 3, 'no'], [17, 10, 3, 3, 'no']],
      [[1, 9, 20, 1, 't']],
      [[1, 5, 9, 4, 'c']],
      [[10, 3, 6, 6, 's'], [11, 4, 3, 2, 'w.']],
      [[16, 6, 5, 3, 'y']],
      [[0, 7, 1, 2, 'yf']],
      [[3, 2, 2, 3, 'n']],
      [[9, 2, 8, 1, 'n']],
      [[6, 4, 3, 1, 'm']],
      [[3, 1, 2, 1, 'wof'], [2, 0, 2, 1, 'wof'], [4, 0, 2, 1, 'wof']],
    ],
  },
  samurai: {
    name: '사무라이 로봇', w: 17, h: 20,
    parts: [
      [[3, 18, 3, 2, 'n']], [[10, 18, 3, 2, 'n']],
      [[4, 14, 2, 4, 't']], [[10, 14, 2, 4, 't']],
      [[4, 12, 8, 2, 'c']],
      [[4, 7, 8, 5, 'n'], [6, 8, 4, 2, 'c.']],
      [[1, 6, 6, 1, 'c']], [[9, 6, 5, 1, 'c']],
      [[2, 7, 2, 4, 't']],
      [[12, 7, 2, 4, 't'], [12, 11, 4, 1, 't']],
      [[15, 2, 1, 7, 'w'], [14, 9, 3, 1, 'y'], [15, 10, 1, 1, 'd']],
      [[7, 5, 2, 1, 't'], [5, 2, 6, 3, 'n'], [6, 3, 4, 2, 's.']],
      [[7, 1, 2, 1, 'y'], [6, 0, 1, 2, 'y'], [9, 0, 1, 2, 'y']],
    ],
  },
  taxi: {
    name: '택시', w: 12, h: 8,
    parts: [
      [[2, 6, 2, 2, 'no']], [[8, 6, 2, 2, 'no']],
      [[1, 4, 10, 2, 'y']],
      [[2, 2, 8, 2, 'y'], [3, 2, 2, 1, 's.'], [6, 2, 3, 1, 's.']],
      [[11, 4, 1, 1, 'wf']], [[0, 4, 1, 1, 'rf']],
      [[3, 1, 6, 1, 'y']],
      [[5, 0, 2, 1, 'w']],
    ],
  },
  coach: {
    name: '버스', w: 14, h: 9,
    parts: [
      [[2, 7, 2, 2, 'no']], [[10, 7, 2, 2, 'no']],
      [[1, 6, 12, 1, 't']],
      [[1, 4, 12, 2, 'c']],
      [[1, 2, 12, 2, 's'], [2, 2, 2, 1, 'w.'], [5, 2, 2, 1, 'w.'], [8, 2, 2, 1, 'w.'], [11, 2, 1, 2, 'w.']],
      [[13, 4, 1, 1, 'yf']],
      [[1, 1, 12, 1, 's']],
      [[4, 0, 6, 1, 'w']],
    ],
  },
};

/**
 * 브릭 글자 뒤 표시: '.' 덧붙인 무늬 · 'o' 둥근 브릭 · 돌기 방향 (concept 11-85)
 * 'f' 정면 돌기(단추처럼 앞에서 끼움) · 'v' 아래 돌기 · '<' '>' 옆 돌기 · '-' 돌기 없는 매끈한 판 · 안 적으면 끼우는 방향 따라
 */
function brickOf([x, y, w, h, code], swap) {
  const rest = code.slice(1);
  const deco = rest.includes('.');
  const round = rest.includes('o');
  const face = rest.includes('f') ? 'f' : rest.includes('v') ? 'v' : rest.includes('<') ? '<' : rest.includes('>') ? '>' : rest.includes('-') ? '-' : '';
  const ch = code[0];
  const c = swap[ch] || ch;
  return { x, y, w, h, tone: ART_TONE[c] || 'coral', deco, round, face };
}
/** 돌기 방향을 적지 않은 브릭: 위에서 끼우면 위 · 아래에 매달면 아래 · 옆에서 끼우면 바깥쪽 옆 */
const FACE_OF_DIR = { D: 'u', U: 'v', L: '<', R: '>' };
const solidOf = (piece) => piece.bricks.filter((b) => !b.deco);
const cellsOf = (piece) => {
  const out = [];
  for (const b of solidOf(piece)) for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) out.push([b.x + i, b.y + j]);
  return out;
};
const keyOf = (x, y) => x + ',' + y;
function touches(a, b) {
  const set = new Set(cellsOf(a).map(([x, y]) => keyOf(x, y)));
  return cellsOf(b).some(([x, y]) => set.has(keyOf(x, y)) || set.has(keyOf(x + 1, y)) || set.has(keyOf(x - 1, y)) || set.has(keyOf(x, y + 1)) || set.has(keyOf(x, y - 1)));
}
const areaOf = (piece) => solidOf(piece).reduce((s, b) => s + b.w * b.h, 0);

/**
 * 실제 브릭 끼우는 방향 (concept 11-82): 먼저 끼운 부품 + 바닥을 보고 정해요
 * D 위에서 눌러 끼움(아래에 받침이 있으면) · U 아래에서 밀어 끼움(위에만 붙을 곳이 있으면)
 * L 왼쪽에서 밀어 옆 돌기에 끼움(오른쪽에 붙을 곳) · R 오른쪽에서 · 아무것도 없으면 D
 */
export function artDir(piece, filled, h) {
  const cells = cellsOf(piece);
  const mine = new Set(cells.map(([x, y]) => keyOf(x, y)));
  const has = (x, y) => !mine.has(keyOf(x, y)) && filled.has(keyOf(x, y));
  if (cells.some(([x, y]) => y === h - 1 || has(x, y + 1))) return 'D';
  if (cells.some(([x, y]) => has(x, y - 1))) return 'U';
  if (cells.some(([x, y]) => has(x + 1, y))) return 'L';
  if (cells.some(([x, y]) => has(x - 1, y))) return 'R';
  return 'D';
}

function finish(name, w, h, list, studs = 'full') {
  const filled = new Set();
  const pieces = list.map((piece) => {
    const dir = artDir(piece, filled, h);
    for (const [x, y] of cellsOf(piece)) filled.add(keyOf(x, y));
    const s = solidOf(piece);
    const x0 = Math.min(...s.map((b) => b.x));
    const y0 = Math.min(...s.map((b) => b.y));
    // studs: 'up' 모두 위 (예전) · 'dir' 끼우는 방향만 · 'full' 방향 + 적어 둔 정면 · 매끈한 판
    const bricks = piece.bricks.map((b) => ({ ...b, face: studs === 'up' ? 'u' : studs === 'dir' ? (b.deco ? '' : FACE_OF_DIR[dir]) : b.face || (b.deco ? '' : FACE_OF_DIR[dir]) }));
    return { ...piece, bricks, dir, x: x0, y: y0, w: Math.max(...s.map((b) => b.x + b.w)) - x0, h: Math.max(...s.map((b) => b.y + b.h)) - y0 };
  });
  return { name, w, h, pieces };
}

/** 조립 작품을 n개 부품으로: 많으면 맞닿은 작은 부품끼리 합치고(꼭대기 빼고), 적으면 큰 브릭을 반으로 나눠요 */
function buildPieces(d, n, swap, studs) {
  const list = d.parts.map((bs) => ({ bricks: bs.map((b) => brickOf(b, swap)) }));
  while (list.length > n && list.length > 1) {
    let best = null;
    for (let i = 0; i < list.length - 1; i++) {
      for (let j = i + 1; j < list.length - 1; j++) {
        if (!touches(list[i], list[j])) continue;
        const a = areaOf(list[i]) + areaOf(list[j]);
        if (!best || a < best.a) best = { i, j, a };
      }
    }
    if (!best) break;
    list[best.i] = { bricks: [...list[best.i].bricks, ...list[best.j].bricks] };
    list.splice(best.j, 1);
  }
  while (list.length < n) {
    let best = -1;
    list.forEach((p, i) => {
      if (i === list.length - 1 || p.bricks.length !== 1) return;
      const b = p.bricks[0];
      if (b.round || (b.w < 2 && b.h < 2)) return;
      if (best < 0 || b.w * b.h > list[best].bricks[0].w * list[best].bricks[0].h) best = i;
    });
    if (best < 0) break;
    const b = list[best].bricks[0];
    let one;
    let two;
    if (b.w >= b.h) {
      const l = Math.floor(b.w / 2);
      one = { ...b, w: l };
      two = { ...b, x: b.x + l, w: b.w - l };
    } else {
      const t = Math.floor(b.h / 2);
      two = { ...b, h: t }; // 위
      one = { ...b, y: b.y + t, h: b.h - t }; // 아래
      // 위에 매달린 부품(팔)은 위부터
      const before = list.slice(0, best);
      const below = before.some((q) => touches(q, { bricks: [{ ...one, h: one.h + 1 }] })) || one.y + one.h === d.h;
      if (!below) [one, two] = [two, one];
    }
    list.splice(best, 1, { bricks: [one] }, { bricks: [two] });
  }
  return finish(d.name, d.w, d.h, list, studs);
}

/** n칸짜리 작품의 브릭들. 글자 모눈 그림은 덩어리가 n보다 적으면 가장 긴 것(같으면 아래쪽 · 왼쪽)부터 반으로 나눠요 */
export function artPieces(key, n, swap = {}, studs = 'full') {
  if (BUILDS[key]) return buildPieces(BUILDS[key], n, swap, studs);
  const d = DESIGNS[key];
  if (!d) return buildPieces(BUILDS.house, n, swap, studs);
  const list = designRuns(d, swap);
  while (list.length < n) {
    let best = -1;
    list.forEach((p, i) => {
      if (p.w < 2) return;
      const b = list[best];
      if (best < 0 || p.w > b.w || (p.w === b.w && (p.row < b.row || (p.row === b.row && p.x < b.x)))) best = i;
    });
    if (best < 0) break;
    const p = list[best];
    const left = Math.floor(p.w / 2);
    list.splice(best, 1, { ...p, w: left }, { ...p, x: p.x + left, w: p.w - left });
  }
  list.sort((a, b) => a.row - b.row || a.x - b.x);
  const h = d.rows.length;
  const pieces = list.map((p) => ({ bricks: [{ x: p.x, y: h - 1 - p.row, w: p.w, h: 1, tone: p.tone, deco: false, round: false, face: '' }] }));
  return finish(d.name, Math.max(...d.rows.map((r) => r.length)), h, pieces, studs);
}

/** 브릭 하나 → 작품 칸의 모습 */
export function cellOf(b) {
  if (!b) return 'todo';
  if (b.gone) return b.path ? 'auto' : 'empty';
  if (b.tilt) return 'tilt';
  if (b.missing) return 'miss';
  return 'ok';
}

/**
 * 대화의 브릭 목록(차례 번호 = 브릭 번호, 끝나면 꼭대기 하나 더) → 작품 칸마다 모습
 * tags: 지나간 가지 (대화 중에는 화면이 알려 주고, 끝난 기록은 브릭에서 찾아요)
 * 돌려주는 것: cells (칸마다 'ok' | 'tilt' | 'miss' | 'empty' | 'auto' | 'todo'), src (칸마다 브릭 번호, 없으면 -1), next (다음에 끼울 칸, 없으면 -1)
 */
export function artCells(talk, bricks, tags = null) {
  const steps = talk?.steps || [];
  const n = artSize(talk);
  const list = bricks || [];
  const finished = list.length > steps.length; // 꼭대기까지
  let taken = tags;
  if (!taken) {
    taken = [];
    steps.forEach((s, i) => { if (s.when && list[i] && !(list[i].gone && list[i].path) && !taken.includes(s.when)) taken.push(s.when); });
  }
  const cells = [];
  const src = [];
  for (let i = 0; i < Math.min(list.length, steps.length); i++) {
    const s = steps[i];
    if (s.when && !taken.includes(s.when)) continue; // 안 지나간 가지
    if (cells.length < n - 1) { cells.push(cellOf(list[i])); src.push(i); }
  }
  if (finished) {
    while (cells.length < n - 1) { cells.push('auto'); src.push(-1); } // 짧은 가지로 끝났으면 남은 칸은 흐리게
    cells.push(cellOf(list[steps.length]));
    src.push(steps.length);
    return { cells, src, next: -1 };
  }
  const next = cells.length;
  while (cells.length < n) { cells.push('todo'); src.push(-1); }
  return { cells, src, next };
}

/** 칸 세기 (끝난 화면 · 작품 모음): 빈 칸 · 비뚤어진 칸 · 흐린 칸 */
export function artCount(cells) {
  const c = { ok: 0, tilt: 0, miss: 0, empty: 0, auto: 0, todo: 0 };
  for (const x of cells) c[x] = (c[x] || 0) + 1;
  return c;
}
