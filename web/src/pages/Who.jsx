// 누구 귀 (시안 42 B, concept 11-153): 듣고 누구 얘기인지 가족 그림에서 고르기
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { WHO_PEOPLE, WHO_SHOW, missedWho, whoAgain, whoOutside, whoPairs, whoRound, whoWords } from '../lib/who.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import Face, { FACE_OF } from '../components/Face.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

const say = (w) => { unlock(); speak(w.say, 0.85); };

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const WHO_KIT = {
  ask: '누구 얘기일까요?',
  stage: false,
  optsClass: (q) => `wh-tree up${q.rows[0].length}`,
  renderOpt: (m) => <span>{WHO_PEOPLE[m].name}</span>,
  // 그림 가운데: 말하는 사람. 나에게 묻는 말이면 나
  optsExtra: (q) => (
    <div className="wh-me" aria-hidden="true">
      <Face kind={q.you ? 'me' : FACE_OF[q.talk]} size={34} />
      <small>{q.you ? '나' : '말하는 사람'}</small>
    </div>
  ),
  words: whoWords,
  line: (q, solved) => ({ ko: solved ? <>{q.pre}<b className="en-tail">{q.word.ko}</b>{q.post}</> : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      <p className="wn-all">{q.mean}</p>
      {q.pair && (
        <div className="wh-duo" role="group" aria-label="자기 가족과 상대 가족">
          {q.pair.map((w, i) => (
            <button key={w.id} className={w.id === q.id ? 'on' : ''} onClick={() => say(w)} aria-label={`${i ? '상대 가족' : '자기 가족'}은 ${w.ko}, 들어 보기`}><small>{i ? '상대 가족' : '자기 가족'}</small><b>{w.ko}</b></button>
          ))}
        </div>
      )}
    </>
  ),
};

/** 짝 표: 왼쪽은 자기 가족을 말할 때, 오른쪽은 상대 가족을 말할 때. 놓친 줄은 노랑 */
function Pairs({ rows, out = [] }) {
  return (
    <>
      <div className="wh-pairs">
        <div className="wh-head"><span /><span>자기 가족</span><span>상대 가족</span></div>
        {rows.map((p) => (
          <div key={p.person} className={p.miss ? 'miss' : ''}>
            <span>{WHO_PEOPLE[p.person].name}</span>
            <button onClick={() => say(p.own)} aria-label={`${p.own.ko} 들어 보기`}>{p.own.ko}</button>
            <button onClick={() => say(p.other)} aria-label={`${p.other.ko} 들어 보기`}>{p.other.ko}</button>
          </div>
        ))}
      </div>
      {out.length > 0 && <div className="wh-out">{out.map(({ word, miss }) => <button key={word.id} className={miss ? 'miss' : ''} onClick={() => say(word)} aria-label={`${word.ko}, ${word.mean}, 들어 보기`}><b>{word.ko}</b><small>{word.mean}</small></button>)}</div>}
    </>
  );
}

export default function Who() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? whoAgain(round.only, today, round.k) : whoRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...WHO_KIT}
        game="who"
        title="누구 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 누구 얘기인지 다 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <Pairs rows={whoPairs(qs, marks)} out={whoOutside(qs, marks)} />}
        again2={(marks) => {
          const only = missedWho(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">누구 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>딸이야, 남편이야?</h2>
        <p className="small muted" style={{ margin: '2px 0 0' }}>듣고 누구 얘기인지 가족 그림에서 골라요. 같은 사람도 자기 가족과 상대 가족을 다르게 불러요.</p>
        <Pairs rows={WHO_SHOW} />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
