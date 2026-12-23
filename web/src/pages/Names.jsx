// 이름 귀 (concept 11-122): 처음 듣는 이름이 무슨 이름인지, 뒤에 붙는 힌트 말로 알아채요
// 맞힌 뒤: 뜻 + 힌트 말. 동네 이름이면 작은 일본 지도에 점 하나
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { nameRound, nameWords, NAME_KINDS, NAME_CLUES, JAPAN_ISLANDS, mapXY } from '../lib/names.js';
import { speak, unlock } from '../lib/speech.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

const ISLAND_PATHS = JAPAN_ISLANDS.map((pts) => 'M' + pts.map((p) => mapXY(p).join(' ')).join('L') + 'Z');
/** 작은 일본 지도 + 점 하나 */
export function NameMap({ dot, label }) {
  const [x, y] = mapXY(dot);
  return (
    <svg className="nm-map" viewBox="0 0 92 108" role="img" aria-label={`일본 지도, ${label}`}>
      {ISLAND_PATHS.map((d) => <path key={d} className="land" d={d} />)}
      <circle className="ring" cx={x} cy={y} r="7" />
      <circle className="dot" cx={x} cy={y} r="3.4" />
    </svg>
  );
}

/** 받침이 있으면 앞 말, 없으면 뒷말 ("은/는", "이/가") */
const josa = (s, yes, no) => {
  const c = s.charCodeAt(s.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? yes : no;
};

/** 말풍선: 이름은 늘 굵게, 맞힌 뒤에는 힌트 말에 밑줄 */
function marked(q, solved) {
  const i = q.ko.indexOf(q.name.ko);
  const before = q.ko.slice(0, i);
  const rest = q.ko.slice(i + q.name.ko.length);
  const c = solved ? rest.indexOf(q.clue.ko) : -1;
  const name = <b className="nm-name">{q.name.ko}</b>;
  // 가게 이름 끝 "야 · 도- · 떼-"처럼 힌트 말이 이름 안에 있으면 이름째로
  if (c < 0) return <>{before}{name}{rest}</>;
  return <>{before}{name}{rest.slice(0, c)}<b className="gp-word">{q.clue.ko}</b>{rest.slice(c + q.clue.ko.length)}</>;
}

function NameResult({ q }) {
  return (
    <div className={'nm-res' + (q.dot ? ' map' : '')}>
      {q.dot && <NameMap dot={q.dot} label={q.name.ko} />}
      <div className="nm-res-t">
        <div className="an-mean">{q.mean}</div>
        <div className="nm-why"><b>{q.clue.ko}</b>{josa(q.clue.ko, '이', '가')} 붙으면 {q.answer}</div>
        <div className="dr-parts"><DrillPiece ko={q.clue.ko} mean={q.clue.mean} say={q.clue.say} /></div>
      </div>
    </div>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const NAME_KIT = {
  name: '이름 귀',
  stage: false,
  ask: (q) => <><span className="nm-ask">{q.name.ko}</span>{josa(q.name.ko, '은', '는')} 무슨 이름?</>,
  optsClass: 'dr-opts ow-opts',
  fold: true,
  words: nameWords,
  line: (q, solved) => ({ ko: marked(q, solved), ja: q.ja }),
  result: (q) => <NameResult q={q} />,
};

export default function Names() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => nameRound(today, round), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        {...NAME_KIT}
        game="name"
        title="이름 귀"
        qs={qs}
        nextLabel="다음"
        endNote="하나도 안 놓쳤어요. 이름은 몰라도 뒤에 붙는 말로 알아요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page nm-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">이름 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>처음 듣는 이름이 나와도</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>뒤에 붙는 말로 무엇인지 알아요</p>
        <div className="nm-kinds">
          {NAME_KINDS.map(([k, label]) => (
            <div key={k}>
              <b>{label.replace(' 이름', '')}</b>
              <span>
                {Object.values(NAME_CLUES).filter((c) => c[0] === k).map((c) => (
                  <button key={c[2]} onClick={() => { unlock(); speak(c[1], 0.85); }} aria-label={`${c[3]}, ${c[4]}, 들어 보기`}>{c[3]}</button>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
