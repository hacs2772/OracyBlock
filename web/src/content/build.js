// OracyBlock 게임에 맞게 대사(talks.js)를 다듬어요.
// - 레벨과 장소
// - 상대 말 뜻 맞히기: 5지선다 (뜻이 비슷한 말은 틀린 보기로 안 넣어요)
// - 내 대답 판정: 딱 맞음 / 어긋남 / 살리는 말 / 튕김
// - 골라서 대답하기: 5개 이상 (맞는 대답 모두)
import { TALKS, word, COGNATES, ASK_AGAIN, REPAIR } from './talks.js';
import { numWordChoices } from '../lib/numbers.js';
import { twoWordChoices, twoScene } from '../lib/twomean.js';
import { KANSAI_STD, KANSAI_LINES } from './kansai.js';
import { HAKATA_LINES, HOKKAIDO_LINES, OKINAWA_LINES } from './dialect.js';

export { COGNATES, ASK_AGAIN, REPAIR };

/** 대화마다 레벨 (Lv1~5) */
const LEVEL_OF = {
  plane: 1, izakaya: 1, onsen: 1, guesthouse: 1, park: 1, taxi: 1,
  shinkansen: 2, bar: 2, festival: 2, farewell: 2,
  izakaya2: 3, guesthouse2: 3, onsen2: 3, bar2: 3, shinkansen2: 3, park2: 3,
  konbini: 1, photo: 1, ramen: 2, busstop: 2, hotel: 2, laundry: 3,
  gate: 1, cafe: 1, hairsalon: 2, platform: 2,
  izakaya3: 4, karaoke: 4, skilift: 4, baseball: 4,
  osaka: 5, nomikai: 5, guesthouse3: 5,
  drugstore: 2, sushi: 3, hanami: 4, lost: 4, ryokan: 5, shrine: 5,
  okonomiyaki: 3, omiyage: 3, arcade: 4, ashiyu: 5,
  highway: 4, aquarium: 4, sauna: 5, ferry: 5,
  rain: 2, catcafe: 2, summit: 3, ekiben: 3,
  elevator: 1, train: 1, kitchen: 4, yatai: 5,
  tenbo: 4, hanabi: 4, sado: 5, sakagura: 5,
  nara: 1, udon: 2, themepark: 2, yukata: 3, beach: 3, momiji: 4, yuki: 4, hatsumode: 5,
  sakura: 1, kakigori: 1, yakiimo: 1, ichigo: 2, tsukimi: 2, asaichi: 2, seaside: 2, illumi: 3, kotatsu: 3, kushikatsu: 3,
  snowbus: 1, skirental: 2, sansou: 4, flea: 4, birthday: 4, shukubo: 5, pottery: 5, kodo: 5,
  nemophila: 1, boat: 2, koinobori: 2, yozakura: 3, fuji: 3, shincha: 4, takenoko: 5, taue: 5,
  kuri: 1, cosmos: 2, dashi: 3, budou: 4, matsutake: 5, himawari: 1, somen: 2, hotaru: 4,
  shinmai: 1, shichigosan: 2, ajisai: 2, ropeway: 3, fukubukuro: 3, umeshu: 4,
  xmasmarket: 1, xmascake: 2, toshikoshi: 2, joya: 2, yoiotoshi: 1,
  osechi: 1, yukimatsuri: 1, setsubun: 2, valentine: 2, umemi: 2,
  hinamatsuri: 1, kafun: 1, whiteday: 2, sotsugyo: 2, bashotori: 2,
  kashiwamochi: 1, hahanohi: 1, gwjiyuseki: 2, sanja: 2, shiohigari: 2,
  lavender: 1, otaru: 2, jingisukan: 2, dazaifu: 1, motsunabe: 2,
  kasa: 1, sakuranbo: 1, taifu: 2, nashi: 1, hiyaoroshi: 2,
  planework: 4, yuushoku: 4, sento: 4, kakueki: 5, minato: 5,
  ramenfufu: 2, ryokanfufu: 2, takoline: 2, izakayaduo: 3, shinkansenfufu: 3,
  kpop: 1, hanguru: 1, kankoku: 2, kdrama: 2, yakiniku: 3,
  koban: 2, madoguchi: 2, kusuri: 1, hotelkey: 1, michi: 1, // 곤란할 때 (concept 11-139)
  nyukoku: 1, baggage: 2, zeikan: 1, charge: 1, airbus: 2, // 일본에 내리자마자 (concept 11-140)
  okisoba: 1, makishi: 2, snorkel: 1, shisa: 1, minyo: 3, // 오키나와 (concept 11-140)
  karaoke2: 1, panda: 1, seichi: 2, bijutsu: 2, record: 3, // 좋아하는 것 이야기 (concept 11-141)
  telgh: 1, telfront: 1, telyoyaku: 2, telwasure: 2, teltaxi: 3, // 전화로 듣기 (concept 11-141)
  kidpark: 1, kidtrain: 1, kidaqua: 1, kidinn: 2, kidfish: 2, // 아이가 말 걸 때 (concept 11-142)
  goasa: 1, gophoto: 1, gonijikai: 2, goshuden: 2, gomatsuri: 3, // 같이 가자고 할 때 (concept 11-143)
  fvseat: 1, fvbag: 1, fvshelf: 1, fvroad: 2, fvcar: 3, // 부탁받을 때 (concept 11-144)
  mtpark: 1, mtkissa: 2, mttako: 2, mthair: 2, mtlaundry: 3, // 또 만났네요 (concept 11-145)
  rltatami: 1, rltemple: 1, rltrash: 1, rlsento: 2, rltrain: 3, // 살짝 알려 줄 때 (concept 11-146)
  sqcafe: 1, sqlift: 2, sqtrain: 2, sqpub: 2, sqryokan: 3, // 깜짝 놀랐을 때 (concept 11-147)
  phinu: 1, phmago: 1, phsakana: 2, phyuki: 2, phshinkon: 3, // 휴대폰 사진 보여 줄 때 (concept 11-148)
  socoffee: 1, soseat: 1, sokasa: 2, sofoot: 2, sopurin: 2, // 미안할 때 (concept 11-149)
  qsphoto: 1, qstabi: 1, qsshami: 2, qskimono: 3, qsmise: 3, // 내가 물어보는 대화 (concept 11-150)
  hsryokan: 3, hsbar: 2, hsfish: 2, hstrain: 2, hsroof: 3, // 비밀 얘기를 들을 때 (concept 11-162)
  krkushi: 2, krsake: 2, krbus: 1, krryokan: 3, krpan: 2, // 한국말 가르쳐 줄 때 (concept 11-161)
  odkissa: 2, odryokan: 3, oddensha: 2, odsento: 2, odkome: 3, // 옛날 얘기를 들려줄 때 (concept 11-160)
  lwpark: 1, lwyatai: 2, lwbus: 2, lwguest: 1, lwgift: 3, // 말이 안 떠오를 때 (concept 11-159)
  pkhat: 2, pktoy: 1, pkcard: 1, pkdog: 2, pktie: 3, // 골라 달라고 할 때 (concept 11-158)
  jktako: 2, jksento: 2, jktaxi: 3, jkbar: 3, jkcamp: 1, // 농담할 때 (concept 11-157)
  gsage: 2, gstrain: 3, gsclock: 3, gsfish: 3, gskid: 1, // 맞혀 보라고 할 때 (concept 11-156)
  hwunagi: 2, hwmatcha: 2, hwmonja: 3, hwkingyo: 1, hwtsuru: 3, // 차례로 알려 줄 때 (concept 11-155)
  rckoro: 1, rcdai: 2, rcsoba: 2, rckawa: 3, rcjinja: 3, // 추천해 줄 때 (concept 11-153)
  chpark: 1, chbar: 2, chlake: 2, chbus: 3, chcat: 3, // 기쁘거나 속상할 때 (concept 11-152)
  mxbar: 1, mxpan: 1, mxtrain: 2, mxtaxi: 2, mxguest: 2, // 말이 엇갈렸을 때 (concept 11-151)
  longride1: 2, longride2: 2, longride3: 2, // 신칸센 긴 대화 (concept 11-149)
  // 내가 먼저 말 걸기 (concept 11-92)
  askphoto: 1, inu: 1, bento: 2, gyouretsu: 2, kissa: 2, tonari: 3,
  archaru1: 1, archaru2: 1, archaru3: 1, arckiyo1: 2, arckiyo2: 2, arckiyo3: 2, arcsato1: 3, arcsato2: 3, arcsato3: 3, // 사흘 동안 같은 사람
};
export const READY_LEVELS = [1, 2, 3, 4, 5];
export const ALL_LEVELS = [1, 2, 3, 4, 5];
export const LEVEL_DESC = {
  1: '느린 말 · 짧은 질문 · 핵심 단어 1~2개',
  2: '보통 속도 · 핵심 단어 2~3개',
  3: '긴 문장 · 반말이 섞여요',
  4: '빠른 말 · 줄임말과 맞장구',
  5: '원어민 속도 · 힌트가 적어요',
};
/** 레벨이 오를수록 브릭이 얇고 작아져요 */
export const LEVEL_SCALE = { 1: 1, 2: 0.85, 3: 0.72, 4: 0.6, 5: 0.5 };
/** 레벨마다 말 빠르기 (설정의 빠르기에 곱해요) */
export const LEVEL_RATE = { 1: 0.85, 2: 1, 3: 1.05, 4: 1.12, 5: 1.2 };

/** 어긋남: 통하긴 하지만 외국인 티가 나는 대답. why = 왜 비뚤어졌는지, fix = 바꾸면 딱 맞는 단어 */
const NEAR = {
  'plane:11': [
    {
      words: [['はじめまして|初めまして', '하지메마시떼', '처음 뵙겠습니다']],
      why: '하지메마시떼는 "처음 뵙겠습니다"라는 인사예요. "처음이에요"는 하지메떼데스라고 해요.',
      fix: [['はじめて|初めて', '하지메떼', '처음']],
      say: ['はじめまして', '하지메마시떼', '처음 뵙겠습니다'],
    },
  ],
  'izakaya:1': [
    {
      words: [['ひとつ|一つ', '히또쯔', '한 개']],
      why: '히또쯔는 물건을 셀 때 "한 개"예요. 사람이 "혼자"일 때는 히또리라고 해요.',
      fix: [['ひとり|一人', '히또리', '혼자']],
      say: ['ひとつです', '히또쯔데스', '한 개예요'],
    },
  ],
  'izakaya:7': [
    {
      words: [['たべます|食べます', '타베마스', '먹어요 (앞으로)']],
      why: '타나카 씨는 "먹어 봤어요?"처럼 지난 일을 물었어요. 타베마스는 "먹어요"라서 때가 안 맞아요. 타베마시따(먹었어요)처럼 말하면 딱 맞아요.',
      fix: [['たべました|食べました', '타베마시따', '먹었어요'], ['まだ', '마다', '아직']],
      say: ['食べます', '타베마스', '먹어요'],
    },
    {
      words: [['たべる|食べる', '타베루', '먹어 (앞으로)']],
      why: '"먹어 봤어?"는 지난 일을 묻는 말이에요. 타베루는 "먹어"라서 때가 안 맞아요. 타베따(먹었어)로 말하면 딱 맞아요.',
      fix: [['たべた|食べた', '타베따', '먹었어'], ['まだ', '마다', '아직']],
      say: ['食べる', '타베루', '먹어'],
    },
    {
      words: [['おいしい|美味しい', '오이시-', '맛있어 (지금)']],
      why: '오이시-는 "지금 맛있다"는 말이에요. 먹어 봤는지를 물었으니 오이시깟따(맛있었어)처럼 지난 일로 말하면 딱 맞아요.',
      fix: [['おいしかった|美味しかった', '오이시깟따', '맛있었어'], ['たべた|食べた', '타베따', '먹었어']],
    },
  ],
  'izakaya2:3': [
    {
      words: [['しごと|仕事', '시고또', '일']],
      why: '"무슨 일 해?"에 "일이에요"라고 하면 대답이 안 돼요. 카이샤잉(회사원), 가꾸세-(학생)처럼 무슨 일인지 말하면 딱 맞아요.',
      fix: [['かいしゃいん|会社員', '카이샤잉', '회사원'], ['がくせい|学生', '가꾸세-', '학생']],
      say: ['仕事です', '시고또데스', '일이에요'],
    },
  ],
  'guesthouse2:3': [
    {
      words: [['ひとつ|一つ', '히또쯔', '한 개']],
      why: '히또쯔는 물건을 셀 때 "한 개"예요. 사람이 "혼자"일 때는 히또리라고 해요.',
      fix: [['ひとり|一人', '히또리', '혼자']],
      say: ['一つです', '히또쯔데스', '한 개예요'],
    },
  ],
  'onsen2:5': [
    {
      words: [['きょうだい|兄弟', '쿄-다이', '형제']],
      why: '"형제 있어?"에 "형제예요"라고 따라 하면 뜻이 안 통해요. 오또-또(남동생), 이모-또(여동생)처럼 누가 있는지 말하면 딱 맞아요.',
      fix: [['おとうと|弟', '오또-또', '남동생'], ['いもうと|妹', '이모-또', '여동생']],
      say: ['兄弟です', '쿄-다이데스', '형제예요'],
    },
  ],
  'park2:9': [
    {
      words: [['たのしい|楽しい', '타노시-', '즐거워 (지금)']],
      why: '얘기가 끝난 다음이라 "즐거웠어요"처럼 지난 일로 말하는 게 자연스러워요. 타노시깟따(즐거웠어)로 말하면 딱 맞아요.',
      fix: [['たのしかった|楽しかった', '타노시깟따', '즐거웠어']],
      say: ['楽しいです', '타노시-데스', '즐거워요'],
    },
  ],
  'farewell:3': [
    {
      words: [['たのしい|楽しい', '타노시-', '즐거워 (지금)']],
      why: '"어땠어?"는 지난 일을 묻는 말이에요. 타노시-는 "지금 즐거워"라서 살짝 어색해요. 타노시깟따(즐거웠어)로 말하면 딱 맞아요.',
      fix: [['たのしかった|楽しかった', '타노시깟따', '즐거웠어'], ['さいこう|最高', '사이꼬-', '최고']],
      say: ['楽しいです', '타노시-데스', '즐거워요'],
    },
  ],
};

/** 예/아니오 질문에 "하이(네)"만 해도 통하는 대답 (몇 번째 대답인지). 사용자 피드백: "료꼬-데스까?"에 "하이"가 튕겼음 */
const YES = {
  'plane:1': 0, 'plane:5': 0, 'plane:11': 0, 'izakaya:1': 0, 'izakaya:7': 1, 'shinkansen:1': 0, 'shinkansen:7': 1,
  'park:3': 0, 'park:7': 0, 'festival:5': 0, 'izakaya2:5': 0, 'guesthouse2:7': 0, 'guesthouse2:9': 0,
  'onsen2:1': 0, 'onsen2:5': 0, 'park2:1': 0,
};
const YES_WORD = ['はい|ええ|うん', '하이', '네'];
const KOREAN_YES = /^(네|넹|넵|예|응|어|ㅇㅇ|웅)[.!~]*$/;

/** 살리는 말: 브릭은 안 쌓이지만 튕기지도 않아요. 상대가 천천히 다시 말해 줘요 */
const RESCUE = [
  ['すみません', '스미마셍', '죄송해요'],
  ['にほんご|日本語', '니홍고', '일본어'],
  ['わからない|分からない|わかりません|分かりません', '와까라나이', '모르겠어요'],
  ['もういちど|もう一度|もういっかい|もう一回', '모-이찌도', '한 번 더'],
  ['ゆっくり', '육꾸리', '천천히'],
].map(word);
export const RESCUE_LINES = [
  { ja: 'すみません、日本語が苦手です', ko: '스미마셍, 니홍고가 니가떼데스', mean: '죄송해요, 일본어를 잘 못해요' },
  { ja: 'ゆっくり話してください', ko: '육꾸리 하나시떼 쿠다사이', mean: '천천히 말해 주세요' },
];

// ---------- 글자 맞추기 ----------

/** 한글 발음을 같은 모양으로 맞춰요 (된소리·거센소리 묶기, 받침 ㄴㅁㅇ → n, 촉음 받침 빼기, 장음 빼기) */
export function normKo(s) {
  const INI = ['k', 'k', 'n', 't', 't', 'r', 'm', 'p', 'p', 's', 's', '', 'c', 'c', 'c', 'k', 't', 'p', 'h'];
  const MED = ['a', 'e', 'ya', 'e', 'o', 'e', 'yo', 'e', 'o', 'wa', 'we', 'we', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'u', 'i', 'i'];
  const FIN = { 4: 'n', 5: 'n', 6: 'n', 16: 'n', 21: 'n' };
  let out = '';
  for (const ch of String(s || '')) {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) continue;
    out += INI[Math.floor(c / 588)] + MED[Math.floor((c % 588) / 28)] + (FIN[c % 28] || '');
  }
  return out;
}

const KANJI_DIGITS = { '〇': '0', 一: '1', 二: '2', 三: '3', 四: '4', 五: '5', 六: '6', 七: '7', 八: '8', 九: '9' };

