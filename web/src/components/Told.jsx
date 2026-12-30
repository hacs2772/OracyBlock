// 튕긴 보기가 그 자리에서 바뀐 모양 (시안 42 C, concept 11-153) + 맞힌 뒤 "헷갈린 말" 한 줄. 대화 · 고치기 · 연습장이 같이 써요
import { speak, unlock } from '../lib/speech.js';
import { Play } from './ui.jsx';

/** "오늘 덥네"는 · "밥"은: 마지막 한글 받침 따라 */
const eun = (s) => { const c = s.replace(/[^가-힣]/g, '').slice(-1); return c && (c.charCodeAt(0) - 44032) % 28 ? '은' : '는'; };

/** 보기 안쪽 글자. 뜻을 골랐으면 소리를, 대답을 골랐으면 뜻을 크게 */
export function ToldIn({ t }) {
  return t.kind === 'hear'
    ? <span className="td-in"><small>"{t.mean}"{eun(t.mean)}</small><b>{t.ko}</b></span>
    : <span className="td-in"><small>{t.ko}</small><b>{t.mean}{t.when && <i>{t.when}</i>}</b></span>;
}
export const toldLabel = (t) => (t.kind === 'hear' ? `튕긴 보기. ${t.mean}, 이렇게 들려요: ${t.ko}. 다시 듣기` : `튕긴 보기. ${t.ko}, 이런 뜻이에요: ${t.mean}. 다시 듣기`);

/** 맞힌 뒤: 내가 헷갈린 말 */
export function Mixed({ t }) {
  if (!t) return null;
  return (
    <button className="td-mix" onClick={() => { unlock(); speak(t.ja, 0.85); }} aria-label={`헷갈린 말 ${t.ko}, ${t.mean}, 들어 보기`}>
      <span>헷갈린 말</span><b>{t.ko}</b><small>{t.mean}</small><span className="play-dot sm"><Play size={10} /></span>
    </button>
  );
}
