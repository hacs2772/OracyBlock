// 시끄러운 곳에서 알아듣기 (concept 11-90): 대화하는 동안 그 장소의 주변 소리를 작게 깔아 줘요
// 소리는 파일 없이 브라우저가 만들어요 (lib/noiseAudio.js). 여기는 장소 → 소리 종류만 정해요 (웹·앱 같이 씀)

/** 소리 종류: 이름(창에 보여 줄 말) */
export const NOISE_KIND = {
  shop: { name: '가게', sounds: '가게 웅성거림 · 잔 부딪치는 소리' },
  crowd: { name: '사람 많은 곳', sounds: '사람들 웅성거림 · 발소리' },
  station: { name: '역', sounds: '열차 소리 · 안내 소리' },
  engine: { name: '타는 것', sounds: '엔진 소리 · 바람' },
  rain: { name: '비', sounds: '빗소리 · 처마 물방울' },
  outdoor: { name: '바깥', sounds: '바람 · 새소리' },
  water: { name: '물가', sounds: '물소리 · 파도' },
  room: { name: '실내', sounds: '조용한 방 · 멀리 사람 소리' },
  phone: { name: '전화', sounds: '전화선 지직거림' }, // concept 11-141
};

const OF = {
  shop: ['hsbar', 'hsfish', 'krkushi', 'krsake', 'krpan', 'odkissa', 'lwyatai', 'lwgift', 'pkhat', 'pktoy', 'pkcard', 'pktie', 'jkbar', 'gsage', 'gsclock', 'hwunagi', 'hwmonja', 'rcsoba', 'chbar', 'chcat', 'mxbar', 'mxpan', 'qskimono', 'qsmise', 'socoffee', 'sokasa', 'phinu', 'phsakana', 'sqcafe', 'sqpub', 'mtkissa', 'fvbag', 'fvshelf', 'ramenfufu', 'izakayaduo', 'kankoku', 'yakiniku', 'hiyaoroshi', 'yoiotoshi', 'toshikoshi', 'izakaya', 'izakaya2', 'izakaya3', 'bar', 'bar2', 'ramen', 'nomikai', 'sushi', 'okonomiyaki', 'kushikatsu', 'yatai', 'birthday', 'cafe', 'udon', 'karaoke', 'sakagura', 'konbini', 'drugstore', 'omiyage', 'yukata', 'umeshu', 'shinmai', 'tonari', 'kashiwamochi', 'hahanohi', 'jingisukan', 'motsunabe', 'okisoba', 'minyo', 'karaoke2', 'gonijikai'],
  crowd: ['jktako', 'gsfish', 'hwkingyo', 'takoline', 'mttako', 'kpop', 'nashi', 'xmasmarket', 'xmascake', 'joya', 'festival', 'hanabi', 'baseball', 'themepark', 'hatsumode', 'osaka', 'flea', 'asaichi', 'yuki', 'illumi', 'dashi', 'fukubukuro', 'kakigori', 'arcade', 'photo', 'shrine', 'nara', 'aquarium', 'ekiben', 'kuri', 'yakiimo', 'tsukimi', 'shichigosan', 'matsutake', 'ropeway', 'yozakura', 'lost', 'gyouretsu', 'yukimatsuri', 'setsubun', 'valentine', 'whiteday', 'sotsugyo', 'sanja', 'otaru', 'dazaifu', 'michi', 'makishi', 'panda', 'kidaqua', 'kidfish'],
  station: ['krbus', 'oddensha', 'gstrain', 'rckoro', 'chbus', 'mxtrain', 'qsshami', 'soseat', 'sofoot', 'longride1', 'longride2', 'longride3', 'phyuki', 'sqtrain', 'rltrain', 'shinkansenfufu', 'taifu', 'platform', 'train', 'shinkansen', 'shinkansen2', 'seaside', 'gate', 'busstop', 'snowbus', 'elevator', 'bento', 'kafun', 'gwjiyuseki', 'madoguchi', 'koban', 'nyukoku', 'baggage', 'zeikan', 'charge', 'airbus', 'kidtrain', 'goshuden', 'fvseat', 'fvroad'],
  engine: ['hstrain', 'rckawa', 'mxtaxi', 'kdrama', 'plane', 'taxi', 'highway', 'ferry', 'skilift', 'planework', 'kakueki', 'jktaxi'],
  rain: ['hwtsuru', 'kasa', 'rain', 'ajisai', 'taue'],
  outdoor: ['odsento', 'lwpark', 'lwbus', 'pkdog', 'jkcamp', 'gskid', 'qsphoto', 'rltemple', 'sakuranbo', 'park', 'mtpark', 'park2', 'summit', 'hanami', 'sakura', 'momiji', 'cosmos', 'himawari', 'nemophila', 'kodo', 'takenoko', 'shincha', 'budou', 'ichigo', 'tenbo', 'guesthouse3', 'koinobori', 'fuji', 'skirental', 'askphoto', 'inu', 'bashotori', 'lavender', 'seichi', 'kidpark', 'gophoto', 'gomatsuri', 'fvcar'],
  phone: ['telgh', 'telfront', 'telyoyaku', 'telwasure', 'teltaxi'],
  water: ['rcdai', 'rcjinja', 'rlsento', 'onsen', 'onsen2', 'ashiyu', 'beach', 'sauna', 'hotaru', 'somen', 'boat', 'shiohigari', 'sento', 'minato', 'snorkel', 'jksento'],
};
const KIND_OF = {};
for (const [k, ids] of Object.entries(OF)) for (const id of ids) KIND_OF[id] = k;

/** 대화 id → 소리 종류 (정하지 않은 곳은 조용한 방) */
export const noiseKind = (talkId) => KIND_OF[talkId] || 'room';

/** 0 끄기 · 1 조금 · 2 많이 */
export const NOISE_LEVELS = [
  [0, '끄기'],
  [1, '조금'],
  [2, '많이'],
];
export const noiseLevel = (v) => (v === 1 || v === 2 ? v : 0);

/** 다시 만난 대화부터 "조금"을 권해요 (처음 만남은 끄기) */
export const noiseRec = (again) => (again > 0 ? 1 : 0);

/** 시끄러운 곳에서 비뚤지 않게 끝낸 장소들 (작품 표시) */
export function noisyDone(plays) {
  const s = new Set();
  for (const p of plays || []) if (p.noise > 0 && !p.crooked) s.add(p.talkId);
  return s;
}