/** 음성 인식 결과(일본어)를 같은 모양으로 */
export function normJa(s) {
  return (s || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[〇一二三四五六七八九]/g, (c) => KANJI_DIGITS[c])
    .replace(/[\s、。,.!?！？「」『』・〜~ー\-…'"]/g, '');
}

/** 가나를 normKo와 같은 모양으로 (한글로 써도 가나와 비교할 수 있게) */
const KANA = (() => {
  const rows = {
    a: 'あかがさざただなはばぱまやらわ', i: 'いきぎしじちぢにひびぴみ り', u: 'うくぐすずつづぬふぶぷむゆる', e: 'えけげせぜてでねへべぺめ れ', o: 'おこごそぞとどのほぼぽもよろを',
  };
  const cons = { a: ['', 'k', 'k', 's', 'c', 't', 't', 'n', 'h', 'p', 'p', 'm', 'y', 'r', 'w'], i: ['', 'k', 'k', 's', 'c', 'c', 'c', 'n', 'h', 'p', 'p', 'm', '', 'r'], u: ['', 'k', 'k', 's', 'c', 'c', 'c', 'n', 'h', 'p', 'p', 'm', 'y', 'r'], e: ['', 'k', 'k', 's', 'c', 't', 't', 'n', 'h', 'p', 'p', 'm', '', 'r'], o: ['', 'k', 'k', 's', 'c', 't', 't', 'n', 'h', 'p', 'p', 'm', 'y', 'r', ''] };
  const m = {};
  for (const v of Object.keys(rows)) [...rows[v]].forEach((ch, i) => { if (ch !== ' ') m[ch] = cons[v][i] + v; });
  Object.assign(m, { ん: 'n', っ: '', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ゎ: 'wa' });
  return m;
})();
function kanaRoman(s) {
  let out = '';
  for (const ch of normJa(s)) {
    const r = KANA[ch];
    if (r == null) return '';
    if (/^y[auo]$/.test(r) && (ch === 'ゃ' || ch === 'ゅ' || ch === 'ょ') && out) out = out.replace(/i$/, '') + r;
    else if (ch.match(/[ぁぃぅぇぉ]/) && out) out = out.replace(/[aiueo]$/, '') + r;
    else out += r;
  }
  return out;
}
/** 장음·요음 차이 없애기 (오이시이 = 오이시-, 코- = こう, 챠 = 차) */
const loose = (r) => r.replace(/([cs])y/g, '$1').replace(/ou/g, 'o').replace(/ei/g, 'e').replace(/([aiueo])\1+/g, '$1');

const koKeys = (w) => {
  if (!w._ko) w._ko = [...new Set([loose(normKo(w.ko)), ...w.variants.map((v) => loose(kanaRoman(v)))].filter((k) => k.length >= 2))];
  return w._ko;
};
const hasKo = (typed, w) => koKeys(w).some((k) => typed.includes(k));
const hasJa = (heard, w) => w.variants.some((v) => {
  const n = normJa(v);
  return n && heard.some((h) => h.includes(n));
});

/**
 * 내 대답 판정. input = { typed } (한글 발음) 또는 { heard: [...] } (음성 인식 후보)
 * 돌려주는 값: { kind: 'ok'|'near'|'rescue'|'off'|'none', option?, near?, words? }
 */
export function judge(turn, input) {
  const typed = input.typed != null ? loose(normKo(input.typed)) : null;
  const heard = input.heard ? input.heard.map(normJa).filter(Boolean) : null;
  if ((typed != null && !typed) || (heard && !heard.length)) return { kind: 'none' };
  const hit = (w) => (typed != null ? hasKo(typed, w) : hasJa(heard, w));
  let best = null;
  turn.options.forEach((o, i) => {
    const got = o.words.filter(hit);
    if (got.length && (!best || got.length > best.words.length)) best = { kind: 'ok', option: i, words: got };
  });
  if (best) return best;
  for (const n of turn.near) {
    const got = n.words.filter(hit);
    if (got.length) return { kind: 'near', near: n, words: got };
  }
  if (RESCUE.some(hit)) return { kind: 'rescue' };
  if (typed != null) {
    // 일본어 소리 대신 한국어 뜻을 썼을 때 (예: "한국", "네") → 튕기지 않고 알려 줘요
    const raw = String(input.typed).replace(/\s/g, '');
    if (turn.yes && KOREAN_YES.test(raw)) return { kind: 'korean', word: word(YES_WORD) };
    for (const o of turn.options) for (const w of o.words) {
      const m = String(w.mean).replace(/\(.*?\)|\s/g, '');
      if (m.length >= 2 && raw.includes(m)) return { kind: 'korean', word: w };
    }
  }
  return { kind: 'off' };
}

// ---------- 섞기 (같은 대사는 늘 같은 보기) ----------

function seeded(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
function shuffle(list, rnd) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 반말 표시: 존댓말 끝(です·ます·でしょう…)이 없고, 문장이 반말 끝(だ·の·よ·ね·る·た·い·て…)으로 끝날 때만.
// "どちらまで？" "ご注文は？" "良い旅を！"처럼 끝이 없는 짧은 말은 반말로 치지 않아요 (사용자 신고: 기사님 말이 반말로 나옴)
const POLITE = /(です|ます|でした|ました|ません|ましょう|ください|でしょう|ございます|いらっしゃいませ)/;
const CASUAL_END = /(だ|だよ|だね|よね|じゃん|の|かい|んだ|ね|よ|さ|わ|な|や|る|た|い|う|て|ろ|ぞ|ぜ|って|っけ|ちゃって|しな|みな|いき|みて)$/;
const isCasual = (ja) => {
  const t = String(ja || '').replace(/うます|ますぎ/g, '');
  if (POLITE.test(t)) return false;
  return t.split(/[。！？!?]/).map((x) => x.trim().replace(/[〜ー…ぁぃぅぇぉっ]+$/, '')).filter(Boolean).some((x) => CASUAL_END.test(x));
};
export { isCasual };

// ---------- 대화 만들기 ----------

const ALL_THEM = TALKS.flatMap((t) => t.turns.filter((x) => x.them).map((x) => ({ talk: t.id, line: x.them })));
// 내 대답마다 바로 앞 상대 말(q)도 같이: 비슷한 질문의 대답은 "상관없는 대답"으로 쓰지 않아요
const ALL_ME = TALKS.flatMap((t) => t.turns.flatMap((x, j) => {
  if (!x.me || x.guess) return []; // 부르기("일흔?")는 다른 차례의 틀린 보기로 안 써요 (concept 11-156)
  const q = [...t.turns.slice(0, j)].reverse().find((y) => y.them)?.them;
  return x.me.map((o) => ({ talk: t.id, j, o, q }));
}));

/**
 * 보기 고르기 규칙 (concept 11-22)
 * - "뜻이 같은 말"은 틀린 보기로 절대 안 넣어요 (사용자 신고: "어디 가요?"에 "어디까지 가세요?"를 골랐는데 튕김)
 *   같은 말 = 뜻 글자가 같거나, 직접 적은 짝(ALSO_SIMILAR), 또는 낱말마다 첫 글자를 모았을 때 60% 넘게 겹침
 *   ("어디 가요?" {어,가} = "어디까지 가세요?" {어,가})
 * - 대신 **헷갈리는 말**을 먼저 넣어요: 같은 핵심 단어가 들리지만 뜻이 다른 말("어디서 왔어요?"),
 *   같은 장면의 다른 말, 소리·모양이 비슷한 대답
 */
const STEM_SKIP = new Set(['그럼', '그래', '좋네', '아니', '이거', '여기', '저기', '그쪽', '정말', '진짜', '요즘', '조금', '오늘', '근데', '아이', '오오', '우와', '어서', '자,']);
/** 같은 글자에 대한 계산은 한 번만 (대사가 늘수록 같은 말을 수만 번 비교해서, 앱을 열 때 몇 초씩 멈췄어요) */
const memo = (fn) => {
  const m = new Map();
  return (k) => {
    const key = String(k ?? '');
    let v = m.get(key);
    if (v === undefined) {
      v = fn(key);
      m.set(key, v);
    }
    return v;
  };
};
const words = memo((ko) => String(ko || '').replace(/[?!.,~…()·]/g, ' ').split(/\s+/).filter((w) => w.length >= 1));
const heads = memo((ko) => new Set(words(ko).filter((w) => !STEM_SKIP.has(w.slice(0, 2)) && w.length >= 2).map((w) => w[0])));
/** 줄(객체)마다 한 번만 계산해 두기: 대화를 열 때 모든 줄을 차례마다 다시 셈하지 않게 */
const perLine = (fn) => {
  const m = new WeakMap();
  return (line) => {
    if (!line) return fn(line);
    let v = m.get(line);
    if (v === undefined) { v = fn(line); m.set(line, v); }
    return v;
  };
};
const kanaOf = perLine((line) => new Set((line?.keys || []).map((k) => (k.key || k[0] || '').split('|')[0]).filter((k) => !['から', 'まで', 'の', 'は', 'も', 'で', 'に'].includes(k))));
const jac = (a, b) => {
  if (!a.size || !b.size) return 0;
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return n / (a.size + b.size - n);
};
// 말 줄기 규칙으로 못 잡는 같은 뜻 (직접 적어 둬요)
const ALSO_SIMILAR = [
  ['있잖아, 한국 노래 정말 좋아해!', '한국 노래 매일 들어!', '한국 사람이야? 케이팝 좋아해!'], // 한국말 가르쳐 줄 때 (concept 11-161)
  // 농담할 때 (concept 11-157)
  ['자, 다 됐어! 뜨거우니까 조심해', '자, 여기! 한 개 더 넣었어', '다 구워졌다! 뜨거울 때 먹어'],
  ['못 보던 얼굴이네. 여행이야?', '보아하니 여행인가? 어디서 왔어?', '가족이랑 여행 왔어?', '여행이야? 어디서 왔어?'],
  ['물이 좋네. 여기 처음이야?', '목욕탕은 처음인가? 뜨거웠지?'],
  ['자, 나가서 우유라도 마실까', '목욕 뒤에는 역시 우유지', '이따가 우유냐 맥주냐, 그게 문제지', '목욕 끝나면 우유를 마시는 거야'],
  ['자, 도착했어요. 즐거웠어요', '호텔에 도착했어요. 또 타 주세요', '아, 도착했어요. 좋은 하루 보내세요', '곧 도착하네요. 좋은 여행 되세요'],
  ['그거 맛있겠다. 뭐 마셔?', '오, 좋네. 그거 뭐야?', '좋은 밤이네. 한 잔 더 어때?', '즐겁다. 한 잔 더 마실래?', '뭐 마시고 있어?', '알지~. 그래서 다음엔 뭐 마실래?'],
  // 맞혀 보라고 할 때 (concept 11-156)
  ['좋아, 힘차게 건배하자!', '자, 오래 살라고 건배다!', '좋아, 한국을 위해 건배!', '좋았어, 건배하자!', '슬슬 다시 건배할까!', '그럼, 도미를 위해 건배!'],
  ['아, 엄마가 불러. 안녕!', '엄마가 불러. 내일 또 봐!', '이제 갈게. 또 놀자!', '이제 갈게. 또 봐!'],
  ['자네 차례야. 어디서 왔어?', '그럼 자네는 어느 나라 사람이야?', '그런데 어디서 왔어?', '어디서 왔어?', '한국 어디서 왔어?', '어디서 왔어? 일본어 잘하네', '어디서 왔어? 한국 사람?', '어디 사람이야? 일본어 잘하네'],
  ['어때? 달지?', '그렇지? 바다 맛이 나지?', '어때? 맛있지?'],
  ['방금 배에서 막 내린 거야', '오늘 아침 항구에 막 들어왔어', '오징어 오늘 아침에 막 잡은 거야', '오늘 아침엔 오징어가 많이 잡혔어'],
  ['하나 줄게! 뭐가 좋아?', '좋아하는 거 하나 줄게'],
  ['한번 해 볼래?', '한 번 더 할래?', '금붕어 건지기 할래?', '더 할래? 한 장 더 있어'], // 금붕어 노점 (concept 11-155)
  // 휴대폰 사진 보여 줄 때 (concept 11-148)
  ['강아지 키워요?', '고양이 키우세요?', '집에 강아지 있어요?'],
  ['그럼, 도미를 위해 건배!', '좋아, 한국을 위해 건배!', '좋았어, 건배하자!'],
  ['같이 한 장 어때요?', '같이 사진 찍을까요?', '이번엔 셋이서 찍어요!'],
  ['자네도 사진 있어?', '자네 사진도 보여 줘', '사진 찍을래?'],
  // 깜짝 놀랐을 때 (concept 11-147)
  ['급정거인가 봐요', '갑자기 멈췄네요', '전철이 늦나 봐요', '전철, 늦고 있네요'],
  ['어디서 내려요?', '내릴 역이 어디예요?', '어디 가세요?', '어디까지 가세요?', '어디까지 가요?', '어디로 가세요?'],
  ['오늘은 어디까지 가요?', '오늘 어디 가요?', '어디 가세요?', '어디까지 가세요?'],
  ['잠이 다 깨 버렸네요', '이제 잠이 안 올 것 같네요', '잠이 안 와?'],
  ['어, 멈춰 버렸네요', '어, 안 움직이네요', '갑자기 멈췄네요'],
  // 살짝 알려 줄 때 (concept 11-146)
  ['몇 박 해?', '며칠쯤 있어?', '며칠 묵어?', '며칠 있어?'],
  ['오늘 밤 다 같이 전골 할 건데, 먹을래?', '전골을 너무 많이 만들었어. 같이 먹을래?', '저녁에 같이 밥 먹을래?', '내일은 같이 밥 먹자'],
  ['나는 말이야, 오십 년째 매일 와', '어릴 때부터 매일 와', '나는 50년 동안 매일 여기 와'],
  ['나오면 우유가 맛있어', '목욕한 뒤에 마시는 우유, 최고야', '목욕 끝나면 우유를 마시는 거야', '이따가 우유냐 맥주냐, 그게 문제지'],
  ['물 안 뜨거워?', '여기 물 좀 뜨겁지?', '물 좋았지?'],
  // 아이가 말 걸 때 (concept 11-142)
  ['아, 엄마가 불러. 안녕!', '이제 갈게. 또 봐!', '아, 다음에 내려! 안녕!', '여기서 내려. 안녕!', '엄마한테 갈게. 안녕!', '또 어디선가 봐!', '아, 할머니가 불러. 잘 자!', '이제 가야 해. 내일 또 봐!', '그럼 즐겁게 놀아요!', '오사카 즐겨! 또 와!', '조심히 가. 좋은 여행 해!', '즐겁게 다녀와!', '그럼 7시에 여기서 봐!', '다음엔 한국에서 만나자! 조심해서 가!', '그럼 나도 하고 올게! 또 봐!', '그럼 즐겁게 보내세요', '조심히 가!', '그럼 난 돌아갈게. 축제 즐기다 가!'],
  ['저기, 어디서 왔어?', '어디서 올라왔어?', '어디서 왔어?', '손님, 어디서 왔어?', '한국 어디서 왔어?', '있잖아, 어느 나라 사람이야?', '손님, 외국 사람이야?'],
  ['사탕 먹을래?', '이거 먹을래?', '이거 줄게!', '금붕어 한 마리 줄게!', '이 금붕어 가져갈래?', '그거 한국에 가져가?'],
  ['어디 가?', '어디까지 가?', '어디서 내려?', '어디 가고 싶어?', '오늘은 어디 가?'],
  ['며칠 묵어?', '언제 돌아가?', '오늘 벌써 가?'],
  // 좋아하는 것 · 전화 (concept 11-141)
  ['그럼 즐겁게 놀아요!', '또 만나요!', '그럼 좋은 여행 하세요!', '즐거웠다~! 또 오자!', '저는 이만 갈게요. 좋은 여행 되세요!', '그럼 여행 즐겁게 하세요'],
  ['그럼 기다릴게요. 끊을게요', '그럼 오늘 밤에 봬요', '그럼 저희는 슬슬 갈게요. 좋은 여행 되세요', '그럼 기다리겠습니다. 끊겠습니다', '그럼 끊겠습니다', '그럼 기다릴게요', '그럼 조심해서 오세요', '그럼 오늘 밤 기다리겠습니다', '그럼 기다리겠습니다'],
  ['큰 짐 있어요?', '짐 도와 드릴까요?', '트렁크 쓸 거예요?', '캐리어 옮겨 드릴까요?'],
  // 오키나와 (concept 11-140)
  ['내일은 어디 가?', '어디 가고 싶어?', '내일 계획은?'],
  ['무슨 색으로 할래요?', '좋아하는 색 골라요', '지갑은 무슨 색이에요?'],
  ['조심히 가요. 또 먹으러 와요!', '또 같이 먹자!'],
  // 곤란할 때 (concept 11-139)
  ['일본 전철 복잡하죠?', '일본 전철 헷갈리죠?', '전철 노선이 많아서 알기 어렵죠'],
  ['어디 가고 싶어?', '어디를 찾고 있어?', '어디까지 가?'],
  ['나 한국어 공부하고 있어요', '지금 한국어를 배우고 있어요', '한국어 공부 중이에요', '한국어 교실에 다니고 있어요'],
  ['손님, 한국에서 왔어요? 우리 김치 먹어 볼래요?', '한국에서 오셨어요? 일본은 처음이세요?', '오, 한국! 일본은 처음이에요?', '관광이에요? 어디서 오셨어요?'],
  // 뜻이 사실상 같은 말 묶음 (사람이 읽고 고름). 같은 묶음끼리는 서로 틀린 보기로 나오지 않아요
  ['한국 분이세요? 저는 출장 갔다 돌아가는 길이에요', '한국 분이세요? 일본어 잘하시네요'],
  ['내일은 어디 가세요?', '내일 아침엔 무슨 계획 있어요?', '내일 일정은 벌써 정해졌어요?'],
  ['여행? 혼자 왔어?', '어디서 왔어? 여행?', '일본엔 일로? 여행으로?'],
  ['일본은 몇 번째예요?', '일본은 처음이에요?', '일본은 벌써 여러 번 오셨어요?', '일본은 몇 번째야?', '일본은 처음이세요?'],
  ['오늘은 하루 종일 비 온대요', '오후부터 비가 온대요, 우산 가져가세요'],
  ['다음엔 뭐 부를래?', '한 곡 더 가자! 뭐가 좋아?'],
  ['뭘로 하시겠어요?', '어서 와! 뭘로 할래?', '어서 와요! 뭐부터 쥘까요?', '속은 뭘로 할래요?', '매실이랑 연어, 어느 게 좋아요?'],
  ['그럼 좋은 여행 하세요!', '좋네요. 즐거운 여행 되세요!', '즐겁게 다녀와!', '아, 곧 나고야네. 그럼 좋은 여행 되세요!', '좋은 여행 되길 바라. 조심히 가거라', '오늘 만나서 좋았어! 즐겁게 보내!', '그럼 즐겁게 보내세요!', '교토, 즐겁게 다녀와!', '만나서 좋았어! 여행 즐겁게 해!', '즐거운 여행이 되면 좋겠네요', '좋은 여행 하거라. 조심히 가', '슬슬 나고야네. 그럼 좋은 여행 되세요!', '감사합니다. 교토 즐겁게 보내세요', '자, 슬슬 숙소로 돌아갈까. 좋은 여행 해', '즐거웠어! 여행 즐겁게 해', '자, 이제 곧 도착해. 조심하고 좋은 여행 해', '아, 섬이 보이네. 즐기다 와', '그럼 저희는 펭귄 보러 갈게요. 즐겁게 보세요', '아, 딸이 불러서 이만. 좋은 하루 보내세요', '그럼 저는 이만. 좋은 여행 되세요', '조심히 가세요. 즐겁게 보내세요', '아, 이제 타야 해서요. 좋은 여행 되세요!', '그럼 서로 즐거운 여행 해요', '그럼 좋은 하루 보내세요!', '그럼 여기서요. 좋은 하루 보내세요', '아, 여기서 내려요. 좋은 여행 되세요!', '자, 내일도 일찍이니 들어갈까. 즐거웠어', '여긴 내가 낼게. 일본 즐기다 가', '오늘 정말 즐거웠어. 또 일본 오면 연락해', '아, 끝났나 봐요. 그럼 먼저 갈게요!', '아, 이제 가 봐야 해요. 또 어디선가 봬요', '그럼 먼저 실례할게요', '먼저 내릴게요', '그럼 저희는 여기서. 안녕!', '잘 먹었어! 내일도 조심히 다녀', '됐어! 그럼 조심히 가~', '그럼 또 봐! 도쿄 즐겨', '얘기해서 즐거웠어! 조심히 들어가', '끝났네. 돌아갈 때 역이 엄청 붐비니까 조심해', '즐거웠지. 또 여름에 일본에 와', '그럼 편히 즐기세요. 좋은 여행 되세요', '만나서 반가웠어요. 조심히 가세요', '그럼 나는 슬슬 갈게. 기념품으로 한 병 사 가', '즐거웠어. 좋은 여행 해', '또 일본 와. 기다릴게', '그럼 즐겁게 보내세요', '좋은 하루 보내세요', '그럼 저희는 슬슬 갈게요. 좋은 여행 되세요', '이 아이가 배고프대요. 그럼 이만', '그럼 난 슬슬 갈게. 조심히 가', '내일도 일이라 들어갈게. 즐겨', '그럼 천천히 즐기세요', '조심히 가세요. 좋은 여행 되세요', '아, 도착했어요. 좋은 하루 보내세요', '여기예요. 조심히 내리세요', '그럼 난 돌아갈게. 축제 즐기다 가!', '슬슬 출발이야. 또 어디선가 봐!', '그럼 우리는 슬슬 갈게. 메리 크리스마스!', '그럼 우린 슬슬 갈게. 딸기 많이 먹어!', '많이 땄네. 조심히 가', '그럼 난 슬슬 갈게. 조심히 가', '조심히 가. 또 가을에 와', '자, 고마워. 숙소에서 구워 달라고 해', '그럼 저희는 먼저 갈게요', '이 아이가 불러서 이만', '그럼 또 봐! 여름휴가 즐겨', '얘기해서 즐거웠어! 조심히 가', '그럼 또 봐! 도쿄 즐겨', '좋은 밤이었네. 내년에도 또 와', '반딧불이 봐서 다행이야. 조심히 가', '좋은 여행 되길 바라. 조심히 가거라'],
  ['아, 올라갔다! 예쁘다!', '와, 예쁘다!', '와, 큰 거 왔다!'],
  ['어디서 오셨어요?', '어디에서 왔어요?', '관광이에요? 어디서 오셨어요?', '어디서 왔어요?', '멀리서 왔어요?'],
  ['어디서 왔어? 일본어 잘하네', '어디 사람이야? 일본어 잘하네', '어디서 왔어? 이 근처엔 한국 사람도 늘었지', '어디서 왔어? 한국 사람?', '보아하니 여행인가? 어디서 왔어?', '관광 온 사람? 어느 나라에서?', '어디서 왔어? 이 축제 일부러 보러 왔어?'],
  ['보아하니 여행인가? 어디서 왔어?', '관광 온 사람? 어느 나라에서?', '일본엔 일로? 여행으로?'],
  ['어디서 왔어? 일본어 잘하네', '어디 사람이야? 일본어 잘하네', '일본어 잘하네. 어디서 배웠어?', '일본어 잘하네. 일본에 살았었어?', '근데 일본어 잘하지 않아? 진짜로?'],
  ['감사합니다. 또 오세요!', '수고하셨어요. 또 오세요!', '좋네요. 또 오세요', '또 일본에 오세요', '또 일본 와. 기다릴게', '오사카 즐겨! 또 와!', '고마워! 또 와', '또 놀러 와. 기다릴게', '또 놀러 오세요', '감사합니다! 또 기다릴게요', '고마워! 또 와!', '또 들러! 조심히 가!', '여긴 내가 낼게. 일본 즐기다 가', '그럼 또 봐! 도쿄 즐겨', '또 와요', '또 오세요'],
  ['좋아, 건배하자!', '좋았어, 건배하자!', '슬슬 다시 건배할까!', '좋아, 한 번 더 건배하자!', '그럼 건배할까!', '자, 다시 한 번 건배!', '같이 건배하자! 생일이랑 우리 만남에!'],
  ['자, 도착했어요', '자, 도착! 여기야'],
  ['조심히 가!', '됐어! 그럼 조심히 가~', '그럼 조심해! 아래에서 또 봐!', '좋은 여행 되길 바라. 조심히 가거라', '수고하셨어요. 조심히 가세요!', '그럼 조심히 가세요', '괜찮아 괜찮아! 조심히 가~', '또 들러! 조심히 가!', '그럼 먼저 갈게. 조심히 가', '조심히 다녀오세요'],
  ['그럼 편히 지내세요', '부디 편히 쉬세요'],
  // 새 대화 8개 (concept 11-59)
  ['사진 찍어 드릴까요?', '사슴이랑 같이 찍어 드릴까요?', '모처럼이니 사진 찍어 드릴까요?', '가게 앞에서 한 장 찍어 드릴까요?', '실례지만, 사진 좀 찍어 주실래요?'],
  ['아, 줄 움직였다! 이제 곧이네', '드디어 차례 왔다!', '아, 왔다 왔다!'],
  ['추워! 장갑 가져왔어?', '우와, 너무 춥지 않아? 장갑 있어?', '추워! 오늘 진짜 춥지 않아?'],
  ['밤엔 불이 켜져서 더 예뻐져. 놓치지 마', '밤의 눈 조각 엄청 예쁘니까 꼭 봐', '밤 벚꽃도 대박이야. 조명이 켜지거든'],
  ['그럼 즐거운 시간 보내요', '그럼 우리 먼저 갈게. 올해도 좋은 한 해 보내', '좋은 여행 되길 바라. 조심히 가거라', '그럼 편히 지내세요', '그럼 즐겁게 보내세요!', '그럼 맛있게 드세요'],
  // 계절 대화 10개 (concept 11-62)
  ['사진 찍어 드릴까요?', '실례지만, 사진 좀 찍어 주실래요?', '사진 찍어 줄까? 우리도 찍어 줬으니까', '보답으로 사진 찍어 줄까?', '괜찮으면 가족사진 좀 찍어 줄래요?', '미안한데 셔터 좀 눌러 줄래요?', '사진 찍어 줄까요?', '수국 앞에서 한 장 어때요? 찍어 줄게요', '괜찮으면 저도 찍어 줄래요?', '제 사진도 부탁해도 돼요?'],
  ['그럼, 좋은 여행 되세요', '그럼 즐겁게 보내세요', '그럼 천천히 즐기세요', '즐거운 여행 되길 바라요', '그럼, 즐기세요', '그럼 편히 지내세요'],
  ['이거 먹을래?', '좀 먹어 볼래?'],
  ['그럼 우린 슬슬 갈게. 딸기 많이 먹어!', '그럼 우리는 슬슬 갈게. 메리 크리스마스!', '그럼 안녕. 즐겁게 보내!', '그럼 갈게. 즐거운 크리스마스 보내!'],
  ['자, 나왔어! 밥 뜨거우니까 조심해', '다 구워졌다! 뜨거울 때 먹어', '자, 나왔어! 뜨거우니까 조심해'],
  ['아, 도착했어요. 좋은 하루 보내세요', '아, 다음이네요. 그럼 먼저 갈게요', '그럼 여기서요. 좋은 하루 보내세요', '자, 도착했어요'],
  ['푹 쉬어. 이불은 벌써 깔아 뒀어', '그렇구나. 내일도 푹 쉬어'],
  // Lv4·5 · 겨울 대화 8개 (concept 11-63)
  ['버스가 늦네요', '눈 때문에 버스가 늦나 봐요', '전철이 늦나 봐요', '버스가 좀처럼 안 오네'],
  ['아, 버스 왔어요', '아, 왔어요', '아, 왔다 왔다!'],
  ['그럼 즐거운 시간 보내요', '다녀오세요! 즐겁게 타세요', '그럼 즐겁게 타세요. 넘어지지 않게 조심하세요!'],
  ['부디 좋은 여행 되세요. 또 언제든 오세요', '조심히 가세요. 인연이 있으면 또 만나요', '그럼 편히 즐기세요. 좋은 여행 되세요', '그럼 좋은 여행 하세요!', '그럼 여기서요. 좋은 하루 보내세요', '그럼 즐겁게 보내세요', '좋은 하루 보내세요', '그럼 저희는 슬슬 갈게요. 좋은 여행 되세요', '이 아이가 배고프대요. 그럼 이만', '그럼 난 슬슬 갈게. 조심히 가', '내일도 일이라 들어갈게. 즐겨', '그럼 천천히 즐기세요', '조심히 가세요. 좋은 여행 되세요'],
  // 봄 대화 8개 (concept 11-70)
  // 가을·여름 대화 8개 (concept 11-73)
  ['자, 여기요. 덤으로 하나 넣어 뒀어요', '자, 여기요. 따뜻할 때 드세요', '자, 여기요. 또 오세요'],
  ['잉어 깃발이 힘차게 헤엄치네요', '바람이 불면 더 힘차게 헤엄쳐요', '바람이 있어서 오늘은 잘 헤엄치네요'],
  ['불 밝힌 벚꽃 예쁘지. 낮이랑은 딴판이야', '밤 벚꽃도 대박이야. 조명이 켜지거든', '밤 벚꽃 본 적 있어? 낮이랑 완전 다르지?', '밤엔 불이 켜져서 더 예뻐져. 놓치지 마'],
  ['그럼 천천히 즐기세요', '그럼 즐거운 시간 보내요', '부디 편히 쉬세요', '아, 다음이네요. 그럼 먼저 갈게요', '그럼 저희는 슬슬 갈게요. 좋은 여행 되세요', '조심히 가세요. 좋은 여행 되세요', '그럼 즐겁게 보내세요', '좋은 하루 보내세요'],
  ['관광이세요? 일본어 잘하시네요', '여행 오셨어요? 일본엔 수족관이 많죠', '여행 중이세요? 수족관 돌아보기도 재밌어요', '어디서 오셨어요?'],
  ['이야기할 수 있어서 좋았어. 너의 여행도 좋은 여행이 되기를', '이야기할 수 있어서 기뻤어. 조심해서 걸어', '얘기할 수 있어서 좋았어. 왠지 힘이 났어, 고마워', '좋은 여행 되길 바라. 조심히 가거라'],
  // 사흘 동안 같은 사람 (concept 11-117)
  ['아쉬워지네', '좀 아쉽다', '벌써 가? 섭섭하네'],
  ['오늘 벌써 가?', '오늘이 마지막이야?', '벌써 가? 섭섭하네'],
  ['그럼 푹 쉬세요', '그럼 편히 쉬세요', '부디 편히 쉬세요', '그럼 편히 지내세요', '푹 쉬어. 이불은 벌써 깔아 뒀어'],
  ['자, 드세요. 뜨거우니 조심하세요', '자, 카레예요. 오래 기다리셨어요', '드세요. 뜨거우니 조심하세요'],
  ['또 언제든지 오세요', '또 기다릴게요', '부디 좋은 여행 되세요. 또 언제든 오세요', '또 일본에 오면 들러 주세요', '또 오면 얼굴 보여 주세요'],
  ['조심히 가!', '다음엔 한국에서 만나자! 조심해서 가!', '다음엔 한국에서 만나! 잘 지내!'],
  ['그럼 내일 또 봐. 잘 자!', '내일 또 얘기하자! 잘 자!', '슬슬 소등이래. 잘 자, 내일 또 보자'],
  ['그럼 다녀오세요. 내일 또 봬요', '다녀오세요. 조심하시고요', '그럼 다녀오세요', '좋은 하루 되세요. 또 오세요', '즐겁게 다녀와!', '그럼 여기서요. 좋은 하루 보내세요'],
  ['좋은 아침! 잘 잤어?', '좋은 아침! 잠은 잘 잤어?', '좋은 아침이에요. 어젯밤엔 잘 주무셨어요?', '좋은 아침이에요. 푹 쉬셨어요?', '좋은 아침이에요. 아침 예불 일렀죠. 잘 주무셨어요?'],
  ['저녁에 같이 밥 먹을래?', '저녁밥 같이 어때?', '아, 괜찮으면 같이 먹을래? 내 카레도 있고'],
  ['어서 오세요. 먼 길 오시느라 수고하셨어요', '어서 오세요. 먼 데서 오셨네요', '먼 길 오셨네요. 어서 오세요'],
];
/** 뜻이 사실상 같아서 틀린 보기로 쓰면 안 되는 말 */
const GROUP_OF = new Map();
ALSO_SIMILAR.forEach((g, i) => g.forEach((m) => GROUP_OF.set(m, [...(GROUP_OF.get(m) || []), i])));
const sameGroup = (x, y) => (GROUP_OF.get(x) || []).some((i) => (GROUP_OF.get(y) || []).includes(i));
const similarCache = new Map();
export function similar(a, b) {
  if (!a || !b) return false;
  const key = a.mean < b.mean ? a.mean + '\u0001' + b.mean : b.mean + '\u0001' + a.mean; // 양쪽이 같은 답이라 한 번만
  let v = similarCache.get(key);
  if (v === undefined) {
    v = similarMeans(a.mean, b.mean);
    if (similarCache.size >= 1000000) similarCache.clear(); // 끝없이 커지면 자리를 넓히느라 한 번씩 멈춰요. 대화 하나에는 이만큼이면 넉넉해요
    similarCache.set(key, v);
  }
  return v;
}
/** 뜻이 같은 낱말은 하나로 맞춰서 비교해요 (사용자: "여행이세요?랑 관광이세요?랑 같은 말 아닌가?") */
const SAME_WORD = [[/관광/g, '여행']];
const normMean = memo((m) => SAME_WORD.reduce((t, [re, to]) => t.replace(re, to), String(m || '')));
/** 첫 물음이 짧고 둘 다 "여행"을 묻으면 같은 말 ("여행 가세요?" = "관광이세요?" = "여행 중이세요?") */
const SAME_TOPIC = ['여행'];
/** 헤어질 때 하는 말은 모두 같은 뜻으로 봐요: "즐거운 여행 되세요!" 옆에 "오사카 즐겨! 또 와!"가 틀린 보기로 나오지 않게 */
const BYE_MEAN = /(즐거운 (여행|시간)|좋은 (여행|하루)|즐겁게 (보내|다녀|타)|즐겨|즐기(세요|다 가)|조심히 (가|들어가|다녀)|또 (와|오세요|봐|들러|놀러)|안녕히 가|먼저 (갈게|실례))/;
const firstAsk = memo((m) => { const q = normMean(m).split('?')[0]; return words(q).length <= 2 ? q : ''; });
function similarMeans(am, bm) {
  if (am === bm) return true;
  if (sameGroup(am, bm)) return true;
  const a = { mean: normMean(am) }, b = { mean: normMean(bm) };
  if (a.mean === b.mean) return true;
  const qa = firstAsk(am), qb = firstAsk(bm);
  if (qa && qb && SAME_TOPIC.some((w) => qa.includes(w) && qb.includes(w))) return true;
  if (BYE_MEAN.test(a.mean) && BYE_MEAN.test(b.mean)) return true;
  if (jac(heads(a.mean), heads(b.mean)) >= 0.6) return true;
  // 한쪽 뜻이 다른 쪽에 거의 다 들어 있으면("그럼 좋은 여행 하세요!" ⊂ "곧 나고야네. 그럼 좋은 여행 해요!") 같은 말
  const x = bigrams(a.mean), y = bigrams(b.mean);
  const small = x.size <= y.size ? x : y, big = small === x ? y : x;
  const inside = (sm, bg) => { let hit = 0; for (const g of sm) if (bg.has(g)) hit++; return hit / Math.max(1, sm.size); };
  if (small.size >= 4 && inside(small, big) >= 0.6) return true;
  const ha = heads(a.mean), hb = heads(b.mean);
  const hs = ha.size <= hb.size ? ha : hb, hl = hs === ha ? hb : ha;
  return hs.size >= 3 && inside(hs, hl) >= 0.75;
}
/**
 * 장소 묶음 (concept 11-108, 사용자: "비행기 안이면 거기서 벌어질 수 있는 느낌의 말로")
 * 틀린 보기는 같은 대화 → 같은 묶음 → 이웃 묶음 → 어디서나 하는 말 순서로 골라요.
 * 엘리베이터에서 하는 "몇 층이세요?"가 비행기 대화에 나오지 않게
 */
const SCENES = {
  ride: ['hstrain', 'krbus', 'oddensha', 'lwbus', 'jktaxi', 'gstrain', 'rckoro', 'rckawa', 'chbus', 'mxtrain', 'mxtaxi', 'qsshami', 'longride1', 'longride2', 'longride3', 'soseat', 'sofoot', 'phyuki', 'sqtrain', 'rltrain', 'plane', 'shinkansen', 'shinkansen2', 'taxi', 'platform', 'busstop', 'gate', 'highway', 'ferry', 'train', 'seaside', 'snowbus', 'bento', 'ekiben', 'kafun', 'gwjiyuseki', 'taifu', 'planework', 'kakueki', 'shinkansenfufu', 'kdrama', 'madoguchi', 'nyukoku', 'baggage', 'zeikan', 'charge', 'airbus', 'kidtrain', 'goshuden', 'fvseat'],
  drink: ['hsbar', 'krsake', 'jkbar', 'gsage', 'rcsoba', 'chbar', 'mxbar', 'qsmise', 'phsakana', 'sqpub', 'izakaya', 'izakaya2', 'izakaya3', 'bar', 'bar2', 'nomikai', 'birthday', 'tonari', 'karaoke', 'sakagura', 'yatai', 'kushikatsu', 'yoiotoshi', 'karaoke2', 'hiyaoroshi', 'izakayaduo', 'kankoku', 'minyo', 'gonijikai'],
  eat: ['krkushi', 'lwyatai', 'pktie', 'jktako', 'hwunagi', 'hwmonja', 'sokasa', 'mttako', 'ramen', 'sushi', 'okonomiyaki', 'udon', 'gyouretsu', 'somen', 'toshikoshi', 'jingisukan', 'motsunabe', 'ramenfufu', 'takoline', 'yakiniku', 'okisoba', 'makishi'],
  cafe: ['odkissa', 'gsclock', 'hwmatcha', 'chcat', 'qskimono', 'socoffee', 'phinu', 'sqcafe', 'cafe', 'kissa', 'mtkissa', 'catcafe', 'kakigori', 'tsukimi', 'arcsato1', 'arcsato2', 'arcsato3', 'bijutsu', 'fvbag'],
  market: ['gsfish', 'asaichi', 'shinmai', 'kuri', 'yakiimo', 'matsutake', 'osaka', 'flea', 'nashi', 'minato'],
  shop: ['hsfish', 'krpan', 'lwgift', 'pkhat', 'pktoy', 'pkcard', 'mxpan', 'fvshelf', 'konbini', 'drugstore', 'omiyage', 'yukata', 'fukubukuro', 'xmascake', 'valentine', 'whiteday', 'kashiwamochi', 'hahanohi', 'kpop', 'hanguru', 'kusuri', 'record'],
  stay: ['hsryokan', 'hsroof', 'krryokan', 'odryokan', 'odkome', 'lwguest', 'hwtsuru', 'rcdai', 'mxguest', 'qstabi', 'sopurin', 'phshinkon', 'sqlift', 'sqryokan', 'rltatami', 'rltrash', 'guesthouse', 'guesthouse2', 'guesthouse3', 'farewell', 'hotel', 'elevator', 'ryokan', 'kitchen', 'kotatsu', 'shukubo', 'sansou', 'archaru1', 'archaru2', 'archaru3', 'arckiyo1', 'arckiyo2', 'arckiyo3', 'osechi', 'hinamatsuri', 'kasa', 'yuushoku', 'ryokanfufu', 'hotelkey', 'kidinn', 'goasa'],
  bath: ['odsento', 'jksento', 'rcjinja', 'rlsento', 'onsen', 'onsen2', 'ashiyu', 'sauna', 'sento'],
  sights: ['hwkingyo', 'rltemple', 'photo', 'festival', 'baseball', 'arcade', 'aquarium', 'tenbo', 'hanabi', 'themepark', 'hatsumode', 'illumi', 'dashi', 'shichigosan', 'shrine', 'askphoto', 'sado', 'pottery', 'lost', 'nara', 'yozakura', 'rain', 'xmasmarket', 'joya', 'setsubun', 'sotsugyo', 'sanja', 'otaru', 'dazaifu', 'koban', 'michi', 'shisa', 'panda', 'seichi', 'kidaqua', 'kidfish', 'gophoto', 'gomatsuri', 'fvroad'],
  snow: ['skilift', 'skirental', 'yuki', 'yukimatsuri', 'fvcar'],
  nature: ['lwpark', 'pkdog', 'jkcamp', 'gskid', 'chpark', 'chlake', 'qsphoto', 'park', 'mtpark', 'phmago', 'park2', 'summit', 'hanami', 'sakura', 'momiji', 'beach', 'nemophila', 'boat', 'koinobori', 'fuji', 'cosmos', 'himawari', 'hotaru', 'kodo', 'inu', 'ajisai', 'ropeway', 'umemi', 'bashotori', 'shiohigari', 'lavender', 'snorkel', 'kidpark'],
  // 전화 (concept 11-141): 전화로 듣는 말끼리
  phone: ['telgh', 'telfront', 'telyoyaku', 'telwasure', 'teltaxi'],
  farm: ['ichigo', 'budou', 'shincha', 'takenoko', 'taue', 'umeshu', 'sakuranbo'],
  // 미용실 · 코인 세탁소는 따로 (거기서 하는 말이 다른 곳에선 어색해요)
};
/** 이웃 묶음: 거기서도 들을 법한 말이 나오는 곳 */
const NEAR_SCENE = { ride: [], drink: ['eat'], eat: ['drink', 'cafe'], cafe: ['eat'], market: ['shop', 'eat'], shop: ['market'], stay: ['bath'], bath: ['stay'], sights: ['nature'], nature: ['sights', 'farm'], farm: ['nature'], snow: [], phone: ['stay'] };
/** 대화마다 어울리는 달 (1~12). 여기 없는 대화는 계절과 상관없어요 */
export const SEASON_TALKS = {
  kasa: [6], sakuranbo: [6, 7], taifu: [8, 9], nashi: [8, 9], hiyaoroshi: [9, 10],
  sakura: [3, 4], hanami: [3, 4], ichigo: [2, 3, 4, 5],
  kakigori: [6, 7, 8, 9], yukata: [6, 7, 8], beach: [6, 7, 8, 9], festival: [7, 8], hanabi: [7, 8],
  tsukimi: [9, 10], momiji: [10, 11], yakiimo: [10, 11, 12, 1, 2],
  illumi: [11, 12], xmasmarket: [11, 12], xmascake: [12], toshikoshi: [12], joya: [12], yoiotoshi: [12], osechi: [1], yukimatsuri: [2], setsubun: [2], valentine: [2], umemi: [2, 3], hinamatsuri: [3], kafun: [3], whiteday: [3], sotsugyo: [3], bashotori: [3, 4], kashiwamochi: [5], hahanohi: [5], gwjiyuseki: [4, 5], sanja: [5], shiohigari: [4, 5], lavender: [6, 7, 8], dazaifu: [2], motsunabe: [11, 12, 1, 2], kotatsu: [12, 1, 2], skilift: [12, 1, 2, 3], yuki: [1, 2], hatsumode: [12, 1],
  fvcar: [12, 1, 2, 3], snowbus: [12, 1, 2], skirental: [12, 1, 2, 3], sansou: [7, 8, 9, 10],
  nemophila: [4, 5], boat: [3, 4], koinobori: [4, 5], yozakura: [3, 4], fuji: [4, 5], shincha: [4, 5], takenoko: [4], taue: [5, 6],
  kuri: [10, 11], cosmos: [9, 10], dashi: [10], budou: [9, 10], matsutake: [9, 10], himawari: [7, 8], somen: [7, 8], hotaru: [6],
  shichigosan: [11], shinmai: [10, 11], ropeway: [10, 11], ajisai: [6], umeshu: [6], fukubukuro: [1],
};
/** 계절이 안 겹치는 두 대화 (스키장 대화에 "벚꽃 예쁘다"가 나오지 않게) */
const seasonClash = (a, b) => {
  const x = SEASON_TALKS[a], y = SEASON_TALKS[b];
  return !!(x && y && !x.some((m) => y.includes(m)));
};
const SCENE_OF = {};
for (const [k, ids] of Object.entries(SCENES)) for (const id of ids) SCENE_OF[id] = k;
export const sceneOf = (talkId) => SCENE_OF[talkId] || null;
/**
 * 어디서나 하는 말: 핵심 단어가 모두 여행 스몰토크 단어인 말 (어디서 왔어요? · 일본 처음이에요? · 즐거운 여행 되세요)
 * "뭘로 하시겠어요?"(주문)나 "사진 찍어 드릴까요?"는 장소가 따로 있어서 넣지 않아요
 */
const ANYWHERE_KEYS = new Set(['かんこく', 'はじめて', 'また', 'りょこう', 'どこ', 'たのしんで', 'きをつけて', 'どこから', 'どっから', 'どちらから', 'ひとり', 'ひとりたび', 'にほんご', 'じょうず', 'たび', 'かんこう', 'にほん', 'しごと', 'なんにち', 'いつまで', 'そろそろ', 'なんかいめ', 'かぞく', 'ともだち']);
const keyKana = (k) => String(k?.key || k?.[0] || '').split('|')[0];
const anywhereLine = perLine((line) => !!line?.keys?.length && line.keys.every((k) => ANYWHERE_KEYS.has(keyKana(k))));
/** 0 같은 대화 · 1 같은 묶음이나 어디서나 하는 말 · 2 이웃 묶음 · 3 다른 곳 */
function sceneTier(talkId, fromTalk, anywhere) {
  if (fromTalk === talkId) return 0;
  const a = sceneOf(talkId), b = sceneOf(fromTalk);
  if (anywhere) return 1;
  if (seasonClash(talkId, fromTalk)) return 3;
  if (a && a === b) return 1;
  if (a && (NEAR_SCENE[a] || []).includes(b)) return 2;
  return 3;
}
/** 고르는 순서: 장소가 모양보다 먼저 (장소 맞는 말을 모양 단계 2까지 다 본 뒤에야 다른 곳 말로) */
const PICK_ORDER = [[1, 0], [1, 1], [1, 2], [1, 3], [2, 0], [2, 1], [2, 2], [2, 3], [1, 4], [2, 4], [3, 0], [3, 1], [3, 2], [3, 3], [3, 4]];

/** 헷갈리는 정도 (높을수록 먼저 보기로): 같은 핵심 단어 > 같은 장면 > 뜻 글자 일부 겹침 */
function confusable(line, x, sameTalk) {
  let n = 0;
  const ka = kanaOf(line);
  for (const k of kanaOf(x)) if (ka.has(k)) n += 3;
  if (sameTalk) n += 2;
  n += 2 * jac(heads(line.mean), heads(x.mean));
  return n;
}
/** 두 한글 발음이 얼마나 비슷하게 생겼는지 (두 글자씩 겹침) */
const bigrams = memo((s) => {
  const t = String(s || '').replace(/[\s,.!?~\-…]/g, '');
  const out = new Set();
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2));
  return out;
});

/**
 * 모양 맞추기 (사용자 의견: "딱 봐도 아닌" 보기는 안 돼요. 길이·물음·말투가 다르면 바로 티가 나요)
 * 정답과 같은 모양인 말만 틀린 보기로: 물음표/느낌표/평서문, 문장 수, 길이(0.65~1.5배), 존댓말/반말(한국어 뜻 끝)
 */
const shapeOf = memo((ko) => {
  const t = String(ko || '').trim();
  const parts = t.match(/[^.?!~]+[.?!~]*/g) || [];
  const sentences = parts.map((x) => x.trim()).filter((x) => /[가-힣A-Za-z0-9]/.test(x));
  const endOf = (x) => (/\?\s*$/.test(x) ? '?' : /!\s*$/.test(x) ? '!' : '.');
  const politeOf = (x) => /(요|니다|세요|까|죠)$/.test(x.replace(/[^가-힣]+$/, ''));
  return {
    end: endOf(t),
    marks: sentences.map(endOf).join(''),
    n: sentences.length,
    len: t.replace(/[\s,.?!~…-]/g, '').length,
    polite: sentences.some(politeOf),
    casual: sentences.some((x) => !politeOf(x)),
  };
});
/** 모양이 얼마나 맞는지. 단계마다 하나씩 풀어 줘요: 0 다 맞음 → 1 길이 조금 → 2 문장 수 → 3 말투 */
function shapeGap(a, b) {
  const x = shapeOf(a), y = shapeOf(b);
  const ratio = Math.max(x.len, y.len) / Math.max(1, Math.min(x.len, y.len));
  return { end: x.end !== y.end, marks: x.marks !== y.marks, n: x.n !== y.n, ratio, polite: x.polite !== y.polite || x.casual !== y.casual };
}
// 단계 4: 다른 곳 말을 쓰느니 물음표·느낌표가 달라도 같은 곳 말을 써요 (concept 11-108)
const fits = (g, level) => level >= 4 ? g.ratio <= 2.4 :
  !g.end && (level >= 3 || !g.polite) && (level >= 2 || (!g.n && !g.marks)) && g.ratio <= (level === 0 ? 1.5 : level === 1 ? 1.9 : 2.4);

/** 신칸센 긴 대화의 말(역 이름 · "아까 부산이라고 했지?")은 그 구간 안에서만 틀린 보기로 (concept 11-149) */
const RIDE_IDS = new Set(TALKS.filter((t) => t.ride || t.asks || t.mixup || t.cheer || t.reco || t.how || t.guess || t.joke || t.picks || t.lost || t.olds || t.krs || t.secs).map((t) => t.id)); // 말이 엇갈렸을 때(concept 11-151)의 바로잡는 말도 그 대화 안에서만. 내가 물어보는 대화(concept 11-150)의 질문 · 대답도 다른 대화 보기로는 안 써요
const rideOnly = (from, talk) => from !== talk.id && RIDE_IDS.has(from);

/** 상대 말 뜻 맞히기: 보기 5개 = 정답 1 + 모양이 같고 헷갈리는 말 4 (뜻이 같은 말은 빼고) */
function meaningSets(talk, idx, line, exclude = [], alt = exclude.length > 0) {
  const rnd = seeded(talk.id + ':' + idx + (alt ? ':' + line.mean : ''));
  // exclude = 같은 차례의 원래 뜻·다른 말투 뜻 (사실상 같은 말이라 틀린 보기로 쓰면 안 돼요)
  const cands = ALL_THEM.filter((x) => x.line !== line && !x.line.clues && !x.line.was && !x.line.kr && !x.line.hush && !rideOnly(x.talk, talk) && !(talk.krs && x.talk === talk.id) && !similar(line, x.line) && !exclude.includes(x.line.mean) && !exclude.some((m) => similar({ mean: m }, x.line)))
    .map((x) => {
      const g = shapeGap(line.mean, x.line.mean);
      const tier = sceneTier(talk.id, x.talk, anywhereLine(x.line));
      const luck = rnd() * 1.2;
      // 길이가 2.4배 넘게 다른 말은 어느 단계에서도 안 쓰여서(fits) 점수를 셈하지 않아요
      return { line: x.line, g, tier, score: g.ratio > 2.4 ? -99 : confusable(line, x.line, x.talk === talk.id) - g.ratio + luck };
    })
    .sort((p, q) => Math.min(p.tier, 1) - Math.min(q.tier, 1) || q.score - p.score);
  const pool = [];
  for (const [cap, level] of PICK_ORDER) {
    if (pool.length >= 4) break;
    for (const c of cands) {
      if (pool.length >= 4) break;
      if (c.tier > cap || !fits(c.g, level) || pool.includes(c.line) || pool.some((p) => similar(p, c.line))) continue;
      pool.push(c.line);
    }
  }
  // 내가 놓친 단어가 들어간 말을 대화 화면에서 바꿔 끼울 수 있게 몇 개 더 (concept 11-23)
  const spareMeanings = [];
  for (const c of cands) {
    if (spareMeanings.length >= 8) break;
    if (c.tier > 2 || !fits(c.g, 1) || pool.includes(c.line) || !c.line.keys?.length) continue;
    if ([...pool, ...spareMeanings.map((x) => x.line)].some((p) => similar(p, c.line))) continue;
    spareMeanings.push({ line: c.line, mean: c.line.mean, keys: c.line.keys.map((k) => k.key) });
  }
  return { meanings: shuffle([line.mean, ...pool.map((p) => p.mean)], rnd), spareMeanings: spareMeanings.map(({ mean, keys }) => ({ mean, keys })) };
}

/**
 * 골라서 대답하기: 보기 5개를 한 번에. "답정너"가 아니게 **맞는 대답을 모두** 넣고 (하고 싶은 말을 골라요),
 * 어색한 대답(어긋남)과 상관없는 대답을 섞어요. 상관없는 대답은 비슷한 질문에 대한 대답에서 가져오지 않아요
 */
/** 뜻의 말 줄기 (두 글자): "올게요" → "올게", "가족이랑" → "가족". 네·아뇨 같은 짧은 맞장구는 빼요 */
const STEM_FREE = new Set(['아뇨', '아니', '그래', '그러', '정말', '진짜', '오늘', '그럼']);
const meanStems = (mean) => words(mean).filter((w) => w.length >= 2).map((w) => w.slice(0, 2)).filter((w) => !STEM_FREE.has(w));
/** 사람이 읽어 보고 "이것도 맞는 대답"이라 본 것: 틀린 보기로 쓰지 않아요 (뜻으로 적어요) */
const NOT_WRONG = {
  'odkissa:1': ['알겠어요!', '기대돼요!', '즐거웠어요!', '네, 그거예요!', '똑같네요!', '또 왔어요!', '네, 또 올게요!'], 'odkissa:9': ['다행이에요', '아주 재밌어요', '아쉬워요', '기대돼요', '가끔 있어요', '몰랐어요', '기뻐요', '분위기 좋네요', '네, 기대돼요'],
  'odryokan:1': ['기대돼요', '좋으셨겠어요', '귀엽네요', '괜찮아요', '처음이에요', '와, 예쁘네요', '좋은 날이네요', '다행이에요', '또 올게요', '기분 좋아요', '정말 그러네요'], 'odryokan:9': ['기분 좋았어요', '정말 예뻐요', '밥이 맛있었어요', '몰랐어요', '좋으셨겠어요', '네, 기분 좋았어요', '생선이 맛있었어요'],
  'oddensha:1': ['정말요!', '부산이에요!', '사진 찍을래요!', '대단해요!', '바다 보고 싶어요!', '알겠어요!', '또 올게요!'], 'oddensha:9': ['꼭 오세요', '혼자 여행 즐겁죠', '네, 즐길게요', '일 힘내세요', '아니에요, 앉으세요', '물어보길 잘했어요', '친구랑 여행이에요', '밥이 맛있었어요', '이야기해서 좋았어요'],
  'odsento:1': ['바람이 시원하네요', '좋은 날이네요', '정말 그러네요', '아쉬워요', '좋으셨겠어요', '예쁘네요', '나흘이에요', '둘 다예요', '친구랑 여행이에요', '와, 예쁘네요', '사흘이에요', '발이 따끈따끈해요'], 'odsento:9': ['기분 좋아요', '정말 그러네요', '다행이에요', '좋은 날이네요', '예쁘네요', '와, 예쁘네요', '좋으셨겠어요'],
  'odkome:1': ['지금도 멋지세요', '아니요, 괜찮아요', '정말 기분 좋네요', '바람이 시원하네요', '발이 따끈따끈해요', '네, 처음이에요', '기분 좋았어요'], 'odkome:9': ['밥이 맛있었어요', '정말 예뻐요', '네, 기분 좋았어요', '좋으셨겠어요', '저도 섭섭해요', '기분 좋았어요', '기대돼요', '여러 번 왔어요', '네, 부탁해요'],
  'lwpark:1': ['이름이 뭐예요?', '남자애예요?', '괜찮아요?'], 'lwpark:9': ['아니에요, 아직 멀었어요', '기대하며 기다릴게요', '한 번 있어요', '괜찮아요, 고마워요'],
  'lwyatai:1': ['서울이에요', '부산이에요', '한국이요', '친구랑요', '재밌어요', '부끄러워요'], 'lwyatai:9': ['조금만 부탁해요', '맥주 주세요', '칵테일 부탁해요', '오늘 고마웠어요', '이미 배불러요', '일 힘내세요', '얘기해서 즐거웠어요', '네, 고마웠어요', '찬 걸로 주세요', '구워 주세요'],
  'lwbus:1': ['네, 보여요', '몇 분쯤이요?'], 'lwbus:9': ['알겠어요!', '드디어네요', '고마웠어요!', '네, 또 올게요!', '신세 많이 졌어요!', '똑같네요!'],
  'lwguest:1': ['둘 다요!'], 'lwguest:9': ['먹고 싶어요!', '기대돼요!', '대단하시네요!', '최고예요!', '맥주요!', '둘 다요!', '감사해요!', '신세 많이 졌어요!', '똑같네요!'],
  'lwgift:1': ['저기 있어요', '네, 있어요', '다른 것도 꺼낼까요?', '부탁해요', '이 가게요', '이건 무슨 맛이에요?'], 'lwgift:9': ['와, 좋네요', '즐거웠어요', '소중히 할게요', '몰랐어요', '오, 몰랐어요'],
  'snowbus:7': ['네, 조심할게요!'],
  'guesthouse:5': ['내가 살게!'],
  'arcsato3:7': ['덕분에 살았어요!'],
  'kissa:6': ['덕분에 살았어요!'],
  'sushi:7': ['네, 그거예요!'],
  'somen:1': ['최고였어요!'],
  'motsunabe:5': ['배불러요'],
  // 농담할 때 (concept 11-157)
  'jktako:1': ['네, 부탁해요', '그럼 먹어 볼게요', '돈코츠로 할게요', '꼭 오세요'], 'jktako:9': ['네, 또 올게요!', '네, 그거예요!', '기대돼요!', '진짜예요!', '또 올게요!', '먹어 볼게요!', '꼭 올게요!', '앗, 기뻐요!', '덕분에 살았어요!', '마셔 볼게요!', '마실게요!'],
  'jksento:1': ['네, 관광이에요', '네, 여기요', '네, 한국 사람이에요', '학생이에요', '혼자예요', '네, 괜찮아요', '좋은 날이네요', '정말 그러네요'], 'jksento:9': ['또 올게요', '맛있어 보이네요', '처음이에요', '두 번째예요', '가 보고 싶어요', '정말 그러네요', '좋은 날이네요', '조금 뜨거워요', '좋으셨겠어요'],
  'jktaxi:1': ['도쿄역까지 가 주세요', '그렇죠', '네, 확인할게요', '저쪽이요', '네, 관광이에요', '신주쿠까지요'], 'jktaxi:9': ['다행이에요', '기대돼요', '네, 즐길게요', '물어보길 잘했어요'],
  'jkbar:1': ['일본 술이에요', '닭꼬치예요', '어묵이요'], 'jkbar:9': ['벌써 취기가 올라요', '네, 부탁해요', '그럼 그걸로 할게요', '분명 만날 거예요', '시켜 볼게요!', '부탁해요', '또 올게요!', '오늘은 쉬는 날이에요', '매실주예요', '레몬 사와예요', '이름 써 둘게요'],
  'jkcamp:1': ['안녕!', '정말 고마워!'], 'jkcamp:9': ['빠르네요!', '네, 그거예요!', '부탁해요!', '먹어 볼게요!', '기대돼요!', '두근두근해요!'],
  // 맞혀 보라고 할 때 (concept 11-156)
  'gsage:3': ['힘드시겠어요', '힘드시겠네요', '힘들겠네요', '대단하네요', '기특하네요'], 'gsage:5': ['안 추웠어요?', '스무 살이에요?'], 'gsage:7': ['일 힘내세요', '힘내세요', '옛날 노래가 좋아요', '맥주 주세요', '이제 돌아가기 싫어요', '꼭 오세요'],
  'gstrain:3': ['정말 그러네요', '배고파요'], 'gstrain:5': ['귀엽네요', '네, 놀랐어요', '기뻐요'], 'gstrain:7': ['오사카요', '도쿄요', '부산이요', '서울이요'],
  'gsclock:3': ['분위기 좋네요', '예쁘네요', '귀엽네요', '정말 그러네요', '네, 엄청 좋아해요'], 'gsclock:5': ['예쁘네요', '귀엽네요', '정말 그러네요', '기특하네요', '대단하네요', '분위기 좋네요', '괜찮아요'], 'gsclock:7': ['즐거워 보이네요', '귀엽네요', '아주 재밌어요', '예쁘네요', '즐거웠어요', '분위기 좋네요', '정말 그러네요'],
  'gsfish:3': ['색이 예쁘네요', '신선하네요', '쫄깃쫄깃하네요', '기대되겠어요', '좋은 날이네요'], 'gsfish:5': ['냄새 좋네요!', '네, 그거예요!', '또 올게요!', '재밌네요!', '둘 다요!', '신선하네요!', '맛있었어요!', '엄청 맛있어요!', '맛있어요!', '기대돼요!'], 'gsfish:7': ['냄새 좋네요', '색이 예쁘네요', '아주 재밌어요', '신선하네요', '좀 잘 못 먹어요', '쫄깃쫄깃하네요'],
  'gskid:3': ['잘하네', '예쁘다', '귀엽다'], 'gskid:5': ['오늘은 무리일지도…', '안 무서워', '괜찮아, 고마워'], 'gskid:7': ['괜찮아, 고마워', '조심히 가세요', '건강하세요', '잘하네', '네, 또 봐요!'],
  // 차례로 알려 줄 때 (concept 11-155)
  'hwunagi:1': ['분위기 좋네요', '괜찮아요', '기대돼요', '좀 잘 못 먹어요'], 'hwunagi:3': ['매워요?', '엄청 뜨거웠어요', '네, 괜찮아요'], 'hwunagi:5': ['매운 거 좋아해요', '뭐가 추천이에요?', '좀 세네요'], 'hwunagi:7': ['맛있어요?', '매워요?'], 'hwunagi:9': ['국물이 최고예요', '즐거웠어요', '네, 정말 좋았어요', '깔끔한 쪽이 좋아요'],
  'hwmatcha:1': ['분위기 좋네요'], 'hwmatcha:3': ['처음이에요', '좋아요', '분위기 좋네요', '귀엽네요', '부드럽네요', '정말 그러네요', '예쁘네요', '쫄깃쫄깃하네요', '정말 귀여워요'], 'hwmatcha:5': ['무슨 그림이에요?', '이렇게요?', '정말요?'], 'hwmatcha:7': ['정말요?', '모르겠어요', '즐거웠어요'], 'hwmatcha:9': ['고마웠어요'],
  'hwmonja:1': ['좀 어려워요…', '아니에요, 아직 멀었어요'], 'hwmonja:3': ['처음이에요', '예쁘네요'], 'hwmonja:5': ['부드럽네요', '네, 먹고 싶어요', '소리가 예쁘네요', '분위기 좋네요'], 'hwmonja:7': ['힘들겠네요', '처음이에요'], 'hwmonja:9': ['아주 재밌어요', '네, 정말 좋았어요', '네, 또 먹고 싶어요', '여기가 제일 좋았어요', '이제 돌아가기 싫어요'],
  'hwkingyo:1': ['그래도 돼요?', '어, 그래도 돼요?', '크네요'], 'hwkingyo:5': ['네, 괜찮아요', '정말 예쁘네요', '여기 누르면 돼요?', '어디요?', '재밌네요', '그래도 돼요?', '모르겠어요', '해 보고 싶어요', '좀 무서워요'], 'hwkingyo:7': ['최고예요!', '그러네요!'], 'hwkingyo:9': ['별로 안 좋았어요', '네, 엄청 힘들어요', '기대돼요!', '네, 같이 해요!'],
  'hwtsuru:3': ['알겠어요', '알았어요'], 'hwtsuru:5': ['네, 괜찮아요', '아니요, 괜찮아요'], 'hwtsuru:7': ['네, 알겠어요', '정말 그러네요', '대단하시네요', '귀엽네요', '알겠어요', '와, 예쁘네요'], 'hwtsuru:9': ['네, 알겠어요', '네, 괜찮아요'],
  // 추천해 줄 때 (concept 11-153)
  'rckoro:5': ['맛있어 보이네요', '느긋해서 좋네요'], 'rckoro:7': ['먼저 호텔에 가요'], 'rckoro:9': ['네, 확인할게요'], 'rcdai:1': ['폭포 보러 가요'], 'rcdai:9': ['걸어갈게요', '네, 가요'], 'rcsoba:3': ['맛있었어요?'], 'rcsoba:7': ['오늘은 이제 갈게요'],
  'rckawa:1': ['네, 혼자예요', '네, 한국인이에요'], 'rckawa:3': ['어디예요?'], 'rckawa:7': ['가 보고 싶어요'], 'rckawa:9': ['네, 즐길게요', '네, 확인할게요', '다음엔 겨울에 올게요'], 'rckawa:11': ['알겠어요!'],
  'rcjinja:1': ['정말 기분 좋네요', '기분 좋았어요'], 'rcjinja:3': ['대단하시네요'], 'rcjinja:5': ['네, 조심할게요', '네, 감사합니다'], 'rcjinja:7': ['인터넷에서 봤어요'], 'rcjinja:9': ['네, 감사합니다'], 'rcjinja:11': ['정말 기분 좋네요'],
  // 미안할 때 · 신칸센 긴 대화 (concept 11-149)
  'socoffee:1': ['앗, 기뻐요!', '고맙습니다!'], 'socoffee:3': ['신세 많이 졌어요!', '알겠어요!', '앗, 기뻐요!', '잘 먹겠습니다!', '감사해요!', '감사했어요!'], 'socoffee:5': ['거의 없어요', '없어요', '괜찮아요'], 'socoffee:7': ['네, 처음이에요', '부산에서 왔어요', '한국에서 여행 왔어요', '서울에서 관광 왔어요'], 'socoffee:9': ['네, 조심할게요', '저는 괜찮아요', '괜찮아요'],
  'chbar:1': ['네, 혼자예요'], 'chpark:1': ['그러네요, 덥네요'], 'chlake:1': ['네, 처음이에요', '네, 괜찮아요'], 'chcat:1': ['정말요?', '자주 있어요?'], 'chcat:5': ['네, 정말 좋았어요', '네, 괜찮아요'], // 기쁘거나 속상할 때 (concept 11-152)
  'mxpan:1': ['커피, 따뜻한 걸로 부탁해요', '따뜻한 커피 부탁해요'], 'mxpan:5': ['이거 두 개 주세요'],
  'soseat:1': ['반대 전철을 탔어요', '저는 괜찮아요', '이거, 표예요', '아, 그렇군요'], 'soseat:3': ['7번이죠?', '두 번째예요', '한 장이요', '교토까지요'], 'soseat:5': ['정말요!', '똑같네요!', '가깝네요!', '앗, 기뻐요!', '대단해요!', '저도 오사카까지예요'], 'soseat:7': ['괜찮아요', '감사해요!', '네, 괜찮아요!'], 'soseat:9': ['종점까지요', '나고야까지요', '도쿄역까지요', '신주쿠까지요', '공항까지요', '이거, 표예요'],
  'sokasa:1': ['몰랐어요!'], 'sokasa:3': ['똑같네요!', '굉장해요! 크네요!', '저도 좋아해요', '조금 그려요'], 'sokasa:5': ['앗, 기뻐요!', '덕분에 살았어요!', '네, 길어요', '똑 닮았네요!'], 'sokasa:7': ['부드럽네요', '잘 먹었습니다', '똑같네요!', '회가 좋아요', '좋은 추억이에요', '마시기 편하네요'], 'sokasa:9': ['신세 많이 졌어요!', '네, 또 올게요!', '네, 부탁해요!'],
  'sofoot:1': ['아니에요, 아직 멀었어요'], 'sofoot:3': ['출장 힘드시겠어요', '별로 못 잤어요', '시간이 없어요', '네, 처음이에요'], 'sofoot:5': ['저쪽이요', '도쿄역까지요', '저도 오사카까지예요'], 'sofoot:7': ['겨울은 엄청 추워요', '꼭 오세요'], 'sofoot:9': ['네, 괜찮아요!', '즐거웠어요!', '감사했어요!'],
  'sopurin:1': ['별 보고 있었어'], 'sopurin:3': ['얘기해서 좋았어', '조금만 더요', '생선 좋아해'], 'sopurin:5': ['내일 가 볼게!', '갈래 갈래!', '정말 고마워!'], 'sopurin:7': ['응, 이거야!', '아직 몰라'], 'sopurin:9': ['정말 고마워!'],
  'longride1:1': ['서울에서 관광 왔어요', '출장 수고 많으셨어요', '신세 많이 졌어요!'], 'longride1:3': ['드디어 왔네요', '덕분에 살았어요', '전철을 잘못 탔어요'], 'longride1:5': ['없어요', '괜찮아요'], 'longride1:7': ['역 도시락은 처음이에요', '네, 괜찮아요!', '생선이 맛있어요'], 'longride1:9': ['네, 가까워요', '아, 그렇군요', '네, 여행이에요'], 'longride1:11': ['출장 힘드시겠어요', '예쁜 도시락이네요', '귀엽네요', '그렇네요, 봐 볼게요', '저도 졸려요', '아, 그렇군요', '드디어네요'],
  'longride2:1': ['가깝네요!', '똑같네요!', '바다 보고 싶어요!', '굉장해요! 크네요!'], 'longride2:3': ['가 보고 싶어요', '네, 있어요', '네, 고민돼요'], 'longride2:5': ['네, 있어요', '큰일이네요…', '네, 고민돼요'], 'longride2:7': ['전부요!', '정말요!', '김치찌개요!', '둘 다요!'], 'longride2:9': ['어, 진짜요?', '매운 거 좋아해요!', '저도 즐거웠어요!', '앗, 기뻐요!'], 'longride2:11': ['먹어 볼게요!', '감사해요!', '정말요!'], 'longride2:13': ['드디어네요', '귀엽네요', '저쪽이요', '종점까지요', '아, 그렇군요', '그렇죠', '오른쪽이죠?', '교토까지요'], 'longride2:15': ['느긋해서 좋네요', '부럽네요', '네, 조금 남았어요', '아직 안 정했어요'],
  'longride3:1': ['네, 즐길게요', '저도 즐거웠어요', '창가라니 기뻐요', '저도 졸려요', '네, 처음이에요'], 'longride3:3': ['쇼핑했어요', '아직 안 정했어요', '교토에서 내려요'], 'longride3:5': ['자주 헤매요', '아직 안 정했어요'], 'longride3:7': ['부탁드려요', '또 올게요', '네, 조심할게요', '교토에서 내려요'], 'longride3:9': ['전부요!', '초밥이요!', '부산이에요!', '아직 안 정했어요', '그렇네요, 봐 볼게요'], 'longride3:11': ['아직 안 정했어요', '전부요!'], 'longride3:13': ['감사했어요!', '신세 많이 졌어요!', '건강하세요!'], 'longride3:15': ['그럼 그걸로 할게요!', '다음에 갈게요!', '신세 많이 졌어요!', '감사했어요!', '건강하세요!', '즐거웠어요!'],
  // 휴대폰 사진 보여 줄 때: 틀린 보기로 나오면 안 되는 말 (concept 11-148)
  'phinu:3': ['예쁘네요', '모르겠어요'], 'phinu:5': ['이름이 뭐예요?', '없어요', '네, 있어요', '귀엽네요'], 'phinu:7': ['몰랐어요', '아주 재밌어요', '네, 기대돼요', '예쁘네요', '분위기 좋네요'], 'phinu:9': ['귀엽네요', '예쁘네요', '분위기 좋네요', '모르겠어요', '외롭네요'], 'phinu:11': ['귀엽네요', '개가 있어요', '예쁘네요', '기대돼요', '분위기 좋네요', '모르겠어요'], 'phinu:13': ['얘기해서 즐거웠어요', '신세 많이 졌어요!', '즐거웠어요', '즐거웠어요!'],
  'phmago:1': ['정말이다, 좋네요!', '재밌네요!', '예쁘네요!', '정말 크네요!', '와, 많네요!'], 'phmago:3': ['와, 기쁘시겠어요', '곧이네요', '드디어네요', '즐겁겠네요', '힘들겠어요', '예쁘네요', '다행이네요', '귀엽네요', '벌써요?'], 'phmago:5': ['정말 예쁘네요', '사진 찍고 싶어요', '저도요', '귀엽네요', '즐겁겠네요', '힘들겠어요'], 'phmago:7': ['이름 귀엽네요', '저도요', '정말 예쁘네요', '예쁘네요', '귀엽네요'], 'phmago:9': ['두근두근해요', '와, 기쁘시겠어요', '귀엽네요', '즐겁겠네요', '다행이네요', '드디어네요', '곧이네요', '저도 기대돼요', '힘들겠어요'], 'phmago:11': ['네, 여기죠', '사진 찍고 싶어요', '보기만 할게요', '네, 있어요', '없어요'], 'phmago:13': ['재밌네요!', '괜찮아요, 재밌어요', '즐거웠어요', '혼자 여행 즐겁죠'],
  'phsakana:1': ['몰랐어요!', '대단하시네요!', '맛있겠다!', '예쁘네요!'], 'phsakana:3': ['이렇게요?', '이거 뭐예요?', '몰랐어요!'], 'phsakana:5': ['몰랐어요!', '어려워요!'], 'phsakana:7': ['맛있었어요', '맛있겠다!', '맛있어요!', '잘 먹겠습니다!'], 'phsakana:9': ['여러 번 왔어요', '네, 자주 가요', '없어요', '네, 있어요'], 'phsakana:11': ['네, 자주 가요', '소중히 할게요', '네, 있어요'], 'phsakana:13': ['건강하세요!', '맛있다!', '네, 한 잔만요!', '좋아, 가자!', '맛있겠다!', '다행이다!', '듬뿍!'],
  'phyuki:1': ['어, 진짜요?', '눈 처음 봤어요!', '정말요!', '대단하시네요!'], 'phyuki:3': ['귀엽네요', '느긋해서 좋네요', '몰랐어요', '와, 잘 먹을게요', '좋네요'], 'phyuki:5': ['뭐가 맛있어요?', '어, 진짜요?', '어디예요?', '이제 가도 돼요?', '조금 추워요'], 'phyuki:7': ['가 볼게요!', '정말요!', '네, 또 올게요!', '꼭 가고 싶어요!', '바다 보고 싶어요!', '또 올게요!'], 'phyuki:9': ['드디어네요', '즐겁겠네요'], 'phyuki:11': ['네, 있어요', '모르겠어요', '조금 추워요', '없어요', '네, 추워요'], 'phyuki:13': ['드디어네요', '즐거웠어요', '네, 있어요'],
  'phshinkon:1': ['대단하시네요!', '몰랐어요!', '가고 싶어요!', '최고였어요!', '최고예요!'], 'phshinkon:3': ['귀엽네요', '대단한 결심이네요', '좋으셨겠어요', '대단하시네요!'], 'phshinkon:5': ['대단하시네요!', '가고 싶어요!', '보고 싶어요!'], 'phshinkon:7': ['걱정했어요', '깜짝 놀랐어요', '좋으셨겠어요'], 'phshinkon:9': ['기대돼요!', '즐거웠어요!'], 'phshinkon:11': ['최고예요!', '부탁해요!', '기대돼요!', '도울게요!', '둘 다요!'], 'phshinkon:13': ['부탁해요!', '편히 쉴게요', '기대돼요!', '좋으셨겠어요'],
  // 깜짝 놀랐을 때 (concept 11-147)
  'sqcafe:1': ['괜찮아요', '모르겠어요'], 'sqcafe:3': ['기뻐요', '몰랐어요'], 'sqcafe:5': ['오늘이 처음이에요', '네, 처음이에요', '네, 관광이에요', '네, 여행이에요', '여행 왔어요', '한국에서 여행 왔어요', '두 명이에요', '일 때문이에요', '네, 혼자예요', '서울에서 왔어요', '부산에서 왔어요', '친구랑 왔어요'],
  'sqcafe:7': ['네, 많아요', '모르겠어요', '네, 있어요', '없어요'], 'sqcafe:9': ['몰랐어요', '조금만이요'], 'sqcafe:11': ['어느 케이크요?', '앗, 기뻐요!', '맛있어요!', '마실게요!', '둘 다요!', '먹고 싶어요!', '배불러요', '괜찮아요', '잘 먹겠습니다'],
  'sqcafe:13': ['기뻐요', '무서웠어요'],
  'sqlift:1': ['네, 알겠어요', '마음이 놓였어요', '걱정했어요', '부탁해요', '몰랐어요'], 'sqlift:3': ['걱정했어요', '네, 알겠어요', '덕분에 살았어요', '감사해요'], 'sqlift:5': ['몰랐어요', '걱정했어요', '덕분에 살았어요', '네, 알겠어요', '부탁해요', '마음이 놓였어요'],
  'sqlift:7': ['네, 부탁해요', '네, 가요', '정말 기분 좋네요', '괜찮아요'], 'sqlift:9': ['사진 찍고 싶어요', '걸어갈게요', '교토에 가요', '저녁에 돌아올게요', '관광이에요', '쇼핑이요', '한국이요'], 'sqlift:11': ['덕분에 괜찮았어요', '마음이 놓였어요', '걱정했어요', '기뻐요'],
  'sqlift:13': ['즐거웠어요!', '즐거웠어요', '가 볼게요', '몰랐어요!', '걱정했어요'],
  'sqtrain:1': ['곤란하네요', '다행이네요', '큰일이네요…', '몇 분쯤이요?', '괜찮아요', '모르겠어요'], 'sqtrain:3': ['네, 그래요', '네, 괜찮아요', '다행이에요', '없어요', '네, 있어요'], 'sqtrain:5': ['드디어네요', '괜찮아요', '큰일이네요…', '다행이에요', '몰랐어요'],
  'sqtrain:7': ['네, 조심할게요', '괜찮아요', '네, 그래요', '네, 즐길게요', '모르겠어요'],
  'sqtrain:9': ['도쿄역까지요', '시부야까지요', '종점이요', '하카타까지요', '공항까지요', '나고야까지요', '교토까지요', '오사카까지요', '아사쿠사요', '우에노요', '다음 역이요', '기요미즈데라까지요', '여기까지 부탁해요', '아직 안 정했어요', '아사쿠사까지요', '도쿄역이요', '한국이요', '저쪽이요', '3번이요', '서울까지요'],
  'sqtrain:11': ['그렇죠', '기뻐요', '다행이네요'], 'sqtrain:13': ['몰랐어요', '다행이에요', '네, 즐길게요', '저도 즐거웠어요', '드디어네요', '그렇죠'],
  'sqpub:1': ['모르겠어요', '분위기 좋네요', '이렇게요?'], 'sqpub:3': ['뭐가 추천이에요?', '물이라도 괜찮아요?', '맛있어요!', '잘 먹겠습니다!', '추천은 뭐예요?', '조금만이요', '마셔 볼게요!', '또 올게요!'], 'sqpub:5': ['분위기 좋네요', '밝네요'],
  'sqpub:7': ['서울에서요', '부산에서요', '한국이요', '네, 처음이에요'], 'sqpub:9': ['즐거웠어요', '기뻐요', '네, 기대돼요', '분위기 좋네요', '마시기 편하네요'], 'sqpub:11': ['즐거워요!', '괜찮아요', '다행이에요', '기뻐요'],
  'sqpub:13': ['또 올게요!', '네, 또 올게요!', '불러 줘서 감사해요', '조금만 부탁해요', '오늘 고마웠어요', '가 볼게요!', '기뻐요!', '맛있어요!', '괜찮아요'],
  'sqryokan:1': ['어디예요?', '좋은 걸 알았네요', '모르겠어요', '이거요?'], 'sqryokan:3': ['네, 알겠어요', '네, 같이 먹어요', '걸어갈게요', '네, 부탁해요'], 'sqryokan:5': ['깜짝 놀랐어요', '알겠어요', '다행이에요', '부탁해요', '편히 쉴게요'],
  'sqryokan:7': ['좋은 날이네요', '큰일이네요…'], 'sqryokan:9': ['최고예요!', '정말 기분 좋네요', '대단하시네요!', '예쁘네요', '기뻐요'], 'sqryokan:11': ['11시군요', '아침은 7시요', '없어요', '아직 안 정했어요'],
  'sqryokan:13': ['응, 잘 자!', '또 만나자!', '응, 고마워!', '네, 편히 쉴게요', '아직 좀 졸려', '고마웠어요', '즐거웠어요', '편히 쉴게요'],
  // 부탁받을 때 (concept 11-144): 도와주기 · 못 한다 모두 맞는 차례라 둘 중 하나로 들릴 말은 빼요
  'fvseat:1': ['3번이요', '여기요'], 'fvseat:3': ['괜찮아요', '없어요', '아뇨, 괜찮아요'], 'fvseat:5': ['그렇네요, 봐 볼게요', '여기요'], 'fvseat:7': ['그렇죠', '괜찮아요'], 'fvseat:9': ['괜찮아요', '아뇨, 괜찮아요', '그럼 받아 볼게요'],
  'fvbag:1': ['네, 부탁해요', '네, 혼자예요', '기다릴게요', '네, 괜찮아요'], 'fvbag:3': ['네, 괜찮아요', '괜찮아요', '기다릴게요', '모르겠어요'], 'fvbag:5': ['네, 괜찮아요'], 'fvbag:7': ['고민 중이에요', '말차로 할게요', '그럼 먹어 볼게요', '처음 먹어 봐요', '그럼 그걸로 할게요'],
  'fvshelf:1': ['알겠어요', '부탁해요'], 'fvshelf:3': ['네, 그래도 괜찮아요', '정말 괜찮아요?', '알겠어요'], 'fvshelf:5': ['아뇨, 괜찮아요', '아니에요, 아직 멀었어요'], 'fvshelf:7': ['네, 부탁해요', '알겠어요'], 'fvshelf:9': ['좋은 날이네요', '네, 엄청 좋아해요', '잘 먹겠습니다'],
  'fvshelf:11': ['부산에서요', '서울에서요', '네, 관광이에요', '네, 사흘이에요', '네, 처음이에요', '네, 여행이에요', '이걸로 할래요', '잘 먹겠습니다', '여행 왔어요', '한국에서 여행 왔어요', '네, 한국 사람이에요', '아뇨, 괜찮아요', '그럼 이걸로 할게요', '부탁해요', '알겠어요'],
  'fvroad:1': ['네, 관광이에요', '서울에서요', '길을 잃었어요', '아뇨, 몰라요', '한국에서 여행 왔어요', '네, 여행이에요'], 'fvroad:3': ['알겠어요', '네, 있어요', '아뇨, 몰라요', '길을 잃었어요'], 'fvroad:7': ['괜찮아요', '알겠어요'], 'fvroad:9': ['즐겁겠네요', '건강하네요'], 'fvroad:11': ['괜찮아요, 고마워요', '감사했어요!'],
  'fvcar:1': ['혼자 해 볼게요', '잘 모르겠어요'], 'fvcar:3': ['네, 다녀올게요!', '부탁해요!', '가 볼게요!', '먼저 호텔에 가요', '혼자 해 볼게요'], 'fvcar:5': ['아니에요, 아직 멀었어요', '아뇨, 아직 멀었어요'], 'fvcar:7': ['네, 다녀올게요!', '가 볼게요!', '또 올게요', '잘 모르겠어요'],
  'fvcar:9': ['먼저 호텔에 가요', '또 올게요', '그럼 받아 볼게요', '가 볼게요!'], 'fvcar:11': ['먼저 호텔에 가요', '그럼 받아 볼게요', '가 볼게요!'],
  // 살짝 알려 줄 때 (concept 11-146)
  'rltatami:1': ['알겠어요', '좋은 걸 알았네요', '덕분에 살았어요'], 'rltatami:5': ['아니요, 괜찮아요', '신세 좀 질게요', '네, 괜찮아요', '괜찮아요'], 'rltatami:7': ['덕분에 살았어요', '조금 피곤해요', '신세 좀 질게요'], 'rltatami:9': ['예쁜 료칸이네요', '기분 좋아요', '바람이 시원하네요'],
  'rltemple:1': ['부탁해요', '네, 알아요', '네, 조심할게요', '조심할게요'], 'rltemple:3': ['같이 어때요?', '몇 시부터예요?', '다행이에요', '그럼 갈게요', '괜찮아요?', '네, 찍을게요'], 'rltemple:5': ['기네요', '그러네요!', '모르겠어요', '몰랐어요'], 'rltemple:7': ['어디요?', '보기만 할게요', '좀 무서워요'],
  'rltrash:3': ['이래도 돼요?', '어디예요?', '괜찮아요', '어렵네요'], 'rltrash:5': ['네, 하룻밤이요'], 'rltrash:7': ['이래도 돼요?', '덕분에 살았어요', '부탁해요', '몰랐어요', '신세 좀 질게요'], 'rltrash:9': ['기대돼요!', '잘 먹겠습니다!', '부탁해요!', '가 볼게요!'],
  'rlsento:9': ['조심할게요', '괜찮아요', '편히 쉴게요'], 'rltrain:1': ['알겠어요', '큰일이네요…'], 'rltrain:3': ['부산에서 왔어요', '서울에서요', '서울에서 왔어요', '네, 관광이에요', '네, 여행 중이에요'], 'rltrain:7': ['알겠어요', '감사했습니다', '덕분에 살았어요'], 'rltrain:9': ['느긋해서 좋네요'], 'rltrain:11': ['감사했습니다', '수고 많으세요'],
  // 또 만났네요 (concept 11-145)
  'mtkissa:1': ['배고파요'], 'mtkissa:3': ['네, 정말 좋았어요', '괜찮아요'], 'mtkissa:5': ['고민 중이에요', '괜찮아요', '잘 먹겠습니다', '귀엽네요', '예쁘네요'], 'mtkissa:7': ['먹어 볼게요!', '최고였어요!', '또 올게요!', '꼭 올게요!', '기대돼요!', '사진 찍을래요!', '네, 또 올게요!'], 'mtkissa:11': ['내일 돌아가요', '네, 다녀올게요!', '사진 찍을래요!', '먹어 볼게요!'],
  'mtpark:3': ['그게 뭐예요?', '몇 살이에요?'], 'mtpark:5': ['오늘은 신사까지요', '다음 숙소까지요', '이제 들어가요', '네, 알겠어요'], 'mtpark:7': ['귀엽네요!', '정말이다, 좋네요!', '재밌네요!'], 'mtpark:9': ['부탁해요!', '네, 다녀올게요!', '네, 같이 해요!', '감사해요!'],
  'mttako:1': ['고마웠어요', '네, 그래서 왔어요', '여행 왔어요'], 'mttako:3': ['네, 정말 좋았어요', '몰랐어요!', '오늘 와서 다행이에요', '사흘 동안 즐거웠어요'], 'mttako:5': ['배불러요', '네, 먹고 싶어요', '고민 중이에요', '마셔 보고 싶어요'], 'mttako:7': ['그거 맛있어 보이네요', '보통으로 할게요', '배불러요'],
  'mttako:9': ['즐거웠어요', '네, 기대돼요', '정말 맛있어요', '밥이 맛있어요', '혼자 여행 즐겁죠', '기대돼요', '좀 어려워요…', '정말 예뻤어요', '모르겠어요'], 'mttako:11': ['네, 있어요', '네, 사흘 있어요'],
  'mthair:1': ['또 올게요', '고마웠어요', '네, 조심할게요'], 'mthair:9': ['감사해요!', '고마웠어요!'], 'mthair:11': ['네, 다녀올게요!', '일 힘내세요', '고마웠어요'],
  'mtlaundry:1': ['고마웠어요', '여러 번 왔어요', '여행 왔어요'], 'mtlaundry:3': ['아사쿠사에 가요', '먼저 호텔에 가요', '고마웠어요'], 'mtlaundry:9': ['또 올게요'],
  // 같이 가자고 할 때 (concept 11-143): 가겠다 · 거절 모두 맞는 차례라 둘 중 하나로 들릴 말은 빼요
  'goasa:1': ['응, 좀 잠이 안 와서'], 'goasa:3': ['내일 또 봐', '가 볼게!', '일어날 수 있을까…', '응, 기다릴게!', '아직 모르겠어', '부디 건강하세요', '7시지!', '건강하세요!', '잘 자!', '좋은 여행 되세요!', '응, 가자!', '물론이죠!', '응, 좀 잠이 안 와서', '오사카에 가', '나라에 가', '가 보고 싶어!', '나도!', '기대돼!', '또 만나자!', '아직 몰라', '안녕!'],
  'goasa:5': ['기대돼!', '응, 내일 또 봐!', '안녕!'], 'goasa:7': ['갈래 갈래!', '아직 몰라'], 'goasa:9': ['응, 기다릴게!', '나도!', '응, 가자!', '가 보고 싶어!', '알겠어!', '기대돼!', '또 만나자!'],
  'gophoto:1': ['사진 찍고 싶어요', '소중히 하고 싶네요'], 'gonijikai:1': ['소라도 조심히 가!'],
  'gonijikai:3': ['또 연락할게', '와, 맛있겠다!', '할머니도 건강하세요', '부디 건강하세요', '좋은 여행 되세요!', '아냐 아냐, 전혀야', '좋은 새해 맞으세요!', '메리 크리스마스!', '조심히 가세요!', '조심히 들어가세요!', '건강하세요!', '안녕!', '맡길게요!', '맛있겠다!'], 'gonijikai:5': ['맛있겠다!'], 'gonijikai:7': ['네, 또 봐요!', '건강하세요!', '잘 부탁해!'],
  'goshuden:1': ['엄청 피곤해요'], 'goshuden:3': ['가벼워서 괜찮아요', '아니에요, 아직 멀었어요', '괜찮아요, 시간 있어요', '도쿄역까지 가 주세요', '감사했습니다', '저도 오사카까지예요'],
  'goshuden:9': ['역 앞 호텔이요', '쇼핑했어요', '우동 먹으러 왔어요', '엄청 피곤해요', '혼자 공부했어요', '여행 왔어요'],
  'gomatsuri:1': ['네, 혼자 여행이에요', '서울에서요', '네, 처음이에요', '네, 서울에서 왔어요'], 'gomatsuri:3': ['해 보고 싶어요!'],
  'gomatsuri:7': ['또 올게요!', '두근두근해요!', '부탁해요!', '가 볼게요!', '따라 할게요!', '기대돼요!'], 'gomatsuri:9': ['네, 또 올게요!', '네, 다녀올게요!', '먹어 볼게요!', '많이 먹을게요!', '또 올게요!', '보러 갈게요!', '최고예요!', '기대돼요!', '다녀올게요!', '부탁해요!'],
  'gomatsuri:11': ['괜찮아요, 감사해요', '감사해요, 잘 먹을게요', '많이 먹을게요!', '괜찮아요, 감사합니다', '다녀올게요!', '감사합니다, 잘 먹겠습니다'],
  'kidpark:5': ['오늘은 무리일지도…'], 'kidaqua:1': ['대박!', '진짜다!', '와, 예쁘다!', '대단해!', '대단해요!'], 'kidinn:7': ['아직 몰라', '아직 모르겠어', '아직 몰라요'], // 아이가 말 걸 때 (concept 11-142)
  'seichi:3': ['네, 정말 좋아해요'], 'karaoke2:7': ['부끄러워요'], 'telfront:9': ['네, 잘 부탁해요'], 'telwasure:9': ['가지고 갈게요'], // 좋아하는 것 · 전화 (concept 11-141)
  // 곤란할 때 (concept 11-139)
  'koban:11': ['괜찮아요, 감사해요', '괜찮아요, 감사합니다'], 'michi:9': ['괜찮아요, 감사해요', '괜찮아요, 감사합니다'], 'michi:7': ['서울이에요'], 'kusuri:9': ['네, 조심할게요'], 'madoguchi:9': ['몰랐어요'],
  'nyukoku:9': ['부산이에요!'], 'baggage:1': ['귀엽네요'], 'zeikan:5': ['초밥이요'], // 일본에 내리자마자 (concept 11-140)
  'makishi:5': ['네, 부탁해요'], 'shisa:3': ['좀 무서워요'], // 오키나와 (concept 11-140)
  // 6월 · 9월 대화 (concept 11-135)
  'nashi:3': ['향이 엄청 좋네요', '해 볼게요'], 'nashi:7': ['해 볼게요'], 'hiyaoroshi:1': ['조금만 해요', '맛있어요?'],
  'ryokanfufu:7': ['잘 부탁드려요'], 'izakayaduo:1': ['초밥이요', '라멘이요'], 'izakayaduo:3': ['네, 부모님이랑요'], 'izakayaduo:5': ['닭꼬치예요'], 'planework:1': ['네, 관광이에요'], 'planework:7': ['없어요'], 'sento:1': ['네, 처음이에요'], 'sento:5': ['우유로 할게요'], 'kakueki:1': ['물어보길 잘했어요'], 'minato:3': ['먹어 보고 싶어요'], 'minato:9': ['이거 뭐예요?'],
  'kankoku:5': ['저도요'], 'yakiniku:1': ['네, 한국인이에요'], 'yakiniku:3': ['좀 잘 못 먹어요'],
  // 12월 연말 대화 (concept 11-130)
  'xmasmarket:5': ['보러 갈게요!'], 'xmasmarket:7': ['처음이에요. 알려 줘서 고마워요', '고마웠어요', '알겠어요. 고마워요', '감사합니다'], 'toshikoshi:7': ['네, 괜찮아요'], 'joya:7': ['몰랐어요. 감사해요'], 'yoiotoshi:1': ['잘 먹었습니다'],
  'bento:2': ['예쁘네요'], 'bento:10': ['기대돼요'], 'askphoto:6': ['처음 와 봤어요'], 'askphoto:8': ['그러네요!'], 'gyouretsu:6': ['맡길게요'], 'gyouretsu:10': ['괜찮아요, 감사합니다', '괜찮아요, 감사해요', '신세 많이 졌어요'],
  'tonari:6': ['냄새 좋네요!'], 'inu:6': ['예쁘네요', '색이 예쁘네요', '정말 귀여워요', '정말 예쁘네요'], 'inu:8': ['처음 와 봤어요'], 'kissa:10': ['다녀올게요!', '가 볼게요!', '최고였어요!'], 'tonari:4': ['먹어 볼게요!'],
  'shichigosan:5': ['귀엽네요!'], 'shinmai:1': ['맛있어 보이네요'], 'shinmai:9': ['다녀올게요!', '가 볼게요!', '수고하세요'], 'umeshu:5': ['알겠어요, 해 볼게요'],
  'fukubukuro:5': ['모르겠어요', '아뇨, 몰라요'], 'fukubukuro:7': ['두근두근해요'],
  'okonomiyaki:3': ['해 볼게!'], 'okonomiyaki:9': ['먹어 볼게요!'], 'omiyage:3': ['뭐가 추천이에요?', '먹어 볼게요!'],
  'omiyage:7': ['조금만 넣어 주세요'], 'ashiyu:9': ['신세 많이 졌어요!'],
  'highway:1': ['네, 기분 좋았어요'], 'highway:5': ['배불러요'], 'highway:9': ['즐거웠어요'],
  'aquarium:3': ['대단하네요!', '최고예요!'], 'aquarium:7': ['네, 혼자예요', '네, 부모님이랑요'], 'aquarium:9': ['건강하세요!', '신세 많이 졌어요!', '좋네요!'],
  'sauna:3': ['알겠어요'], 'sauna:5': ['네, 부모님이랑요'], 'sauna:7': ['좋네요!', '하이볼이에요'], 'sauna:9': ['또 올게요!'],
  'ferry:1': ['네, 여행이에요'], 'rain:5': ['네, 여행이에요', '여행이에요', '반대쪽에서요'], 'elevator:3': ['네, 관광이에요', '네, 부모님이랑요'], 'elevator:5': ['정말이네요'], 'train:1': ['힘드시겠네요'], 'train:7': ['네, 즐거운 시간 보내세요!'], 'kitchen:3': ['괜찮아요'], 'kitchen:9': ['네, 기분 좋았어요', '밥이 맛있었어요'], 'tenbo:1': ['정말 그래요'], 'tenbo:3': ['바다가 예쁘네요', '그래요?', '대단하네요!', '멋지네요!'], 'tenbo:5': ['네, 관광이에요', '네, 부모님이랑요'], 'tenbo:9': ['신세 많이 졌어요!', '좋네요!'], 'hanabi:5': ['저야말로 감사했어요', '불러 줘서 감사해요', '여러모로 감사했어요'], 'hanabi:7': ['분위기 좋네요', '정말 기분 좋네요'], 'hanabi:9': ['최고였어요!', '신세 많이 졌어요!'], 'sado:5': ['정말이네요'], 'sado:9': ['괜찮아요, 고마워요'], 'sakagura:9': ['최고였어요!', '신세 많이 졌어요!'], 'catcafe:5': ['정말이네요'], 'ekiben:3': ['맡길게요'], 'ekiben:9': ['네, 즐거운 시간 보내세요!', '신세 많이 졌어요!', '건강하세요!'], 'ferry:3': ['좋으셨겠어요'], 'ferry:7': ['네, 서울에서 왔어요'], 'ferry:9': ['신세 많이 졌어요!', '꼭 또 올게요!'],
  'plane:5': ['별로 안 봐요'], 'lost:1': ['이 가게요', '길은 헤매지만 재밌어'], 'guesthouse:9': ['응, 꼭!'], 'izakaya:1': ['네, 부모님이랑요'],
  'onsen:1': ['즐거웠어요'], 'shinkansen:1': ['그래도 돼? 부탁해!'], 'shinkansen:3': ['출장이에요', '둘 다예요'],
  'park:1': ['조금 뜨거워요'], 'bar:9': ['최고였어요!'], 'farewell:5': ['감사합니다'],
  'onsen2:1': ['네, 여행이에요'], 'onsen2:3': ['힘드시겠네요'], 'photo:9': ['정말 덥네요'],
  'ramen:9': ['먹어 볼게요!'], 'gate:3': ['시부야가 좋았어요'], 'cafe:9': ['응, 잘 자!'],
  'skilift:1': ['정말 예쁘다!'], 'skilift:7': ['가 볼게!'], 'baseball:3': ['네, 아주 좋아해요'],
  'baseball:7': ['네, 아주 좋아해요'], 'osaka:1': ['맛있어요?'], 'osaka:7': ['먹어 볼게요!', '또 올게요!', '네, 또 올게요!', '잘 먹겠습니다!'],
  'guesthouse3:5': ['가 보고 싶어!'], 'konbini:7': ['어, 진짜요?', '이거 뭐예요?', '그래요?'], 'izakaya:5': ['네, 괜찮아요'],
  'ramen:5': ['네, 괜찮아요'], 'hotel:9': ['신세 좀 질게요'], 'skilift:5': ['괜찮아? 고마워!'],
  'osaka:3': ['대단하네요!'], 'hairsalon:7': ['최고였어요!', '대단하네요!'], 'photo:11': ['덕분에 살았어!'],
  'sushi:11': ['최고였어요!'], 'hanami:1': ['진짜? 기쁘다!', '잘 부탁해!'], 'hanami:5': ['먹어 볼게요!'],
  'hanami:11': ['네, 한 잔만요!'], 'lost:9': ['다행이다!'], 'ryokan:1': ['정말 예쁘네요', '수고 많으세요'],
  'shrine:1': ['아직 모르겠어요'], 'shrine:11': ['신세 많이 졌어요!', '네, 또 올게요!'], 'cafe:5': ['이거 뭐예요?'],
  'hairsalon:5': ['네, 여행이에요'], 'skilift:9': ['좋다!'],
  'nara:1': ['아, 깜빡했어요!'], 'nara:7': ['고마웠어요!'], 'nara:9': ['알겠어요!', '네, 즐거운 시간 보내세요!'], 'udon:9': ['다녀올게요!'],
  'yukata:1': ['그래요? 사 볼게요', '그래도 돼요? 부탁해요'], 'yukata:3': ['맡길게요'], 'beach:1': ['알겠어요'], 'beach:9': ['가 볼게요!'],
  'momiji:3': ['다녀올게요!'], 'yuki:7': ['다녀올게요!'], 'hatsumode:9': ['고마웠어요!'],
  'sakura:9': ['신세 많이 졌어요!'], 'kakigori:3': ['조금 뜨거워요'], 'yakiimo:1': ['이거 뭐예요?'], 'yakiimo:3': ['그럼 이걸로 할게요'],
  'yakiimo:9': ['꼭 또 올게요!', '네, 또 올게요!', '또 올게요!'], 'ichigo:3': ['모르겠어요'], 'ichigo:7': ['잘 먹겠습니다!'],
  'tsukimi:7': ['가 보고 싶어요'], 'tsukimi:9': ['먹어 볼게요!'], 'asaichi:5': ['맡길게요'], 'asaichi:9': ['먹어 볼게요!'],
  'seaside:7': ['예쁘네요'], 'kotatsu:1': ['네, 부탁해요!'], 'kotatsu:3': ['먹어 볼게요!'],
  'nemophila:3': ['좋은 걸 알았네요', '좋은 거 알았어요'], 'nemophila:9': ['꼭 또 올게요!', '또 올게요!', '네, 또 올게요!'], 'boat:1': ['다음엔 가족이랑 올게요'], 'boat:5': ['네, 있어요'], 'boat:9': ['가 볼게요!'],
  'koinobori:1': ['네, 보러 왔어요'], 'yozakura:1': ['네, 보러 왔어요'], 'yozakura:5': ['어, 진짜요?'], 'yozakura:11': ['저도 얘기해서 좋았어요'], 'fuji:9': ['다녀올게요!'],
  'shincha:5': ['네, 처음이에요', '정말 예쁘네요'], 'fuji:5': ['다행이네요', '네, 보러 왔어요'], 'shincha:9': ['부탁해요!'], 'takenoko:9': ['최고예요!'], 'takenoko:11': ['꼭 또 올게요!', '네, 또 올게요!', '또 올게요!', '신세 많이 졌어요!'], 'taue:11': ['기대돼요'],
  'kuri:1': ['맛있어요?'], 'kuri:9': ['먹어 볼게요!'], 'cosmos:1': ['네, 보러 왔어요'], 'cosmos:7': ['정말 예쁘네요'], 'dashi:11': ['건강하세요!', '알겠어요!'],
  'budou:1': ['정말요?', '어디요?'], 'budou:7': ['네, 다들 엄청 좋아해요'], 'budou:11': ['기대돼요!'], 'matsutake:3': ['먹기 아까워요'], 'matsutake:7': ['냄새 좋네요!'],
  'himawari:9': ['건강하세요!'], 'somen:9': ['기대돼요!'], 'hotaru:3': ['최고예요!'], 'hotaru:9': ['알겠어요'],
  'snowbus:1': ['예쁘네요'], 'skirental:3': ['여러 번 왔어요'], 'sansou:3': ['딱 좋아요!'], 'sansou:5': ['6시가 좋아요'], 'flea:7': ['좋아요, 마셔요!'],
};
/** 어디에 써도 대개 통하는 맞장구·인사: 틀린 보기로 쓰면 맞는 말을 틀렸다고 하게 돼요 */
/**
 * 틀린 보기로 나왔지만 사실 통하는 말 (시안 18 B, concept 11-129): 고르면 튕기지 않고 "이것도 통해요".
 * 브릭은 바로 서고, 더 자연스러운 대답을 한 줄 보여 줘요. 2026-12 틀린 보기 632곳을 사람이 다시 읽고 고름
 */
const ALSO_OK = {
  'kidpark:9': ['건강하세요!', '네, 또 봐요!'], 'kidtrain:9': ['건강하세요', '조심히 가세요'], 'kidaqua:9': ['네, 또 봐요!'], 'kidinn:9': ['안녕!', '또 만나자!'], // 아이가 말 걸 때 (concept 11-142)
  'karaoke2:5': ['좀 부끄러워…'], 'karaoke2:9': ['안녕!'], 'seichi:1': ['네, 정말 좋아해요'], 'bijutsu:1': ['즐거웠어요'], 'telwasure:9': ['바로 갈게요'], // 좋아하는 것 · 전화 (concept 11-141)
  'yoiotoshi:5': ['또 올게요'],
  'plane:1': ['네, 관광이에요'], 'plane:7': ['네, 관광이에요'], 'onsen:9': ['감사해요. 따뜻해요!'], 'bar:9': ['수고 많으세요'], 'farewell:3': ['네, 기분 좋았어요'],
  'farewell:5': ['고맙습니다'], 'farewell:7': ['꼭 또 올게요!', '즐거웠어요!', '최고였어요!'], 'izakaya2:1': ['아뇨, 출장이에요'], 'onsen2:1': ['네, 여행 중이에요'],
  'bar2:7': ['즐거웠어요!'], 'shinkansen2:3': ['네, 관광이에요'], 'park2:9': ['이야기해서 즐거웠어요'], 'konbini:7': ['얼마예요?'], 'konbini:9': ['고맙습니다'],
  'photo:9': ['다행이네요'], 'cafe:9': ['안녕!'], 'platform:5': ['아뇨, 아직 멀었어요'], 'osaka:9': ['감사해요!'],
  'nomikai:9': ['신세 많이 졌어요!'], 'highway:5': ['맛있어 보이네요'], 'aquarium:1': ['귀엽네요!'], 'aquarium:3': ['귀엽네요!'], 'catcafe:5': ['예쁘네요'],
  'catcafe:9': ['조심히 가요!', '건강하세요!'], 'tenbo:3': ['아뇨, 몰라요', '정말 예쁘네요'], 'nara:3': ['그러네요!'], 'themepark:1': ['아뇨, 몰라요'], 'hatsumode:9': ['고맙습니다!'],
  'yakiimo:1': ['맛있어요?'], 'yakiimo:9': ['내년에 또 올게요!'], 'kushikatsu:9': ['신세 많이 졌어요!'], 'snowbus:3': ['어, 진짜요?'], 'snowbus:7': ['신세 많이 졌어요!'],
  'snowbus:9': ['신세 많이 졌어요!', '건강하세요!'], 'skirental:9': ['가 볼게요!'], 'flea:3': ['네, 감사해요'], 'pottery:9': ['다행이네요'], 'nemophila:3': ['귀엽네요'],
  'koinobori:3': ['예쁘네요'], 'fuji:1': ['정말 예쁘네요'], 'fuji:5': ['다행이에요'], 'dashi:3': ['고맙습니다!'], 'budou:5': ['감사해요!'],
  'budou:11': ['네, 다녀올게요!', '신세 많이 졌어요!'], 'matsutake:11': ['알겠어요!', '잘 먹겠습니다!'], 'somen:1': ['알겠어요!'], 'ropeway:1': ['정말 예쁘네요'],
  'ropeway:3': ['좋은 거 알았어요'], 'bento:4': ['먹어 볼게요!'], 'tonari:10': ['네, 부탁해요!', '잘 먹겠습니다!'], 'inu:2': ['귀엽네요'], 'archaru2:7': ['응, 기다릴게!'],
  'archaru2:9': ['응, 기다릴게!', '물론이죠!'], 'archaru3:7': ['알겠어!'], 'archaru3:9': ['건강하세요!'], 'arckiyo3:5': ['신세 많이 졌어요!'],
};

const ANY_OK = new Set([
  '네, 맞아요', '맞아요', '그러네요', '감사합니다', '감사합니다!', '고맙습니다', '고맙습니다!', '감사해요', '고마워요', '고마워요!', '고마워!', '꼭이요!', '응, 꼭!',
  '아주 좋아요!', '좋아요!', '네, 좋아요', '또 만나요!', '또 봐요!', '안녕히 가세요!', '안녕히 주무세요', '좋아요, 건배!', '건배!', '건배해요!',
  // 어떤 말에나 붙일 수 있는 맞장구 (틀린 보기로 쓰면 "사실 맞는 대답"이 돼요)
  '대단하네요!', '대단하네요', '대단하세요!', '대단하세요', '멋지네요!', '멋지네요', '좋네요!', '좋네요', '정말이네요', '그래요?', '정말 그래요', '그렇군요', '그렇구나!',
]);

/** 글자로 거의 같은 말 (한쪽이 다른 쪽을 품거나, 두 글자 묶음이 절반 넘게 겹침) */
const plainKo = (ko) => String(ko || '').replace(/[\s,.!?~\-…ー]/g, '');
function nearSame(a, b) {
  const x = plainKo(a), y = plainKo(b);
  if (!x || !y) return false;
  if (x.includes(y) || y.includes(x)) return true;
  return jac(bigrams(x), bigrams(y)) >= 0.45;
}

/** 정보를 묻는 질문 (어디 · 뭐 · 며칠 …) */
const WH_ASK = /어디|뭐|뭘|며칠|몇|누구|누가|언제|무슨|어느|어떻게|어땠|어때|왜|얼마/;
/** 고르는 질문 (뭘로 · 어느 쪽 · 어때): 같은 대화 안에서는 대답을 서로 바꿔 써도 맞아요 ("뭘로 하시겠어요?" ↔ "센 게 좋아요") */
const PREF_ASK = /어느|뭘로|뭐로|뭐부터|어떻게 할|어떻게 해|어때|어떤 거|어떤 걸/;
/** 어디에나 하는 대답 (맡길게요 · 모르겠어요 · 아직 …) */
const SOFT_MEAN = /맡길|모르|몰라|추천|아직|글쎄|괜찮/;
/** 어디에나 맞을 수 있는 대답 머리 ("네, …" · "아니요, …" · "아, …"): 같은 대화의 다른 대답을 틀린 보기로 쓸 때 빼요 */
const SOFT_START = /^(하이|핫|이-에|이이에|이에|에-|에\?|응|웅|우웅|소-|소데스|아,|아-|아\.|오-|혼또|다이죠-부|이이데스)/;

const politeJa = perLine((natural) => POLITE.test(natural.ja));
function chooseSets(talk, idx, options, near, q) {
  const rnd = seeded('me:' + talk.id + ':' + idx);
  const ok = options.map((o, i) => ({ kind: 'ok', option: i, ja: o.natural.ja, ko: o.natural.ko, mean: o.natural.mean }));
  const nearOpts = near.filter((n) => n.say).map((n) => ({ kind: 'near', near: n, ja: n.say[0], ko: n.say[1], mean: n.say[2] }));
  const used = new Set([...ok, ...nearOpts].map((x) => x.ko));
  const okKana = new Set(options.flatMap((o) => o.words.map((w) => w.key)));
  const okGrams = options.map((o) => bigrams(o.natural.ko));
  // 상관없는 대답도 "모양이 비슷한 것"(…까라 키마시따, …데스)부터: 소리만 듣고 고르면 헷갈리게
  // 보기에 보이는 건 한글 발음이라, 모양(물음·길이)은 한글 발음으로, 말투는 일본어(です·ます)로 맞춰요
  const okPolite = options.some((o) => POLITE.test(o.natural.ja));
  const gapTo = (x) => {
    const gs = options.map((o) => shapeGap(o.natural.ko, x.o.natural.ko));
    const best = gs.reduce((m, g) => (g.ratio < m.ratio ? g : m), gs[0]);
    return { ...best, polite: politeJa(x.o.natural) !== okPolite };
  };
  const cands = ALL_ME.filter((x) => x.talk !== talk.id && !rideOnly(x.talk, talk) && !similar(q, x.q) && !x.o.words.some((w) => okKana.has(w.key)))
    .map((x) => {
      const g = gapTo(x);
      const tier = sceneTier(talk.id, x.talk, anywhereLine(x.q));
      return { x, g, tier, score: 3 * Math.max(...okGrams.map((gr) => jac(gr, bigrams(x.o.natural.ko)))) - g.ratio + rnd() * 0.6 };
    })
    .sort((p, r) => Math.min(p.tier, 1) - Math.min(r.tier, 1) || r.score - p.score);
  const offs = [];
  // 틀린 보기가 정답(이나 다른 보기)과 거의 같은 말이면 안 돼요: "아리가또- 고자이마스" ↔ "다이죠-부데스, 아리가또- 고자이마스"
  const shown = [...ok, ...nearOpts].map((y) => y.ko);
  const tooClose = (ko) => shown.some((y) => nearSame(y, ko));
  // 헷갈리는 건 "소리"여야지 "뜻"이면 안 돼요. 뜻에 정답과 같은 말이 들어 있으면 사실 맞는 대답일 수 있어서 빼요
  // ("교토에 가요" 정답 옆에 "가마쿠라에 가요", "다음엔 가족이랑 올게요" 옆에 "다음엔 겨울에 올게요")
  const okStems = new Set(options.flatMap((o) => meanStems(o.natural.mean)));
  const banned = new Set(NOT_WRONG[talk.id + ':' + idx] || []);
  const meansRight = (mean) => banned.has(mean) || ANY_OK.has(mean) || meanStems(mean).some((w) => okStems.has(w));
  const alsoOk = new Set(ALSO_OK[talk.id + ':' + idx] || []);
  const offKind = (mean) => (alsoOk.has(mean) ? 'also' : 'off');
  // 같은 대화의 다른 질문에 하는 대답을 먼저 둘까지 (시안 18 B, concept 11-129): "며칠 있어요?"에 "오사카예요 · 처음이에요".
  // 문맥은 맞아서 찍기 어렵고, 질문을 알아들으면 바로 보여요. "네 · 아니요"로 시작하는 말은 어디에나 맞을 수 있어서 빼요
  // 무엇 · 어디 · 며칠처럼 정보를 묻는 질문끼리만 (인사 · 맞장구 · 헤어질 때 대답은 서로 바꿔 써도 맞아서 안 써요)
  const own = !WH_ASK.test(q?.mean || '') ? [] : shuffle(ALL_ME.filter((x) => x.talk === talk.id && x.j !== idx && x.q && WH_ASK.test(x.q.mean || '') && !(PREF_ASK.test(q.mean) && PREF_ASK.test(x.q.mean)) && !similar(q, x.q) && !SOFT_START.test(x.o.natural.ko) && !SOFT_MEAN.test(x.o.natural.mean)
    && !x.o.words.some((w) => okKana.has(w.key))), rnd);
  for (const x of own) {
    if (offs.length >= 2) break;
    if (used.has(x.o.natural.ko) || tooClose(x.o.natural.ko) || meansRight(x.o.natural.mean)) continue;
    shown.push(x.o.natural.ko);
    used.add(x.o.natural.ko);
    offs.push({ kind: offKind(x.o.natural.mean), ja: x.o.natural.ja, ko: x.o.natural.ko, mean: x.o.natural.mean, own: true });
  }
  for (const [cap, level] of PICK_ORDER) {
    if (offs.length >= 4) break;
    for (const { x, g, tier } of cands) {
      if (offs.length >= 4) break;
      if (tier > cap || !fits(g, level) || used.has(x.o.natural.ko) || tooClose(x.o.natural.ko) || meansRight(x.o.natural.mean)) continue;
      shown.push(x.o.natural.ko);
      used.add(x.o.natural.ko);
      offs.push({ kind: offKind(x.o.natural.mean), ja: x.o.natural.ja, ko: x.o.natural.ko, mean: x.o.natural.mean });
    }
  }
  const spares = [];
  for (const { x, g, tier } of cands) {
    if (spares.length >= 8) break;
    if (tier > 2 || !fits(g, 1) || used.has(x.o.natural.ko) || tooClose(x.o.natural.ko) || meansRight(x.o.natural.mean)) continue;
    used.add(x.o.natural.ko);
    shown.push(x.o.natural.ko);
    spares.push({ kind: offKind(x.o.natural.mean), ja: x.o.natural.ja, ko: x.o.natural.ko, mean: x.o.natural.mean, keys: x.o.words.map((w) => w.key) });
  }
  const picked = [...ok, ...nearOpts.slice(0, Math.max(0, 4 - ok.length))];
  return { choose: shuffle([...picked, ...offs].slice(0, Math.max(5, picked.length + 1)), rnd), spares };
}

/** 먼저 말 걸기 첫마디 (concept 11-92): 틀린 보기는 대사에 적어 둔 "장면에 안 맞는 말"(off)만 써요 */
function openerSets(talk, options, off, key = '') {
  const rnd = seeded('open:' + talk.id + key);
  const ok = options.map((o, i) => ({ kind: 'ok', option: i, ja: o.natural.ja, ko: o.natural.ko, mean: o.natural.mean }));
  const offs = off.map((x) => ({ kind: 'off', ja: x.ja, ko: x.ko, mean: x.mean, ...(x.jko ? { jko: x.jko } : {}) }));
  return { choose: shuffle([...ok, ...offs].slice(0, 5), rnd), spares: [] };
}

/** 내가 물어보는 대화 (concept 11-150): 틀린 보기는 같은 사람에게 물을 다른 질문 셋 + 장면에 안 맞는 말 하나 */
function askSets(talk, idx, options, off) {
  const ok = options.map((o, i) => ({ kind: 'ok', option: i, ja: o.natural.ja, ko: o.natural.ko, mean: o.natural.mean }));
  const asks = talk.turns.flatMap((x, j) => (x.me && j !== idx ? [x.me[0].natural] : []));
  const offs = [...asks, ...(off || [])].map((x) => ({ kind: 'off', ja: x.ja, ko: x.ko, mean: x.mean }));
  return { choose: shuffle([...ok, ...offs].slice(0, 5), seeded('ask:' + talk.id + ':' + idx)), spares: [] };
}

/** 내가 물어본 말의 대답 (concept 11-150): 질문만 알고는 못 찍게, 같은 질문에 나올 법한 틀린 뜻 둘(miss) + 이 사람의 다른 대답 둘 */
function askMeanings(talk, idx, line, mean, key) {
  const rnd = seeded('askm:' + talk.id + ':' + idx + ':' + key);
  const rest = shuffle(talk.turns.flatMap((x, j) => (x.them && j !== idx ? [x.them.mean] : [])), rnd).slice(0, 2);
  return { meanings: shuffle([mean, ...line.miss, ...rest], rnd), spareMeanings: [] };
}

/** 추천해 줄 때 대화의 쪽지 차례 (concept 11-153): 틀린 뜻은 같은 칸(무엇 · 어디 · 언제)에 들어갈 다른 말 넷(others) */
function memoMeanings(talk, idx, line, mean, key) {
  return { meanings: shuffle([mean, ...line.others.map((o) => o[2])], seeded('memo:' + talk.id + ':' + idx + ':' + key)), spareMeanings: [] };
}

/**
 * 보기(틀린 뜻 · 틀린 대답)는 그 차례를 처음 쓸 때 만들어요 (대화 59개를 앱을 열 때마다 다 만들면 휴대폰이 몇 초 멈춰요).
 * 차례마다 씨앗(seeded)이 따로라서 언제 만들어도 같은 보기가 나와요
 */
function lazy(obj, keys, make) {
  let done = null;
  const get = () => (done = done || make());
  for (const k of keys) {
    Object.defineProperty(obj, k, {
      enumerable: true,
      configurable: true,
      get() {
        const v = get()[k];
        Object.defineProperty(obj, k, { value: v, enumerable: true, writable: true, configurable: true });
        return v;
      },
      set(v) {
        Object.defineProperty(obj, k, { value: v, enumerable: true, writable: true, configurable: true });
      },
    });
  }
  return obj;
}

/** 오사카 말로 쓴 줄의 도쿄 말 { ja, ko } (variant 0 = 기본, 1~ = alt) */
function stdOf(id, idx, variant) {
  const v = KANSAI_STD[id + ':' + idx + (variant ? ':a' + variant : '')];
  return v ? { ja: v[0], ko: v[1] } : null;
}

function buildTalk(t) {
  const level = LEVEL_OF[t.id] || 1;
  const steps = [];
  t.turns.forEach((turn, idx) => {
    if (turn.them) {
      const line = turn.them;
      steps.push({
        type: 'them', idx, line, when: turn.when || null,
        who: turn.who === 2 ? 2 : 1, // 두 사람 대화 (concept 11-136): 2 = 두 번째 사람(partner2)이 한 말
        // 다른 말투가 자기 뜻을 가지면 뜻 보기도 따로 만들어요 (concept 11-31)
        alts: (line.alt || []).map((a, k) => {
          const std = stdOf(t.id, idx, k + 1);
          const b = std ? { ...a, std } : a;
          return a.ownMean ? lazy({ ...b }, ['meanings', 'spareMeanings'], () => (t.asks ? askMeanings(t, idx, line, a.mean, 'a' + k) : line.others ? memoMeanings(t, idx, line, a.mean, 'a' + k) : meaningSets(t, idx, { ...line, ja: a.ja, ko: a.ko, mean: a.mean, keys: a.keys }, [line.mean, ...(line.alt || []).map((c) => c.mean)]))) : b;
        }),
        // 말이 엇갈린 차례 (concept 11-151): 뜻 대신 "상대가 나를 어떻게 알까요?"를 물어요. 뜻 보기(meanings)는 고치기 · 연습이 그대로 써요
        ...(line.mis ? { mis: { q: line.mis.q, a: line.mis.a, opts: shuffle([line.mis.a, ...line.mis.no], seeded('mis:' + t.id + ':' + idx)) } } : {}),
        ...(turn.memo ? { memo: turn.memo } : {}), // 추천해 줄 때 (concept 11-153): 알아들으면 쪽지 한 칸 { slot, text, ko, note }
        ...(line.kr ? { kr: true } : {}), // 일본어 단어를 한국말로 묻는 줄: 뜻 맞히기 없이 바로 내 차례 (concept 11-161)
        ...(line.hush ? { hush: true } : {}), // 소곤소곤 하는 비밀 (concept 11-162): 작은 소리 + 점선 말풍선
        casual: isCasual(line.ja),
        keys: line.keys,
        // 오사카 말 (concept 11-94): 원래 오사카 말이면 도쿄 말(std), 보통 대화면 오사카 말 버전(kansai)
        std: stdOf(t.id, idx, 0),
        kansai: KANSAI_LINES[t.id + ':' + idx] || null,
        hakata: HAKATA_LINES[t.id + ':' + idx] || null, // 하카타 말 · 홋카이도 말 (concept 11-139)
        hokkaido: HOKKAIDO_LINES[t.id + ':' + idx] || null,
        okinawa: OKINAWA_LINES[t.id + ':' + idx] || null, // 오키나와 말 (concept 11-140)
      });
      // 다른 말투의 뜻("자, 카레예요" ↔ "자, 드세요")도 원래 말의 틀린 보기로 쓰지 않아요
      lazy(steps[steps.length - 1], ['meanings', 'spareMeanings'], () => (t.asks ? askMeanings(t, idx, line, line.mean, '') : line.others ? memoMeanings(t, idx, line, line.mean, '') : meaningSets(t, idx, line, (line.alt || []).filter((a) => a.ownMean).map((a) => a.mean), false)));
    } else if (turn.me) {
      const near = (NEAR[t.id + ':' + idx] || []).map((n) => ({ ...n, words: n.words.map(word), fix: n.fix.map(word) }));
      const yes = YES[t.id + ':' + idx];
      const options = yes == null ? turn.me : turn.me.map((o, i) => (i === yes ? { ...o, words: [...o.words, word(YES_WORD)] } : o));
      const opener = !!t.opener && (idx === 0 || !!t.asks); // 먼저 말 걸기: 첫 차례가 내 차례 (concept 11-92). 내가 물어보는 대화는 내 차례 모두 (concept 11-150)
      steps.push({
        type: 'me', idx, options, near, yes: yes != null, when: turn.when || null, opener,
        ...(turn.feel ? { feel: turn.feel } : {}), // 좋은 일 'good' · 속상한 일 'bad'을 듣고 한마디 받아 주는 차례 (concept 11-152)
        ...(turn.fixup ? { fixup: turn.fixup } : {}), // 상대가 잘못 안 것을 한마디로 바로잡는 차례 (concept 11-151)
        ...(turn.joke ? { joke: turn.joke } : {}), // 농담을 받아치는 차례 (concept 11-157): { real 진짜인지, truth 실은 }
        ...(turn.pick ? { pick: turn.pick } : {}), // 둘 중 하나를 골라 주는 차례 1 · 2 · 3 (concept 11-158)
        ...(turn.why ? { why: true } : {}), // 왜 골랐는지 한마디
        ...(turn.kr ? { kr: turn.kr } : {}), // 묻는 일본어 단어를 알아듣고 한국말을 알려 주는 차례 1 · 2 · 3 (concept 11-161)
        ...(turn.keep ? { keep: true } : {}), // 무슨 얘기냐고 물을 때 비밀을 지키는 차례 (concept 11-162): 맞는 말이 둘 다 보여요
        ...(turn.old ? { old: turn.old } : {}), // 옛날 얘기를 듣고 들은 단어를 되받는 차례 1 · 2 · 3 (concept 11-160)
        ...(turn.lost ? { lost: turn.lost } : {}), // 상대가 못 떠올린 말을 찾아 주는 차례 1 · 2 · 3 (concept 11-159)
        ...(turn.guess ? { guess: turn.guess } : {}), // 힌트를 듣고 다시 부르는 차례 (concept 11-156)
        mine: opener || !!turn.mine || !!turn.guess, // 알아듣기 판에서도 내가 고르는 차례: 첫마디 · 뒤에서 다시 나오는 대답 (concept 11-149)
        hintWords: options.flatMap((o) => o.words.slice(0, 1)),
      });
      lazy(steps[steps.length - 1], ['choose', 'spares'], () => (turn.guess ? openerSets(t, options, [], ':g') : t.asks ? askSets(t, idx, options, turn.off) : (opener || turn.fixup || turn.feel || turn.joke || t.picks || turn.lost || turn.old || t.krs || t.secs) && turn.off ? openerSets(t, options, turn.off, opener ? '' : ':' + idx) : chooseSets(t, idx, options, near, [...t.turns.slice(0, idx)].reverse().find((y) => y.them)?.them)));
    }
  });
  return { ...t, level, steps, casualTalk: !t.polite };
}

export const GAME_TALKS = TALKS.map(buildTalk);
export const talkById = (id) => GAME_TALKS.find((t) => t.id === id) || null;
export const talksAtLevel = (lv) => GAME_TALKS.filter((t) => t.level === lv);

/** 대화의 모든 핵심 단어 (상대 말 + 내 대답) */
export function talkWords(talk) {
  const map = new Map();
  for (const s of talk.steps) {
    const list = s.type === 'them' ? [...s.keys, ...s.alts.flatMap((a) => a.keys)] : s.options.flatMap((o) => o.words);
    for (const w of list) if (!map.has(w.key)) map.set(w.key, w);
  }
  return [...map.values()];
}

/**
 * 바로 쓰기 (concept 11-71): 대화의 "내 대답" 문장 모음. key = 대화id:차례:대답 번호 (서버 phrase_star와 같게)
 * 같은 일본어는 한 번만
 */
export function talkPhrases(talk) {
  const seen = new Set();
  const out = [];
  for (const s of talk.steps) {
    if (s.type !== 'me' || s.guess || s.kr) continue; // 알려 준 한국말 · 부르기("일흔?")는 바로 쓰기 문장이 아니에요
    s.options.forEach((o, i) => {
      if (seen.has(o.natural.ja)) return;
      seen.add(o.natural.ja);
      out.push({ key: `${talk.id}:${s.idx}:${i}`, talkId: talk.id, place: talk.place, turn: s.idx, ...o.natural });
    });
  }
  return out;
}
/** key로 문장 하나 (대사가 바뀌어 없어졌으면 null) */
export function phraseByKey(key) {
  const [id, turn, i] = String(key).split(':');
  const t = talkById(id);
  const s = t?.steps[Number(turn)];
  const o = s?.type === 'me' && !s.kr ? s.options[Number(i)] : null;
  return o ? { key, talkId: id, place: t.place, turn: Number(turn), ...o.natural } : null;
}

/** 조사처럼 혼자서는 뜻이 약한 단어는 복습 단어로 쓰지 않아요 (대화 중 힌트로는 그대로 써요) */
const NOT_REVIEW = new Set(['から', 'まで', 'で', 'に', 'は', 'が', 'を', 'の', 'と', 'も', 'へ', 'ね', 'よ', 'か']);
export const isReviewWord = (w) => !NOT_REVIEW.has(w.say);

/** 복습용 단어 뜻 보기 (정답 + 뜻이 비슷하지 않은 다른 단어 뜻 4개) */
const ALL_WORDS = (() => {
  const map = new Map();
  for (const t of GAME_TALKS) for (const w of talkWords(t)) if (isReviewWord(w) && !map.has(w.mean)) map.set(w.mean, w);
  return [...map.values()];
})();
export function wordChoices(w, salt = '') {
  const rnd = seeded('w:' + w.key + salt);
  // 숫자 귀에서 놓친 숫자 단어는 같은 종류 숫자끼리 (concept 11-93)
  if (String(w.key).startsWith('num:')) return numWordChoices(w, rnd);
  // 한 말 두 뜻에서 놓친 말은 다른 뜻을 꼭 섞어요 (concept 11-147)
  if (String(w.key).startsWith('two:') && twoScene(w.key)) return twoWordChoices(w, rnd);
  // 소리가 비슷한 단어(첫 글자·두 글자 겹침)부터 틀린 보기로. 뜻이 같은 단어는 빼요
  const g = bigrams(w.ko);
  // 한쪽 뜻이 다른 쪽을 품으면("돌아가다" ⊂ "돌아가 버리다", "좋았다" ⊂ "기분 좋았다") 문법 차이라 빼요. 있다/없다처럼 뜻이 뒤집히는 건 남겨요
  const plain = (m) => String(m).replace(/\s*\(.*\)/, '').replace(/[^가-힣0-9]/g, '');
  const grammarOnly = (a, b) => {
    const x = plain(a), y = plain(b);
    if (!x || !y || x === y) return x === y;
    const [sm, bg] = x.length <= y.length ? [x, y] : [y, x];
    const stem = sm.replace(/(다|요|어요|아요)$/, '');
    return bg.includes(stem) && stem.length >= 2 && !/(없|안|못|더)/.test(bg.replace(stem, ''));
  };
  const cands = ALL_WORDS.filter((x) => x.mean !== w.mean && x.key !== w.key && !similar({ mean: w.mean }, { mean: x.mean }) && !grammarOnly(w.mean, x.mean))
    .map((x) => {
      // 뜻 모양: 움직임·상태 말(…다, …요, …해)끼리, 이름 말끼리. 길이도 비슷하게
      const verbish = (m) => /(다|요|해|어|아|워|와|지|자)(\s*\(.*\))?$/.test(m);
      const sameKind = verbish(w.mean) === verbish(x.mean);
      const lenGap = Math.abs(w.mean.length - x.mean.length);
      return { x, score: (x.ko[0] === w.ko[0] ? 2 : 0) + 3 * jac(g, bigrams(x.ko)) + (sameKind ? 3 : -3) - lenGap * 0.4 + rnd() * 1.2 };
    })
    .sort((p, q) => q.score - p.score);
  const picked = [];
  for (const { x } of cands) {
    if (picked.length >= 4) break;
    if (picked.some((p) => similar({ mean: p.mean }, { mean: x.mean }))) continue;
    picked.push(x);
  }
  return shuffle([w.mean, ...picked.map((x) => x.mean)], rnd);
}

export function dailyCognate(d = new Date()) {
  const day = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5);
  return COGNATES[day % COGNATES.length];
}

