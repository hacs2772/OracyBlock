// 내 대화 다시 보기 (concept 11-138): 끝낸 대화를 메신저 기록처럼 (/log/대화id). 내 탑 › 작품을 누르거나 대화 끝 화면에서 와요
// 말풍선을 누르면 그 사람 목소리로, 내 대답을 길게 누르면 바로 쓰기에 남겨요. 놓친 차례는 빨간 테두리 + "놓침"
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { talkById } from '../content/build.js';
import { artCells } from '../content/art.js';
import { parseBricks, latestByTalk } from '../lib/progress.js';
import { talkLog } from '../lib/talklog.js';
import { quiet } from '../lib/api.js';
import { speak, speakAs, speakKo, unlock, stopSpeaking } from '../lib/speech.js';
import { useStore } from '../lib/store.js';
import { dayLabel } from '../lib/trip.js';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { usePhraseStars } from '../components/Phrases.jsx';
import Face, { faceFor } from '../components/Face.jsx';
import ArtPic, { artFor } from '../components/Art.jsx';
import { Back, Ja, AskBtn } from '../components/ui.jsx';

const HOLD = 550; // 길게 누르기 (ms)

export default function TalkLog() {
  const { id } = useParams();
  const nav = useNavigate();
  const st = useStore();
  const talk = talkById(id);
  const loc = useLocation();
  const fresh = loc.state?.talkId === id && Array.isArray(loc.state.bricks) ? loc.state : null; // 대화 끝 화면에서 바로 오면 방금 한 판 (서버에 아직 안 갔어도)
  const [prog, setProg] = useState(null);
  const [now, setNow] = useState('');
  const stars = usePhraseStars(true);
  const { start, overlays } = useStartTalk(prog);
  const timer = useRef(null);
  const held = useRef(false);
  useEffect(() => { quiet('/progress').then((p) => setProg(p || { plays: [] })); }, []);
  useEffect(() => () => { stopSpeaking(); clearTimeout(timer.current); }, []);

  const play = useMemo(() => (fresh ? { day: fresh.day } : prog ? latestByTalk(prog.plays).get(id) || null : null), [prog, id, fresh]);
  const view = useMemo(() => {
    if (!talk || !play) return null;
    const bricks = fresh ? fresh.bricks : parseBricks(play.bricks);
    if (bricks.length !== talk.steps.length + 1) return { stale: true }; // 대사가 바뀌기 전 기록
    return { ...talkLog(talk, bricks), cells: artCells(talk, bricks).cells, art: artFor(talk) };
  }, [talk, play, fresh]);
  const rate = st.settings.listenSlow ? 0.75 : 0.9;
  const nameOf = (who) => (who === 2 && talk?.partner2) || talk?.partner;

  const say = (r) => {
    if (held.current) { held.current = false; return; }
    unlock();
    setNow(r.key);
    const p = r.kr ? speakKo(r.ko, rate) : r.side === 'me' ? speak(r.ja, rate) : speakAs(r.ja, rate, faceFor(talk, r.who));
    Promise.resolve(p).then(() => setNow((k) => (k === r.key ? '' : k)));
  };
  const down = (r) => {
    held.current = false;
    if (r.side !== 'me' || !r.phrase) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { held.current = true; stars.toggle(r.phrase); }, HOLD);
  };
  const up = () => clearTimeout(timer.current);

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/tower?tab=art'))} aria-label="뒤로"><Back /></button>
      <div className="ttl">{talk ? talk.place : '대화 다시 보기'}<span className="small muted dr-sub">{play ? `${dayLabel(play.day)} · ` : ''}대화 다시 보기</span></div>
      <AskBtn />
    </div>
  );

  if (!talk) {
    return <div className="page tlog-page">{top}<p className="card small">없는 대화예요.</p><Link className="ob-btn sm" to="/tower?tab=art"><span className="t">작품으로</span></Link></div>;
  }
  if (!prog && !fresh) return <div className="page tlog-page">{top}<p className="small muted tlog-wait">기록을 불러오는 중이에요</p></div>;
  if (!view || view.stale) {
    return (
      <div className="page tlog-page">
        {top}
        <p className="card small">{view?.stale ? '대사가 바뀌기 전에 한 대화라 기록을 펼칠 수 없어요. 한 번 더 하면 여기 남아요.' : '아직 끝낸 기록이 없어요.'}</p>
        <button className="ob-btn coral" onClick={() => start(talk.id)}><span className="t">대화 시작</span></button>
        {overlays}
      </div>
    );
  }

  const missRows = view.rows.filter((r) => r.mark === 'miss' && !r.react);
  return (
    <div className="page tlog-page">
      {top}
      <div className="tlog-head">
        <ArtPic art={view.art} cells={view.cells} height={54} label={`${talk.place} 작품`} />
        <span className="small">{talk.partner}{talk.partner2 ? ` · ${talk.partner2}` : ''}와 나눈 말 {view.rows.length}줄{view.missed ? ` · 놓친 차례 ${view.missed}` : ' · 놓친 차례 없음'}</span>
      </div>
      <div className="tlog-list" role="list">
        {view.rows.map((r, k) => {
          const prev = view.rows[k - 1];
          const named = talk.partner2 && !(prev && prev.side === 'them' && prev.who === r.who); // 말하는 사람이 바뀔 때만 이름
          const starred = r.side === 'me' && !!r.phrase && stars.keys.includes(r.phrase);
          const bubble = (
            <button
              className={'tlog-b ' + r.side + (r.mark ? ' ' + r.mark : '') + (now === r.key ? ' on' : '')}
              onClick={() => say(r)}
              onPointerDown={() => down(r)}
              onPointerUp={up}
              onPointerLeave={up}
              onPointerCancel={up}
              onContextMenu={(e) => { if (r.side === 'me') e.preventDefault(); }}
              aria-label={`${r.ko}, ${r.mean ? r.mean + ', ' : ''}들어 보기${r.phrase ? ', 길게 누르면 바로 쓰기에 남기기' : ''}`}
            >
              {r.mark === 'miss' && <span className="tlog-tag">놓침</span>}
              {r.mark === 'tilt' && <span className="tlog-tag tilt">어색</span>}
              {starred && <span className="tlog-star" aria-label="바로 쓰기에 남김" />}
              <b>{r.ko}</b>
              <Ja>{r.ja}</Ja>
              {r.mean && <span className="tlog-mean">{r.mean}</span>}
            </button>
          );
          return r.side === 'them' ? (
            <div key={r.key} role="listitem" className="tlog-row them">
              <Face kind={faceFor(talk, r.who)} size={30} />
              <div className="tlog-col">
                {named && <span className="tlog-who">{nameOf(r.who)}</span>}
                {bubble}
              </div>
            </div>
          ) : (
            <div key={r.key} role="listitem" className="tlog-row me">{bubble}</div>
          );
        })}
      </div>
      <p className="small muted tlog-hint">말풍선을 누르면 다시 들려요. 내 대답을 길게 누르면 바로 쓰기에 남겨요.</p>
      {missRows.length > 0 && (
        <div className="card tlog-miss">
          <b>놓친 차례 {missRows.length}</b>
          <span>{missRows.map((r) => r.ko).join(' · ')}</span>
        </div>
      )}
      {view.missed > 0 && <Link className="ob-btn coral" to={`/fix?talk=${talk.id}`}><span className="t">놓친 차례만 다시</span></Link>}
      <button className={'ob-btn' + (view.missed > 0 ? ' sm' : ' coral')} onClick={() => start(talk.id)}><span className="t">처음부터</span></button>
      {overlays}
    </div>
  );
}
