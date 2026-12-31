// 맛 귀 (시안 47 B, concept 11-159): 듣고 어떤 맛인지 골라요. 다섯 맛의 자리는 늘 같아요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { TASTE_KINDS, TASTE_NEAR, missedTaste, tasteAgain, tasteKind, tasteRound, tasteWords } from '../lib/taste.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import TastePic from '../components/TastePic.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 한글 발음에서 맛 말만 진하게 */
const marked = (q) => { const i = q.ko.indexOf(q.word.ko); return i < 0 ? q.ko : <>{q.ko.slice(0, i)}<b className="en-tail">{q.word.ko}</b>{q.ko.slice(i + q.word.ko.length)}</>; };
const keyOf = (answer) => TASTE_KINDS.find((x) => x.answer === answer).key;

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const TASTE_KIT = {
  ask: '맛이 어떻대요?',
  stage: false,
  optsClass: 'tst-opts',
  renderOpt: (m) => <><TastePic kind={keyOf(m)} /><span>{m}</span></>,
  words: tasteWords,
  line: (q, solved) => ({ ko: solved ? marked(q) : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <div className="pb-ans">
        <TastePic kind={q.kind} width={84} />
        <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      </div>
      <p className="wn-all">{q.mean}</p>
    </>
  ),
};

/** 맛 다섯. 누르면 들려줘요. 놓친 맛은 노랑. near: 거의 똑같이 들리는 둘도 */
function Rules({ miss = [], near }) {
  return (
    <>
      <div className="pb-rules tst-rules">
        {TASTE_KINDS.map((k) => (
          <button key={k.key} className={miss.includes(k.key) ? 'miss' : ''} onClick={() => { unlock(); speak(k.say, 0.8); }} aria-label={`${k.ko}, ${k.answer}, 들어 보기`}>
            <TastePic kind={k.key} width={42} />
            <span><b>{k.ko}</b><small>{k.answer}</small></span>
          </button>
        ))}
      </div>
      {near && (
        <>
          <p className="tst-near-h">{near}</p>
          <div className="tst-near">
            {TASTE_NEAR.map(([key, like]) => {
              const k = tasteKind(key);
              return <button key={key} onClick={() => { unlock(); speak(k.say, 0.7); }} aria-label={`${k.ko}, ${k.answer}, ${like}, 천천히 들어 보기`}><b>{k.ko}</b><small>{k.answer}. {like}</small></button>;
            })}
          </div>
        </>
      )}
    </>
  );
}

export default function Taste() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? tasteAgain(round.only, today, round.k) : tasteRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...TASTE_KIT}
        game="tst"
        title="맛 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 맛이 다 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => { const miss = missedTaste(qs, marks); return <Rules miss={miss} near={miss.some((k) => TASTE_NEAR.some(([x]) => x === k)) ? '헷갈린 두 소리' : ''} />; }}
        again2={(marks) => {
          const only = missedTaste(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">맛 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>짜대요? 시대요?</h2>
        <p className="small muted my-lead" style={{ margin: '2px 0 0' }}>이 다섯 마디면 밥집 얘기가 들려요.</p>
        <Rules near="거의 똑같이 들려요" />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
