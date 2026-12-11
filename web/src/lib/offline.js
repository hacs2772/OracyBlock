// 비행기 모드 준비 (concept 11-132): 일본에서 인터넷이 끊겨도 열리게 휴대폰에 다 받아 두기 + 일본어 목소리 확인
// 받을 목록은 빌드할 때 만든 /offline.json (scripts/offline-list.mjs). 받은 판 번호는 store.offline = { id, at }
// 브라우저 기능(caches · speechSynthesis)을 써서 웹 전용이에요 (앱은 처음부터 휴대폰 안에 있어요)
import { store } from './store.js';
import { localDay } from './day.js';

export const PACK = 'oracy-pack-';
const SHELL = '/index.html';

export const canPack = () => typeof window !== 'undefined' && 'caches' in window && 'serviceWorker' in navigator;

/** 이번 판 목록 { id, bytes, files }. 못 받으면 null */
export async function packList() {
  try {
    const r = await fetch('/offline.json', { cache: 'no-store' });
    if (!r.ok) return null;
    const d = await r.json();
    return d && Array.isArray(d.files) && d.id ? d : null;
  } catch {
    return null;
  }
}

/** 지금 판을 받아 뒀는지: 'done' | 'old'(옛 판을 받아 둠) | 'none' */
export function packState(list, saved = store.s.offline) {
  if (!saved?.id) return 'none';
  return list && saved.id !== list.id ? 'old' : 'done';
}

/**
 * 모두 받아 두기. onStep(받은 수, 모두) 를 파일마다 불러요
 * 이미 받은 파일은 건너뛰고, 하나가 실패하면 두 번 더 해 본 다음 멈춰요 (다시 누르면 이어서)
 */
export async function downloadPack(list, onStep = () => {}) {
  const box = await caches.open(PACK + list.id);
  const n = list.files.length + 1;
  let got = 0;
  for (const f of list.files) {
    if (!(await box.match(f))) {
      let ok = false;
      for (let t = 0; t < 3 && !ok; t++) {
        try {
          const r = await fetch(f, { cache: 'no-cache' });
          if (r.ok) { await box.put(f, r); ok = true; }
        } catch { /* 다시 */ }
      }
      if (!ok) throw new Error('인터넷이 끊겨서 다 받지 못했어요. 이어지면 다시 눌러 주세요');
    }
    onStep(++got, n);
  }
  // 앱 화면(index.html)도 같이. 받아 둔 화면 코드와 짝이 맞는 판으로
  const page = await fetch(SHELL, { cache: 'no-cache' });
  if (!page.ok) throw new Error('화면을 받지 못했어요. 다시 눌러 주세요');
  await box.put(SHELL, page);
  onStep(n, n);
  for (const k of await caches.keys()) if (k.startsWith(PACK) && k !== PACK + list.id) await caches.delete(k);
  store.set({ offline: { id: list.id, at: localDay() } });
}

/** 휴대폰 종류 (목소리 내려받는 곳 안내용) */
export function phoneKind(ua = typeof navigator !== 'undefined' ? navigator.userAgent : '') {
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'other';
}

/** 일본어 목소리 내려받는 곳 한 줄 */
export const VOICE_HELP = {
  ios: '설정 › 손쉬운 사용 › 읽기 및 말하기 › 음성 › 일본어에서 목소리를 하나 내려받아 주세요.',
  android: '설정 › 텍스트 음성 변환 출력 › 기본 엔진 옆 톱니 › 음성 데이터 설치 › 일본어를 내려받아 주세요.',
  other: '컴퓨터 설정의 음성(텍스트 읽기)에서 일본어 목소리를 내려받아 주세요.',
};

/**
 * 일본어 목소리: 'local'(인터넷 없이 나요) | 'online'(인터넷이 있어야 나요) | 'none'(일본어 목소리 없음) | 'unknown'
 * 목소리 목록은 늦게 올 때가 있어서 1.5초까지 기다려요
 */
export async function voiceState() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return 'unknown';
  const syn = window.speechSynthesis;
  let vs = syn.getVoices();
  if (!vs.length) {
    vs = await new Promise((res) => {
      const done = () => res(syn.getVoices());
      const t = setTimeout(done, 1500);
      syn.addEventListener?.('voiceschanged', () => { clearTimeout(t); done(); }, { once: true });
    });
  }
  const ja = vs.filter((v) => /^ja/i.test(v.lang || ''));
  if (!vs.length) return 'unknown';
  if (!ja.length) return 'none';
  return ja.some((v) => v.localService) ? 'local' : 'online';
}
