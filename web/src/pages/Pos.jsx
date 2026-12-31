// 어디에 있나 귀 (시안 46 B, concept 11-158): 듣고 물건이 있는 그림을 골라요. 위 · 밑이라고 글로 적어 두지 않아요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { POS_KINDS, missedPos, posAgain, posRound, posWords } from '../lib/pos.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import PosPic from '../components/PosPic.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 한글 발음에서 자리 말만 진하게 */
const marked = (q) => { const i = q.ko.indexOf(q.word.ko); return i < 0 ? q.ko : <>{q.ko.slice(0, i)}<b className="en-tail">{q.word.ko}</b>{q.ko.slice(i + q.word.ko.length)}</>; };
const keyOf = (answer) => POS_KINDS.find((x) => x.answer === answer).key;

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const POS_KIT = {
  ask: '어디에 있대요?',
  stage: false,
  optsClass: 'pb-opts',
  renderOpt: (m, q) => <PosPic kind={keyOf(m)} base={q.base} item={q.item} width="100%" />,
  optLabel: (m) => `${m}에 있는 그림`,
  words: posWords,
  line: (q, solved) => ({ ko: solved ? marked(q) : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <div className="pb-ans">
        <PosPic kind={q.kind} base={q.base} item={q.item} width={132} />
        <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      </div>
      <p className="wn-all">{q.mean}</p>
    </>
  ),
};

/** 자리 다섯. 누르면 들려줘요. 놓친 말은 노랑 */
function Rules({ miss = [] }) {
  return (
    <div className="pb-rules">
      {POS_KINDS.map((k) => (
        <button key={k.key} className={miss.includes(k.key) ? 'miss' : ''} onClick={() => { unlock(); speak(k.say, 0.8); }} aria-label={`${k.ko}, ${k.answer}, 들어 보기`}>
          <PosPic kind={k.key} base="desk" item="bag" width={68} />
          <span><b>{k.ko}</b><small>{k.answer}{k.also && `, ${k.also}도`}</small></span>
        </button>
      ))}
    </div>
  );
}

export default function Pos() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? posAgain(round.only, today, round.k) : posRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...POS_KIT}
        game="pos"
        title="어디에 있나 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 어디 있는지 다 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <Rules miss={missedPos(qs, marks)} />}
        again2={(marks) => {
          const only = missedPos(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">어디에 있나 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>가방은 책상 위? 밑?</h2>
        <p className="small muted my-lead" style={{ margin: '2px 0 0' }}>이 다섯 마디만 들리면 바로 찾아요.</p>
        <Rules />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
