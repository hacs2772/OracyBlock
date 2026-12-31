// 대화 상대·나의 동그란 얼굴 (말풍선 옆). 단순한 선 그림으로 직접 그렸어요
// 대화마다 얼굴: FACE_OF (없으면 기본). 새 대화를 만들면 여기에 이어서 적어요

const N = '#24324A';
const SKIN = '#F6D2B4';

/** hair: 머리 모양, hc: 머리색, glasses, beard(콧수염), cap, bg: 동그라미 배경 */
const FACES = {
  auntie: { hair: 'curly', hc: '#7A4B35', bg: '#FFE1DB' },
  auntie2: { hair: 'curly', hc: '#3B2E2A', bg: '#FFF3D6', glasses: true },
  youngW: { hair: 'long', hc: '#2E2A33', bg: '#DDF3EF' },
  youngW2: { hair: 'pony', hc: '#5A3B2B', bg: '#FFF3D6' },
  bob: { hair: 'bob', hc: '#2E2A33', bg: '#FFE1DB' },
  youngM: { hair: 'short', hc: '#2E2A33', bg: '#DDF3EF' },
  office: { hair: 'side', hc: '#2E2A33', bg: '#E4EEF8', glasses: true },
  office2: { hair: 'side', hc: '#4A3426', bg: '#E4EEF8' },
  grandma: { hair: 'bun', hc: '#C9C4BC', bg: '#FFF3D6' },
  grandpa: { hair: 'bald', hc: '#FFFFFF', bg: '#E4EEF8', glasses: true, beard: true },
  master: { hair: 'slick', hc: '#3B2E2A', bg: '#FFF3D6', beard: true },
  driver: { hair: 'short', hc: '#2E2A33', bg: '#E4EEF8', cap: true },
  host: { hair: 'towel', hc: '#5A5A5A', bg: '#DDF3EF' },
  clerk: { hair: 'short', hc: '#5A3B2B', bg: '#FFF3D6' },
  chef: { hair: 'towel', hc: '#2E2A33', bg: '#FFE1DB', beard: true },
  auntie3: { hair: 'bun', hc: '#4A3426', bg: '#DDF3EF', glasses: true },
  staff: { hair: 'pony', hc: '#2E2A33', bg: '#E4EEF8' },
  student: { hair: 'long', hc: '#5A3B2B', bg: '#FFE1DB' },
  // 아이 (concept 11-142): 얼굴이 작고 볼이 발그레
  kidG: { hair: 'twin', hc: '#2E2A33', bg: '#DDF3EF', kid: true },
  kidB: { hair: 'short', hc: '#2E2A33', bg: '#FFF3D6', kid: true, cap: true },
  kidG2: { hair: 'bob', hc: '#4A3426', bg: '#FFE1DB', kid: true },
  me: { hair: 'me', hc: N, bg: '#FFE1DB' },
};

