// 누가 줬나 귀 (시안 44 B, concept 11-156): 주고받는 말을 듣고 물건이 간 방향을 그림으로 고르기
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { gaveFace, GAVE_WAY, GAVE_WORDS, gaveAgain, gaveRound, gaveWords, missedGave } from '../lib/gave.js';
import Face, { FACE_OF } from '../components/Face.jsx';
import { useStore } from '../lib/store.js';
import { pickLooks } from '../lib/looks.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 한글 발음에서 꼭 들을 덩어리만 진하게 */
const marked = (q) => { const i = q.ko.indexOf(q.word.ko); return i < 0 ? q.ko : <>{q.ko.slice(0, i)}<b className="en-tail">{q.word.ko}</b>{q.ko.slice(i + q.word.ko.length)}</>; };

/** 브릭 하나가 실린 화살표. both면 양쪽으로 */
const Arrow = ({ both }) => (
  <svg className="gv-ar" viewBox="0 0 44 24" aria-hidden="true">
    <path d={both ? 'M4 18h36M9 13l-6 5 6 5M35 13l6 5-6 5' : 'M2 18h37M34 13l6 5-6 5'} />
    <rect className="k" x={both ? 7 : 14} y="4" width="13" height="8" rx="2" />
    {both && <rect className="k b" x="24" y="4" width="13" height="8" rx="2" />}
  </svg>
);

/** 누구에게서 누구에게: 얼굴 둘과 화살표 한 줄 */
function Way({ q, at, text }) {
  const wear = pickLooks(useStore().looks).face;
  const face = (k) => (k === 'i' ? <Face kind="me" size={34} wear={wear} /> : <Face kind={k === 'w' ? FACE_OF[q.talk] : gaveFace(q.other, FACE_OF[q.talk])} size={34} />);
  const [a, b] = GAVE_WAY[at];
  return <span className="gv-way">{face(a)}<Arrow both={at === 4} />{face(b)}<b>{text}</b></span>;
}

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const GAVE_KIT = {
  ask: '누가 누구에게 줘요?',
  stage: false,
  optsClass: 'gv-opts',
  renderOpt: (m, q) => <Way q={q} at={q.options.indexOf(m)} text={m} />,
  words: gaveWords,
  line: (q, solved) => ({ ko: solved ? marked(q) : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      <p className="wn-all">{q.mean}</p>
      <div className="gv-ans"><Way q={q} at={q.at} text={q.answer} /></div>
    </>
  ),
};

/** 방향을 정하는 말 여섯. 누르면 들려줘요. 놓친 말은 노랑 */
function Rules({ miss = [] }) {
  return (
    <div className="wc-rules gv-rules">
      {Object.entries(GAVE_WORDS).map(([k, w]) => (
        <button key={k} className={miss.includes(k) ? 'miss' : ''} onClick={() => { unlock(); speak(w.say, 0.8); }} aria-label={`${w.ko}, ${w.mean}, ${w.rule}, 들어 보기`}>
          <b>{w.ko}</b><span>{w.mean}<small>{w.rule}</small></span>
        </button>
      ))}
    </div>
  );
}

export default function Gave() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? gaveAgain(round.only, today, round.k) : gaveRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...GAVE_KIT}
        game="gve"
        title="누가 줬나 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 누가 줬는지 다 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <Rules miss={missedGave(qs, marks)} />}
        again2={(marks) => {
          const only = missedGave(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">누가 줬나 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>친구가 줬대, 친구한테 줬대?</h2>
        <p className="small muted" style={{ margin: '2px 0 0' }}>주고받는 말은 거꾸로 듣기 쉬워요. 말끝의 이 여섯만 잡으면 돼요.</p>
        <Rules />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
