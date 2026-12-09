// 이번 주 내 귀 (concept 11-120): 내 탑 탭 맨 위, 월요일부터 일주일 동안 지난주 한 장
// 지난주에 대화를 안 했으면 아무것도 안 보여요
import { Link } from 'react-router-dom';
import { speak, unlock } from '../lib/speech.js';
import { parseBricks } from '../lib/progress.js';
import { artCells } from '../content/art.js';
import ArtPic, { artFor } from './Art.jsx';

/** 작품 칸 (내 탑 카드 · 보내기 그림이 같이 써요) */
export const weekArts = (week) => week.works.map(({ talk, play }) => ({ talk, art: artFor(talk), cells: artCells(talk, parseBricks(play.bricks)).cells }));

export function WeekStats({ week }) {
  return (
    <div className="wk-stats">
      <div><b>{week.people}명</b><small>만난 사람</small></div>
      {week.lines > 0 && <div><b>{week.lines}줄</b><small>들은 말</small></div>}
      {week.acc != null && <div><b>{week.acc}%</b><small>알아들음</small></div>}
    </div>
  );
}

const Chip = ({ w, on }) => (
  <button className={'wk-chip' + (on ? ' on' : '')} onClick={() => { unlock(); speak(w.say, 0.85); }} aria-label={`${w.ko}, ${w.mean}, 들어 보기`}>
    <b>{w.ko}</b><small>{w.mean}</small>
  </button>
);

export default function WeekEar({ week, onShare }) {
  if (!week) return null;
  const arts = weekArts(week);
  return (
    <section className="card wk-card" aria-labelledby="wk-h">
      <div className="wk-head">
        <h2 id="wk-h">지난주 내 귀</h2>
        <span className="small muted">{week.label}</span>
      </div>
      <WeekStats week={week} />
      {week.fresh.length > 0 && (
        <>
          <div className="wk-sec">새로 알아들은 단어</div>
          <div className="wk-chips">{week.fresh.map((w) => <Chip key={w.key} w={w} on />)}</div>
        </>
      )}
      {week.missed.length > 0 && (
        <>
          <div className="wk-sec">아직 놓치는 단어</div>
          <div className="wk-chips">{week.missed.map((w) => <Chip key={w.key} w={w} />)}</div>
        </>
      )}
      {arts.length > 0 && (
        <div className="wk-arts" role="list" aria-label="지난주 작품">
          {arts.slice(0, 8).map((a) => <span key={a.talk.id} role="listitem" className="wk-art"><ArtPic art={a.art} cells={a.cells} height="100%" width="100%" label={`${a.talk.place} 작품`} /></span>)}
        </div>
      )}
      <div className="wk-btns">
        {week.missed.length > 0 && <Link className="ob-btn sm coral" to="/review"><span className="t">놓친 단어 복습</span></Link>}
        <button className="ob-btn sm" onClick={onShare}><span className="t">사진으로 보내기</span></button>
      </div>
    </section>
  );
}