export const FACE_OF = {
  plane: 'auntie', guesthouse: 'youngW', izakaya: 'office', onsen: 'grandma', shinkansen: 'youngM', park: 'grandpa',
  bar: 'master', taxi: 'driver', festival: 'auntie2', farewell: 'host',
  izakaya2: 'office', guesthouse2: 'youngW2', onsen2: 'grandpa', bar2: 'bob', shinkansen2: 'office2', park2: 'youngW',
  konbini: 'clerk', photo: 'youngM', ramen: 'chef', busstop: 'auntie3', hotel: 'staff', laundry: 'student',
  gate: 'office2', cafe: 'youngW2', hairsalon: 'bob', platform: 'office',
  izakaya3: 'youngM', karaoke: 'student', skilift: 'clerk', baseball: 'master', osaka: 'auntie', nomikai: 'office2', guesthouse3: 'youngW',
  drugstore: 'staff', sushi: 'chef', hanami: 'office2', lost: 'student', ryokan: 'auntie3', shrine: 'grandpa',
  okonomiyaki: 'youngM', omiyage: 'auntie2', arcade: 'clerk', ashiyu: 'master',
  highway: 'youngM', aquarium: 'office', sauna: 'host', ferry: 'grandma',
  rain: 'auntie3', catcafe: 'youngW2', summit: 'grandpa', ekiben: 'office',
  elevator: 'auntie2', train: 'youngW', kitchen: 'student', yatai: 'office2',
  tenbo: 'youngW2', hanabi: 'auntie', sado: 'auntie3', sakagura: 'master',
  nara: 'auntie2', udon: 'master', themepark: 'youngW', yukata: 'staff', beach: 'host', momiji: 'student', yuki: 'youngW2', hatsumode: 'auntie',
  xmasmarket: 'youngW2', xmascake: 'office2', toshikoshi: 'grandpa', joya: 'student', yoiotoshi: 'master',
  osechi: 'auntie3', yukimatsuri: 'youngW', setsubun: 'auntie', valentine: 'bob', umemi: 'grandpa',
  hinamatsuri: 'grandma', kafun: 'office2', whiteday: 'office', sotsugyo: 'student', bashotori: 'youngM',
  kashiwamochi: 'auntie3', hahanohi: 'youngW2', gwjiyuseki: 'office', sanja: 'master', shiohigari: 'youngM',
  lavender: 'youngW', otaru: 'staff', jingisukan: 'office2', dazaifu: 'grandma', motsunabe: 'auntie',
  kasa: 'clerk', sakuranbo: 'auntie2', taifu: 'staff', nashi: 'grandpa', hiyaoroshi: 'master',
  planework: 'office2', yuushoku: 'auntie3', sento: 'grandpa', kakueki: 'host', minato: 'chef',
  ramenfufu: 'chef', ryokanfufu: 'grandma', izakayaduo: 'office', shinkansenfufu: 'master', takoline: 'auntie2',
  kankoku: 'office2', kdrama: 'auntie3', kpop: 'student', hanguru: 'youngW', yakiniku: 'master',
  koban: 'office', madoguchi: 'clerk', kusuri: 'auntie2', hotelkey: 'youngM', michi: 'grandma', // 곤란할 때
  nyukoku: 'office2', baggage: 'auntie', zeikan: 'staff', charge: 'host', airbus: 'youngW2', // 일본에 내리자마자
  okisoba: 'auntie3', makishi: 'chef', snorkel: 'youngM', shisa: 'auntie2', minyo: 'master', // 오키나와
  karaoke2: 'student', panda: 'youngW', seichi: 'youngM', bijutsu: 'auntie2', record: 'master', // 좋아하는 것 이야기
  telgh: 'host', telfront: 'staff', telyoyaku: 'clerk', telwasure: 'office', teltaxi: 'office2', // 전화로 듣기 (얼굴 대신 전화 화면, 목소리는 이 얼굴로)
  kidpark: 'kidG', kidtrain: 'kidB', kidaqua: 'kidG2', kidinn: 'kidG', kidfish: 'kidB', // 아이가 말 걸 때
  goasa: 'youngW', gophoto: 'student', gonijikai: 'office', goshuden: 'auntie3', gomatsuri: 'master', // 같이 가자고 할 때
  fvseat: 'auntie', fvbag: 'student', fvshelf: 'grandma', fvroad: 'grandpa', fvcar: 'driver', // 부탁받을 때
  mtkissa: 'master', mtpark: 'grandpa', mttako: 'auntie2', mthair: 'bob', mtlaundry: 'student', // 또 만났네요
  rltatami: 'auntie3', rltemple: 'grandpa', rltrash: 'youngM', rlsento: 'grandma', rltrain: 'office2', // 살짝 알려 줄 때
  sqcafe: 'youngW', sqlift: 'auntie2', sqtrain: 'office', sqpub: 'master', sqryokan: 'office2', // 깜짝 놀랐을 때
  phinu: 'auntie', phmago: 'grandpa', phsakana: 'driver', phyuki: 'office2', phshinkon: 'master', // 휴대폰 사진 보여 줄 때
  qsphoto: 'grandpa', qstabi: 'youngM', qsshami: 'youngW', qskimono: 'youngW2', qsmise: 'master', // 내가 물어보는 대화
  hsryokan: 'staff', hsbar: 'office2', hsfish: 'chef', hstrain: 'grandma', hsroof: 'youngM', // 비밀 얘기를 들을 때 (concept 11-162)
  krkushi: 'auntie', krsake: 'office2', krbus: 'kidG', krryokan: 'staff', krpan: 'clerk', // 한국말 가르쳐 줄 때 (concept 11-161)
  odkissa: 'grandpa', odryokan: 'auntie3', oddensha: 'auntie', odsento: 'host', odkome: 'master', // 옛날 얘기를 들려줄 때 (concept 11-160)
  lwpark: 'grandma', lwyatai: 'host', lwbus: 'grandpa', lwguest: 'student', lwgift: 'auntie', // 말이 안 떠오를 때 (concept 11-159)
  pkhat: 'grandma', pktoy: 'grandpa', pkcard: 'student', pkdog: 'auntie', pktie: 'office', // 골라 달라고 할 때 (concept 11-158)
  jktako: 'host', jksento: 'grandpa', jktaxi: 'driver', jkbar: 'office2', jkcamp: 'youngW2', // 농담할 때 (concept 11-157)
  gsage: 'grandpa', gstrain: 'driver', gsclock: 'grandma', gsfish: 'auntie', gskid: 'kidG', // 맞혀 보라고 할 때 (concept 11-156)
  hwunagi: 'chef', hwmatcha: 'auntie3', hwmonja: 'office2', hwkingyo: 'host', hwtsuru: 'grandma', // 차례로 알려 줄 때 (concept 11-155)
  rckoro: 'grandma', rcdai: 'master', rcsoba: 'driver', rckawa: 'youngW2', rcjinja: 'grandpa', // 추천해 줄 때 (concept 11-153)
  chbar: 'office2', chpark: 'grandma', chlake: 'youngW', chbus: 'youngM', chcat: 'auntie2', // 기쁘거나 속상할 때 (concept 11-152)
  mxbar: 'office', mxtrain: 'grandma', mxpan: 'clerk', mxtaxi: 'driver', mxguest: 'youngW2', // 말이 엇갈렸을 때
  socoffee: 'auntie3', soseat: 'driver', sokasa: 'student', sofoot: 'grandma', sopurin: 'youngW', // 미안할 때
  longride1: 'office2', longride2: 'office2', longride3: 'office2', // 신칸센 긴 대화
  sakura: 'grandma', kakigori: 'youngW2', yakiimo: 'driver', ichigo: 'youngW', tsukimi: 'auntie3', asaichi: 'auntie', seaside: 'grandpa', illumi: 'youngM', kotatsu: 'grandma', kushikatsu: 'office',
  snowbus: 'auntie2', skirental: 'clerk', sansou: 'office2', flea: 'grandpa', birthday: 'youngW', shukubo: 'host', pottery: 'master', kodo: 'auntie3',
  nemophila: 'auntie2', boat: 'driver', koinobori: 'grandpa', yozakura: 'office', fuji: 'grandma', shincha: 'auntie', takenoko: 'master', taue: 'host',
  kuri: 'chef', cosmos: 'grandma', dashi: 'youngM', budou: 'auntie2', matsutake: 'master', himawari: 'youngW2', somen: 'student', hotaru: 'grandpa',
  shichigosan: 'grandpa', shinmai: 'auntie', ropeway: 'youngM', ajisai: 'auntie3', umeshu: 'auntie2', fukubukuro: 'student',
  bento: 'auntie2', askphoto: 'student', gyouretsu: 'office2', tonari: 'office', inu: 'grandma', kissa: 'master', // 내가 먼저 말 걸기
  archaru1: 'youngW2', archaru2: 'youngW2', archaru3: 'youngW2', arckiyo1: 'grandma', arckiyo2: 'grandma', arckiyo3: 'grandma', arcsato1: 'master', arcsato2: 'master', arcsato3: 'master', // 사흘 동안 같은 사람
};

