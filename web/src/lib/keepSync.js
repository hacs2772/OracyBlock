// 탑 지키기: 휴대폰에만 있던 것을 서버와 맞추기 (concept 11-147). 합치는 규칙은 keep.js, 여기는 저장하고 보내는 일만
//  - 바뀌면 조금 뒤(4초) · 화면을 닫을 때 보내요. 열 때 서버 판 번호가 다르면 받아서 합쳐요
//  - 로그인 · 로그아웃 · 다른 번호로 옮기기를 여기서 알아채서, 남의 기록과 섞이지 않게 해요
import { store, KEEP_DEFAULTS } from './store.js';
import { api, quiet } from './api.js';
import { KEEP_FIELDS, emptyMine, keepPatch, mergeKeep, pickKeep, same, worthKeeping } from './keep.js';
import { readMeta, writeMeta } from './keepMeta.js';

const DELAY = 4000;
const ownerNow = () => (store.s.token ? (store.s.user?.id ? 'u:' + store.s.user.id : null) : 'v:' + store.s.visitorId);
const isMember = (o) => !!o && o.startsWith('u:');

let running = null;
let again = false;
let timer = 0;
const listeners = new Set();
let status = { ok: null, held: false, at: readMeta()?.at || null }; // ok: true 다 저장됨 · false 못 보냄 · null 아직 모름, held: 로그인만 풀려서 보내지 않는 중
function setStatus(s) {
  status = { ...status, ...s };
  listeners.forEach((f) => f());
}
export const keepStatus = { get: () => status, subscribe: (f) => { listeners.add(f); return () => listeners.delete(f); } };

const apply = (data, owner, from = store.s) => {
  const p = keepPatch(from, data, { member: isMember(owner) });
  if (from !== store.s || Object.keys(p).length) store.set(from === store.s ? p : { ...from, ...p });
};

/** 서버 것과 합치기. 서버에 사본이 없어졌거나(계정으로 옮겨 감) 옛것으로 돌아갔으면(백업 되살림) base를 믿지 않아요: 저쪽에서 지운 게 아니에요 */
const merge = (meta, r) => mergeKeep(r.data && r.rev >= meta.rev ? meta.base : null, pickKeep(store.s), r.data, KEEP_DEFAULTS);

/** 한 번 맞추기. serverRev: 열 때 /visit이 알려 준 서버 판 (모르면 보내 보고 알아요). force: 로그인이 풀린 뒤 남은 것도 이 번호 것으로 */
async function once({ serverRev, force, keepalive } = {}) {
  const owner = ownerNow();
  if (!owner) return true;
  let meta = readMeta();
  if (!meta || meta.owner !== owner) {
    // 계정에서 로그인만 풀린 휴대폰(오래돼서): 남은 것은 그 계정 것이라 이 방문자 번호로 보내지 않아요. 다시 로그인하면 이어져요
    if (meta && isMember(meta.owner) && !isMember(owner) && !force) {
      setStatus({ ok: null, held: true });
      return true;
    }
    const stranger = meta && isMember(meta.owner) && isMember(owner); // 다른 계정으로 로그인
    const r = await api('/keep');
    if (ownerNow() !== owner) return once();
    if (stranger) {
      // 앞사람 것은 비우고 이 계정 것만 (저장해 둔 것이 없으면 화면 설정만 그대로)
      const { seenIntro, seenTour, seenGame, seenHelp } = store.s;
      const clean = { ...store.s, ...emptyMine(store.s, KEEP_DEFAULTS) };
      const mine = r.data ? { ...KEEP_DEFAULTS, seenIntro, seenTour, seenGame, seenHelp } : pickKeep(clean);
      apply(mergeKeep(null, mine, r.data, KEEP_DEFAULTS), owner, clean);
    } else {
      apply(mergeKeep(null, pickKeep(store.s), r.data, KEEP_DEFAULTS), owner);
    }
    meta = { owner, rev: r.rev || 0, base: r.data, at: r.at };
    writeMeta(meta);
  } else if (serverRev !== undefined && serverRev !== meta.rev) {
    const r = await api('/keep');
    if (ownerNow() !== owner) return once();
    if (r.rev !== meta.rev) {
      apply(merge(meta, r), owner);
      meta = { owner, rev: r.rev || 0, base: r.data, at: r.at };
      writeMeta(meta);
    }
  }
  for (let i = 0; i < 3; i++) {
    const mine = { ...(meta.base || {}), ...pickKeep(store.s) };
    if (meta.base ? same(mine, meta.base) : !worthKeeping(mine, KEEP_DEFAULTS)) break;
    const r = await api('/keep', { method: 'PUT', body: { rev: meta.rev, data: mine }, keepalive });
    if (ownerNow() !== owner) return once();
    if (r.ok) {
      meta = { owner, rev: r.rev, base: mine, at: r.at };
      writeMeta(meta);
      break;
    }
    apply(merge(meta, r), owner); // 다른 휴대폰이 먼저 고쳤어요 → 합쳐서 다시
    meta = { owner, rev: r.rev || 0, base: r.data, at: r.at };
    writeMeta(meta);
  }
  setStatus({ ok: true, held: false, at: meta.at || null });
  return true;
}

