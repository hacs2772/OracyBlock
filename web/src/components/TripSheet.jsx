// 여행 날짜 넣기 (concept 11-87): 홈 · 내 정보에서 열어요. 서버에도 저장해서 다른 휴대폰에서도 이어져요 (concept 11-147)
import { useState } from 'react';
import { Sheet, toast } from './ui.jsx';
import { store, useStore } from '../lib/store.js';
import { localDay } from '../lib/day.js';
import { TRIP_AREAS, TRIP_AHEAD, AREA_NAME, LEGS_MAX, LEG_DAYS_MAX, addDays, isDay, tripState, tripLegs, dayLabel, areaPlaces } from '../lib/trip.js';
import { PalSection } from './Pal.jsx';
import OfflineSheet from './OfflineSheet.jsx';

export default function TripSheet({ onClose }) {
  const st = useStore();
  const now = tripState(st.trip);
  const today = localDay();
  const [date, setDate] = useState(now ? now.date : '');
  const [area, setArea] = useState(st.trip && AREA_NAME[st.trip.area] ? st.trip.area : '');
  // 여행지 두 곳 이상 (concept 11-141): [{ area, days }]. null이면 한 곳
  const [legs, setLegs] = useState(() => tripLegs(st.trip)?.map(({ area: a, days }) => ({ area: a, days })) || null);
  const [off, setOff] = useState(false);
  const max = addDays(today, TRIP_AHEAD);
  // 여행 중이면 지난 출발일도 그대로 둘 수 있어요 (출발하고 7일까지)
  const min = now && now.date < today ? now.date : today;
  const valid = isDay(date) && date >= min && date <= max;
  // 가는 곳 + 달이 정해지면 그 지역 칸 이름과 만날 곳 (concept 11-133: 홋카이도는 여름 · 겨울이 달라요)
  const month = isDay(date) ? Number(date.slice(5, 7)) : undefined;
  const slot = area ? areaPlaces(area, month) : null;
  const legsOk = !legs || legs.every((l) => l.area);
  const setLeg = (i, patch) => setLegs(legs.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const addLeg = () => setLegs(legs ? [...legs, { area: '', days: 2 }] : [{ area: area || '', days: 3 }, { area: '', days: 2 }]);
  const dropLeg = (i) => {
    const rest = legs.filter((_, j) => j !== i);
    if (rest.length < 2) { setArea(rest[0]?.area || ''); setLegs(null); } else setLegs(rest);
  };

  const save = () => {
    if (!valid || !legsOk) return;
    store.set({ trip: legs ? { date, area: legs[0].area, legs: legs.map((l) => ({ area: l.area, days: l.days })) } : { date, area } });
    toast('여행 날짜를 넣었어요. 홈에서 여행에 맞춰 골라 드려요');
    onClose();
  };
  const clear = () => {
    store.set({ trip: null });
    toast('여행 날짜를 지웠어요');
    onClose();
  };

  // 비행기 모드 준비 창은 이 창 대신 열리고, 닫으면 여행 날짜 창으로 돌아와요
  if (off) return <OfflineSheet onClose={() => setOff(false)} />;
  return (
    <Sheet title="여행 날짜" onClose={onClose} labelId="trip-title">
      <p className="small muted" style={{ marginTop: 2 }}>넣으면 홈에서 여행에 맞춰 골라 드려요. 출발하고 일주일 뒤에는 저절로 사라져요.</p>
      <div className="trp-field">
        <label className="trp-name" htmlFor="trip-date">출발</label>
        <input id="trip-date" className="input trp-date" type="date" value={date} min={min} max={max} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="trp-field col">
        <span className="trp-name" id="trip-area">가는 곳</span>
        {legs ? (
          <div className="trp-legs">
            {legs.map((l, i) => {
              const ps = l.area ? areaPlaces(l.area, month) : null;
              return (
                <div key={i} className="trp-leg">
                  <div className="trp-leg-row">
                    <select className="input trp-leg-a" value={l.area} aria-label={`${i + 1}번째로 가는 곳`} onChange={(e) => setLeg(i, { area: e.target.value })}>
                      <option value="">고르기</option>
                      {TRIP_AREAS.filter(([k]) => k).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
                    </select>
                    <span className="trp-leg-d" role="group" aria-label={`${i + 1}번째 곳에 있는 날`}>
                      <button className="trp-leg-b" aria-label="하루 빼기" disabled={l.days <= 1} onClick={() => setLeg(i, { days: l.days - 1 })}>-</button>
                      <b>{l.days}일</b>
                      <button className="trp-leg-b" aria-label="하루 더하기" disabled={l.days >= LEG_DAYS_MAX} onClick={() => setLeg(i, { days: l.days + 1 })}>+</button>
                    </span>
                    <button className="link-btn trp-leg-x" onClick={() => dropLeg(i)}>빼기</button>
                  </div>
                  {ps && <span className="small trp-slot"><b>{ps.name}</b> {ps.places.join(' · ')}</span>}
                </div>
              );
            })}
            {legs.length < LEGS_MAX && <button className="trp-leg-add" onClick={addLeg}>+ 한 곳 더</button>}
            {!legsOk && <span className="small muted">가는 곳을 모두 골라 주세요</span>}
          </div>
        ) : (
          <>
            <div className="segs trp-areas" role="group" aria-labelledby="trip-area">
              {TRIP_AREAS.map(([k, name]) => (
                <button key={k || 'none'} className={'seg' + (area === k ? ' on' : '')} aria-pressed={area === k} onClick={() => setArea(k)}>{name}</button>
              ))}
            </div>
            {slot ? (
              <span className="small trp-slot"><b>{slot.name}</b> {slot.places.join(' · ')}</span>
            ) : (
              <span className="small muted">가는 곳을 고르면 그 지역에서 만날 곳(시장 · 사슴 공원 · 포장마차 등)이 들어가요</span>
            )}
            {area && <button className="trp-leg-add" onClick={addLeg}>+ 한 곳 더 <span className="small muted">오사카 다음 교토처럼</span></button>}
          </>
        )}
      </div>
      <button className="ob-btn coral wide" disabled={!valid || !legsOk} onClick={save}><span className="t">저장</span></button>
      {st.trip && <button className="link-btn trp-clear" onClick={clear}>여행 날짜 지우기</button>}
      {st.trip && (
        <button className="trp-off" onClick={() => setOff(true)}>
          <b>비행기 모드 준비</b>
          <span className="small muted">{st.offline?.at ? `받아 둠 · ${dayLabel(st.offline.at)}` : '인터넷 없이도 되게 받아 두기'}</span>
        </button>
      )}
      <PalSection />
    </Sheet>
  );
}