function hairBack(f) {
  if (f.hair === 'long') return <path d="M9 22c0-10 6-15 13-15s13 5 13 15v14H9z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />;
  if (f.hair === 'bob') return <path d="M9 22c0-10 6-15 13-15s13 5 13 15v7H9z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />;
  if (f.hair === 'bun') return <circle cx="22" cy="6.5" r="5" fill={f.hc} stroke={N} strokeWidth="1.8" />;
  if (f.hair === 'twin') return <><circle cx="8.5" cy="19" r="4.2" fill={f.hc} stroke={N} strokeWidth="1.6" /><circle cx="35.5" cy="19" r="4.2" fill={f.hc} stroke={N} strokeWidth="1.6" /></>;
  if (f.hair === 'pony') return <path d="M31 14c6 2 7 10 4 16" fill="none" stroke={f.hc} strokeWidth="5" strokeLinecap="round" />;
  return null;
}

function hairFront(f) {
  switch (f.hair) {
    case 'curly':
      return <path d="M10 20c-2-7 3-12 7-11c2-4 8-4 10 0c4-1 8 4 7 11c-3-2-5-4-6-6c-2 3-7 4-12 2c-2 2-4 3-6 4z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />;
    case 'long':
    case 'twin':
    case 'bob':
    case 'pony':
      return <path d="M10 21c0-8 5-13 12-13s12 5 12 13c-5-1-9-4-11-8c-2 4-7 7-13 8z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />;
    case 'short':
      return <path d="M10 19c0-7 5-11 12-11s12 4 12 11c-4 0-8-2-10-4c-3 2-8 4-14 4z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />;
    case 'side':
      return <path d="M10 20c0-8 5-12 12-12s12 4 12 12c-6 0-11-3-13-7c-1 3-6 6-11 7z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />;
    case 'slick':
      return <path d="M10 18c1-6 6-10 12-10s11 4 12 10c-7-3-17-3-24 0z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />;
    case 'bun':
      return <path d="M10 20c0-7 5-11 12-11s12 4 12 11c-4-3-8-5-12-5s-8 2-12 5z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />;
    case 'bald':
      return (
        <>
          <path d="M8.5 23c-1-4 1-7 4-7l.5 7z" fill={f.hc} stroke={N} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M35.5 23c1-4-1-7-4-7l-.5 7z" fill={f.hc} stroke={N} strokeWidth="1.5" strokeLinejoin="round" />
        </>
      );
    case 'towel':
      return (
        <>
          <path d="M10 19c0-7 5-11 12-11s12 4 12 11c-4 0-8-2-10-4c-3 2-8 4-14 4z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M9.5 15.5c8-3 17-3 25 0v3.5c-8-3-17-3-25 0z" fill="#fff" stroke={N} strokeWidth="1.6" strokeLinejoin="round" />
        </>
      );
    case 'me':
      return <path d="M10 21c0-9 5-14 12-14s12 5 12 14c-5 0-9-2-11-6c-2 4-7 6-13 6z" fill={f.hc} stroke={N} strokeWidth="1.8" strokeLinejoin="round" />;
    default:
      return null;
  }
}

