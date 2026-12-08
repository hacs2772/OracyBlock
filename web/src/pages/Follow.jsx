// 이어 묻기 (concept 11-107): 상대 이야기를 듣고 아직 말하지 않은 것을 묻는 짧은 질문을 골라요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FOLLOW_Q, followRound, followWords } from '../lib/follow.js';
import { speak, unlock } from '../lib/speech.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, Play } from '../components/ui.jsx';

const ASK_KEYS = Object.keys(FOLLOW_Q);
const ansOf = (q) => FOLLOW_Q[q.ask];

export default function Follow() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => followRound(today, round).map((q) => ({ ...q, after: FOLLOW_Q[q.ask].ja })), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        game="fol"
        title="이어 묻기"
        qs={qs}
        ask="뭐라고 이어 물을까요?"
        stage={(q) => q.ko.length <= 22} // 긴 이야기는 그림을 빼서 보기 다섯 개가 SE 화면 안에
        optsClass="dr-opts fo-opts"
        nextLabel="다음 이야기"
        fold
        endNote="하나도 안 놓쳤어요. 이제 대화가 길어져요."
        words={followWords}
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
        result={(q) => (
          <>
            <p className="small muted fo-mean">{q.mean}</p>
            <div className="dr-pair">
              <div className="me"><b>{ansOf(q).ko}</b>{ansOf(q).mean}</div>
            </div>
            <div className="fo-heard">
              <div><span>이미 들었어요</span><div className="dr-parts">{q.heard.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div></div>
              <div><span>아직 몰라요</span><div className="dr-parts fo-new"><DrillPiece ko={q.unknown.ko} mean={q.unknown.mean} say={q.unknown.say} /></div></div>
            </div>
          </>
        )}
      />
    );
  }

  return (
    <div className="page cs-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">이어 묻기</div>
        <span style={{ width: 44 }} />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>짧게 물어서 길게</h2>
        <p className="small muted" style={{ margin: '2px 0 6px' }}>상대 이야기에서 아직 안 나온 것을 물어요. 이미 말한 걸 다시 물으면 안 들은 게 돼요. 눌러서 들어 보세요.</p>
        <div className="az-list">
          {ASK_KEYS.map((k) => (
            <button key={k} className="az-item" onClick={() => { unlock(); speak(FOLLOW_Q[k].ja, 0.85); }} aria-label={`${FOLLOW_Q[k].ko}, ${FOLLOW_Q[k].mean}, 들어 보기`}>
              <b>{FOLLOW_Q[k].ko}</b>
              <span>{FOLLOW_Q[k].mean}</span>
              <span className="play-dot sm"><Play size={10} /></span>
            </button>
          ))}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
