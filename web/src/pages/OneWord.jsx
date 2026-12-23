// 단어 하나로 다시 (concept 11-118): 길게 말했는데 상대가 "에?" 하면, 핵심 단어 하나만 다시 말해요
// 맞히면 상대가 알아듣고, 짧게 말하는 법 한 줄 (누르면 들려줘요)
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { onewordRound, onewordWords } from '../lib/oneword.js';
import { speak, unlock } from '../lib/speech.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, Play, AskBtn } from '../components/ui.jsx';

function OneResult({ q }) {
  return (
    <>
      <div className="dr-pair">
        <div className="t"><b>{q.back.ko}</b>{q.back.mean}</div>
      </div>
      <div className="dr-parts"><DrillPiece ko={q.key.ko} mean={q.key.mean} say={q.key.say} /></div>
      <button className="ow-short" onClick={() => { unlock(); speak(q.short.ja, 0.85); }} aria-label={`${q.short.ko}, 들어 보기`}>
        <span><small>짧게 말하면</small><b>{q.short.ko}</b></span>
        <span className="play-dot sm"><Play size={10} /></span>
      </button>
    </>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const ONE_KIT = {
  name: '단어 하나로 다시',
  stage: false,
  ask: '단어 하나만 다시 말하면?',
  optsClass: 'dr-opts ow-opts',
  fold: true,
  words: onewordWords,
  result: (q) => <OneResult q={q} />,
};

export default function OneWord() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => onewordRound(today, round), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        {...ONE_KIT}
        game="one"
        title="단어 하나로 다시"
        qs={qs}
        nextLabel="다음"
        endNote="하나도 안 놓쳤어요. 안 통하면 단어 하나로 다시 말해요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page ow-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">단어 하나로 다시</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>길게 말했는데 "에?" 하면</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>꼭 필요한 단어 하나만 말해요</p>
        <div className="ow-ex">
          <div className="ow-ex-long">스미마셍, 코레, 후꾸로니 이레떼 모라에마스까?</div>
          <div className="ow-ex-short"><b>후꾸로</b>, 오네가이시마스.</div>
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
