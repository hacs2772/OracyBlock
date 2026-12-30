// 그때와 지금 (시안 45 C, concept 11-157): 그때 탑과 오늘 탑을 나란히. 브릭마다 상대 말 하나, 튕긴 만큼 옆으로 비뚤어요. 누르면 그 말
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { talkById } from '../content/build.js';
import { lineAt, sumOf, thenShown, wrongText } from '../lib/then.js';
import { speakAs, unlock } from '../lib/speech.js';
import { dayLabel } from '../lib/trip.js';
import Face, { FACE_OF, faceFor } from './Face.jsx';
import Brick from './Brick.jsx';
import { Ja, Play } from './ui.jsx';

const TONE = ['coral', 'sky', 'yellow', 'mint'];

function Tower({ t, k, on, pick, lines }) {
  return (
    <div className="thn-tower">
      {t.map((x, n) => (
        <button key={x[0]} className={'thn-br' + (on === n ? ' on' : '')} style={{ transform: x[k] ? `translateX(${(n % 2 ? 1 : -1) * Math.min(3, x[k]) * 8}px)` : undefined, zIndex: n }} aria-pressed={on === n} aria-label={`${lines[n].mean}, ${wrongText(x[k])}`} onClick={() => pick(n)}>
          <Brick tone={TONE[n % 4]} studs={4} pitch={21} h={22} depth={8} studH={5} />
        </button>
      ))}
      <i aria-hidden="true" />
    </div>
  );
}

/** r: 기록 하나 { id, was, day, t }. 처음엔 가장 많이 나아진 말이 골라져 있어요 */
export function ThenNow({ r, today }) {
  const talk = talkById(r.id);
  const lines = r.t.map(([i, v]) => lineAt(talk, i, v));
  const best = r.t.reduce((a, x, n) => (x[2] - x[3] > r.t[a][2] - r.t[a][3] ? n : a), 0);
  const [on, setOn] = useState(best);
  const l = lines[on];
  const x = r.t[on];
  const say = (n) => { unlock(); setOn(n); speakAs(lines[n].ja, 0.9, faceFor(talk, talk.steps[r.t[n][0]].who || 1)); };
  const tall = r.t.length > 6;
  return (
    <>
      <div className={'thn-two' + (tall ? ' tall' : '')}>
        <div><span>{dayLabel(r.was)}</span><b>튕김 {sumOf(r.t, 2)}번</b><Tower t={r.t} k={2} on={on} pick={say} lines={lines} /></div>
        <div><span>{r.day === today ? '오늘' : dayLabel(r.day)}</span><b>튕김 {sumOf(r.t, 3)}번</b><Tower t={r.t} k={3} on={on} pick={say} lines={lines} /></div>
      </div>
      <div className="card thn-line" aria-live="polite">
        <button className="icon-btn" onClick={() => say(on)} aria-label={`${l.ko} 듣기`}><span className="play-dot"><Play size={14} /></span></button>
        <div>
          <b>{l.ko}</b>
          <Ja>{l.ja}</Ja>
          <span>{l.mean}</span>
        </div>
        <p><span>그때</span>{wrongText(x[2])}<span>{r.day === today ? '오늘' : '다시'}</span>{wrongText(x[3])}</p>
      </div>
    </>
  );
}

/** 내 탑 › 기록 칸: 견준 사람들 */
export function ThenCard({ list }) {
  const [all, setAll] = useState(false);
  const rows = thenShown(list);
  if (!rows.length) return null;
  return (
    <div className="card thn-card">
      <div className="thn-card-h"><h2>그때와 지금</h2>{rows.length > 3 && <button className="link-btn small" onClick={() => setAll(!all)} aria-expanded={all}>{all ? '접기' : `모두 보기 ${rows.length}`}</button>}</div>
      {(all ? rows : rows.slice(0, 3)).map((r) => (
        <Link key={r.id + r.day} className="thn-row" to={`/then/${r.id}?see=${r.day}`}>
          <Face kind={FACE_OF[r.id]} size={38} />
          <span><b>{talkById(r.id).partner}</b><small>{Number(r.was.slice(5, 7))}월 튕김 {sumOf(r.t, 2)}번, {Number(r.day.slice(5, 7))}월 튕김 {sumOf(r.t, 3)}번</small></span>
          <em>보기</em>
        </Link>
      ))}
    </div>
  );
}