/** 지금 맞추기. 다 저장됐으면 true, 인터넷이 안 되면 false */
export function syncKeep(opt) {
  clearTimeout(timer);
  timer = 0;
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    try {
      let ok = await once(opt);
      while (again) {
        again = false;
        ok = await once(opt?.force ? { force: true } : undefined);
      }
      return ok;
    } catch {
      setStatus({ ok: false });
      return false;
    } finally {
      running = null;
      again = false;
    }
  })();
  return running;
}

/** 여섯 자리 번호로 옮겨 왔을 때 · 전에 쓰던 번호를 찾았을 때: 그 번호를 쓰고, 이 휴대폰에서 한 것과 합쳐요 */
export async function adoptVisitor(visitorId) {
  if (running) await running;
  store.set({ visitorId, seenIntro: true, seenTour: true });
  writeMeta(null); // 새 주인으로 보고 처음부터 맞춰요
  return syncKeep();
}

/** 로그아웃: 계정에 다 저장한 다음 이 휴대폰에서는 비워요 (다음에 로그인하면 그대로 돌아와요). 저장 못 했으면 그대로 둬요 */
export async function leaveAccount() {
  const saved = await Promise.race([syncKeep(), new Promise((r) => setTimeout(() => r(false), 3000))]);
  leave(saved);
}
/** 탈퇴: 계정 것을 이 휴대폰에서도 비워요 */
export const forgetAccount = () => leave(true);
function leave(clean) {
  if (clean) writeMeta({ owner: 'v:' + store.s.visitorId, rev: 0, base: null, at: null });
  store.set({ token: '', user: null, ...(clean ? emptyMine(store.s, KEEP_DEFAULTS) : {}) });
  setStatus({ ok: null, at: null });
}

let started = false;
/** 앱을 열 때 한 번 (App.jsx). visit = /visit의 답 */
export async function startKeep(visit) {
  if (visit) {
    if (store.s.wasMember !== !!visit.member) store.set({ wasMember: !!visit.member });
    if (visit.other) {
      // 처음에 서버에 못 물어보고 새 번호로 시작했던 휴대폰: 전에 쓰던 번호로 돌아가요
      const r = await quiet('/keep/back', { method: 'POST', body: {} });
      if (r?.visitorId && r.visitorId !== store.s.visitorId) {
        await adoptVisitor(r.visitorId);
        window.dispatchEvent(new Event('oracy:kept'));
      }
    }
  }
  if (!started) {
    started = true;
    let last = store.s;
    store.subscribe(() => {
      const s = store.s;
      if (s === last) return;
      const moved = s.token !== last.token || s.user?.id !== last.user?.id;
      const changed = moved || s.settings !== last.settings || KEEP_FIELDS.some((k) => s[k] !== last[k]);
      last = s;
      if (moved) syncKeep();
      else if (changed && !running) {
        clearTimeout(timer);
        timer = setTimeout(() => syncKeep(), DELAY);
      } else if (changed) again = true;
    });
    const hide = () => timer && syncKeep({ keepalive: true });
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && hide());
    window.addEventListener('pagehide', hide);
    window.addEventListener('online', () => syncKeep());
  }
  return syncKeep(visit ? { serverRev: visit.rev } : undefined);
}
