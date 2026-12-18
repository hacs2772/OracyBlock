// 여행 다녀와서 "써 본 말" 고르기 · 여행 기념판 (concept 11-91)
// 홈: 여행 3일째부터 출발 14일 뒤까지 카드. 고르기만 하고, 안 해도 돼요
// 내 탑: 최근 여행 기념판 (써 본 말이 나온 곳은 금색 "써 봤어요")
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { memoAsk, memoChoices, memoBoard, addMemo, dayLabel, AREA_NAME } from '../lib/trip.js';
import { artCells } from '../content/art.js';
import { phraseByKey } from '../content/build.js';
import { latestByTalk, parseBricks } from '../lib/progress.js';
import ArtPic, { artFor } from './Art.jsx';
import { toast } from './ui.jsx';

const Box = ({ on }) => (
  <span className={'tmm-box' + (on ? ' on' : '')} aria-hidden="true">
    {on && <svg width="14" height="14" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
  </span>
);

function Row({ item, on, onToggle, sub }) {
  return (
    <button className="tmm-row" role="checkbox" aria-checked={on} onClick={onToggle}>
      <Box on={on} />
      <span className="tmm-say">
        <b>{item.ko}</b>
        <span className="tmm-ja" lang="ja">{item.ja}</span>
      </span>
      <span className="tmm-where">{sub}</span>
    </button>
  );
}

/** 홈 카드: 여행에서 써 본 말 고르기 */
export function TripMemoAsk({ plays }) {
  const st = useStore();
  const ask = memoAsk(st.trip, st.tripMemos);
  const [used, setUsed] = useState([]);
  const [missed, setMissed] = useState([]);
  const [openMissed, setOpenMissed] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!ask || !plays) return null;
  const choices = memoChoices(ask.areas.length ? ask.areas : ask.area, st.level, plays, ask.month);
  const flip = (list, set, k) => set(list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);
  const area = ask.areas.length ? ask.areas.map((a) => AREA_NAME[a]).join(' · ') + ' ' : ''; // 여러 곳이면 '오사카 · 교토 · 나라 ' (concept 11-141)

  const save = async (skip) => {
    if (busy) return;
    setBusy(true);
    const memo = { date: ask.date, area: ask.area, ...(ask.areas.length > 1 ? { areas: ask.areas } : {}), used: skip ? [] : used, missed: skip ? [] : missed, places: choices.map((c) => c.talk.id), skip: !!skip, at: Date.now() };
    if (!skip) {
      const heard = choices.flatMap((c) => c.heard).filter((h) => missed.includes(h.key));
      const words = [...new Map(heard.flatMap((h) => h.words).map((w) => [w.key, { key: w.key, ko: w.ko, mean: w.mean, say: w.say }])).values()];
      // 통계와 복습 단어는 서버로. 못 보내도 기념판은 기기에 남아요
      try { await api('/trip-memo', { method: 'POST', body: { date: ask.date, area: ask.area, used, missed, words } }); } catch { /* 기념판은 그대로 */ }
    }
    store.set({ tripMemos: addMemo(store.s.tripMemos, memo) });
    setBusy(false);
    if (!skip) toast(missed.length ? '기념판을 만들고, 못 알아들은 말의 단어는 복습에 넣었어요' : '내 탑에 여행 기념판을 만들었어요');
  };

  return (
    <section className="card tmm" aria-labelledby="tmm-h">
      <div className="tmm-top">
        <h2 id="tmm-h">여행에서 써 본 말을 골라 주세요</h2>
        <p className="small muted">{area}여행 {ask.days < -6 ? '다녀와서' : `${1 - ask.days}일째`} · 고른 말이 나온 곳은 기념판에 금색 표시가 붙어요</p>
      </div>
      <div className="tmm-list">
        {choices.flatMap((c) => c.said.map((p) => (
          <Row key={p.key} item={p} on={used.includes(p.key)} onToggle={() => flip(used, setUsed, p.key)} sub={c.talk.place} />
        )))}
      </div>
      {!openMissed ? (
        <button className="link-btn tmm-more" onClick={() => setOpenMissed(true)}>못 알아들은 말도 있었나요?</button>
      ) : (
        <>
          <p className="small tmm-sub">못 알아들은 말 · 고르면 단어를 복습에 넣어요</p>
          <div className="tmm-list">
            {choices.flatMap((c) => c.heard.map((h) => (
              <Row key={h.key} item={h} on={missed.includes(h.key)} onToggle={() => flip(missed, setMissed, h.key)} sub={c.talk.partner} />
            )))}
          </div>
        </>
      )}
      <button className="ob-btn coral wide" disabled={busy || !(used.length + missed.length)} onClick={() => save(false)}>
        <span className="t">{used.length + missed.length ? `다 골랐어요 (${used.length + missed.length}개)` : '써 본 말을 골라 주세요'}</span>
      </button>
      <button className="link-btn tmm-skip" onClick={() => save(true)}>이번엔 넘어가기</button>
    </section>
  );
}

