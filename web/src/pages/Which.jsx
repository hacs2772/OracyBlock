// 어느 쪽 귀 (시안 43 B, concept 11-155): 두 가지를 견주는 말을 듣고 어느 쪽인지 고르기
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { WHICH_WORDS, missedWhich, whichAgain, whichRound, whichWords } from '../lib/which.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 한글 발음에서 꼭 들을 덩어리만 진하게 */
const marked = (q) => { const i = q.ko.indexOf(q.word.ko); return i < 0 ? q.ko : <>{q.ko.slice(0, i)}<b className="en-tail">{q.word.ko}</b>{q.ko.slice(i + q.word.ko.length)}</>; };

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const WHICH_KIT = {
  ask: (q) => q.ask,
  stage: false,
  optsClass: 'wc-opts',
  words: whichWords,
  line: (q, solved) => ({ ko: solved ? marked(q) : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      <p className="wn-all">{q.mean}</p>
      <p className="wc-ans">{q.ask} <b>{q.answer}</b></p>
    </>
  ),
};

/** 갈라 주는 말 다섯. 누르면 들려줘요. 놓친 말은 노랑 */
function Rules({ miss = [] }) {
  return (
    <div className="wc-rules">
      {Object.entries(WHICH_WORDS).map(([k, w]) => (
        <button key={k} className={miss.includes(k) ? 'miss' : ''} onClick={() => { unlock(); speak(w.say, 0.8); }} aria-label={`${w.ko}, ${w.mean}, ${w.rule}, 들어 보기`}>
          <b>{w.ko}</b><span>{w.mean}<small>{w.rule}</small></span>
        </button>
      ))}
    </div>
  );
}

export default function Which() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? whichAgain(round.only, today, round.k) : whichRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...WHICH_KIT}
        game="wch"
        title="어느 쪽 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 어느 쪽인지 다 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <Rules miss={missedWhich(qs, marks)} />}
        again2={(marks) => {
          const only = missedWhich(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">어느 쪽 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>라멘이 좋대, 우동이 좋대?</h2>
        <p className="small muted" style={{ margin: '2px 0 0' }}>두 단어가 다 들려도 거꾸로 듣기 쉬워요. 갈라 주는 말 다섯만 잡으면 돼요.</p>
        <Rules />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
