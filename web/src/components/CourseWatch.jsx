// 오늘 10분 (concept 11-140): 연습 화면에서 한 판을 끝내면 (오늘 기록이 새로 생기면) 끝으로 표시하고,
// 그 연습 화면 위에 "오늘 10분 끝 · 결과 보기" 한 줄을 띄워요. 연습마다 따로 고치지 않아도 되게 기록만 봐요
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { store, useStore } from '../lib/store.js';
import { localDay } from '../lib/day.js';
import { courseOf, drillFinished, afterDrill } from '../lib/today10.js';
import { DRILL_PAGE } from '../lib/shelf.js';
import { Chevron } from './ui.jsx';

export default function CourseWatch() {
  const st = useStore();
  const { pathname } = useLocation();
  const nav = useNavigate();
  const today = localDay();
  const c = courseOf(st.today10, today);
  // 연습 칸에 들어온 뒤 기록이 새로 쓰이면 (같은 점수로 또 해도 새 기록이라 알아채요)
  const seen = useRef(undefined);
  const cur = c && c.step === 'drill' ? (st.lastDrill || {})[c.drill] : undefined;
  useEffect(() => {
    if (!c || c.step !== 'drill') { seen.current = undefined; return; }
    const fresh = seen.current !== undefined && cur !== seen.current && cur?.day === today;
    if (seen.current === undefined) seen.current = cur || null;
    if (fresh || drillFinished(c, st.lastDrill, today)) store.set({ today10: afterDrill(c, cur) });
  }, [c?.step, cur]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!c || c.step !== 'done' || c.seen || pathname !== DRILL_PAGE[c.drill]?.[1]) return null;
  return (
    <button className="t10-done fade-up" onClick={() => { store.set({ today10: { ...c, seen: true } }); nav('/today'); }}>
      <b>오늘 10분 끝!</b>
      <span>결과 보기</span>
      <Chevron />
    </button>
  );
}
