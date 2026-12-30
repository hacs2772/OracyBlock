// 그때와 지금 (시안 45 C, concept 11-157): /then/대화id. 한 달 넘게 전에 많이 튕긴 말을 다시 듣고 두 탑을 견줘요. ?see=날짜 는 지난 기록
import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { talkById } from '../content/build.js';
import { agoText, keepThen, sumOf, thenPick, thenQuestions, thenResult, thenShown, thenTitle, thenWords, timesText } from '../lib/then.js';
import { localDay } from '../lib/day.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { unlock } from '../lib/speech.js';
import { dayLabel } from '../lib/trip.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import Face, { FACE_OF, faceFor } from '../components/Face.jsx';
import { ThenNow } from '../components/ThenNow.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

const KIT = {
  ask: '뭐라고 했을까요?',
  stage: false,
  words: thenWords,
  result: (q) => (
    <>
      <p className="wn-all">{q.mean}</p>
      <div className="dr-parts">{q.keys.slice(0, 2).map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
    </>
  ),
};

export default function Then() {
  const { id } = useParams();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const st = useStore();
  const [today] = useState(() => localDay());
  const talk = talkById(id);
  const see = sp.get('see');
  const old = see ? thenShown(st.thenNow).find((r) => r.id === id && r.day === see) : null;
  const [pick, setPick] = useState(undefined); // undefined 아직 · null 없음
  const [step, setStep] = useState('ready'); // ready | go | end | more
  const [res, setRes] = useState(null);
  const [more, setMore] = useState(null); // 이 말만 한 번 더 { only: 차례들, n: 몇 번째, ok }
  useEffect(() => {
    if (see || !talk) return;
    Promise.all([quiet('/then'), quiet('/progress')]).then(([rows, prog]) => setPick(thenPick((rows || []).filter((r) => r.talkId === id), store.s.thenNow, localDay(), prog?.plays || [])));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const face = (qs) => qs.map((q) => ({ ...q, face: faceFor(talk, q.who) }));
  const turns = pick?.turns || old?.t || [];
  const qs = useMemo(() => (step === 'go' ? face(thenQuestions(id, turns, today)) : step === 'more' ? face(thenQuestions(id, turns, today + more.n, more.only)) : []), [step, more?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!talk || (see && !old)) return <Navigate to="/tower?tab=rec" replace />;

  const back = () => (window.history.length > 1 ? nav(-1) : nav('/'));
  if (step === 'go') {
    return <Drill {...KIT} game="thn" title={talk.partner} qs={qs} nextLabel="다음 말" onBack={() => setStep('ready')}
      end={(w) => <Done onDone={() => { const r = thenResult(pick, w, today); store.set({ thenNow: keepThen(store.s.thenNow, r) }); setRes(r); setStep('end'); }} />} />;
  }
  if (step === 'more') {
    return <Drill key={more.n} {...KIT} game="thn" title={talk.partner} qs={qs} nextLabel="다음 말" onBack={() => setStep('end')}
      end={(w) => <Done onDone={() => { setMore({ ...more, ok: w.filter((x) => !x).length }); setStep('end'); window.scrollTo(0, 0); }} />} />;
  }

  const r = old || res;
  const missed = r ? r.t.filter((x) => x[3]).map((x) => x[0]) : [];
  const askMore = missed.length > 0 && !(more?.ok != null && more.ok === more.only.length); // 다시 다 맞혔으면 그만
  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={old ? back : () => nav('/')} aria-label="뒤로"><Back /></button>
      <div className="ttl">그때와 지금<span className="small muted dr-sub">{talk.partner} · {talk.place}</span></div>
      <AskBtn />
    </div>
  );
  if (r) {
    const again = () => { unlock(); setMore({ only: missed, n: (more?.n || 0) + 1, ok: null }); setStep('more'); };
    const words = r.low ? thenWords(thenQuestions(id, r.t, today, missed)) : [];
    return (
      <div className="page thn-page">
        {top}
        {r.low ? (
          <div className="card thn-low">
            <h1>오늘은 이 단어만 챙겨요</h1>
            <div className="dr-parts">{words.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
            <p className="small muted">오늘 복습에 넣어 두었어요. 귀가 피곤한 날도 있어요.</p>
          </div>
        ) : (
          <>
            <h1 className="thn-h">{thenTitle(r)}</h1>
            <ThenNow r={r} today={today} />
          </>
        )}
        {more?.ok != null && <p className="thn-more" aria-live="polite">다시 들은 말 {more.only.length}개 중 {more.ok}개를 한 번에 맞혔어요</p>}
        {askMore && <button className={'ob-btn' + (old ? '' : ' coral')} onClick={again}><span className="t">{missed.length > 1 ? `튕긴 말 ${missed.length}개만 한 번 더` : '이 말만 한 번 더'}</span></button>}
        {!old && <button className={'ob-btn' + (askMore ? ' sm' : ' coral')} onClick={() => nav('/')}><span className="t">홈으로</span></button>}
        {!old && !r.low && <p className="small muted thn-note">내 탑의 기록 칸에 남아요. 쌓은 층과 금은 그대로예요.</p>}
      </div>
    );
  }
  return (
    <div className="page thn-page">
      {top}
      {pick === undefined ? <p className="small muted">기록을 불러오는 중이에요</p> : !pick ? (
        <>
          <p className="card small">지금은 견줄 기록이 없어요. 한 달이 지난 대화 가운데 많이 튕긴 게 있으면 홈에서 알려 드려요.</p>
          <button className="ob-btn coral" onClick={() => nav('/')}><span className="t">홈으로</span></button>
        </>
      ) : (
        <>
          <div className="card thn-start">
            <Face kind={FACE_OF[id]} size={64} />
            <h1>{dayLabel(pick.day).split(' (')[0]}에 {timesText(pick.n)} 튕겼어요</h1>
            <p>그날 들은 말 {pick.turns.length}개를 똑같이 다시 들어요. 다 들으면 그때 탑과 오늘 탑을 나란히 세워 드려요.</p>
          </div>
          <button className="ob-btn coral" onClick={() => { unlock(); setStep('go'); }}><span className="t">다시 듣기</span></button>
        </>
      )}
    </div>
  );
}

/** 문제가 끝나면 화면을 바꿔요 (그리는 도중에 상태를 바꾸지 않게) */
function Done({ onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 0); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="page" />;
}
