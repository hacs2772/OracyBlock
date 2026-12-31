// 이 기기에 남겨 두는 것: 설정, 로그인 토큰, 방문자 번호, 처음 안내를 봤는지
// 여행 날짜 · 들은 말 모음 · 연습 기록 · 화면 설정은 서버에도 똑같이 두어요 (concept 11-147, lib/keep.js의 KEEP_FIELDS). 나머지는 이 기기에만
import { useSyncExternalStore } from 'react';
import { pickKeep } from './keep.js';

const KEY = 'oracy.v1';

const DEFAULTS = {
  visitorId: '',
  token: '',
  user: null, // { id, nickname, email, role, level }
  level: 1,
  seenIntro: false, // 소개 페이지에서 "무료로 시작하기"를 눌렀는지
  seenTour: false, // 처음 온 사람 안내 6장을 봤는지
  introDay: '', // 소개 탭을 마지막으로 본 날 (그날 처음 들어오면 소개 탭부터)
  today10: null, // 오늘 10분 진행 { day, talk, words, drill, step, res } (concept 11-140, lib/today10.js)
  endEar: null, // 말끝 귀: 끝소리마다 [놓친 수, 들은 수] (concept 11-145)
  whenEar: null, // 언제 귀: 내 시간 줄 { 말 id: 1 알아들음 | 0 놓침 } (concept 11-146)
  heard: [], // 들은 말 모음 [{ ko, mean, day, area, rv: 'ok' | 'wait' } | { raw, day, area }] (concept 11-146, lib/heard.js)
  voices: {}, // 들은 음성 메시지 { 메시지 id: { day, r: 고른 대답, miss } } (concept 11-148, lib/voicemail.js)
  thenNow: [], // 그때와 지금 [{ id: 대화, was: 그날, day: 오늘, t: [[차례, 말투, 그때 튕김, 오늘 튕김]], low }] (concept 11-157, lib/then.js)
  night: null, // 자기 전 5분: 어젯밤에 들은 말 { day, pick: { id, i } 또는 { word }, done } (concept 11-161, lib/night.js)
  comeback: null, // 오랜만에 왔을 때 귀 풀기를 권한 날 { day, skip } (concept 11-158, lib/comeback.js)
  duoName: '', // 둘이 한 휴대폰으로: 옆 사람 이름 (이 기기에만, concept 11-145)
  dayTrip: null, // 하루 여행 진행 { area, ids, done, day } (concept 11-144, lib/daytrip.js)
  ride: null, // 신칸센 긴 대화 { done, mem, day, trips } (concept 11-149, lib/ride.js)
  dayDone: {}, // 하루를 다 보낸 도시 { osaka: '2026-12-22' }
  lastDrill: {}, // 연습마다 지난번 결과 { numbers | intro | aiz | road …: { ok, total, day } } (복습 탭 연습장, concept 11-101)
  wasMember: false, // 이 번호의 기록이 계정으로 갔는지 (로그인이 풀린 휴대폰, 홈에서 로그인 권하기, concept 11-147)
  seenMove: false, // 홈 화면 앱 첫 화면 "쓰던 탑이 있나요?"를 지나갔는지 (concept 11-147)
  seenGame: false,
  seenCheck: false, // 첫 대화 전 소리·마이크 확인을 했는지
  seenHelp: {}, // 예전에 탭 안내 창을 닫은 기록 = 전부터 쓰던 사람 표시 (concept 11-20 · 11-152. 이제 새로 적지 않아요)
  openCount: null, // 조금씩 열기: 이 휴대폰이 마지막으로 본 끝낸 대화 수 { who, n } (이 기기에만, concept 11-152)
  offline: null, // 비행기 모드 준비로 받아 둔 판 { id, at } (concept 11-132, lib/offline.js)
  ear: { f: 1, hist: [] }, // 내 귀에 맞춘 말 빠르기 배수 (concept 11-135, lib/earSpeed.js)
  levelChecks: [], // 2분 듣고 내 레벨 찾기 기록 [{ day, rec }] (concept 11-137, lib/levelcheck.js)
  levelCheckOffer: true, // 홈에서 한 번 권하기 (닫거나 한 번 재면 false)
  myName: null, // 내 이름 { name: '김지훈', fko, gko } (concept 11-133, lib/myname.js). 이 기기에만, 서버로 보내지 않아요
  trip: null, // 여행 날짜 { date: 'YYYY-MM-DD', area } (concept 11-87, lib/trip.js)
  looks: [], // 쓰는 꾸미기 (서버 /tower · /shop에서 받아 둬요. 대화 화면 내 얼굴 · 작품 액자, concept 11-129)
  tripMemos: [], // 여행 다녀와서 고른 말 = 기념판 [{ date, area, used, missed, places, skip, at }] (concept 11-91)
  settings: {
    speed: 'normal', // slow | normal | fast
    voice: '', // 고른 일본어 목소리 (voiceURI). 비우면 가장 좋은 것 자동
    kana: true, // 한글 발음 보기
    talkMode: 'auto', // 대화 방식 auto | hear | reply | both (concept 11-72). 시작할 때 묻는 창의 추천
    askMode: true, // 대화 시작할 때 방식 묻기 (concept 11-84)
    earAuto: true, // 내 귀에 맞춘 말 빠르기 (concept 11-135)
    ja: 'faint', // faint | clear | hide
    quiet: false, // 내 차례를 글자로 시작
    sfx: true,
    vib: true,
    theme: 'auto', // 화면 밝기 auto(휴대폰 따라) | light | dark (concept 11-80)
    textSize: 'auto', // 글자 크기 auto(휴대폰 글자 크기 따라) | normal | big (concept 11-131)
    listenMode: 'both', // 소리로 듣기: both(뜻도 들려주기) | ja(일본어만) (concept 11-89)
    listenSlow: false, // 소리로 듣기: 천천히
    noise: 0, // 대화 중 주변 소리 0 끄기 | 1 조금 | 2 많이 (concept 11-90)
    faceVoice: 'face', // 상대 목소리 face(얼굴마다) | one(한 목소리) (concept 11-123)
    autoNext: true, // 맞히면 저절로 다음 차례로 (concept 11-129)
    openAll: false, // 화면을 처음부터 모두 열기 (concept 11-152)
    recapSeen: '', // 돌아보기를 어디까지 봤는지 (concept 11-156): 본 다음에는 홈 줄이 뒤로 가요
    openSeen: 0, // 홈 "열렸어요" 줄을 어느 칸까지 봤는지
    tellMiss: true, // 튕긴 보기가 어떻게 들리는지 · 무슨 뜻인지 알려 주기 (concept 11-153)
    sing: true, // 소리 따라 발음이 칠해지기 (concept 11-160)
    nightWhat: 'met', // 자기 전 5분: 무엇을 met | miss, 몇 분 5 | 10 | 15, 뒤에 깔 소리 brick | rain | none (concept 11-161)
    nightMin: 5,
    nightBg: 'brick',
    nightSet: false, // 한 번 골랐는지 (다음부터는 바로 시작)
    earOnly: false, // 귀로만 판: 상대 말 글자를 가리고 소리로만 (concept 11-142)
  },
};

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { ...DEFAULTS, ...raw, settings: { ...DEFAULTS.settings, ...(raw.settings || {}) } };
  } catch {
    return { ...DEFAULTS };
  }
}

