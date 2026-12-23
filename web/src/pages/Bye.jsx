// 헤어질 때 한마디 (concept 11-103): 상대의 작별 인사를 듣고 어울리는 대답을 골라요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BYE_REPLY, BYE_ORDER, byeRound, byeWords } from '../lib/bye.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, Play, AskBtn } from '../components/ui.jsx';

const plain = (s) => s.replace(/!$/, '');

/** 대답 여섯 가지 (누르면 들려줘요). on = 이번 문제 대답 */
function ByeGrid({ on }) {
  return (
    <div className="by-grid">
      {BYE_ORDER.map((k) => (
        <button key={k} className={'by-cell' + (k === on ? ' on' : '')} onClick={() => { unlock(); speak(BYE_REPLY[k].ja, 0.85); }} aria-label={`${BYE_REPLY[k].ko}, ${BYE_REPLY[k].mean}, 들어 보기`}>
          <b>{plain(BYE_REPLY[k].ko)}</b>
          <small>{plain(BYE_REPLY[k].mean)}</small>
        </button>
      ))}
    </div>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const BYE_KIT = {
  name: '헤어질 때',
  ask: '뭐라고 대답할까요?',
  optsClass: 'dr-opts by-opts',
  fold: true,
  words: byeWords,
  result: (q) => (
    <>
      <div className="dr-pair by-pair">
        <div className="t"><b>{q.key.ko}</b>{q.mean}</div>
        <div className="me"><b>{plain(BYE_REPLY[q.reply].ko)}</b>{plain(BYE_REPLY[q.reply].mean)}</div>
      </div>
      <ByeGrid on={q.reply} />
    </>
  ),
};

export default function Bye() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => byeRound(today, round).map((q) => ({ ...q, after: BYE_REPLY[q.reply].ja })), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        {...BYE_KIT}
        game="bye"
        title="헤어질 때"
        qs={qs}
        nextLabel="다음 인사"
        endNote="하나도 안 놓쳤어요. 웃으며 헤어질 수 있어요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">헤어질 때</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>웃으며 한마디</h2>
        <p className="small muted" style={{ margin: '2px 0 6px' }}>헤어질 때 이 여섯 마디로 대답해요</p>
        <div className="az-list">
          {BYE_ORDER.map((k) => (
            <button key={k} className="az-item" onClick={() => { unlock(); speak(BYE_REPLY[k].ja, 0.85); }} aria-label={`${BYE_REPLY[k].ko}, ${BYE_REPLY[k].mean}, 들어 보기`}>
              <b>{plain(BYE_REPLY[k].ko)}</b>
              <span>{plain(BYE_REPLY[k].mean)}<small>{BYE_REPLY[k].when}</small></span>
              <span className="play-dot sm"><Play size={10} /></span>
            </button>
          ))}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
