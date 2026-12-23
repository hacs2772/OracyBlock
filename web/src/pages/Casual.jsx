// 반말 귀 (concept 11-102): 옆자리 사람이 줄여서 빠르게 하는 말을 듣고 뜻을 골라요. 맞히면 줄인 말 = 원래 말
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CAS_CUTS, CAS_ORDER, casRound, casWords } from '../lib/casual.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 맞힌 뒤: 뜻 크게 + 줄인 말 = 원래 말 + 같은 줄인 말 다른 예 */
export function CasResult({ q }) {
  const c = CAS_CUTS[q.cut];
  return (
    <>
      <div className="cs-mean">{q.mean}</div>
      <div className="cs-cut">
        <button onClick={() => { unlock(); speak(q.short.say, 0.8); }} aria-label={`${q.short.ko}, 줄인 말, 들어 보기`}><b>{q.short.ko}</b><small>줄인 말</small></button>
        <button onClick={() => { unlock(); speak(q.full.ja, 0.8); }} aria-label={`${q.full.ko}, 원래 말, 들어 보기`}><b>{q.full.ko}</b><small>원래 말 · {q.short.mean}</small></button>
      </div>
      <div className="dr-hint"><b>{c.cut} = {c.full} ({c.mean})</b>{q.more && <span>{q.more}</span>}</div>
    </>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const CAS_KIT = {
  name: '반말 귀',
  ask: '무슨 뜻일까요?',
  optsClass: 'dr-opts cs-opts',
  fold: true,
  words: casWords,
  result: (q) => <CasResult q={q} />,
};

export default function Casual() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => casRound(today, round).map((q) => ({ ...q, casual: true })), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        {...CAS_KIT}
        game="cas"
        title="반말 귀"
        qs={qs}
        nextLabel="다음 말"
        endNote="하나도 안 놓쳤어요. 옆자리 말투도 이제 들려요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page cs-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">반말 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>줄여서 빨리 말해요</h2>
        <p className="small muted" style={{ margin: '2px 0 6px' }}>반말 한 줄을 듣고 뜻을 골라요</p>
        <div className="cs-list">
          {CAS_ORDER.map((k) => (
            <div key={k} className="cs-item"><b>{CAS_CUTS[k].cut}</b><small>{CAS_CUTS[k].mean}</small></div>
          ))}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
