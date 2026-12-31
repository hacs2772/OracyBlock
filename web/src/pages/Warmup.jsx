// 귀 풀기 (시안 46 C, concept 11-158): /back. 일주일 넘게 쉬고 온 날, 예전에 한 번에 알아듣던 말 다섯 개. 쌓은 층으로는 안 세요
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { talkById } from '../content/build.js';
import { backQuestions, comebackOf } from '../lib/comeback.js';
import { thenWords } from '../lib/then.js';
import { localDay } from '../lib/day.js';
import { quiet } from '../lib/api.js';
import { store } from '../lib/store.js';
import { speakAs, unlock } from '../lib/speech.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import Face, { faceFor } from '../components/Face.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

function Done({ onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 0); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="page" />;
}

export default function Warmup() {
  const nav = useNavigate();
  const [today] = useState(() => localDay());
  const [qs, setQs] = useState(undefined); // undefined 아직 · null 권할 것 없음
  const [wrongs, setWrongs] = useState(null);
  useEffect(() => {
    Promise.all([quiet('/progress'), quiet('/tower')]).then(([p, t]) => {
      const c = p && comebackOf({ plays: p.plays, activeDays: t?.activeDays, lastDrill: store.s.lastDrill, comeback: store.s.comeback, today });
      setQs(c ? backQuestions(c.lines, today).map((q) => ({ ...q, face: faceFor(talkById(q.talk), q.who) })) : null);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (qs === null) return <Navigate to="/" replace />;
  if (!qs) return <div className="page"><p className="small muted">예전에 듣던 말을 꺼내는 중이에요</p></div>;
  if (!wrongs) {
    return (
      <Drill
        game="bck" title="귀 풀기" qs={qs} ask="뭐라고 했을까요?" stage={false} nextLabel="다음 말" words={thenWords}
        tag={(q) => talkById(q.talk).place.split(',')[0]}
        onBack={() => nav('/')}
        result={(q) => (
          <>
            <p className="wn-all">{q.mean}</p>
            <div className="dr-parts">{q.keys.slice(0, 2).map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
          </>
        )}
        end={(w) => <Done onDone={() => { store.set({ comeback: { day: today } }); setWrongs(w); window.scrollTo(0, 0); }} />}
      />
    );
  }
  const ok = wrongs.filter((x) => !x).length;
  return (
    <div className="page bk-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/')} aria-label="홈으로"><Back /></button>
        <div className="ttl">귀 풀기</div>
        <AskBtn />
      </div>
      <h1 className="thn-h">{ok === qs.length ? '귀가 다 풀렸어요' : `${qs.length}개 중 ${ok}개가 바로 들렸어요`}</h1>
      <div className="card bk-rows">
        {qs.map((q, k) => (
          <button key={k} className={wrongs[k] ? 'miss' : ''} onClick={() => { unlock(); speakAs(q.say, 0.9, q.face); }} aria-label={`${q.ko}, ${q.mean}, 다시 듣기`}>
            <Face kind={q.face} size={34} />
            <span><b>{q.ko}</b><small>{q.mean}</small></span>
          </button>
        ))}
      </div>
      {ok < qs.length && <p className="small muted bk-note">노란 말의 단어는 오늘 복습에 넣어 두었어요.</p>}
      <button className="ob-btn coral" onClick={() => nav('/')}><span className="t">홈으로</span></button>
    </div>
  );
}
