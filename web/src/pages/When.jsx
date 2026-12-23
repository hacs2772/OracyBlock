// 언제 귀 (시안 35 C, concept 11-146): 듣고 시간 줄에서 언제 얘기인지 골라요
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { whenRound, whenWords, whenWord, missedWhen, addWhen, WHEN_ROWS, WHEN_WORDS } from '../lib/when.js';
import { speak, unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn, Play } from '../components/ui.jsx';

/** 내 시간 줄: 만난 말이 옛날부터 앞으로 순서로 쌓여요. 놓친 말은 분홍 */
function TimeLine({ log }) {
  const met = WHEN_WORDS.filter((w) => log?.[w.id] !== undefined).length;
  if (!met) return null;
  return (
    <div className="wn-mine">
      <h3>내 시간 줄 <small>{WHEN_WORDS.length}개 중 {met}개 만났어요</small></h3>
      {WHEN_ROWS.map(([name, ids]) => {
        const has = ids.filter((id) => log[id] !== undefined);
        return has.length > 0 && (
          <div key={name} className="wn-row">
            <span>{name}</span>
            <div>
              {has.map((id) => {
                const w = whenWord(id);
                return <button key={id} className={log[id] ? 'ok' : 'miss'} onClick={() => { unlock(); speak(w.kana, 0.85); }} aria-label={`${w.ko}, ${w.mean}, ${log[id] ? '알아들었어요' : '놓쳤어요'}, 들어 보기`}>{w.ko}</button>;
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EndLine({ qs, marks }) {
  const st = useStore();
  const saved = useRef(false);
  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    store.set({ whenEar: addWhen(store.s.whenEar, qs, marks) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <TimeLine log={st.whenEar} />;
}

export default function When() {
  const nav = useNavigate();
  const st = useStore();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, only: [] });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => whenRound(today, round.n, round.only), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.n}
        game="whn"
        title="언제 귀"
        qs={qs}
        ask={(q) => (
          <>
            언제 얘기일까요?
            <span className="wn-ax" aria-hidden="true"><span>지난 일</span><i style={{ left: `${Math.max(9, Math.min(91, q.now))}%` }}>지금</i><span>앞으로</span></span>
          </>
        )}
        stage={false}
        optsClass="wn-slots"
        nextLabel="다음 말"
        endNote="하나도 안 놓쳤어요. 언제 얘기인지까지 들렸어요."
        words={whenWords}
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, only: [] }))}
        again2={(marks) => {
          const only = missedWhen(qs, marks);
          return only.length > 0 && <button className="ob-btn sm" onClick={() => setRound((r) => ({ n: r.n + 1, only }))}><span className="t">놓친 말만 다시</span></button>;
        }}
        line={(q, solved) => ({ ko: solved ? <>{q.pre}<b className="en-tail">{q.word.ko}</b>{q.post}</> : q.ko, ja: q.ja })}
        endExtra={(marks) => <EndLine qs={qs} marks={marks} />}
        result={(q) => (
          <>
            <p className="wn-all">{q.mean}</p>
            <div className="wn-two">
              <button className="wn-big" onClick={() => { unlock(); speak(q.word.say, 0.8); }} aria-label={`${q.word.ko}, ${q.word.mean}, 들어 보기`}>
                <b>{q.word.ko}</b><span>{q.word.mean}</span>
              </button>
              <button className="wn-pair" onClick={() => { unlock(); speak(q.pair.say, 0.8); }} aria-label={`헷갈리는 짝 ${q.pair.ko}, ${q.pair.mean}, 들어 보기`}>
                <small>헷갈리는 짝</small><b>{q.pair.ko}</b><span>{q.pair.mean}</span>
              </button>
            </div>
          </>
        )}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">언제 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>어제야, 내일이야?</h2>
        <p className="small muted" style={{ margin: '2px 0 0' }}>짧은 말을 듣고 언제 얘기인지 시간 줄에서 골라요.</p>
        <div className="wn-try">
          {['ototoi', 'sakki', 'atode', 'asatte'].map((id) => {
            const w = whenWord(id);
            return (
              <button key={id} onClick={() => { unlock(); speak(w.kana, 0.85); }} aria-label={`${w.ko}, ${w.mean}, 들어 보기`}>
                <b>{w.ko}</b><span>{w.mean}</span><span className="play-dot sm"><Play size={10} /></span>
              </button>
            );
          })}
        </div>
        <TimeLine log={st.whenEar} />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