/** 동그란 얼굴. talking = 입을 벌리고 있어요 */
/** 상점 "내 얼굴 꾸미기" (concept 11-129): 내 얼굴(me)에만 씌워요 */
function Wear({ id }) {
  if (id === 'hat') return <path d="M8 16.5h28M11 16.5c0-6 4.5-10 11-10s11 4 11 10z" fill="#FF7967" stroke={N} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />;
  if (id === 'band') return <path d="M10.5 18.5c2-5.5 6.5-8 11.5-8s9.5 2.5 11.5 8" fill="none" stroke="#FFC857" strokeWidth="3.4" strokeLinecap="round" />;
  if (id === 'roundglass') {
    return (
      <g fill="none" stroke={N} strokeWidth="1.6">
        <circle cx="17.5" cy="23" r="4" fill="#E4EEF8" fillOpacity="0.5" />
        <circle cx="26.5" cy="23" r="4" fill="#E4EEF8" fillOpacity="0.5" />
        <path d="M21.5 23h1" />
      </g>
    );
  }
  if (id === 'scarf') return <path d="M12 33.5c6 3 14 3 20 0l1 4c-7 3-15 3-22 0zM27 36l2 6h-4z" fill="#29B6A5" stroke={N} strokeWidth="1.6" strokeLinejoin="round" />;
  return null;
}

