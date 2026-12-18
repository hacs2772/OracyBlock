// 들어가기 전 1분 (concept 11-136): 가게 문 앞에서 그곳에서 꼭 듣는 말 6개를 소리 → 한글 발음(핵심 단어 크게) → 쉼 → 뜻으로
// 끝낸 대화의 말이 먼저, 모자라면 그 장소 대화 · 점원 말 귀 · 온천 말로 채워요. 브릭은 주지 않아요 (그냥 듣기)
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (scripts/check-core.mjs)
import { talkById } from '../content/build.js';
import { CLERK_LINES } from './clerk.js';

/** [키, 이름, 무대 그림 대화, 점원 목소리 얼굴] */
export const WARM_PLACES = [
  ['airport', '공항', 'nyukoku', 'office2'], // 일본에 내리자마자 (concept 11-140): 출발 날 · 다음 날에만 홈에 보여요
  ['konbini', '편의점', 'konbini', 'clerk'],
  ['food', '식당', 'ramen', 'staff'],
  ['station', '역', 'platform', 'office'],
  ['hotel', '호텔', 'hotel', 'staff'],
  ['shop', '가게', 'omiyage', 'auntie2'],
  ['onsen', '온천', 'onsen', 'grandma'],
];
export const WARM_NAME = Object.fromEntries(WARM_PLACES.map(([k, n]) => [k, n]));
export const WARM_N = 6; // 한 곳에 6마디
export const WARM_PAUSE = 1500; // 발음을 본 뒤 뜻이 나오기까지 (ms)

/** 그 장소 대화의 상대 말 (대화id:차례). 끝낸 대화면 맨 앞으로 */
const TALK_LINES = {
  airport: ['nyukoku:0', 'nyukoku:2', 'nyukoku:4', 'zeikan:0', 'baggage:0', 'charge:2', 'airbus:0'],
  konbini: ['konbini:0', 'konbini:2', 'drugstore:6'],
  food: ['ramenfufu:0', 'ramen:2', 'sushi:2'],
  station: ['taifu:4', 'shinkansenfufu:2'],
  hotel: ['hotel:0', 'hotel:2', 'arckiyo1:4'],
  shop: ['drugstore:0', 'omiyage:0', 'kashiwamochi:8'],
  onsen: ['onsen:0', 'ryokanfufu:4', 'sento:0', 'sento:8'],
};
/** 점원 말 귀에 없는 곳(온천)의 정해진 말 [ja, ko, mean, [가나, 한글, 뜻]] */
const OWN_LINES = {
  onsen: [
    ['タオルはお持ちですか？', '타오루와 오모찌데스까?', '수건 가지고 계세요?', ['タオル', '타오루', '수건']],
    ['男湯は右、女湯は左です', '오또꼬유와 미기, 온나유와 히다리데스', '남탕은 오른쪽, 여탕은 왼쪽이에요', ['おとこゆ', '오또꼬유', '남탕']],
    ['貴重品はロッカーへどうぞ', '키쬬-힝와 록까-에 도-조', '귀중품은 사물함에 넣으세요', ['ロッカー', '록까-', '사물함']],
    ['かけ湯をしてから入ってください', '카께유오 시떼까라 하잇떼 쿠다사이', '몸에 물을 끼얹고 들어가세요', ['かけゆ', '카께유', '몸에 물 끼얹기']],
    ['タオルはお湯に入れないでください', '타오루와 오유니 이레나이데 쿠다사이', '수건은 탕에 넣지 마세요', ['おゆ', '오유', '온천물']],
    ['入れ墨のある方は、ご遠慮ください', '이레즈미노 아루 카따와, 고엔료 쿠다사이', '문신 있는 분은 삼가 주세요', ['いれずみ', '이레즈미', '문신']],
  ],
};

const fromTalk = (ref) => {
  const [id, i] = ref.split(':');
  const t = talkById(id);
  const s = t?.steps.find((x) => x.idx === Number(i) && x.type === 'them');
  if (!s || !s.keys[0]) return null;
  return { ja: s.line.ja, ko: s.line.ko, mean: s.line.mean, key: s.keys[0], talk: id, who: s.who || 1 };
};
const fixed = ([ja, ko, mean, kw]) => ({ ja, ko, mean, key: { key: 'clk:' + kw[0], ko: kw[1], mean: kw[2], say: kw[0] }, talk: null, who: 1 });

/**
 * 한 곳의 6마디 [{ ja, ko, mean, key: { key, ko, mean, say }, talk: 대화id | null, who }]
 * done: 끝낸 대화 id 모음(Set). 순서: 끝낸 대화의 말 → 점원 말 · 온천 말 → 아직 안 한 대화의 말. 같은 핵심 단어는 한 번만
 */
export function warmLines(place, done = new Set()) {
  if (!WARM_NAME[place]) return [];
  const talk = (TALK_LINES[place] || []).map(fromTalk).filter(Boolean);
  const base = [...CLERK_LINES.filter((l) => l[3] === place).map((l) => fixed([l[0], l[1], l[2], l[5]])), ...(OWN_LINES[place] || []).map(fixed)];
  const pool = [...talk.filter((l) => done.has(l.talk)), ...base, ...talk.filter((l) => !done.has(l.talk))];
  const out = [];
  for (const l of pool) if (out.length < WARM_N && !out.some((o) => o.key.ko === l.key.ko)) out.push(l);
  return out;
}

/** 여행 중(출발한 날 ~ 7일 뒤)에만 홈 "오늘 더" 맨 위에 장소 고르기 줄. trip = tripState() 결과 */
export const warmOpen = (trip) => !!trip && trip.days <= 0;
/** 공항 칸은 출발 날과 다음 날에만 (내리자마자 듣는 말) */
// 일본에 내리자마자 (concept 11-140): 공항은 칩이 아니라 출발 날 · 다음 날 "오늘 더" 맨 위 한 줄로
export const warmArrive = (trip) => !!trip && trip.days <= 0 && trip.days >= -1;
export const warmPlaces = () => WARM_PLACES.filter(([k]) => k !== 'airport');

/** 한글 발음 줄을 핵심 단어 앞 · 단어 · 뒤로 나눠요 (단어를 크게 보여 주려고). 못 찾으면 [줄, '', ''] */
export function splitKey(ko, word) {
  if (!word) return [ko, '', ''];
  let at = ko.indexOf(word);
  const len = word.length;
  if (at < 0) {
    // 끝 글자 받침만 다를 때 ("첵꾸잉" ↔ "첵꾸인데스까"): 받침을 빼고 같은 글자를 찾아요
    const c = word.charCodeAt(word.length - 1);
    if (c >= 0xac00 && c <= 0xd7a3) {
      const base = c - ((c - 0xac00) % 28);
      const head = word.slice(0, -1);
      for (let i = ko.indexOf(head); i >= 0; i = ko.indexOf(head, i + 1)) {
        const d = ko.charCodeAt(i + head.length);
        if (d >= base && d < base + 28) { at = i; break; }
      }
    }
  }
  if (at < 0) return [ko, '', ''];
  return [ko.slice(0, at), ko.slice(at, at + len), ko.slice(at + len)];
}
