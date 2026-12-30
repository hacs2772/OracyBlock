// 해도 되나 귀 (시안 45 B, concept 11-157): 해도 되는지 · 안 되는지를 말끝으로 갈라 듣기. 보기 다섯은 늘 같은 자리, 같은 표시
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MAY_KINDS, mayAgain, mayRound, mayWords, missedMay } from '../lib/may.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 한글 발음에서 꼭 들을 덩어리만 진하게 */
const marked = (q) => { const i = q.ko.indexOf(q.word.ko); return i < 0 ? q.ko : <>{q.ko.slice(0, i)}<b className="en-tail">{q.word.ko}</b>{q.ko.slice(i + q.word.ko.length)}</>; };

/** 표시 다섯: 동그라미 · 가위표 · 점선 동그라미 · 느낌표 · 위 화살표 */
const SIGN = {
  ok: <circle cx="16" cy="16" r="10" />,
  no: <path d="M7 7l18 18M25 7L7 25" />,
  free: <circle cx="16" cy="16" r="10" strokeDasharray="4.6 5.2" />,
  must: <><path d="M16 5v14" /><circle className="f" cx="16" cy="26" r="2.6" /></>,
  good: <path d="M16 27V6M7 15l9-9 9 9" />,
};
const Sign = ({ k }) => <svg className={'my-sg ' + k} viewBox="0 0 32 32" aria-hidden="true">{SIGN[k]}</svg>;
const Row = ({ k, text }) => <span className="my-row"><Sign k={k} /><b>{text}</b></span>;
const keyOf = (answer) => MAY_KINDS.find((x) => x.answer === answer).key;

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const MAY_KIT = {
  ask: '해도 된대요?',
  stage: false,
  optsClass: 'gv-opts my-opts',
  renderOpt: (m) => <Row k={keyOf(m)} text={m} />,
  words: mayWords,
  line: (q, solved) => ({ ko: solved ? marked(q) : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      <p className="wn-all">{q.mean}</p>
      <div className="gv-ans"><Row k={q.kind} text={q.answer} /></div>
    </>
  ),
};

/** 말끝 다섯. 누르면 들려줘요. 놓친 말은 노랑 */
function Rules({ miss = [] }) {
  return (
    <div className="wc-rules my-rules">
      {MAY_KINDS.map((k) => (
        <button key={k.key} className={miss.includes(k.key) ? 'miss' : ''} onClick={() => { unlock(); speak(k.say, 0.8); }} aria-label={`${k.ko}, ${k.answer}, 들어 보기`}>
          <Sign k={k.key} /><b>{k.ko}</b><span>{k.answer}{k.also && <small>{k.also}</small>}</span>
        </button>
      ))}
    </div>
  );
}

export default function May() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? mayAgain(round.only, today, round.k) : mayRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...MAY_KIT}
        game="may"
        title="해도 되나 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 말끝까지 다 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <Rules miss={missedMay(qs, marks)} />}
        again2={(marks) => {
          const only = missedMay(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">해도 되나 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>신발을 벗으래, 안 벗어도 된대?</h2>
        <p className="small muted my-lead" style={{ margin: '2px 0 0' }}>앞말은 똑같이 들려요. 말끝 다섯만 잡으면 돼요.</p>
        <Rules />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