/** 두 사람 대화의 두 번째 얼굴 (concept 11-136) */
export const FACE2_OF = { phshinkon: 'auntie3', ramenfufu: 'auntie', ryokanfufu: 'grandpa', izakayaduo: 'youngM', shinkansenfufu: 'grandma', takoline: 'student', mttako: 'student', kidfish: 'auntie3', gophoto: 'youngM', hsryokan: 'auntie3', hsbar: 'youngW', hsfish: 'auntie2', hstrain: 'grandpa', hsroof: 'youngW2' };
/** 이 대화에서 who(1 | 2)의 얼굴 */
export const faceFor = (talk, who = 1) => (who === 2 && FACE2_OF[talk.id]) || talk.face || FACE_OF[talk.id];

/** 전화기 (concept 11-141): 전화로 듣기 대화는 얼굴 대신. 말하는 동안 소리 줄이 움직여요 */
export function PhoneFace({ size = 40, talking = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" className={'face ph-face' + (talking ? ' on' : '')} style={{ flexShrink: 0 }}>
      <circle cx="22" cy="22" r="21" fill="#DDF3EF" stroke={N} strokeWidth="2" />
      <path d="M14.5 12.5c1.6-1 3.4-.6 4.3 1l1.6 3c.7 1.4.3 3-1 3.8l-1.4.9c1 2.6 3 4.9 5.6 6.2l1-1.3c.9-1.2 2.6-1.5 3.9-.7l2.9 1.8c1.5.9 1.8 2.8.8 4.3l-.8 1.1c-1.3 1.8-3.7 2.4-5.8 1.5C20 31.6 14.6 26 12.6 19.3c-.6-2.1.1-4.4 1.9-5.7z" fill="#fff" stroke={N} strokeWidth="1.8" strokeLinejoin="round" />
      <path className="ph-w1" d="M26 12.5a7 7 0 0 1 5.5 5.5" fill="none" stroke={N} strokeWidth="1.8" strokeLinecap="round" />
      <path className="ph-w2" d="M26.5 8a11.5 11.5 0 0 1 9.5 9.5" fill="none" stroke={N} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function Face({ kind = 'auntie', size = 40, talking = false, wear = null }) {
  if (kind === 'phone') return <PhoneFace size={size} talking={talking} />;
  const f = FACES[kind] || FACES.auntie;
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" className="face" style={{ flexShrink: 0 }}>
      <circle cx="22" cy="22" r="21" fill={f.bg} stroke={N} strokeWidth="2" />
      {hairBack(f)}
      <circle cx="22" cy="23" r="12.5" fill={SKIN} stroke={N} strokeWidth="1.8" />
      {hairFront(f)}
      {f.cap && <path d="M9.5 17c1-7 6-10 12.5-10s11.5 3 12.5 10zM8 17h28" fill="#6BB8E8" stroke={N} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />}
      {f.glasses ? (
        <>
          <circle cx="17.5" cy="23" r="3.4" fill="none" stroke={N} strokeWidth="1.5" />
          <circle cx="26.5" cy="23" r="3.4" fill="none" stroke={N} strokeWidth="1.5" />
          <path d="M21 23h2" stroke={N} strokeWidth="1.5" />
        </>
      ) : null}
      <circle cx="17.5" cy="23" r={f.kid ? 1.7 : 1.3} fill={N} />
      <circle cx="26.5" cy="23" r={f.kid ? 1.7 : 1.3} fill={N} />
      {f.kid && <><ellipse cx="14.5" cy="27.5" rx="2.2" ry="1.4" fill="#FF9C8C" opacity="0.7" /><ellipse cx="29.5" cy="27.5" rx="2.2" ry="1.4" fill="#FF9C8C" opacity="0.7" /></>}
      {f.beard && <path d="M17.5 28.5c2.5-1.6 6.5-1.6 9 0c-1.6 1.4-7.4 1.4-9 0z" fill={f.hair === 'bald' ? '#fff' : f.hc} stroke={N} strokeWidth="1.3" strokeLinejoin="round" />}
      {talking ? (
        <ellipse className="face-mouth" cx="22" cy="31" rx="2.4" ry="1.9" fill={N} />
      ) : (
        <path d="M19.5 30.5q2.5 1.8 5 0" fill="none" stroke={N} strokeWidth="1.5" strokeLinecap="round" />
      )}
      {kind === 'me' && wear && <Wear id={wear} />}
    </svg>
  );
}
