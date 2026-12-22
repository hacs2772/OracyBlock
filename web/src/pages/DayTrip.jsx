// 하루 여행 (시안 33 A, concept 11-144): 도시 고르기 → 아침 · 낮 · 저녁 · 밤 네 사람 → 하루 그림 한 장
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { localDay } from '../lib/day.js';
import { tripState } from '../lib/trip.js';
import { saidOf } from '../lib/people.js';
import { loadResume } from '../lib/resume.js';
import { talkById } from '../content/build.js';
import { DAY_SLOTS, DAY_CITIES, dayPlan, newDay, dayOf, dayTitle, dayFull, daySlot } from '../lib/daytrip.js';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import DayStreet from '../components/DayStreet.jsx';
import Face, { FACE_OF } from '../components/Face.jsx';
import { saveFile } from '../components/ShareCard.jsx';
import { Back, AskBtn, toast } from '../components/ui.jsx';

const faceOf = (t) => (t.phone ? 'phone' : FACE_OF[t.id]);

export default function DayTrip() {
  const st = useStore();
  const nav = useNavigate();
  const [prog, setProg] = useState(null);
  const today = localDay();
  const trip = tripState(st.trip);
  const day = dayOf(st.dayTrip);
  const [picking, setPicking] = useState(!day); // 도시 고르는 화면
  const [area, setArea] = useState(() => trip?.area || day?.area || 'osaka');
  const [at, setAt] = useState(null); // 직접 고른 자리 (없으면 다음 자리)
  const [busy, setBusy] = useState(false);
  const post = useRef(null);
  const { start, overlays } = useStartTalk(prog);
  useEffect(() => { quiet('/progress').then((p) => setProg(p || {})); }, [st.user?.id]);

  const month = trip && trip.areas.includes(area) ? trip.month : Number(today.slice(5, 7)); // 갈 도시면 여행 달에 맞춰
  const plan = useMemo(() => (prog ? dayPlan(area, st.level || 1, prog.plays, month) : null), [area, prog, st.level, month]);

  const top = (title, sub, back) => (
    <div className="talk-top">
      <button className="icon-btn" onClick={back} aria-label="뒤로"><Back /></button>
      <div className="ttl">{title}<div className="small muted" style={{ fontFamily: 'var(--body)' }}>{sub}</div></div>
      <AskBtn />
    </div>
  );

  if (picking || !day) {
    const begin = () => { store.set({ dayTrip: newDay(area, plan, today) }); setAt(null); setPicking(false); window.scrollTo(0, 0); };
    return (
      <div className="page dt-page">
        {top('하루 여행', '어디서 하루를 보낼까요?', () => (day ? setPicking(false) : nav('/learn')))}
        <div className="dt-stage">{plan && <DayStreet ids={plan.map((t) => t.id)} done={[0, 1, 2, 3]} />}</div>
        <div className="dt-cities" role="group" aria-label="도시 고르기">
          {DAY_CITIES.map(([k, name]) => (
            <button key={k} aria-pressed={k === area} onClick={() => setArea(k)}>{name}{st.dayDone?.[k] && <small>다녀옴</small>}</button>
          ))}
        </div>
        <ul className="dt-list">
          {(plan || []).map((t, n) => <li key={t.id}><b>{DAY_SLOTS[n][1]}</b><span>{t.place}</span><small>Lv{t.level}</small></li>)}
        </ul>
        {day && !dayFull(day) && day.done.length > 0 && <p className="small muted dt-note">시작하면 {dayTitle(day.area)}({day.done.length}/4)는 지워져요.</p>}
        <button className="ob-btn coral" disabled={!plan} onClick={begin}><span className="t">{DAY_CITIES.find(([k]) => k === area)[1]} 하루 시작</span></button>
      </div>
    );
  }

  const talks = day.ids.map(talkById);
  if (dayFull(day)) {
    const save = async () => {
      if (busy) return;
      setBusy(true);
      try {
        const { toBlob } = await import('html-to-image');
        if (document.fonts?.ready) await document.fonts.ready;
        const blob = await toBlob(post.current, { pixelRatio: 3, cacheBust: true, backgroundColor: getComputedStyle(document.body).backgroundColor, style: { margin: '0' } });
        if (!blob) throw new Error('사진을 만들지 못했어요');
        const file = new File([blob], `oracyblock-day-${day.area}.png`, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }).catch((e) => { if (e?.name !== 'AbortError') throw e; });
        else { saveFile(file); toast('사진으로 저장했어요'); }
      } catch {
        toast('사진을 만들지 못했어요. 다시 눌러 주세요');
      } finally {
        setBusy(false);
      }
    };
    return (
      <div className="page dt-page">
        {top(dayTitle(day.area), '하루를 다 보냈어요', () => nav('/learn'))}
        <div className="dt-post" ref={post}>
          <b className="dt-post-t">{dayTitle(day.area)}</b>
          <DayStreet ids={day.ids} done={day.done} />
          <ul>
            {talks.map((t) => <li key={t.id}><Face kind={faceOf(t)} size={30} /><span>{saidOf(t.id)}</span></li>)}
          </ul>
          <small className="dt-post-f">oracyblock.com</small>
        </div>
        <div className="dt-two">
        <button className="ob-btn coral" disabled={busy} onClick={save}><span className="t">{busy ? '만드는 중…' : '사진으로 저장'}</span></button>
        <button className="ob-btn" onClick={() => { setArea(DAY_CITIES.find(([k]) => k !== day.area && !st.dayDone?.[k])?.[0] || day.area); setPicking(true); window.scrollTo(0, 0); }}><span className="t">다른 도시 가기</span></button>
        </div>
      </div>
    );
  }

  const n = at != null && !day.done.includes(at) ? at : daySlot(day);
  const t = talks[n];
  const when = DAY_SLOTS[n][1];
  return (
    <div className="page dt-page">
      {top(dayTitle(day.area), day.done.length ? `4명 중 ${day.done.length}명 만남` : '오늘 만날 사람 4명', () => nav('/learn'))}
      <div className="dt-stage"><DayStreet ids={day.ids} done={day.done} at={n} onPick={(k) => (day.done.includes(k) ? nav('/log/' + day.ids[k]) : setAt(k))} /></div>
      <div className="card dt-next">
        <Face kind={faceOf(t)} size={52} />
        <div>
          <small className="muted">{day.done.length || at != null ? `다음은 ${when}` : `${when}부터`}</small>
          <b>{t.place}</b>
          <small className="muted">{t.partner} · Lv{t.level} · {loadResume(t.id) ? '하던 대화' : '약 3분'}</small>
        </div>
      </div>
      {day.done.length > 0 ? (
        <ul className="dt-list">{day.done.map((k) => <li key={k}><b>{DAY_SLOTS[k][1]}</b><span>{saidOf(day.ids[k])}</span></li>)}</ul>
      ) : <p className="small muted dt-note">거리에서 다른 때를 누르면 그때부터 시작해요. 하루에 다 안 해도 돼요.</p>}
      <button className="ob-btn coral" onClick={() => start(t.id, 0)}><span className="t">{when}으로 가기</span></button>
      <button className="ob-btn" onClick={() => nav('/')}><span className="t">오늘은 여기까지</span></button>
      <button className="link-btn dt-change" onClick={() => setPicking(true)}>도시 바꾸기</button>
      {overlays}
    </div>
  );
}
