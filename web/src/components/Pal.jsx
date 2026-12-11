// 여행 짝 (concept 11-131): 같이 여행 가는 사람을 링크(/p/코드)로 짝 지어요
//  - PalSection: 여행 날짜 창 "같이 가는 사람" (초대 · 기다리는 중 · 짝 끊기)
//  - PalLine: 홈 상태 줄 아래 "민지도 오늘 2층 쌓았어요" (짝이 오늘 안 했으면 안 보여요. 재촉하지 않게)
//  - PalBoard: 내 탑 탑 칸, 두 탑 나란히 + 꼭 만날 곳을 둘이 나눠 채우기
// 짝에게 보이는 건 층 · 작품 수 · 오늘 쌓은 층 · 끝낸 장소뿐 (튕김 · 놓친 단어 · 순위 · 연속 기록 없음)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { shareLink } from './Challenge.jsx';
import { toast } from './ui.jsx';

export const palUrl = (code) => `${window.location.origin}/p/${code}`;
const palText = (nick) => `${nick ? nick + '예요. ' : ''}일본 여행 같이 준비해요! OracyBlock에서 짝이 되면 서로 탑이 나란히 보여요`;

/** 내 짝 · 내 초대 (서버). undefined = 받는 중, null = 못 받음 */
export function usePal() {
  const st = useStore();
  const [pal, setPal] = useState(undefined);
  const load = () => quiet('/pal').then((d) => setPal(d || null));
  useEffect(() => { load(); }, [st.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return [pal, load, setPal];
}

export function PalSection() {
  const st = useStore();
  const [data, reload, setData] = usePal();
  const [nick, setNick] = useState(st.user?.nickname?.slice(0, 8) || '');
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState(false);
  if (data === undefined) return null;
  if (data === null) return <p className="small muted pal-sec">같이 가는 사람 초대는 인터넷이 이어지면 할 수 있어요.</p>;
  const invite = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = data.invite && !nick.trim() ? data.invite : await api('/pal/invite', { method: 'POST', body: { nick: nick.trim() } });
      setData({ ...data, invite: { code: r.code, nick: nick.trim() } });
      await shareLink(palText(nick.trim()), palUrl(r.code), '짝 초대 링크를 복사했어요. 같이 가는 사람에게 붙여 넣어 보내요');
    } catch (e) {
      toast(e.message || '초대 링크를 못 만들었어요');
    } finally {
      setBusy(false);
    }
  };
  const drop = async () => {
    try { await api('/pal', { method: 'DELETE' }); toast('짝을 끊었어요'); } catch (e) { toast(e.message || '못 끊었어요'); }
    setAsk(false);
    reload();
  };
  return (
    <div className="pal-sec">
      <span className="trp-name">같이 가는 사람</span>
      {data.pal ? (
        <div className="pal-has">
          <p className="small" style={{ margin: 0 }}><b>{data.pal.nick}</b>{josaWa(data.pal.nick)} 짝이에요. 서로 층 · 작품 · 꼭 만날 곳이 보여요.</p>
          {ask ? (
            <div className="pal-ask">
              <span className="small">짝을 끊으면 둘 다에게서 사라져요.</span>
              <button className="ob-btn sm" onClick={drop}><span className="t">끊기</span></button>
              <button className="link-btn" onClick={() => setAsk(false)}>그대로 두기</button>
            </div>
          ) : <button className="link-btn pal-drop" onClick={() => setAsk(true)}>짝 끊기</button>}
        </div>
      ) : (
        <div className="pal-inv">
          <span className="small muted">링크를 받은 사람이 열면 짝이 돼요. 층 · 작품 · 꼭 만날 곳만 보여요.</span>
          <label className="small pal-nick-l" htmlFor="pal-nick">짝에게 보일 내 이름</label>
          <input id="pal-nick" className="input pal-nick" maxLength={8} placeholder="예: 민지" value={nick} onChange={(e) => setNick(e.target.value)} />
          {data.invite && <span className="small muted pal-wait">보낸 링크를 아직 안 열었어요. 다시 보내도 돼요.</span>}
          <button className="ob-btn mint wide" disabled={busy} onClick={invite}><span className="t">{data.invite ? '초대 링크 다시 보내기' : '짝 초대 링크 보내기'}</span></button>
        </div>
      )}
    </div>
  );
}

