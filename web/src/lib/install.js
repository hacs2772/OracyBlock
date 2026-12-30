// 휴대폰 홈 화면에 앱처럼 설치하기 (concept 11-154). 앱 가게 없이 웹을 그대로 설치해요
//  아이폰: 애플이 버튼 하나로 설치하는 걸 막아서 "공유 › 홈 화면에 추가"를 그림으로 알려 줘요
//  안드로이드 크롬: 브라우저가 준 설치 창을 버튼 하나로 띄워요
import { useSyncExternalStore } from 'react';
import { standalone } from './push.js';

const ua = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent);
// 아이패드는 자기를 맥이라고 해서 손가락 개수로 알아봐요
const isIOS = () => /iP(hone|ad|od)/.test(ua()) || (/Macintosh/.test(ua()) && navigator.maxTouchPoints > 1);
const IN_APP = /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|DaumApps|everytimeApp/i;

/** 이 기기: 'done' 이미 앱으로 열었어요 · 'ios' · 'android' · 'inapp' 카톡 같은 앱 안 · 'pc' */
export function installKind() {
  if (standalone()) return 'done';
  const u = ua();
  if (!isIOS() && !/Android/i.test(u)) return 'pc';
  if (IN_APP.test(u)) return 'inapp';
  return isIOS() ? 'ios' : 'android';
}
/** 아이폰 브라우저: 사파리 26부터는 공유가 점 세 개 단추 안에 있어요. 크롬은 주소창 옆 */
export function iosBrowser() {
  const u = ua();
  if (/CriOS|EdgiOS|FxiOS/.test(u)) return 'other';
  const v = Number((u.match(/Version\/(\d+)/) || [])[1] || 0);
  return v >= 26 ? 'safari26' : 'safari';
}

let ev = null; // 안드로이드 크롬이 준 설치 창
let gone = false; // 방금 설치했어요
const subs = new Set();
const tell = () => subs.forEach((f) => f());
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { if (installKind() !== 'android') return; e.preventDefault(); ev = e; tell(); });
  window.addEventListener('appinstalled', () => { ev = null; gone = true; tell(); });
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const get = () => (gone ? 'gone' : ev ? 'ready' : 'none');
/** 'ready' 버튼 하나로 설치돼요 · 'gone' 방금 설치했어요 · 'none' */
export const useInstallState = () => useSyncExternalStore(subscribe, get, () => 'none');
/** 설치 창 띄우기 → 설치했는지 */
export async function askInstall() {
  if (!ev) return false;
  const e = ev;
  ev = null; // 한 번만 쓸 수 있어요
  tell();
  await e.prompt();
  return (await e.userChoice)?.outcome === 'accepted';
}

/** 홈 카드를 보일지: 휴대폰에서 대화를 하나는 끝낸 사람. "나중에"를 누르면 두 주 뒤 한 번만 더 */
export function showInstallCard(state, plays, now = Date.now()) {
  if (!plays || !['ios', 'android'].includes(installKind())) return false;
  const l = state.installLater;
  return !l || (l.n < 2 && now - l.at > 14 * 864e5);
}