function newId() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  // 오래된 휴대폰(randomUUID 없음): 그래도 추측하기 어려운 무작위 숫자로 (방문자 번호가 곧 기록 열쇠예요)
  if (crypto?.getRandomValues) return 'v' + Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  return 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

let state = load();
/** 이 브라우저에 방문자 번호가 없었는지: 새 번호를 쓰기 전에 서버에 물어봐요 (lib/boot.js, concept 11-147) */
export const firstOpen = !state.visitorId;
if (firstOpen) state.visitorId = newId();
/** 서버에 두는 것의 기본값 (아무것도 안 한 상태) */
export const KEEP_DEFAULTS = pickKeep(DEFAULTS);
const listeners = new Set();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* 사생활 보호 모드 등: 이번 방문 동안만 기억 */
  }
}
save();

export const store = {
  get s() {
    return state;
  },
  set(patch) {
    state = { ...state, ...patch };
    save();
    listeners.forEach((f) => f());
  },
  setSettings(patch) {
    store.set({ settings: { ...state.settings, ...patch } });
  },
  subscribe(f) {
    listeners.add(f);
    return () => listeners.delete(f);
  },
};

export function useStore() {
  return useSyncExternalStore(store.subscribe, () => state);
}

export const isAdmin = () => state.user?.role === 'ADMIN';
