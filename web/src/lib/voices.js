// 얼굴마다 목소리 (concept 11-123): 할머니는 느리고 높게, 기사님은 낮고 빠르게. 여러 목소리에 귀를 익혀요
// 휴대폰 안의 목소리 기능(높이 · 빠르기)만 써요 (0원). 일본어 목소리가 남녀 둘 다 있으면 나눠요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

/** 얼굴 → { pitch: 높이(1 보통), rate: 빠르기(곱하기), sex: 'f' | 'm' } */
export const FACE_VOICE = {
  grandma: { pitch: 1.25, rate: 0.82, sex: 'f' },
  grandpa: { pitch: 0.78, rate: 0.84, sex: 'm' },
  driver: { pitch: 0.75, rate: 1.12, sex: 'm' },
  clerk: { pitch: 1.15, rate: 1.12, sex: 'm' },
  staff: { pitch: 1.22, rate: 1.1, sex: 'f' },
  chef: { pitch: 0.82, rate: 1.1, sex: 'm' },
  master: { pitch: 0.8, rate: 0.92, sex: 'm' },
  host: { pitch: 0.9, rate: 0.95, sex: 'm' },
  office: { pitch: 0.9, rate: 1.03, sex: 'm' },
  office2: { pitch: 0.95, rate: 1.05, sex: 'm' },
  youngM: { pitch: 1.0, rate: 1.08, sex: 'm' },
  youngW: { pitch: 1.1, rate: 1.0, sex: 'f' },
  youngW2: { pitch: 1.15, rate: 1.05, sex: 'f' },
  bob: { pitch: 1.05, rate: 0.98, sex: 'f' },
  student: { pitch: 1.18, rate: 1.08, sex: 'f' },
  auntie: { pitch: 1.12, rate: 1.1, sex: 'f' },
  auntie2: { pitch: 1.08, rate: 1.04, sex: 'f' },
  auntie3: { pitch: 1.02, rate: 0.95, sex: 'f' },
  // 아이 (concept 11-142): 아주 높고 조금 빠르게
  kidG: { pitch: 1.5, rate: 1.12, sex: 'f' },
  kidB: { pitch: 1.45, rate: 1.15, sex: 'f' },
  kidG2: { pitch: 1.5, rate: 1.1, sex: 'f' },
};
const PLAIN = { pitch: 1, rate: 1, sex: '' };

/** 내 정보 · 시작 창에서 미리 들어 보기: [얼굴, 이름, 들려줄 말] */
export const VOICE_SAMPLES = [
  ['grandma', '할머니', 'あらまあ、韓国から？遠いところをようこそ'],
  ['driver', '기사님', 'はい、どちらまで行きましょうか'],
  ['staff', '점원', 'いらっしゃいませ。袋はご利用ですか'],
  ['youngW', '또래', 'え、旅行？いいなあ、どこ行くの？'],
];

/**
 * 이 얼굴의 목소리. mode: 'face'(얼굴마다) | 'one'(한 목소리). 한 목소리면 늘 보통
 * 반환: { pitch, rate, sex } (sex가 ''이면 남녀를 안 가려요)
 */
export function faceVoice(face, mode = 'face') {
  if (mode === 'one' || !face) return PLAIN;
  return FACE_VOICE[face] || PLAIN;
}

/** 목소리 이름으로 남녀 짐작 (모르면 ''). 휴대폰 · 브라우저에 흔한 일본어 목소리 */
const MALE = /otoya|hattori|ichiro|keita|takumi|daichi|naoki|shota|male|男/i;
const FEMALE = /kyoko|o-?ren|nanami|haruka|ayumi|sayaka|mizuki|aoi|mayu|shiori|female|女/i;
export function voiceSex(name) {
  const n = String(name || '');
  if (MALE.test(n)) return 'm';
  if (FEMALE.test(n)) return 'f';
  if (/google/i.test(n)) return 'f'; // 구글 일본어 기본 목소리는 여자 목소리
  return '';
}

/** "높고 느린 목소리"처럼 한 줄로 (시작 창에서 보여 줘요) */
export function voiceDesc(face) {
  const v = FACE_VOICE[face];
  if (!v) return '보통 목소리';
  const p = v.pitch >= 1.12 ? '높고' : v.pitch <= 0.85 ? '낮고' : '';
  const r = v.rate <= 0.88 ? '느린' : v.rate >= 1.08 ? '빠른' : '';
  if (!p && !r) return '보통 목소리';
  if (!r) return `${p.replace('고', '은')} 목소리`;
  return `${p ? p + ' ' : ''}${r} 목소리`;
}
