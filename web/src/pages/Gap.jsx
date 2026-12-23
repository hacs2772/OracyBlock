// 빈칸 귀 (concept 11-121): 문장 속 단어 하나가 "삐-"로 가려져도, 아는 말만 잡아서 뜻을 골라요
// 실제 여행에서는 모르는 단어가 꼭 하나씩 섞여요. 다 못 알아들어도 통하면 돼요
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { gapRound, gapWords, GAP_MARK } from '../lib/gap.js';
import { speakAs, speakGap, unlock } from '../lib/speech.js';
import { useStore } from '../lib/store.js';
import { latestByTalk } from '../lib/progress.js';
import { quiet } from '../lib/api.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, Play, AskBtn } from '../components/ui.jsx';

const Beep = () => <span className="gp-beep">삐-</span>;
/** 보기: 가린 자리를 작은 회색 칸으로 */
const masked = (m) => {
  const [a, b] = m.split(GAP_MARK);
  return <span>{a}<span className="gp-hole" aria-hidden="true" />{b}</span>;
};

function GapResult({ q }) {
  return (
    <>
      <div className="dr-pair">
        <div className="t"><b>{q.word.ko}</b>{q.mean}</div>
      </div>
      <div className="gp-row">
        <span className="small muted">가린 말</span>
        <div className="dr-parts"><DrillPiece ko={q.word.ko} mean={q.word.mean} say={q.word.say} /></div>
      </div>
      {q.caught.length > 0 && (
        <div className="gp-row">
          <span className="small muted">잡은 말</span>
          <div className="dr-parts">{q.caught.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
        </div>
      )}
    </>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const GAP_KIT = {
  name: '빈칸 귀',
  optsClass: 'dr-opts gp-opts',
  ask: '삐- 빼고 들으면 무슨 말?',
  fold: true,
  optLabel: (m) => m.replace(GAP_MARK, '모르는 말'),
  renderOpt: (m) => masked(m),
  words: gapWords,
  play: (q, rate, solved, face) => (solved ? speakAs(q.say, rate, face) : speakGap(q.gap.ja[0], q.gap.ja[1], rate, face)),
  line: (q, solved) => (solved
    ? { ko: <>{q.gap.ko[0]}<b className="gp-word">{q.word.ko}</b>{q.gap.ko[1]}</>, ja: q.say }
    : { ko: <>{q.gap.ko[0]}<Beep />{q.gap.ko[1]}</>, ja: q.ja }),
  result: (q) => <GapResult q={q} />,
};

export default function Gap() {
  const nav = useNavigate();
  const st = useStore();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [prog, setProg] = useState(null);
  useEffect(() => {
    quiet('/progress').then((p) => setProg(p || { plays: [] }));
  }, []);
  // 한 판을 시작한 뒤에 기록이 와도 문제가 바뀌지 않게, 시작할 때의 끝낸 대화로 고정해요
  const [doneAt, setDoneAt] = useState(null);
  const done = useMemo(() => [...latestByTalk(prog?.plays).keys()], [prog]);
  const qs = useMemo(() => gapRound(doneAt || done, st.level, today, round), [doneAt, done, st.level, today, round]);
  const start = () => {
    unlock();
    setDoneAt(done);
    setSp({ go: '1' }, { replace: true });
  };

  if (started && (prog || doneAt)) {
    return (
      <Drill
        key={round}
        {...GAP_KIT}
        game="gap"
        title="빈칸 귀"
        qs={qs}
        nextLabel="다음"
        endNote="하나도 안 놓쳤어요. 모르는 말이 섞여도 아는 말로 잡아요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page gp-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">빈칸 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>모르는 말이 하나 섞여도</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>"삐-" 말고 아는 말만 잡아요</p>
        <button className="gp-ex" onClick={() => { unlock(); speakGap('', 'まで行くんですか？', 0.9); }} aria-label="예시 들어 보기">
          <span><Beep />마데 이꾼데스까?</span>
          <span className="play-dot sm"><Play size={10} /></span>
        </button>
        <p className="small muted gp-ex-t">"어디까지"를 몰라도 <b>마데</b> · <b>이꾼데스까</b>만 잡으면 "○○까지 가세요?"</p>
      </div>
      <button className="ob-btn coral" onClick={start}><span className="t">한 판 시작</span></button>
    </div>
  );
}
