// 빠른 말 귀 (concept 11-119): 친구끼리 하는 빠른 말은 소리가 줄어요. 빠르게 듣고 뜻 고르기
// 맞힌 뒤 빠른 소리와 천천히 한 소리를 나란히 + 들어 보기 둘 + 줄어드는 소리 한 줄
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FAST_RULES, FAST_RULE, FAST_RATE, SLOW_RATE, fastRound, fastWords } from '../lib/fast.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

function FastResult({ q }) {
  return (
    <>
      <div className="an-mean">{q.mean}</div>
      <div className="fs-cmp">
        <span>빠르게</span><b className="f">{q.piece.ko}</b>
        <span>천천히</span><b>{q.piece.slowKo}</b>
      </div>
      <div className="fs-btns">
        <button className="ob-btn sm" onClick={() => { unlock(); speak(q.say, FAST_RATE); }}><span className="t">빠르게 듣기</span></button>
        <button className="ob-btn sm" onClick={() => { unlock(); speak(q.slow.ja, SLOW_RATE); }}><span className="t">천천히 듣기</span></button>
      </div>
      <div className="ln-rule"><b>{FAST_RULE[q.rule].name}</b><span>{FAST_RULE[q.rule].line}</span></div>
    </>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const FAST_KIT = {
  name: '빠른 말 귀',
  tag: () => '빠르게',
  ask: '무슨 뜻일까요?',
  optsClass: 'dr-opts cs-opts',
  fold: true,
  words: fastWords,
  result: (q) => <FastResult q={q} />,
};

export default function Fast() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => fastRound(today, round), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        {...FAST_KIT}
        game="fast"
        title="빠른 말 귀"
        qs={qs}
        nextLabel="다음"
        endNote="하나도 안 놓쳤어요. 줄어든 소리에 귀가 익었어요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page fs-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">빠른 말 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>친구끼리 하는 빠른 말</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>빨라서 놓치는 말을 다시 들어요</p>
        <div className="fs-rules">
          {FAST_RULES.map(([k, name, from, gloss]) => <div key={k}><b>{name}</b><span>← {from}<small>{gloss}</small></span></div>)}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
