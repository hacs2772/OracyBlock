// 그림으로 듣기 (concept 11-138): 단어를 듣고 브릭 그림 다섯 개 중 하나를 골라요. 보기에 글자가 없어서
// "덴샤 = 전철"이 아니라 "덴샤 = 그 물건"으로 바로 붙어요. 틀린 그림은 같은 묶음(탈것 · 먹을 것 …)에서 골라 찍기 어렵게
// 그림은 브릭 작품(content/art.js BUILDS)을 그대로 써요. 맞히면 뜻 · 일본어 글자 · 그 단어가 나온 대화 한 줄
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { TALKS } from '../content/talks.js';
import { BUILDS } from '../content/art.js';

export const PIC_N = 10;
export const PIC_OPTS = 5;

/** 묶음: [id, 이름] */
export const PIC_GROUPS = [
  ['ride', '탈것'],
  ['food', '먹을 것'],
  ['drink', '마실 것'],
  ['place', '가게 · 묵는 곳'],
  ['thing', '물건'],
  ['nature', '밖에서 보는 것'],
];

/** [묶음, 가나, 한글 발음, 뜻, 일본어 글자(대화에서 찾을 모양, | 로 여럿), 브릭 그림, 대화 줄에서 빼는 말(다른 단어 속에 든 경우)] */
const RAW = [
  ['ride', 'でんしゃ', '덴샤', '전철', '電車', 'train'],
  ['ride', 'バス', '바스', '버스', 'バス', 'coach'],
  ['ride', 'タクシー', '타꾸시-', '택시', 'タクシー', 'taxi'],
  ['ride', 'ひこうき', '히꼬-끼', '비행기', '飛行機', 'plane'],
  ['ride', 'ふね', '후네', '배', '船|フェリー', 'boat'],
  ['ride', 'ロープウェイ', '로-프웨-', '케이블카', 'ロープウェイ|ロープウェー', 'gondola'],
  ['ride', 'リフト', '리후또', '스키 리프트', 'リフト', 'lift'],
  ['ride', 'エレベーター', '에레베-따-', '엘리베이터', 'エレベーター', 'elevator'],
  ['food', 'すし', '스시', '초밥', '寿司|すし|鮨', 'sushi'],
  ['food', 'ラーメン', '라-멘', '라멘', 'ラーメン', 'bowl'],
  ['food', 'おにぎり', '오니기리', '주먹밥', 'おにぎり', 'onigiri'],
  ['food', 'ケーキ', '케-끼', '케이크', 'ケーキ', 'cake'],
  ['food', 'えきべん', '에끼벤', '역 도시락', '駅弁', 'bentobox'],
  ['food', 'おこのみやき', '오꼬노미야끼', '오코노미야키', 'お好み焼き', 'teppan'],
  ['food', 'くしかつ', '쿠시카쯔', '꼬치 튀김', '串カツ|串かつ', 'kushi'],
  ['food', 'いちご', '이찌고', '딸기', 'いちご|苺|イチゴ', 'fruit'],
  ['food', 'くり', '쿠리', '밤', '栗', 'chestnut'],
  ['food', 'やきいも', '야끼이모', '군고구마', '焼き芋|焼きいも', 'potato'],
  ['food', 'きのこ', '키노꼬', '버섯', 'きのこ|松茸|まつたけ', 'mushroom'],
  ['food', 'なべ', '나베', '냄비 요리', '鍋', 'nabe'],
  ['food', 'そうめん', '소-멘', '소면', 'そうめん|素麺', 'flume'],
  ['food', 'あめ', '아메', '사탕', '飴|キャンディ', 'candy'],
  ['drink', 'ビール', '비-루', '맥주', 'ビール', 'beer'],
  ['drink', 'コーヒー', '코-히-', '커피', 'コーヒー', 'cup'],
  ['drink', 'クリームソーダ', '쿠리-무소-다', '크림소다', 'クリームソーダ', 'creamsoda'],
  ['drink', 'うめしゅ', '우메슈', '매실주', '梅酒', 'jar'],
  ['drink', 'まっちゃ', '맛챠', '말차', '抹茶', 'teabowl'],
  ['drink', 'にほんしゅ', '니혼슈', '일본술', '日本酒', 'taru'],
  ['place', 'ホテル', '호떼루', '호텔', 'ホテル', 'hotel'],
  ['place', 'りょかん', '료깡', '료칸', '旅館', 'ryokan'],
  ['place', 'おんせん', '온센', '온천', '温泉', 'onsen'],
  ['place', 'じんじゃ', '진쟈', '신사', '神社', 'torii'],
  ['place', 'タワー', '타와-', '타워', 'タワー', 'tower'],
  ['place', 'サウナ', '사우나', '사우나', 'サウナ', 'sauna'],
  ['place', 'コインランドリー', '코인란도리-', '빨래방', 'コインランドリー|ランドリー', 'laundry'],
  ['place', 'ゲストハウス', '게스또하우스', '게스트하우스', 'ゲストハウス', 'house'],
  ['thing', 'カメラ', '카메라', '카메라', 'カメラ', 'camera'],
  ['thing', 'はさみ', '하사미', '가위', 'はさみ|ハサミ', 'scissors'],
  ['thing', 'マイク', '마이꾸', '마이크', 'マイク', 'mic'],
  ['thing', 'ボール', '보-루', '공', 'ボール', 'ball', 'ハイボール'],
  ['thing', 'うちわ', '우찌와', '부채', 'うちわ|団扇|扇子', 'fan'],
  ['thing', 'かさ', '카사', '우산', '傘|かさ', 'umbrella'],
  ['thing', 'ちょうちん', '쵸-찡', '초롱', '提灯|ちょうちん', 'lantern'],
  ['thing', 'こたつ', '코따쯔', '고타츠', 'こたつ|炬燵', 'kotatsu'],
  ['thing', 'かみぶくろ', '카미부꾸로', '종이봉투', '紙袋', 'bag'],
  ['thing', 'ロボット', '로봇또', '로봇', 'ロボット', 'robot'],
  ['thing', 'ベンチ', '벤찌', '벤치', 'ベンチ', 'bench'],
  ['nature', 'やま', '야마', '산', '山', 'mountain', '嵐山'],
  ['nature', 'さくら', '사꾸라', '벚꽃', '桜|さくら', 'tree'],
  ['nature', 'ほし', '호시', '별', '星', 'star'],
  ['nature', 'つき', '츠끼', '달', '月見|お月さま|月が', 'moon'],
  ['nature', 'はなび', '하나비', '불꽃놀이', '花火', 'firework'],
  ['nature', 'ゆきだるま', '유끼다루마', '눈사람', '雪だるま', 'snowman'],
  ['nature', 'あじさい', '아지사이', '수국', 'あじさい|紫陽花', 'hydrangea'],
  ['nature', 'いぬ', '이누', '강아지', '犬|わんちゃん', 'shiba'],
  ['nature', 'しか', '시까', '사슴', '鹿', 'deer'],
  ['nature', 'さかな', '사까나', '물고기', '魚', 'fish'],
  ['nature', 'こいのぼり', '코이노보리', '잉어 깃발', 'こいのぼり|鯉のぼり', 'koi'],
];