/** 내 탑: 최근 여행 기념판 (넘어간 여행은 빼요) */
export function TripBoard({ plays }) {
  const st = useStore();
  const memo = (st.tripMemos || []).find((m) => !m.skip && (m.used?.length || m.missed?.length));
  if (!memo) return null;
  const board = memoBoard(memo);
  const latest = latestByTalk(plays || []);
  const said = (memo.used || []).map(phraseByKey).filter(Boolean);
  const area = (memo.areas || (memo.area ? [memo.area] : [])).map((a) => AREA_NAME[a]).filter(Boolean).join(' · ') + ((memo.areas || memo.area) ? ' ' : '');
  const title = `${area}여행 기념판`;
  const share = async () => {
    const text = `${area}여행에서 일본어로 써 본 말 ${said.length}개\n${said.map((p) => `${p.ko} (${p.mean})`).join('\n')}\n\nOracyBlock에서 연습했어요`;
    const url = 'https://oracyblock.com/';
    try {
      if (navigator.share) await navigator.share({ title, text, url });
      else { await navigator.clipboard.writeText(`${text}\n${url}`); toast('기념판 글을 복사했어요'); }
    } catch { /* 닫음 */ }
  };
  return (
    <section className="tmb" aria-labelledby="tmb-h" id="trip-board">
      <div className="title-row">
        <h2 id="tmb-h" style={{ fontSize: 21 }}>{title}</h2>
        <span className="small muted">{dayLabel(memo.date)} 출발</span>
      </div>
      <p className="small muted">써 본 말 {said.length}개{memo.missed?.length ? ` · 못 알아들은 말 ${memo.missed.length}개는 복습에 넣었어요` : ''}</p>
      <div className="tmb-grid" role="list">
        {board.map(({ talk, used }) => {
          const p = latest.get(talk.id);
          return (
            <div key={talk.id} role="listitem" className={'tmb-cell' + (used ? ' used' : '')} aria-label={`${talk.place}${used ? ', 써 봤어요' : ''}`}>
              {used && <span className="tmb-tag" aria-hidden="true">써 봤어요</span>}
              <span className="tmb-art"><ArtPic art={artFor(talk)} cells={artCells(talk, p ? parseBricks(p.bricks) : []).cells} height="100%" width="100%" label={`${talk.place} 그림`} /></span>
              <b>{talk.place}</b>
            </div>
          );
        })}
      </div>
      {said.length > 0 && <button className="ob-btn wide" onClick={share}><span className="t">기념판 공유하기</span></button>}
    </section>
  );
}

/** 홈: 이미 고른 여행이면 기념판으로 가는 한 줄 (카드가 사라지는 날까지) */
export function TripMemoDone() {
  const st = useStore();
  const m = (st.tripMemos || [])[0];
  if (!m || m.skip || !st.trip || st.trip.date !== m.date || Date.now() - m.at > 14 * 86400000) return null;
  return <Link className="tmm-done" to="/tower?tab=art#trip-board">여행 기념판을 만들었어요<b>보러 가기</b></Link>;
}
