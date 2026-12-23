// 출발 전 한 판 (concept 11-104): 숫자 귀 · 길 귀 · 내 소개(또는 반말 귀) · 맞장구 · 되묻기를 두 문제씩 섞은 10문제
// 문제마다 위에 작은 꼬리표. 보기 · 결과 모양은 원래 연습 그대로. 끝나면 연습마다 맞힌 수와 약한 연습으로 가는 길
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MIX_KINDS, mixRound, mixWords, mixScore } from '../lib/mix.js';
import { AIZ } from '../lib/aizuchi.js';
import { REPAIR } from '../content/talks.js';
import { unlock } from '../lib/speech.js';
import { useStore } from '../lib/store.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { RoadMap, ROUTE_NAME } from './Road.jsx';
import { CasResult } from './Casual.jsx';
import MixCard from '../components/MixCard.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

const OPTS = { num: 'nm-opts', road: 'rd-opts', intro: 'dr-opts in-opts', cas: 'dr-opts cs-opts', aiz: 'dr-opts az-opts', rep: 'dr-opts mx-rep' };
const ASK = { road: '어떻게 가라고 했을까요?', intro: '내 대답을 골라요', cas: '무슨 뜻일까요?', aiz: '뭐라고 맞장구칠까요?' };

/** 숫자 귀 문제 모양 (출발 전 한 판 · 칸마다 섞어서 한 판이 같이 써요) */
export const NUM_KIT = {
  name: '숫자 귀',
  ask: (q) => q.ask,
  optsClass: 'nm-opts',
  fold: true,
  result: (q) => (
    <>
      <div className="nm-big">{q.answer}</div>
      <div className="dr-parts">{q.num.map((pc) => <DrillPiece key={pc.ja} ko={pc.ko} mean={pc.mean} say={pc.ja} />)}</div>
      {q.hint && <div className="dr-hint"><b>헷갈리기 쉬워요</b><span>{q.hint}</span></div>}
    </>
  ),
};

function result(q) {
  if (q.kind === 'num') return NUM_KIT.result(q);
  if (q.kind === 'road') {
    return (
      <>
        <RoadMap r={q.answer} tee={q.tee} mark={q.mark} big />
        <div className="dr-parts">{q.parts.map((w) => <DrillPiece key={w.ko} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
      </>
    );
  }
  if (q.kind === 'cas') return <CasResult q={q} />;
  const [me, mean] = q.kind === 'intro' ? [q.mine.ko, q.mine.mean] : q.kind === 'aiz' ? [AIZ[q.react].ko, AIZ[q.react].mean] : [REPAIR[q.rep].short, REPAIR[q.rep].mean];
  return (
    <div className="dr-pair">
      <div className="t"><b>{q.key ? q.key.ko : q.ko}</b>{q.mean}</div>
      <div className="me"><b>{me}</b>{mean}</div>
    </div>
  );
}

export default function Mix() {
  const st = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const saved = st.settings.intro || null;
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => mixRound(saved, today, round).map((q) => (q.kind === 'cas' ? { ...q, casual: true } : q)), [JSON.stringify(saved), today, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const back = () => (sp.get('go') === 'home' ? nav('/') : setSp({}, { replace: true }));

  if (started) {
    return (
      <Drill
        key={round}
        game="mix"
        title="출발 전 한 판"
        qs={qs}
        tag={(q) => MIX_KINDS[q.kind].name}
        ask={(q) => q.ask || ASK[q.kind]}
        stage={(q) => q.kind !== 'road' && q.kind !== 'rep'}
        optsClass={(q) => OPTS[q.kind]}
        renderOpt={(m, q) => (q.kind === 'road' ? <RoadMap r={m} tee={q.tee} mark={q.mark} /> : m)}
        optLabel={(m, q) => (q.kind === 'road' ? ROUTE_NAME(m) : undefined)}
        nextLabel="다음 문제"
        fold
        endNote="하나도 안 놓쳤어요. 이제 떠나기만 하면 돼요."
        words={mixWords}
        onBack={back}
        onAgain={() => setRound((r) => r + 1)}
        result={result}
        endExtra={(marks) => (
          <div className="mx-score">
            {mixScore(qs, marks).map((s) => (
              <div key={s.kind} className={'mx-row' + (s.ok < s.total ? ' weak' : '')}>
                <b>{MIX_KINDS[s.kind].name}</b>
                <span>{s.ok}/{s.total}</span>
                {s.ok < s.total && MIX_KINDS[s.kind].to ? <Link to={MIX_KINDS[s.kind].to}>더 연습하기</Link> : <i />}
              </div>
            ))}
          </div>
        )}
      />
    );
  }

  return (
    <div className="page mx-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">섞어서 한 판</div>
        <AskBtn />
      </div>
      <MixCard saved={saved} last={st.lastDrill?.mix} onStart={() => { unlock(); setSp({ go: '1' }, { replace: true }); }} />
    </div>
  );
}
