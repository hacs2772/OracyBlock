// 바로 쓰기 (concept 11-71): 내 대답 문장 한 줄 · 크게 보여 주기 · ★ 남긴 문장
import { useEffect, useRef, useState } from 'react';
import { api, quiet } from '../lib/api.js';
import { store } from '../lib/store.js';
import { speak, unlock } from '../lib/speech.js';
import { Play, toast, useDialog } from './ui.jsx';

/**
 * 인터넷 없이도 바로 쓰기가 열리게 (여행 중 데이터가 끊겨도): 마지막으로 받은 끝낸 대화 · 남긴 문장을 이 기기에 둬요
 * 대사·소리는 앱 안에 있어서, 목록만 있으면 듣기 · 크게 보여 주기가 그대로 돼요
 */
const CACHE_KEY = 'oracy.phrases';
const ownerNow = () => (store.s.user ? 'u:' + store.s.user.id : 'v:' + store.s.visitorId); // 다른 계정 것은 안 보여요
export function readPhraseCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {};
    return c.owner === ownerNow() ? c : {};
  } catch {
    return {};
  }
}
export function savePhraseCache(patch) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...readPhraseCache(), ...patch, owner: ownerNow() }));
  } catch {
    /* 못 남기면 인터넷 없을 때만 비어 보여요 */
  }
}

/** 남긴 문장(★) 목록과 켜고 끄기. 서버에 owner별로 남아요 (가입하면 계정으로 옮겨져요) */
export function usePhraseStars(active = true) {
  const [keys, setKeys] = useState(null);
  const now = useRef(null); // 지금 목록 (빠르게 두 번 눌러도 마지막 상태로 판단해요)
  const busy = useRef(new Set()); // 서버에 보내는 중인 문장: 끝날 때까지 같은 별은 안 받아요
  const put = (next) => { now.current = next; setKeys(next); };
  useEffect(() => {
    if (active && keys === null) {
      quiet('/phrases').then((r) => {
        if (r) savePhraseCache({ starKeys: r.keys || [] });
        if (now.current === null) put(r ? r.keys || [] : readPhraseCache().starKeys || []); // 인터넷이 없으면 마지막으로 받은 것
      });
    }
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = async (key) => {
    if (busy.current.has(key)) return;
    busy.current.add(key);
    const list = now.current || [];
    const on = list.includes(key);
    put(on ? list.filter((x) => x !== key) : [key, ...list]);
    try {
      await api('/phrases/' + key, { method: on ? 'DELETE' : 'PUT' });
      if (!on) toast('바로 쓰기에 남겼어요');
      savePhraseCache({ starKeys: now.current || [] });
    } catch (e) {
      const cur = now.current || [];
      put(on ? [key, ...cur.filter((x) => x !== key)] : cur.filter((x) => x !== key)); // 못 남겼으면 되돌려요
      toast(e.message);
    } finally {
      busy.current.delete(key);
    }
  };
  return { keys: keys || [], loaded: keys !== null, toggle };
}

const Star = ({ on }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill={on ? 'var(--yellow)' : 'none'} stroke="var(--navy)" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

/** 문장 한 줄: 한글 발음(크게) · 일본어(작게) · 뜻 · [크게] [★] [듣기] */
export function PhraseRow({ p, starred, onStar, onBig, showPlace }) {
  return (
    <div className="ph-row">
      <div className="ph-say">
        <div className="ph-ko">{p.ko}</div>
        <div className="ph-ja" lang="ja">{p.ja}</div>
        <div className="ph-mean">{p.mean}{showPlace ? ` · ${p.place}` : ''}</div>
      </div>
      <button className="ph-big-btn" onClick={() => { unlock(); onBig(p); }} aria-label={`${p.ko} 크게 보여 주기`}>크게</button>
      {onStar && (
        <button className="icon-btn ph-star" onClick={() => onStar(p.key)} aria-pressed={starred} aria-label={starred ? `${p.ko} 남긴 문장에서 빼기` : `${p.ko} 바로 쓰기에 남기기`}>
          <Star on={starred} />
        </button>
      )}
      <button className="icon-btn ph-play" onClick={() => { unlock(); speak(p.ja, 0.9); }} aria-label={`${p.ko} 들어 보기`}>
        <span className="play-dot sm coral"><Play size={10} /></span>
      </button>
    </div>
  );
}

/** 크게 보여 주기: 말이 안 나올 때 상대에게 화면을 보여 줘요. 아무 데나 누르면 닫혀요 */
export function PhraseBig({ p, onClose }) {
  const ref = useRef(null);
  useDialog(ref, onClose, { focusSelf: false }); // 초점은 [닫기] (autoFocus)
  useEffect(() => {
    speak(p.ja, 0.9);
  }, [p.key]);
  return (
    <div className="phb" role="dialog" aria-modal="true" aria-label="크게 보여 주기" onClick={onClose} ref={ref}>
      <div className="phb-ja" lang="ja">{p.ja}</div>
      <div className="phb-ko">{p.ko}</div>
      <div className="phb-mean">{p.mean}</div>
      <div className="phb-btns">
        <button className="ob-btn sm" onClick={(e) => { e.stopPropagation(); speak(p.ja, 0.9); }}><span className="t">다시 듣기</span></button>
        <button className="ob-btn sm coral" onClick={onClose} autoFocus><span className="t">닫기</span></button>
      </div>
    </div>
  );
}

/** 대화 끝 "써먹을 말": 이번 대화에서 내가 고른 대답 중 3개 (너무 짧은 말은 빼고, 고르게 퍼지게) */
export function pickUseful(list, n = 3) {
  const good = list.filter((p) => p.ja.replace(/[、。！？!?…\s]/g, '').length >= 5);
  const src = good.length >= n ? good : list;
  if (src.length <= n) return src;
  return Array.from({ length: n }, (_, i) => src[Math.round((i * (src.length - 1)) / (n - 1))]);
}
