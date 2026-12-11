// 내 귀 지도 (concept 11-113): 내 탑 탭 카드. 판마다 브릭 10칸, 약한 판은 코랄
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { earMap, weakBoard, nextBoard, EAR_CELLS } from '../lib/ears.js';
import { tripState, mustPlaces } from '../lib/trip.js';
import { boardOf, PLACE_NAME } from '../lib/place.js';
import { useStore } from '../lib/store.js';
import { unlock } from '../lib/speech.js';

/** 브릭 10칸 막대 */
export function EarBar({ cells, weak, faded }) {
  return (
    <span className={'em-bar' + (weak ? ' weak' : '') + (faded ? ' faded' : '')} role="img" aria-label={`${EAR_CELLS}칸 중 ${cells}칸`}>
      {Array.from({ length: EAR_CELLS }, (_, i) => <i key={i} className={i < cells ? 'f' : ''} />)}
    </span>
  );
}

export default function EarMap({ plays }) {
  const st = useStore();
  const nav = useNavigate();
  const today = new Date().toLocaleDateString('sv-SE');
  const map = useMemo(() => earMap(plays, today), [plays, today]);
  const trip = tripState(st.trip);
  const must = useMemo(() => (trip ? mustPlaces(trip.area, st.level, plays, trip.month) : []), [trip?.area, trip?.month, st.level, plays]); // eslint-disable-line react-hooks/exhaustive-deps
  const mustB = new Set(must.map((m) => boardOf(m.talk.id)));
  const rows = trip ? [...map].sort((a, b) => Number(mustB.has(b.board)) - Number(mustB.has(a.board))) : map;
  const weak = weakBoard(map);
  const next = nextBoard(map);
  if (!map.some((m) => m.played)) return null;
  return (
    <div className="card em-card">
      <div className="em-head">
        <h2>내 귀 지도</h2>
        {trip && must.length > 0 && <span className="small muted">여행 준비 {must.length}곳 중 {must.filter((m) => m.done).length}곳</span>}
      </div>
      <div className="em-rows">
        {rows.map((m) => (
          <button key={m.board} className="em-row" onClick={() => { unlock(); nav('/ear?b=' + m.board); }} aria-label={`${m.name}, 자세히 보기`}>
            <b>{m.name}{mustB.has(m.board) && <span className="em-must">꼭</span>}</b>
            <EarBar cells={m.cells} weak={m.board === weak} faded={m.faded} />
            <small className={m.board === weak ? 'weak' : ''}>{m.board === weak ? '약해요' : !m.played ? '' : m.faded ? '오래됐어요' : m.cells >= 8 ? '좋아요' : ''}</small>
          </button>
        ))}
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); nav(`/place?go=1&b=${next}${next === weak ? '&miss=1' : ''}`); }}>
        <span className="t">{PLACE_NAME[next]} {next === weak ? '놓친 말 한 판' : '한 판'}</span>
      </button>
    </div>
  );
}
