// 단어 서랍 (시안 31 C, concept 11-142): 장소 서랍 여섯에 모은 단어. 서랍을 열면 단어 브릭, 빈 칸을 누르면 그 단어가 나오는 대화로
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { unlock } from '../lib/speech.js';
import { drawers, drawerTotals, emptyIn, DRAWER_CELLS } from '../lib/drawer.js';
import { tripState, tripMust } from '../lib/trip.js';
import { useWordSheet } from '../components/WordSheet.jsx';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { Back, AskBtn, Sheet } from '../components/ui.jsx';
import Face, { FACE_OF } from '../components/Face.jsx';

/** 빈 칸은 처음에 이만큼만 (서랍마다 수백 개라서) */
const EMPTY_FIRST = 24;

/** 서랍 막대: 들어 본 만큼 브릭, 그중 놓친 몫은 코랄 */
export function DrawerBar({ cells, board }) {
  return (
    <span className={'dw-bar dw-c-' + board} aria-hidden="true">
      {Array.from({ length: DRAWER_CELLS }, (_, i) => <i key={i} className={i < cells.got ? 'g' : i < cells.got + cells.miss ? 'm' : ''} />)}
    </span>
  );
}

export default function Drawer() {
  const nav = useNavigate();
  const st = useStore();
  const [sp, setSp] = useSearchParams();
  const open = sp.get('d');
  const [prog, setProg] = useState(null);
  const [words, setWords] = useState(null);
  const [more, setMore] = useState(false);
  const [pick, setPick] = useState(null); // 빈 칸을 누름: { talk, n }
  const { start, overlays } = useStartTalk(prog);
  const { openWord, wordSheet } = useWordSheet({ plays: prog?.plays, start });
  useEffect(() => {
    quiet('/progress').then((p) => setProg(p || { plays: [] }));
    quiet('/words').then((w) => setWords(w || []));
    document.title = '단어 서랍 · OracyBlock';
  }, []);
  useEffect(() => { setMore(false); window.scrollTo(0, 0); }, [open]);
  const trip = tripState(st.trip);
  const list = useMemo(() => {
    if (!prog || !words) return null;
    const prefer = trip ? tripMust(trip, st.level, prog.plays).map((m) => m.talk.id) : [];
    return drawers(words, prog.plays.map((p) => p.talkId), { level: st.level || 1, month: new Date().getMonth() + 1, prefer });
  }, [prog, words, st.level, trip?.areas?.join(), trip?.month]); // eslint-disable-line react-hooks/exhaustive-deps
  const tot = list ? drawerTotals(list) : null;
  const d = list && open ? list.find((x) => x.board === open) : null;
  const shown = d ? d.items.filter((x) => x.state !== 'empty') : [];
  const empties = d ? d.items.filter((x) => x.state === 'empty') : [];
  return (
    <div className="page dw-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => (d ? setSp({}) : nav(-1))} aria-label={d ? '서랍 목록으로' : '뒤로'}><Back /></button>
        <div className="ttl">
          {d ? d.name : '단어 서랍'}
          {tot && (
            <span className="small muted dr-sub">
              {d ? `${d.heard} / ${d.total}${d.miss ? ` · 놓친 단어 ${d.miss}` : ''}` : `모은 단어 ${tot.got + tot.miss} · 놓친 단어 ${tot.miss}`}
            </span>
          )}
        </div>
        <AskBtn />
      </div>
      {!list && <p className="small muted">서랍을 여는 중…</p>}
      {list && !d && (
        <>
          <div className="dw-list">
            {list.map((x) => (
              <button key={x.board} className="dw-row" onClick={() => { unlock(); setSp({ d: x.board }); }} aria-label={`${x.name} 서랍, ${x.total}개 중 ${x.heard}개 들어 봄${x.miss ? `, 놓친 단어 ${x.miss}개` : ''}`}>
                <span className="dw-row-t"><b>{x.name}</b><span>{x.heard} / {x.total}</span></span>
                <DrawerBar cells={x.cells} board={x.board} />
              </button>
            ))}
          </div>
          <p className="small muted dw-note">대화에서 들은 핵심 단어가 장소 서랍에 쌓여요. 빈 칸은 아직 못 들어 본 단어예요.</p>
        </>
      )}
      {d && (
        <>
          {shown.length === 0 && <p className="card small">이 서랍은 아직 비어 있어요. 아래 빈 칸을 누르면 그 단어가 나오는 대화로 가요.</p>}
          <div className={'dw-grid dw-c-' + d.board}>
            {shown.map((x) => (
              <button key={x.key} className={'dw-w' + (x.state === 'miss' ? ' miss' : '')} onClick={() => openWord(x)} aria-label={`${x.ko}, ${x.mean}${x.state === 'miss' ? ', 놓친 단어' : ''}, 들어 보기`}>
                <b>{x.ko}</b>
                <small>{x.mean}</small>
              </button>
            ))}
            {(more ? empties : empties.slice(0, EMPTY_FIRST)).map((x) => (
              <button key={x.key} className="dw-w empty" disabled={!x.talk} onClick={() => { unlock(); setPick({ talk: x.talk, n: emptyIn(d, x.talk.id).length, again: prog.plays.some((y) => y.talkId === x.talk.id) }); }} aria-label={x.talk ? `빈 칸, ${x.talk.place}에서 나와요` : '빈 칸'}>
                <b>?</b>
                <small>{x.talk ? x.talk.place : '나중에'}</small>
              </button>
            ))}
          </div>
          {!more && empties.length > EMPTY_FIRST && (
            <button className="link-btn dw-more" onClick={() => setMore(true)}>빈 칸 {empties.length - EMPTY_FIRST}개 더 보기</button>
          )}
          {d.miss > 0 && (
            <button className="ob-btn wide dw-rv" onClick={() => nav('/review')}>
              <span className="t">놓친 단어 {d.miss}개 복습</span>
            </button>
          )}
        </>
      )}
      {pick && (
        <Sheet title={`빈 칸 ${pick.n}개가 이 대화에서 나와요`} onClose={() => setPick(null)} labelId="dw-pick-h">
          <div className="dw-pick">
            <Face kind={pick.talk.phone ? 'phone' : FACE_OF[pick.talk.id]} size={44} />
            <span><b>{pick.talk.place}</b><small>{pick.talk.partner} · Lv{pick.talk.level}</small></span>
          </div>
          <p className="small muted">{pick.again ? '이미 한 대화예요. 다시 하면 다른 말투 · 다른 대답에서 들을 수 있어요.' : '끝내면 들은 단어가 서랍에 들어가요.'}</p>
          <button className="ob-btn coral wide" onClick={() => { const id = pick.talk.id; setPick(null); start(id); }}><span className="t">이 대화 시작</span></button>
          <button className="ob-btn wide dw-close" onClick={() => setPick(null)}><span className="t">닫기</span></button>
        </Sheet>
      )}
      {wordSheet}
      {overlays}
    </div>
  );
}
