// 메뉴 귀 (concept 11-106): 점원 말 속 메뉴 이름만 듣고 뜻을 골라요 (단어가 가장 중요해요)
//  - 메뉴 단어 48개, 네 묶음 (이자카야 안주 · 술 · 마실 것 · 라멘 · 면 · 편의점 · 빵)
//  - 점원 말 틀 네 가지 ("○○가 추천이에요", "○○ 어떠세요?" …) 안에 메뉴 이름이 들어가요
//  - 틀린 보기는 같은 묶음 다른 메뉴 (뜻이 비슷한 메뉴는 같은 이야기 거리로 묶어서 같이 안 나와요)
//  - 맞힌 뒤: 메뉴 이름 크게 + 비슷하게 들리는 말. 놓친 메뉴는 복습 (menu:가나)
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { hearMap } from './tell.js';

/** 묶음: [키, 이름, 무대 그림 대화] */
export const MENU_GROUPS = [
  ['snack', '이자카야 안주', 'izakaya'],
  ['drink', '술 · 마실 것', 'bar'],
  ['noodle', '라멘 · 면', 'ramen'],
  ['store', '편의점 · 빵', 'konbini'],
];
export const MENU_GROUP_NAME = Object.fromEntries(MENU_GROUPS.map(([k, n]) => [k, n]));

/** 메뉴 [ja, 가나, 한글, 뜻, 묶음, 이야기 거리(뜻이 가까운 것끼리 같게), 비슷하게 들리는 말?] */
export const MENU_ITEMS = [
  ['唐揚げ', 'からあげ', '카라아게', '닭튀김', 'snack', 'karaage', ['からい', '카라이', '매워요']],
  ['枝豆', 'えだまめ', '에다마메', '풋콩', 'snack', 'edamame'],
  ['焼き鳥', 'やきとり', '야끼또리', '닭꼬치', 'snack', 'yakitori', ['やきそば', '야끼소바', '볶음면']],
  ['卵焼き', 'たまごやき', '타마고야끼', '계란말이', 'snack', 'tamago', ['たこやき', '타꼬야끼', '문어빵']],
  ['刺身', 'さしみ', '사시미', '회', 'snack', 'sashimi'],
  ['冷奴', 'ひややっこ', '히야약꼬', '차가운 두부', 'snack', 'tofu', ['おひや', '오히야', '찬물']],
  ['揚げ出し豆腐', 'あげだしどうふ', '아게다시도-후', '튀김 두부', 'snack', 'tofu', ['からあげ', '카라아게', '닭튀김']],
  ['ポテトサラダ', 'ポテトサラダ', '포떼또사라다', '감자 샐러드', 'snack', 'salad'],
  ['焼きおにぎり', 'やきおにぎり', '야끼오니기리', '구운 주먹밥', 'snack', 'rice'],
  ['たこわさ', 'たこわさ', '타꼬와사', '문어 와사비 무침', 'snack', 'tako'],
  ['お茶漬け', 'おちゃづけ', '오짜즈께', '차 말은 밥', 'snack', 'rice'],
  ['餃子', 'ぎょうざ', '교-자', '군만두', 'snack', 'gyoza'],
  ['生ビール', 'なまビール', '나마비-루', '생맥주', 'drink', 'beer', ['なま', '나마', '날것']],
  ['ハイボール', 'ハイボール', '하이보-루', '하이볼 (위스키 탄산)', 'drink', 'fizz'],
  ['レモンサワー', 'レモンサワー', '레몬사와-', '레몬 탄산술', 'drink', 'fizz'],
  ['日本酒', 'にほんしゅ', '니혼슈', '일본 술 (사케)', 'drink', 'sake'],
  ['焼酎', 'しょうちゅう', '쇼-쮸-', '일본 소주', 'drink', 'shochu'],
  ['梅酒', 'うめしゅ', '우메슈', '매실주', 'drink', 'ume', ['うめぼし', '우메보시', '매실 장아찌']],
  ['ウーロン茶', 'ウーロンちゃ', '우-론짜', '우롱차', 'drink', 'tea'],
  ['お冷', 'おひや', '오히야', '찬물', 'drink', 'water', ['ひややっこ', '히야약꼬', '차가운 두부']],
  ['熱燗', 'あつかん', '아쯔깡', '데운 술', 'drink', 'sake', ['あつい', '아쯔이', '뜨거워요']],
  ['ノンアルコール', 'ノンアルコール', '농아루꼬-루', '무알코올', 'drink', 'nonal'],
  ['ジンジャーエール', 'ジンジャーエール', '진쟈-에-루', '진저에일', 'drink', 'ginger'],
  ['オレンジジュース', 'オレンジジュース', '오렌지쥬-스', '오렌지 주스', 'drink', 'juice'],
  ['豚骨', 'とんこつ', '통꼬쯔', '돼지뼈 국물', 'noodle', 'tonkotsu'],
  ['味噌', 'みそ', '미소', '된장 맛', 'noodle', 'miso', ['みず', '미즈', '물']],
  ['醤油', 'しょうゆ', '쇼-유', '간장 맛', 'noodle', 'shoyu'],
  ['塩', 'しお', '시오', '소금 맛', 'noodle', 'shio', ['しょうゆ', '쇼-유', '간장 맛']],
  ['替え玉', 'かえだま', '카에다마', '면 추가', 'noodle', 'kaedama', ['たまご', '타마고', '달걀']],
  ['大盛り', 'おおもり', '오-모리', '곱빼기', 'noodle', 'oomori', ['おおきい', '오-끼-', '커요']],
  ['チャーシュー', 'チャーシュー', '챠-슈-', '차슈 (돼지고기 고명)', 'noodle', 'chashu'],
  ['煮卵', 'にたまご', '니따마고', '조린 달걀', 'noodle', 'egg'],
  ['つけ麺', 'つけめん', '쯔께멩', '찍어 먹는 면', 'noodle', 'tsukemen'],
  ['うどん', 'うどん', '우동', '우동', 'noodle', 'udon'],
  ['そば', 'そば', '소바', '메밀국수', 'noodle', 'soba'],
  ['硬め', 'かため', '카따메', '면 꼬들하게', 'noodle', 'katame', ['やわらかめ', '야와라까메', '면 부드럽게']],
  ['おにぎり', 'おにぎり', '오니기리', '주먹밥', 'store', 'onigiri'],
  ['肉まん', 'にくまん', '니꾸망', '고기 찐빵', 'store', 'niku', ['にく', '니꾸', '고기']],
  ['おでん', 'おでん', '오뎅', '어묵탕', 'store', 'oden'],
  ['サンドイッチ', 'サンドイッチ', '산도잇찌', '샌드위치', 'store', 'sand'],
  ['メロンパン', 'メロンパン', '메롬팡', '멜론빵', 'store', 'melon', ['メロン', '메롱', '멜론']],
  ['カレーパン', 'カレーパン', '카레-팡', '카레빵', 'store', 'curry'],
  ['フライドチキン', 'フライドチキン', '후라이도치낑', '프라이드치킨', 'store', 'chicken'],
  ['プリン', 'プリン', '푸링', '푸딩', 'store', 'pudding'],
  ['アイス', 'アイス', '아이스', '아이스크림', 'store', 'ice'],
  ['お弁当', 'おべんとう', '오벤또-', '도시락', 'store', 'bento'],
  ['カップラーメン', 'カップラーメン', '캅뿌라-멩', '컵라면', 'store', 'cupnoodle'],
  ['シュークリーム', 'シュークリーム', '슈-꾸리-무', '슈크림', 'store', 'cream'],
];

