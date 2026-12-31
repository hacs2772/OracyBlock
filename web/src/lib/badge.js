// 앱 그림의 숫자 (concept 11-155): 오늘 복습할 단어 수. 앱처럼 설치하고 알림을 켠 휴대폰에서만, 다 하면 사라져요
// 저녁 알림이 올 때는 public/sw.js가 붙이고, 앱을 쓰는 동안에는 여기서 맞춰요
import { store } from './store.js';
import { standalone } from './push.js';
import { localDay } from './day.js';
import { speedOf } from './speed.js';

export const dueCount = (words, today = localDay()) => (words || []).filter((w) => w.dueDay <= today).length;

export function setBadge(n) {
  if (typeof navigator === 'undefined' || !navigator.setAppBadge) return;
  const show = n > 0 && standalone() && !!store.s.settings.push?.on;
  (show ? navigator.setAppBadge(n) : navigator.clearAppBadge())?.catch?.(() => {});
}
/** 서버에서 받은 단어 목록으로 맞추기 (목록을 못 받았으면 그대로 둬요). 많이 밀렸어도 오늘 몫까지만 (concept 11-158, 서버 PushService와 같게) */
export const syncBadge = (words, prog) => { if (Array.isArray(words)) setBadge(Math.min(dueCount(words), Math.max(0, speedOf(prog?.speed).review - (prog?.answersToday || 0)))); };
