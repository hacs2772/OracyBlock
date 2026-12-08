// 받아넘기기 (concept 11-110): 칭찬 · 고마움 · 사과 · 잘 부탁해요 · 안부에 정해진 한마디로 받아요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PRS_REPLY, PRS_ORDER, prsRound, prsWords } from '../lib/praise.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, Play } from '../components/ui.jsx';

/** 다섯 한마디 (누르면 들려줘요). on = 이번 문제 한마디 */
function PrsRules({ on }) {
  return (
    <div className="pr-rules">
      {PRS_ORDER.map((k) => (
        <button key={k} className={k === on ? 'on' : ''} onClick={() => { unlock(); speak(PRS_REPLY[k].ja, 0.85); }} aria-label={`${PRS_REPLY[k].ko}, ${PRS_REPLY[k].mean}, 들어 보기`}>
          {PRS_REPLY[k].ko.split(',')[0]}
        </button>
      ))}
    </div>
  );
}

export default function Praise() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => prsRound(today, round).map((q) => ({ ...q, after: PRS_REPLY[q.reply].ja })), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        game="prs"
        title="받아넘기기"
        qs={qs}
        ask="뭐라고 할까요?"
        optsClass="dr-opts by-opts"
        nextLabel="다음 말"
        fold
        endNote="하나도 안 놓쳤어요. 칭찬을 들어도 웃으며 받아요."
        words={prsWords}
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
        result={(q) => (
          <>
            <div className="dr-pair">
              <div className="t"><b>{q.key.ko}</b>{q.mean}</div>
              <div className="me"><b>{PRS_REPLY[q.reply].ko}</b>{PRS_REPLY[q.reply].mean}</div>
            </div>
            <PrsRules on={q.reply} />
          </>
        )}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">받아넘기기</div>
        <span style={{ width: 44 }} />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>정해진 한마디로 받아요</h2>
        <p className="small muted" style={{ margin: '2px 0 6px' }}>"일본어 잘하네요!"는 꼭 들어요. 칭찬 · 고마움 · 사과에는 이 다섯 마디. 눌러서 들어 보세요.</p>
        <div className="pr-list">
          {PRS_ORDER.map((k) => (
            <button key={k} className="pr-item" onClick={() => { unlock(); speak(PRS_REPLY[k].ja, 0.85); }} aria-label={`${PRS_REPLY[k].ko}, ${PRS_REPLY[k].mean}, 들어 보기`}>
              <span><b>{PRS_REPLY[k].ko}</b><small>{PRS_REPLY[k].mean} · {PRS_REPLY[k].when}</small></span>
              <span className="play-dot sm"><Play size={10} /></span>
            </button>
          ))}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
