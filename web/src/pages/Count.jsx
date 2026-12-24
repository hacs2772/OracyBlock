// 세는 말 귀 (시안 40 B, concept 11-151): 듣고 개수가 맞는 브릭 그림 고르기
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { COUNT_FAMS, countAgain, countRound, countScore, countWords, missedCounts } from '../lib/count.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 세는 것 모양대로 놓인 브릭 (긴 것은 길게, 납작한 것은 납작하게, 잔은 손잡이, 사람은 머리) */
export function UnitPic({ fam, n }) {
  return <span className={'ct-u ct-' + fam} aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} />)}</span>;
}

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const COUNT_KIT = {
  ask: '몇이라고 했을까요?',
  stage: false,
  optsClass: 'ct-opts',
  renderOpt: (m, q) => <UnitPic fam={q.fam} n={Number(m)} />,
  optLabel: (m) => `그림 ${m}개`,
  words: countWords,
  line: (q, solved) => ({ ko: solved ? <>{q.pre}<b className="en-tail">{q.word.ko}</b>{q.post}</> : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      <p className="wn-all">{q.mean}</p>
      <div className="ct-near" role="group" aria-label="이어서 세면">
        {q.near.map((w) => (
          <button key={w.n} className={w.n === q.n ? 'on' : ''} onClick={() => { unlock(); speak(w.say, 0.8); }} aria-label={`${w.ko}, ${w.mean}, 들어 보기`}>
            <UnitPic fam={q.fam} n={w.n} /><b>{w.ko}</b>
          </button>
        ))}
      </div>
    </>
  ),
};

/** 세는 말 다섯 묶음. 누르면 하나 · 둘 · 셋을 이어서 들려줘요. score가 있으면 맞힌 수도 */
function Fams({ score }) {
  const list = score || COUNT_FAMS.map((fam) => ({ fam }));
  return (
    <div className="ct-fams">
      {list.map(({ fam, ok, total }) => (
        <button key={fam.id} className={total && ok < total ? 'slow' : ''} onClick={() => { unlock(); speak(fam.words.slice(0, 3).map((w) => w[0]).join('、'), 0.85); }} aria-label={`${fam.what} ${fam.name}, 하나 둘 셋 들어 보기`}>
          <UnitPic fam={fam.id} n={2} />
          <span><b>{fam.name}</b><small>{fam.what}{total ? null : ` · ${fam.ex}`}</small></span>
          {total ? <em>{ok}/{total}</em> : null}
        </button>
      ))}
      <p className="small muted">내가 물건을 셀 땐 히또쯔, 후따쯔로 다 통해요</p>
    </div>
  );
}

export default function Count() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? countAgain(round.only, today, round.k) : countRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...COUNT_KIT}
        game="cnt"
        title="세는 말 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞게 셌어요`}
        endNote="하나도 안 놓쳤어요. 몇 개인지까지 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <Fams score={countScore(qs, marks)} />}
        again2={(marks) => {
          const only = missedCounts(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">세는 말 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>몇 개, 몇 명이래요?</h2>
        <p className="small muted" style={{ margin: '2px 0 0' }}>무엇을 세느냐에 따라 숫자 소리가 바뀌어요. 눌러서 들어 봐요.</p>
        <Fams />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