/** 점원 말 틀: [ja, 한글, 뜻] ({J} · {K} · {M} 자리에 메뉴) */
export const MENU_FRAMES = [
  ['{J}がおすすめです。', '{K}가 오스스메데스', '{M}, 추천해요'],
  ['{J}はいかがですか？', '{K}와 이까가데스까?', '{M} 어떠세요?'],
  ['{J}、ありますよ。', '{K}, 아리마스요', '{M} 있어요'],
  ['{J}が人気です。', '{K}가 닝끼데스', '{M}, 인기 있어요'],
];
export const MENU_ROUND = 10;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const menuKind = (k) => (MENU_GROUP_NAME[k] ? k : 'mix');

/** 메뉴 하나 → 문제 { ja, ko, mean, say, group, talk, item, near, word, options: [뜻 × 5], answer } */
export function menuQuestion(item, seed) {
  const [ja, kana, ko, mean, group, topic, near] = item;
  const r = rng('mq:' + seed);
  const f = MENU_FRAMES[Math.floor(r() * MENU_FRAMES.length)];
  const fill = (s) => s.replace('{J}', ja).replace('{K}', ko).replace('{M}', mean);
  const wrong = [];
  for (const it of shuffleR(MENU_ITEMS.filter((x) => x[4] === group && x[5] !== topic), r)) if (wrong.length < 4 && !wrong.some((w) => w[5] === it[5])) wrong.push(it);
  return {
    ja: fill(f[0]), ko: fill(f[1]), mean: fill(f[2]), say: fill(f[0]),
    group, talk: MENU_GROUPS.find((g) => g[0] === group)[2],
    item: { ja, ko, mean },
    near: near ? { ko: near[1], mean: near[2], say: near[0] } : null,
    word: { key: 'menu:' + kana, ko, mean, say: kana },
    options: shuffleR([mean, ...wrong.map((w) => w[3])], r),
    tell: hearMap(wrong.map((w) => [w[3], w[0], w[2]])),
    answer: mean,
  };
}

/** 한 판 10문제: 묶음을 고르면 그 묶음에서, 섞어서는 묶음이 고르게 */
export function menuRound(kind, day, n = 0) {
  const k = menuKind(kind);
  const r = rng(`menu:${k}:${day}:${n}`);
  let items;
  if (k !== 'mix') items = shuffleR(MENU_ITEMS.filter((x) => x[4] === k), r).slice(0, MENU_ROUND);
  else {
    const by = shuffleR(MENU_GROUPS.map(([g]) => shuffleR(MENU_ITEMS.filter((x) => x[4] === g), r)), r);
    items = [];
    for (let i = 0; items.length < MENU_ROUND; i++) items.push(by[i % by.length][Math.floor(i / by.length)]);
  }
  return items.map((it, i) => menuQuestion(it, `${k}:${day}:${n}:${i}`));
}

/** 놓친 문제 → 복습 단어 (메뉴 이름) */
export function menuWords(qs) {
  const map = new Map();
  for (const q of qs) map.set(q.word.key, q.word);
  return [...map.values()];
}
