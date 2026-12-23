// 맞장구 (concept 11-97): 옆자리 사람이 자기 이야기를 하면 어울리는 한마디를 골라요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AIZ, AIZ_ORDER, aizRound, aizWords } from '../lib/aizuchi.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, Play, AskBtn } from '../components/ui.jsx';

/** 맞장구 7개 목록: 누르면 들려줘요 */
export function AizList() {
  return (
    <div className="az-list">
      {AIZ_ORDER.map((k) => (
        <button key={k} className="az-item" onClick={() => { unlock(); speak(AIZ[k].ja, 0.85); }} aria-label={`${AIZ[k].ko}, ${AIZ[k].mean}, 들어 보기`}>
          <b>{AIZ[k].ko}</b>
          <span>{AIZ[k].mean}<small>{AIZ[k].when}</small></span>
          <span className="play-dot sm"><Play size={10} /></span>
        </button>
      ))}
    </div>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const AIZ_KIT = {
  name: '맞장구',
  ask: '뭐라고 맞장구칠까요?',
  optsClass: 'dr-opts az-opts',
  words: aizWords,
  result: (q) => (
    <>
      <div className="dr-pair">
        <div className="t"><b>{q.key.ko}</b>{q.mean}</div>
        <div className="me"><b>{AIZ[q.react].ko}</b>{AIZ[q.react].mean}</div>
      </div>
      <p className="small muted az-when">{AIZ[q.react].ko}: {AIZ[q.react].when}에</p>
    </>
  ),
};

export default function Aizuchi() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => aizRound(today, round).map((q) => ({ ...q, after: AIZ[q.react].ja })), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        {...AIZ_KIT}
        game="aiz"
        title="맞장구"
        qs={qs}
        nextLabel="다음 이야기"
        endNote="하나도 안 놓쳤어요. 대화에서도 써 보세요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page az-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">맞장구</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>이야기에 한마디 얹기</h2>
        <p className="small muted" style={{ margin: '2px 0 6px' }}>이 일곱 마디로 이야기를 이어 가요</p>
        <AizList />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