export function josaWa(w) {
  const s = String(w || '').trim();
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  return c >= 0 && c <= 11171 && c % 28 ? '과' : '와';
}

/** 홈: 짝이 오늘 쌓았을 때만 한 줄 */
export function PalLine({ pal }) {
  if (!pal?.pal || !(pal.pal.today > 0)) return null;
  return (
    <Link className="hm-pal" to="/tower">
      <i aria-hidden="true" />
      <span><b>{pal.pal.nick}</b>도 오늘 {pal.pal.today}층 쌓았어요</span>
    </Link>
  );
}

/** 작은 탑: 둘 중 높은 탑이 30층을 넘으면 같은 비율로 줄여 그려요 */
function MiniTower({ n, tone, max }) {
  const shown = max > 30 ? Math.round((n * 30) / max) : n;
  const h = 7;
  // 낮은 탑일 때 빈 하늘이 크지 않게, 둘 중 높은 탑 + 여유만큼만 그려요
  const top = Math.max(0, 138 - Math.min(Math.max(max, 6), 30) * (h + 0.5) - 14);
  const rows = [];
  for (let i = 0; i < shown; i++) {
    const w = 64 - (i % 3) * 6;
    rows.push(<rect key={i} x={50 - w / 2} y={138 - (i + 1) * (h + 0.5)} width={w} height={h} rx="1.5" style={{ fill: `var(--${tone})`, stroke: 'var(--navy)' }} strokeWidth="1.5" />);
  }
  return (
    <svg viewBox={`0 ${top} 100 ${142 - top}`} className="pal-svg" style={{ height: Math.round(((142 - top) * 120) / 142) }} aria-hidden="true">
      {rows}
      <rect x="14" y="138" width="72" height="3" style={{ fill: 'var(--navy)' }} />
    </svg>
  );
}

/** 내 탑: 두 탑 + 꼭 만날 곳 (여행 날짜가 있을 때) */
export function PalBoard({ pal, myFloors, myArts, must }) {
  if (!pal?.pal) return null;
  const p = pal.pal;
  const max = Math.max(myFloors, p.floors, 1);
  const palDone = new Set(p.talks || []);
  const both = must.filter((m) => m.done || palDone.has(m.talk.id)).length;
  return (
    <div className="card pal-board">
      <div className="pal-towers">
        <div><MiniTower n={myFloors} tone="coral" max={max} /><b>{myFloors}층</b><small>나 · 작품 {myArts}</small></div>
        <div><MiniTower n={p.floors} tone="yellow" max={max} /><b>{p.floors}층</b><small>{p.nick} · 작품 {p.arts}</small></div>
      </div>
      {must.length > 0 && (
        <>
          <h2 className="pal-h">꼭 만날 곳, 둘이 {both}/{must.length}</h2>
          <div className="pal-must">
            {must.map((m) => {
              const a = m.done; const b = palDone.has(m.talk.id);
              return <span key={m.talk.id} className={'pal-m' + (a && b ? ' both' : a ? ' me' : b ? ' pal' : '')}>{m.talk.place}<em className="sr-only">{a && b ? ' 둘 다' : a ? ' 나' : b ? ` ${p.nick}` : ' 아직'}</em></span>;
            })}
          </div>
          <div className="pal-key" aria-hidden="true"><span><i className="me" />나</span><span><i className="pal" />{p.nick}</span><span><i />아직</span></div>
        </>
      )}
    </div>
  );
}
