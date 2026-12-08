// 내 귀 지도 › 판 하나 (concept 11-113): 그 판 대화마다 알아들음 · 놓친 말 n · 안 해 봄
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { earMap, weakBoard } from '../lib/ears.js';
import { placeBoard } from '../lib/place.js';
import { quiet } from '../lib/api.js';
import { unlock } from '../lib/speech.js';
import { EarBar } from '../components/EarMap.jsx';
import { Back } from '../components/ui.jsx';

export default function Ear() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const board = placeBoard(sp.get('b'));
  const [prog, setProg] = useState(null);
  useEffect(() => {
    quiet('/progress').then((p) => setProg(p || { plays: [] }));
  }, []);
  const today = new Date().toLocaleDateString('sv-SE');
  const map = useMemo(() => (prog ? earMap(prog.plays, today) : null), [prog, today]);
  const row = map?.find((m) => m.board === board);
  const missN = row ? row.talks.reduce((n, r) => n + r.missed.length, 0) : 0;
  return (
    <div className="page ea-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/tower')} aria-label="내 탑으로"><Back /></button>
        <div className="ttl">{row?.name || ''}{row && <span className="small muted dr-sub">대화 {row.total}개 · 들어 본 것 {row.played}</span>}</div>
        <span style={{ width: 44 }} />
      </div>
      {row && (
        <>
          <EarBar cells={row.cells} weak={board === weakBoard(map)} faded={row.faded} />
          <div className="card ea-list">
            {row.talks.map((r) => (
              <button key={r.talk.id} className="ea-row" onClick={() => { unlock(); nav('/talk/' + r.talk.id); }}>
                <span className="ea-name">
                  <b>{r.talk.place}<span className="ea-who"> · {r.talk.partner}</span></b>
                  {r.line && <small>"{r.line.ko}"</small>}
                </span>
                <span className={'ea-st ' + r.state}>{r.state === 'miss' ? `놓친 말 ${r.missed.length}` : r.state === 'ok' ? '알아들음' : '안 해 봄'}</span>
              </button>
            ))}
          </div>
          <button className="ob-btn coral ea-go" onClick={() => { unlock(); nav(`/place?go=1&b=${board}${missN ? '&miss=1' : ''}`); }}>
            <span className="t">{missN ? `놓친 말만 한 판 (${Math.min(missN, 10)}개)` : '이 판 한 판'}</span>
          </button>
        </>
      )}
    </div>
  );
}
