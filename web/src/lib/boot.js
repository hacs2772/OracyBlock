// 이 브라우저가 방문자 번호를 잊었을 때 (concept 11-147): 새 번호로 시작하기 전에 서버에 물어봐요
// 아이폰 사파리는 7일 동안 안 들른 사이트의 저장소를 지워요. 서버가 준 쿠키는 남아 있어서, 전에 쓰던 번호를 돌려받을 수 있어요
// ready: 물어보는 동안의 약속(Promise). 물어볼 일이 없으면 null (api.js · main.jsx가 기다려요)
import { store, firstOpen, KEEP_DEFAULTS } from './store.js';
import { keepPatch, mergeKeep, pickKeep } from './keep.js';
import { writeMeta } from './keepMeta.js';

const WAIT = 4000;

async function ask() {
  const stop = new AbortController();
  const t = setTimeout(() => stop.abort(), WAIT);
  try {
    const get = async (path, headers) => {
      const r = await fetch('/api/v1' + path, { headers, signal: stop.signal });
      return r.ok ? r.json() : null;
    };
    const who = await get('/keep/who');
    if (!who?.visitorId) return false;
    // 쌓은 것이 있던 번호면 소개부터 다시 보여 주지 않아요
    store.set({ visitorId: who.visitorId, ...(who.known ? { seenIntro: true, seenTour: true } : {}) });
    if (who.known) {
      const r = await get('/keep', { 'X-Visitor-Id': who.visitorId });
      if (r?.data) {
        store.set(keepPatch(store.s, mergeKeep(null, pickKeep(store.s), r.data, KEEP_DEFAULTS)));
        writeMeta({ owner: 'v:' + who.visitorId, rev: r.rev, base: r.data, at: r.at });
      }
    }
    return who.known;
  } catch {
    return false; // 못 물어봤으면 새 번호로 시작해요. 다음에 /visit이 "전에 쓰던 번호가 있어요"를 알려 주면 그때 합쳐요 (keepSync.js)
  } finally {
    clearTimeout(t);
  }
}

export const ready = firstOpen ? ask() : null;
