// 말끝 귀 (시안 34 C, concept 11-145): 끝소리 하나로 갈라지는 뜻을 골라요
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { endRound, endWords, missedEnds, addEnds, endKind, END_KINDS, END_VERBS } from '../lib/ending.js';
import { speak, unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn, Play } from '../components/ui.jsx';

/** 끝 화면: 이번에 놓친 끝소리와 지금까지 몇 번 놓쳤는지 */
function Missed({ qs, marks }) {
  const st = useStore();
  const saved = useRef(false);
  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    store.set({ endEar: addEnds(store.s.endEar, qs, marks) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const kinds = missedEnds(qs, marks);
  if (!kinds.length) return null;
  return (
    <div className="en-miss">
      <h3>놓친 끝소리</h3>
      <div className="en-row">
        {kinds.map((k) => {
          const [, ko, mean] = endKind(k);
          const [m, t] = st.endEar?.[k] || [0, 0];
          return <span key={k} className="en-kind"><b>{ko}</b><span>{mean}</span>{t > 2 && <small>지금까지 {t}번 중 {m}번</small>}</span>;
        })}
      </div>
    </div>
  );
}

export default function Ending() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, only: [] });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => endRound(today, round.n, round.only), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.n}
        game="end"
        title="말끝 귀"
        qs={qs}
        ask="무슨 뜻일까요?"
        stage={false}
        nextLabel="다음 말"
        endNote="하나도 안 놓쳤어요. 끝소리까지 들렸어요."
        words={endWords}
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, only: [] }))}
        again2={(marks) => {
          const only = missedEnds(qs, marks);
          return only.length > 0 && only.length < END_KINDS.length && <button className="ob-btn sm" onClick={() => setRound((r) => ({ n: r.n + 1, only }))}><span className="t">놓친 끝소리만</span></button>;
        }}
        line={(q, solved) => ({ ko: solved ? <>{q.pre} {q.head}<b className="en-tail">{q.tail}</b></> : q.ko, ja: q.ja })}
        endExtra={(marks) => <Missed qs={qs} marks={marks} />}
        result={(q) => (
          <>
            <button className="en-word" onClick={() => { unlock(); speak(q.word, 0.8); }} aria-label={`${q.short}, ${q.mean}, 들어 보기`}>
              <span className="en-ko"><i>{q.head}</i><b>{q.tail}</b></span>
              <span className="en-mean">{q.mean}</span>
            </button>
            <p className="small muted en-cap">같은 단어, 다른 끝소리</p>
            <div className="en-others">
              {q.others.map((o) => (
                <button key={o.kind} onClick={() => { unlock(); speak(o.word, 0.85); }} aria-label={`${o.ko}, ${o.mean}, 들어 보기`}>
                  <span>{o.head}<b>{o.tail}</b></span><small>{o.mean}</small>
                </button>
              ))}
            </div>
          </>
        )}
      />
    );
  }

  const eat = END_VERBS[0];
  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">말끝 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>먹었어? 먹자? 먹고 싶어?</h2>
        <p className="small muted" style={{ margin: '2px 0 0' }}>앞은 똑같고 끝소리만 달라요. 끝까지 듣고 뜻을 골라요.</p>
        <div className="en-list">
          {eat.forms.map(([jh, jt, , head, tail, mean]) => (
            <button key={tail} onClick={() => { unlock(); speak(jh + jt, 0.85); }} aria-label={`${head}${tail}, ${mean}, 들어 보기`}>
              <span className="en-ko"><i>{head}</i><b>{tail}</b></span><span className="en-m">{mean}</span><span className="play-dot sm"><Play size={10} /></span>
            </button>
          ))}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
