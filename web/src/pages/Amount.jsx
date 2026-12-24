// 얼마나 귀 (시안 41 B, concept 11-152): 듣고 브릭 네 칸이 얼마나 찼는지 고르기
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AMOUNT_STEPS, amountAgain, amountRound, amountScore, amountWord, amountWords, missedAmounts } from '../lib/amount.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 브릭 네 칸 가운데 n칸이 찬 그림 */
export function AmountBar({ n }) {
  return <span className="am-bar" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={i < n ? 'on' : ''} />)}</span>;
}

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const AMOUNT_KIT = {
  ask: '얼마나라고 했을까요?',
  stage: false,
  optsClass: 'am-opts',
  renderOpt: (m) => <AmountBar n={Number(m)} />,
  optLabel: (m) => AMOUNT_STEPS[Number(m)].about,
  words: amountWords,
  line: (q, solved) => ({ ko: solved ? <>{q.pre}<b className="en-tail">{q.word.ko}</b>{q.post}</> : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      <p className="wn-all">{q.mean}</p>
      <div className="am-near" role="group" aria-label="견줘 보기">
        {q.near.map((w) => (
          <button key={w.id} className={w.id === q.id ? 'on' : ''} onClick={() => { unlock(); speak(w.say, 0.8); }} aria-label={`${w.ko}, ${w.mean}, 들어 보기`}>
            <AmountBar n={w.n} /><b>{w.ko}</b><small>{w.mean}</small>
          </button>
        ))}
      </div>
    </>
  ),
};

/** 많은 것부터 다섯 줄. 누르면 그 줄의 말을 이어서 들려줘요. score가 있으면 이번 판에 들은 말과 맞힌 수 */
function Steps({ score }) {
  const list = score || [...AMOUNT_STEPS].reverse().map((step) => ({ step, words: step.words.slice(0, 2).map(amountWord) }));
  return (
    <div className="am-steps">
      {list.map(({ step, words, ok, total }) => (
        <button key={step.n} className={total && ok < total ? 'slow' : ''} onClick={() => { unlock(); speak(words.map((w) => w.say).join('、'), 0.85); }} aria-label={`${words.map((w) => `${w.ko} ${w.mean}`).join(', ')}, 들어 보기`}>
          <AmountBar n={step.n} />
          <span><b>{words.map((w) => w.ko).join(' · ')}</b><small>{[...new Set(words.map((w) => w.mean))].join(', ')}</small></span>
          {total ? <em>{ok}/{total}</em> : null}
        </button>
      ))}
    </div>
  );
}

export default function Amount() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? amountAgain(round.only, today, round.k) : amountRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...AMOUNT_KIT}
        game="amt"
        title="얼마나 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 얼마나인지까지 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <Steps score={amountScore(qs, marks)} />}
        again2={(marks) => {
          const only = missedAmounts(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">얼마나 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>전부야, 조금이야?</h2>
        <p className="small muted" style={{ margin: '2px 0 0' }}>듣고 브릭 네 칸이 얼마나 찼는지 골라요. 눌러서 들어 봐요.</p>
        <Steps />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