/**
 * 맞는 대답은 Lv1~2 둘, Lv3부터 하나만 보기에 (시안 18 B, concept 11-129). 판마다 다른 걸로 돌아가요.
 * 빠진 자리는 틀린 보기 예비(spares)로 채워서 늘 다섯 개. 예비가 없으면 그대로 둬요
 */
export function trimOk(step, level, rnd = Math.random) {
  if (!step || step.type !== 'me' || step.opener || step.guess) return step;
  // 같이 가자고 할 때(concept 11-143)는 가겠다 · 거절이 늘 둘 다 보여요
  const keep = level >= 3 && !step.options?.some((o) => o.go === 'no') ? 1 : 2;
  const oks = step.choose.filter((c) => c.kind === 'ok');
  if (oks.length <= keep) return step;
  const spares = (step.spares || []).filter((x) => !step.choose.some((c) => c.ko === x.ko));
  // 두 사람이 차례로 맞받는 대답(react2, concept 11-136)은 늘 남겨요
  const two = (c) => (step.options?.[c.option]?.react2 ? 0 : 1);
  const drop = shuffle(oks, rnd).sort((a, b) => two(a) - two(b)).slice(keep).slice(0, spares.length);
  if (!drop.length) return step;
  let k = 0;
  const out = step.choose.map((c) => (drop.includes(c) ? spares[k++] : c));
  return { ...step, choose: out, spares: spares.slice(k) };
}

