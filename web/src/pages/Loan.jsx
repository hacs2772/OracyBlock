// 외래어 귀 (concept 11-115): 일본식 소리로 바뀐 외래어가 든 문장을 듣고 무슨 얘기인지 골라요
// 맞히면 외래어 크게 + 소리가 어떻게 바뀌는지 한 줄
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LOAN_KINDS, LOAN_KIND_NAME, loanKind, loanRound, loanWords } from '../lib/loan.js';
import { unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

function LoanResult({ q }) {
  return (
    <>
      <div className="an-mean">{q.mean}</div>
      <div className="dr-parts">{q.keys.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
      <div className="ln-rule"><b>{q.rule[0]}</b><span>{q.rule[1]}</span></div>
    </>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const LOAN_KIT = {
  name: '외래어 귀',
  tag: (q) => LOAN_KIND_NAME[q.kind],
  ask: '무슨 얘기예요?',
  optsClass: 'dr-opts cs-opts',
  fold: true,
  words: loanWords,
  result: (q) => <LoanResult q={q} />,
};

export default function Loan() {
  const st = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const kind = loanKind(sp.get('k') || st.settings.loanKind);
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => loanRound(kind, today, round), [kind, today, round]);
  const start = (k) => {
    unlock();
    store.setSettings({ loanKind: k });
    setRound(0);
    setSp({ go: '1', k }, { replace: true });
  };

  if (started) {
    return (
      <Drill
        key={kind + round}
        {...LOAN_KIT}
        game="loan"
        title="외래어 귀"
        qs={qs}
        nextLabel="다음"
        endNote="하나도 안 놓쳤어요. 일본식 소리에 귀가 익었어요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
        again2={<button className="ob-btn sm" onClick={() => setSp({}, { replace: true })}><span className="t">묶음 바꾸기</span></button>}
      />
    );
  }

  return (
    <div className="page cs-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">외래어 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>어떤 말을 들어 볼까요?</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>일본식 소리로 바뀐 아는 말을 들어요</p>
        <div className="cl-places">
          {[['mix', '섞어서'], ...LOAN_KINDS].map(([k, name]) => (
            <button key={k} className={'ob-btn sm' + (k === kind ? ' coral' : '')} onClick={() => start(k)}><span className="t">{name}</span></button>
          ))}
        </div>
      </div>
      <div className="card an-tip">
        <b>이렇게 바뀌어요</b>
        <span>와이파이 → 와이화이 · 커피 → 코-히- · 서울 → 소-루 · 김치 → 키무치 · 편의점 → 콤비니</span>
      </div>
    </div>
  );
}
