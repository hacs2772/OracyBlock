// 내 이름 (concept 11-133): 한글 이름을 넣으면 일본에서 부르는 소리를 보여 줘요. 이 기기에만 남아요 (서버로 보내지 않아요)
import { useState } from 'react';
import { Sheet, Play, toast } from './ui.jsx';
import { store, useStore } from '../lib/store.js';
import { myCall, splitName, nameSound } from '../lib/myname.js';
import { speak, unlock } from '../lib/speech.js';

const say = (ja) => { unlock(); speak(ja, 0.85); };

/** 부르는 소리 한 줄: 한글 발음 크게 · 일본어 작게 · 들어 보기 */
function CallRow({ ko, ja, mean, when }) {
  return (
    <button className="mn-call" onClick={() => say(ja)} aria-label={`${ko}, ${mean}, 들어 보기`}>
      <span className="mn-call-t">
        <b>{ko}</b>
        <small className="mn-ja">{ja}</small>
      </span>
      <span className="mn-call-w">{when}</span>
      <span className="play-dot sm"><Play size={10} /></span>
    </button>
  );
}

export default function MyNameSheet({ onClose }) {
  const st = useStore();
  const my = st.myName || {};
  const [name, setName] = useState(my.name || '');
  const [fko, setFko] = useState(my.fko || '');
  const [gko, setGko] = useState(my.gko || '');
  const [fix, setFix] = useState(!!(my.fko || my.gko));
  const sp = splitName(name);
  const call = sp ? myCall({ name, fko: fix ? fko : '', gko: fix ? gko : '' }) : null;

  const save = () => {
    if (!call) return;
    store.set({ myName: { name: call.name, fko: fix && fko ? fko : '', gko: fix && gko ? gko : '' } });
    toast('이름을 넣었어요. 이 휴대폰에만 남아요');
    onClose();
  };
  const clear = () => {
    store.set({ myName: null });
    toast('이름을 지웠어요');
    onClose();
  };
  const openFix = () => {
    if (!sp) return;
    setFko(fko || nameSound(sp.family, true).ko);
    setGko(gko || nameSound(sp.given).ko);
    setFix(true);
  };

  return (
    <Sheet title="내 이름" onClose={onClose} labelId="mn-title">
      <p className="small muted" style={{ marginTop: 2 }}>호텔 · 식당에서 부르는 내 이름을 알아듣게 연습해요. 이름은 이 휴대폰에만 남아요.</p>
      <label className="mn-lab" htmlFor="mn-name">한글 이름</label>
      <input id="mn-name" className="input mn-input" value={name} maxLength={8} placeholder="김지훈" autoComplete="name" onChange={(e) => { setName(e.target.value); setFix(false); }} />
      {call && (
        <div className="mn-calls">
          <CallRow ko={call.f.ko + ' 사마'} ja={call.f.ja + '様'} mean={call.family + ' 님'} when="가게 · 호텔" />
          <CallRow ko={call.g.ko + ' 상'} ja={call.g.ja + 'さん'} mean={call.given + ' 씨'} when="친해진 사람" />
        </div>
      )}
      {call && !fix && <button className="link-btn small mn-fixbtn" onClick={openFix}>소리가 다르면 고치기</button>}
      {call && fix && (
        <div className="mn-fix">
          <label className="mn-fix-r">
            <span>성 소리</span>
            <input className="input mn-input" value={fko} maxLength={6} onChange={(e) => setFko(e.target.value)} aria-label="성을 부르는 소리 (한글)" />
          </label>
          <label className="mn-fix-r">
            <span>이름 소리</span>
            <input className="input mn-input" value={gko} maxLength={8} onChange={(e) => setGko(e.target.value)} aria-label="이름을 부르는 소리 (한글)" />
          </label>
        </div>
      )}
      {name && !sp && <p className="small mn-warn">성과 이름을 한글로 넣어 주세요</p>}
      <button className="ob-btn coral wide" disabled={!call} onClick={save}><span className="t">저장</span></button>
      {st.myName && <button className="link-btn trp-clear" onClick={clear}>이름 지우기</button>}
    </Sheet>
  );
}