/**
 * 내가 놓친 단어 섞기 (concept 11-23): 틀린 보기 하나를 "내가 놓친 단어가 들어간 말"로 바꿔요.
 * 정답·어긋난 대답은 그대로. 놓친 단어가 없거나 바꿀 말이 없으면 그대로 둬요
 */
export function mixMissed(step, missedKeys) {
  if (!step || !missedKeys?.size) return step;
  if (step.type === 'them') {
    const sp = (step.spareMeanings || []).find((x) => x.keys.some((k) => missedKeys.has(k)) && !step.meanings.includes(x.mean));
    if (!sp) return step;
    const out = [...step.meanings];
    const i = out.findIndex((m) => m !== step.line.mean);
    out[i] = sp.mean;
    return { ...step, meanings: out, mixed: sp.keys.find((k) => missedKeys.has(k)) };
  }
  const sp = (step.spares || []).find((x) => x.keys.some((k) => missedKeys.has(k)) && !step.choose.some((c) => c.ko === x.ko));
  if (!sp) return step;
  const out = [...step.choose];
  const i = out.findIndex((c) => c.kind === 'off');
  if (i < 0) return step;
  out[i] = sp;
  return { ...step, choose: out, mixed: sp.keys.find((k) => missedKeys.has(k)) };
}
