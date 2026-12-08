// 길 귀 (concept 11-98): 길을 물었더니 이렇게 대답해요. 어떻게 가라고 했는지 작은 지도 5개 중에서 골라요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { roadParse, roadRound, roadWords } from '../lib/road.js';
import { unlock } from '../lib/speech.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back } from '../components/ui.jsx';

const YS = [48, 32, 17];

/** 작은 지도: 아래 점(지금 여기)에서 위로. 길 키 r = 's' | '2r' | 'el', tee = 위가 막힌 길, mark = 신호등/모퉁이 */
export function RoadMap({ r, tee, mark, big }) {
  const p = roadParse(r);
  const top = tee ? 5 : 2;
  let pts; let ex; let ey;
  if (p.kind === 's') { ex = 60; ey = tee ? 11 : 5; pts = `60,61 60,${ey}`; }
  else {
    const y = p.kind === 'e' ? top : YS[p.n - 1];
    ex = p.dir === 'r' ? 106 : 14; ey = y;
    pts = `60,61 60,${y} ${ex},${y}`;
  }
  return (
    <svg className={'rd-map' + (big ? ' big' : '')} viewBox="0 0 120 64" aria-hidden="true">
      <g className="rd-road" strokeWidth="6" strokeLinecap="round">
        <line x1="60" y1={top} x2="60" y2="62" />
        {YS.map((y) => <line key={y} x1="8" y1={y} x2="112" y2={y} />)}
        {tee && <line x1="8" y1={top} x2="112" y2={top} />}
      </g>
      {mark === 'signal' && YS.map((y) => <circle key={y} className="rd-sig" cx="67" cy={y + 5.5} r="2.6" strokeWidth="1" />)}
      <polyline className="rd-route" points={pts} fill="none" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle className="rd-here" cx="60" cy="60" r="3.2" />
      <rect className="rd-dest" x={ex - 4.5} y={ey - 4.5} width="9" height="9" rx="2" strokeWidth="1.4" />
    </svg>
  );
}

export const ROUTE_NAME = (k) => {
  const p = roadParse(k);
  const d = p.dir === 'r' ? '오른쪽' : '왼쪽';
  if (p.kind === 's') return '똑바로';
  if (p.kind === 'e') return `끝까지 가서 ${d}`;
  return `${['', '첫', '두', '세'][p.n]} 번째에서 ${d}`;
};

export default function Road() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => roadRound(today, round), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        game="road"
        title="길 귀"
        qs={qs}
        stage={false}
        ask="어떻게 가라고 했을까요?"
        optsClass="rd-opts"
        renderOpt={(k, q) => <RoadMap r={k} tee={q.tee} mark={q.mark} />}
        optLabel={ROUTE_NAME}
        nextLabel="다음 길"
        endNote="하나도 안 놓쳤어요. 길을 물어도 걱정 없어요."
        words={roadWords}
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
        result={(q) => (
          <div className="rd-ok">
            <RoadMap r={q.answer} tee={q.tee} mark={q.mark} big />
            <p className="small muted rd-where">{q.dest.mean} 가는 길을 물었을 때</p>
            <div className="dr-parts">{q.parts.map((w) => <DrillPiece key={w.ko} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
            <div className="dr-hint"><b>헷갈리기 쉬워요</b><span>{q.hint}</span></div>
          </div>
        )}
      />
    );
  }

  return (
    <div className="page rd-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">길 귀</div>
        <span style={{ width: 44 }} />
      </div>
      <div className="card rd-intro">
        <h2 style={{ fontSize: 21 }}>길을 물었더니</h2>
        <p className="small muted" style={{ margin: '2px 0 6px' }}>상대가 알려 준 길을 듣고 작은 지도 중에서 골라요. 한 판 10문제.</p>
        <div className="rd-legend">
          <RoadMap r="2r" mark="signal" big />
          <ul className="small">
            <li><i className="rd-k here" />지금 여기</li>
            <li><i className="rd-k dest" />가는 곳</li>
            <li><i className="rd-k sig" />신호등</li>
          </ul>
        </div>
        <div className="dr-parts">
          <DrillPiece ko="맛스구" mean="똑바로" say="まっすぐ" />
          <DrillPiece ko="미기" mean="오른쪽" say="みぎ" />
          <DrillPiece ko="히다리" mean="왼쪽" say="ひだり" />
          <DrillPiece ko="싱고-" mean="신호등" say="しんごう" />
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
