// 여행 날짜 넣기 (concept 11-87): 홈 · 내 정보에서 열어요. 이 기기에만 남아요 (다른 설정처럼)
import { useState } from 'react';
import { Sheet, toast } from './ui.jsx';
import { store, useStore } from '../lib/store.js';
import { localDay } from '../lib/day.js';
import { TRIP_AREAS, TRIP_AHEAD, addDays, isDay, tripState, dayLabel, areaPlaces } from '../lib/trip.js';
import { PalSection } from './Pal.jsx';
import OfflineSheet from './OfflineSheet.jsx';

export default function TripSheet({ onClose }) {
  const st = useStore();
  const now = tripState(st.trip);
  const today = localDay();
  const [date, setDate] = useState(now ? now.date : '');
  const [area, setArea] = useState(now ? now.area : '');
  const [off, setOff] = useState(false);
  const max = addDays(today, TRIP_AHEAD);
  // 여행 중이면 지난 출발일도 그대로 둘 수 있어요 (출발하고 7일까지)
  const min = now && now.date < today ? now.date : today;
  const valid = isDay(date) && date >= min && date <= max;
  // 가는 곳 + 달이 정해지면 그 지역 칸 이름과 만날 곳 (concept 11-133: 홋카이도는 여름 · 겨울이 달라요)
  const slot = area ? areaPlaces(area, isDay(date) ? Number(date.slice(5, 7)) : undefined) : null;

  const save = () => {
    if (!valid) return;
    store.set({ trip: { date, area } });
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
      </div>
      <button className="ob-btn coral wide" disabled={!valid} onClick={save}><span className="t">저장</span></button>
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
