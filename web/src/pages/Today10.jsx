// 오늘 10분 끝 (concept 11-140): 쌓은 층 · 세 줄 결과 · 내일 할 대화 · 홈으로 / 대화 하나 더
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { localDay } from '../lib/day.js';
import { courseOf } from '../lib/today10.js';
import { DRILL_PAGE } from '../lib/shelf.js';
import { buildTower } from '../lib/tower.js';
import { upNext } from '../lib/upNext.js';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { talkById } from '../content/build.js';
import Brick, { brickBox } from '../components/Brick.jsx';
import { Close, AskBtn } from '../components/ui.jsx';

const T10_BRICK = { studs: 4, pitch: 18, h: 20, depth: 9, studH: 5 };
const TONES = ['coral', 'yellow', 'mint', 'sky', 'coral', 'yellow'];

function Stack({ n }) {
  const box = brickBox(T10_BRICK);
  const show = Math.min(n, 6);
  const height = show * T10_BRICK.h + box.lift + 12;
  return (
    <div className="t10-stack" style={{ position: 'relative', height, width: box.w }} aria-hidden="true">
      {Array.from({ length: show }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: height - 6 - i * T10_BRICK.h - box.lift }}>
          <Brick tone={TONES[i % TONES.length]} {...T10_BRICK} />
        </div>
      ))}
    </div>
  );
}

export default function Today10() {
  const st = useStore();
  const nav = useNavigate();
  const today = localDay();
  const c = courseOf(st.today10, today);
  const [tower, setTower] = useState(null);
  const [prog, setProg] = useState(null);
  useEffect(() => {
    quiet('/tower').then(setTower);
    quiet('/progress').then(setProg);
  }, []);
  const { start, overlays } = useStartTalk(prog);
  if (!c || c.step !== 'done') return <Navigate to="/" replace />;

  const floors = tower ? buildTower(tower.bricks, tower.activeDays, tower.todayDate, prog?.speed, tower.guardDays).stack.length : null;
  const up = floors != null && c.floor0 != null ? Math.max(0, floors - c.floor0) : null;
  const talk = talkById(c.talk);
  const nx = prog ? upNext(st.level || 1, prog.plays, st.trip) : null;
  const [m, d] = today.slice(5).split('-').map(Number);
  const rows = [
    talk && [`${talk.place} 대화`, '완성'],
    c.res.words && c.res.words[1] > 0 && ['놓친 단어', `${c.res.words[1]}개 중 ${c.res.words[0]}개`],
    c.res.drill && [DRILL_PAGE[c.drill]?.[0] || '연습', `${c.res.drill[0]} / ${c.res.drill[1]}`],
  ].filter(Boolean);

  return (
    <div className="page t10-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/')} aria-label="홈으로"><Close /></button>
        <div className="ttl">오늘 10분 끝!<div className="small muted" style={{ fontFamily: 'var(--body)' }}>{m}월 {d}일</div></div>
        <AskBtn />
      </div>
      <div className="t10-end fade-up">
        <div className="t10-floor">
          {up > 0 && <Stack n={up} />}
          <b>{up == null ? '오늘 몫 끝' : up > 0 ? `+${up}층` : '탑 그대로'}</b>
          {floors != null && <span>탑 {floors}층</span>}
        </div>
        <div className="card t10-sum">
          {rows.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
        </div>
        {nx && <p className="t10-tmr">내일은 {nx.place} 대화부터 해요</p>}
        <button className="ob-btn coral wide" onClick={() => nav('/')}><span className="t">홈으로</span></button>
        {nx && <button className="link-btn t10-stop" onClick={() => start(nx.id, 0)}>대화 하나 더</button>}
      </div>
      {overlays}
    </div>
  );
}