/** 대화의 모든 말 (상대 말 · 내 대답) */
const LINES = TALKS.flatMap((talk) => talk.turns.flatMap((t) => [...(t.them ? [t.them] : []), ...(t.kr ? [] : t.me || []).map((o) => o.natural)]).map((line) => ({ line, talk })));

/** 그 단어가 나온 대화 말 하나 (짧은 것 먼저, 없으면 null): { ja, ko, mean, place }. 한 글자 한자(山 · 月)는 발음도 같이 들어 있을 때만 */
function lineFor(forms, ko, not) {
  let best = null;
  for (const { line, talk } of LINES) {
    if (not && line.ja.includes(not)) continue;
    if (!forms.some((f) => line.ja.includes(f) && (f.length > 1 || line.ko.includes(ko)))) continue;
    if (!best || line.ja.length < best.ja.length) best = { ja: line.ja, ko: line.ko, mean: line.mean, place: talk.place };
  }
  return best;
}

/** 단어 목록: { no, group, kana, ko, mean, ja, pic, line } */
export const PICS = RAW.map(([group, kana, ko, mean, forms, pic, not], no) => {
  const list = forms.split('|');
  return { no, group, kana, ko, mean, ja: list[0], pic, line: lineFor(list, ko, not) };
});
export const picByKana = (kana) => PICS.find((p) => p.kana === kana) || null;
export const picGroupName = (g) => (PIC_GROUPS.find(([id]) => id === g) || [g, g])[1];

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/**
 * 한 판: 10개. 묶음이 골고루(한 묶음에서 셋까지), 놓쳤던 단어(prefer: 가나 목록)가 있으면 먼저 둘까지
 * 문제: { kana, ko, mean, ja, group, pic, line, options: [가나 5개], answer: 가나 }
 * 보기는 같은 묶음의 다른 그림 넷 + 정답 (묶음마다 여섯 개 넘게 있어서 늘 같은 묶음)
 */
export function picRound(day, n = 0, { prefer = [], group = null } = {}) {
  const r = rng(`pic:${day}:${n}:${group || ''}`);
  const pool = group ? PICS.filter((p) => p.group === group) : PICS;
  const first = shuffleR(prefer.map(picByKana).filter((p) => p && pool.includes(p)), r).slice(0, 2);
  const picked = [...first];
  const per = {};
  for (const p of first) per[p.group] = (per[p.group] || 0) + 1;
  for (const p of shuffleR(pool, r)) {
    if (picked.length >= PIC_N) break;
    if (picked.includes(p)) continue;
    if (!group && (per[p.group] || 0) >= 3) continue;
    picked.push(p);
    per[p.group] = (per[p.group] || 0) + 1;
  }
  const qs = shuffleR(picked, r).map((p) => {
    const same = shuffleR(PICS.filter((x) => x.group === p.group && x !== p), r).slice(0, PIC_OPTS - 1);
    return { kana: p.kana, ko: p.ko, mean: p.mean, ja: p.ja, group: p.group, pic: p.pic, line: p.line, options: shuffleR([p, ...same], r).map((x) => x.kana), answer: p.kana };
  });
  return qs;
}

/** 묶음마다 [맞힘, 전체] */
export function picByGroup(qs, marks) {
  const out = Object.fromEntries(PIC_GROUPS.map(([g]) => [g, [0, 0]]));
  qs.forEach((q, i) => {
    out[q.group][1] += 1;
    if (marks[i] === 'ok') out[q.group][0] += 1;
  });
  return out;
}

/** 놓친 단어 → 서버 연습 기록 (복습으로 가요). 한 판에 같은 단어는 한 번만 나와요 */
export function picWords(qs, marks) {
  return qs.filter((_, i) => marks[i] === 'miss').map((q) => ({ key: `pic:${q.kana}`, ko: q.ko, mean: q.mean, say: q.kana }));
}

/** 그림이 모두 있는지 (검사용) */
export const picMissingArt = () => PICS.filter((p) => !BUILDS[p.pic]).map((p) => p.pic);
