// 한 말 두 뜻 (시안 36 C, concept 11-147): 장면을 보고, 이번에는 무슨 뜻인지 골라요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { twoRound, twoWords, twoWord, twoTally, missedTwo, TWO_WORDS } from '../lib/twomean.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn, Play } from '../components/ui.jsx';

/** 끝 화면: 이번 판 단어마다 두 뜻 (놓친 뜻은 분홍) */
function Tally({ qs, marks }) {
  return (
    <div className="tm-end">
      {twoTally(qs, marks).map((x) => (
        <button key={x.id} onClick={() => { unlock(); speak(x.word.say, 0.85); }} aria-label={`${x.word.ko}, ${x.senses.map((s) => `${s.mean} ${s.ok ? '맞힘' : '놓침'}`).join(', ')}, 들어 보기`}>
          <b>{x.word.ko}</b>
          <span>{x.senses.map((s) => <i key={s.s} className={s.ok ? 'ok' : 'miss'}>{s.mean}</i>)}</span>
        </button>
      ))}
    </div>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const TWO_KIT = {
  name: '한 말 두 뜻',
  ask: '이번에는 무슨 뜻일까요?',
  stage: false,
  words: twoWords,
  line: (q, solved) => ({ ko: solved ? <>{q.pre}<b className="en-tail">{q.word.ko}</b>{q.post}</> : q.ko, ja: solved ? q.full : q.ja }),
  result: (q) => (
    <>
      <p className="tm-all">{q.mean}</p>
      <div className="tm-two">
        <div className="on"><b>{q.sense[0]}</b><span>{q.sense[1]}</span></div>
        <div><b>{q.other[0]}</b><span>{q.other[1]}</span></div>
      </div>
      <button className="tm-both" onClick={() => { unlock(); speak(q.word.say, 0.8); }} aria-label={`${q.word.ko} 들어 보기`}>둘 다 <b>{q.word.ko}</b><span className="play-dot sm"><Play size={10} /></span></button>
    </>
  ),
};

export default function TwoMean() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, only: [] });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => twoRound(today, round.n, round.only), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.n}
        {...TWO_KIT}
        game="two"
        title="한 말 두 뜻"
        qs={qs}
        nextLabel="다음 말"
        endNote="하나도 안 놓쳤어요. 장면까지 읽었어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, only: [] }))}
        again2={(marks) => {
          const only = missedTwo(qs, marks);
          return only.length > 0 && <button className="ob-btn sm" onClick={() => setRound((r) => ({ n: r.n + 1, only }))}><span className="t">놓친 말만 다시</span></button>;
        }}
        endExtra={(marks) => <Tally qs={qs} marks={marks} />}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">한 말 두 뜻</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>같은 말인데 뜻이 둘</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>장면을 보고 이번에는 어느 뜻인지 골라요. 뜻이 둘인 말이 {TWO_WORDS.length}개 있어요.</p>
        <div className="tm-end">
          {['hai', 'takai', 'ame', 'ikutsu'].map((id) => {
            const w = twoWord(id);
            return (
              <button key={id} onClick={() => { unlock(); speak(w.kana, 0.85); }} aria-label={`${w.ko}, ${w.senses[0][0]} 또는 ${w.senses[1][0]}, 들어 보기`}>
                <b>{w.ko}</b>
                <span><i>{w.senses[0][0]}</i><i>{w.senses[1][0]}</i></span>
              </button>
            );
          })}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
