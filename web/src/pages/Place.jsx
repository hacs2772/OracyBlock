// 장소 한 판 (concept 11-111): 장소 판을 고르면 그곳 대화들의 상대 말 10개를 이어서 알아듣기
// 끝낸 대화의 말이 먼저 나와요. 여행 날짜가 있으면 꼭 만날 곳이 든 판에 노란 표시
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PLACE_BOARDS, PLACE_NAME, placeBoard, placeRound, placeMissRound, placeWords, boardOf, boardTalks } from '../lib/place.js';
import { boardMissed } from '../lib/ears.js';
import { latestByTalk } from '../lib/progress.js';
import { tripState, mustPlaces } from '../lib/trip.js';
import { quiet } from '../lib/api.js';
import { unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back } from '../components/ui.jsx';

/** 장소 그림을 보여도 SE 화면에 다 들어오는지: 말풍선 줄 + 보기 줄이 7줄까지 */
const rows = (s, w) => Math.ceil(s.length / w);
const roomy = (q) => rows(q.ko, 15) + q.options.reduce((n, o) => n + rows(o, 19), 0) <= 7;

/** 맞힌 뒤: 뜻 + 핵심 단어 */
function PlcResult({ q }) {
  return (
    <>
      <div className="an-mean">{q.mean}</div>
      <div className="dr-parts">{q.keys.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
    </>
  );
}

export default function Place() {
  const st = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const board = placeBoard(sp.get('b') || st.settings.plcBoard);
  const [prog, setProg] = useState(null);
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  useEffect(() => {
    quiet('/progress').then((p) => setProg(p || { plays: [] }));
  }, []);
  const done = useMemo(() => [...latestByTalk(prog?.plays).keys()], [prog]);
  // 한 판을 시작한 뒤에 기록이 와도 문제가 바뀌지 않게, 시작할 때의 끝낸 대화로 고정해요
  const [doneAt, setDoneAt] = useState(null);
  // 놓친 말만 한 판 (귀 지도에서, concept 11-113)
  const miss = sp.has('miss');
  const missList = useMemo(() => (miss && prog ? boardMissed(board, prog.plays) : []), [miss, prog, board]);
  const qs = useMemo(() => {
    const opts = { done: doneAt || done, maxLevel: st.level };
    return miss ? placeMissRound(board, missList, today, round, opts) : placeRound(board, today, round, opts);
  }, [miss, missList, board, today, round, doneAt, done, st.level]);
  const trip = tripState(st.trip);
  const mustBoards = useMemo(() => {
    const m = new Map();
    if (trip && prog) for (const p of mustPlaces(trip.area, st.level, prog.plays)) { const k = boardOf(p.talk.id); m.set(k, (m.get(k) || 0) + 1); }
    return m;
  }, [trip?.area, prog, st.level]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = (b) => {
    unlock();
    store.setSettings({ plcBoard: b });
    setDoneAt(done);
    setRound(0);
    setSp({ go: '1', b }, { replace: true });
  };

  if (started && (prog || doneAt)) {
    return (
      <Drill
        key={board + round + (miss ? 'm' : '')}
        game="plc"
        title={miss ? `${PLACE_NAME[board]} · 놓친 말` : PLACE_NAME[board]}
        qs={qs}
        tag={(q) => q.place}
        stage={roomy}
        ask="무슨 말일까요?"
        optsClass="dr-opts cs-opts"
        nextLabel="다음 사람"
        fold
        endNote="하나도 안 놓쳤어요. 그곳에 가도 귀가 열려 있어요."
        words={placeWords}
        onBack={() => (miss ? nav('/ear?b=' + board) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => r + 1)}
        again2={<button className="ob-btn sm" onClick={() => setSp({}, { replace: true })}><span className="t">장소 바꾸기</span></button>}
        result={(q) => <PlcResult q={q} />}
      />
    );
  }

  const doneSet = new Set(done);
  return (
    <div className="page cs-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">장소 한 판</div>
        <span style={{ width: 44 }} />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>어디서 들어 볼까요?</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>그곳 사람들이 하는 말 10개를 이어서 들어요. 끝낸 대화의 말이 먼저 나와요.</p>
        <div className="pl-boards">
          {PLACE_BOARDS.map(([k, name]) => {
            const talks = boardTalks(k);
            const n = talks.filter((t) => doneSet.has(t.id)).length;
            return (
              <button key={k} className={'pl-board' + (k === st.settings.plcBoard ? ' on' : '') + (mustBoards.has(k) ? ' must' : '')} onClick={() => start(k)} disabled={!prog}>
                <b>{name}</b>
                <small>{prog ? `대화 ${talks.length}개` : '\u00a0'}</small>
                {n > 0 && <small>끝냄 {n}</small>}
                {mustBoards.has(k) && <span className="pl-must">꼭 만날 곳 {mustBoards.get(k)}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
