// 들은 말 모음을 남기고(서버에도 똑같이, concept 11-147), 핵심 단어를 복습에 넣어요 (concept 11-146). 규칙은 heard.js, 여기는 저장과 보내기만
import { store } from './store.js';
import { api, ApiError } from './api.js';
import { localDay } from './day.js';
import { tripState } from './trip.js';
import { addHeard, rawItem, dropHeard, markRv, rowOf } from './heard.js';

/** 여행 중이면 그날 있는 도시 */
const areaNow = () => {
  const t = tripState(store.s.trip);
  return t && t.days <= 0 ? t.area : '';
};

export function keepFound(row, from = '') {
  const area = areaNow();
  store.set({ heard: addHeard(store.s.heard, { ko: row.ko, mean: row.mean, day: localDay(), ...(area ? { area } : {}) }, from) });
}
export const keepRaw = (text) => store.set({ heard: addHeard(store.s.heard, rawItem(text, localDay(), areaNow())) });
export const dropItem = (item) => store.set({ heard: dropHeard(store.s.heard, item) });

/** 복습에 넣기. 인터넷이 없으면 'wait'로 두었다가 이어질 때 보내요 */
export async function toReview(ko) {
  const word = rowOf(ko)?.word;
  if (!word) return 'no';
  let rv = 'ok';
  try {
    await api('/drill/word', { method: 'POST', body: word });
  } catch (e) {
    rv = e instanceof ApiError && e.status === 400 ? 'no' : 'wait'; // 받을 수 없는 단어만 그만두고, 나머지는 나중에 다시
  }
  store.set({ heard: markRv(store.s.heard, ko, rv === 'no' ? undefined : rv) });
  return rv;
}

let busy = false;
/** 앱을 열 때 · 인터넷이 다시 이어질 때: 기다리던 단어 보내기 */
export async function flushHeard() {
  if (busy) return;
  busy = true;
  try {
    for (const x of (store.s.heard || []).filter((h) => h.ko && h.rv === 'wait')) if ((await toReview(x.ko)) === 'wait') break;
  } finally {
    busy = false;
  }
}
