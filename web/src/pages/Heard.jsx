// 방금 들은 말 찾기 (시안 35 A, concept 11-146): 귀에 남은 소리를 한글로 적으면 비슷한 말을 찾아 줘요
// 찾기 화면 → 누르면 "이 말이었어요"(?m=발음) → 들은 말 모음으로 한 판(?go=1)
import { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { findHeard, canFind, rowOf, playable, heardRound, heardWords, HEARD_TRY, HEARD_PLAY } from '../lib/heard.js';
import { keepFound, keepRaw, dropItem, toReview } from '../lib/heardSave.js';
import { localDay } from '../lib/day.js';
import { AREA_NAME, addDays, dayLabel } from '../lib/trip.js';
import { speak, speakAs, unlock } from '../lib/speech.js';
import { useStore } from '../lib/store.js';
import { FACE_OF } from '../components/Face.jsx';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, AskBtn, Play, Ja } from '../components/ui.jsx';

const sayRow = (r, rate = 0.9) => { unlock(); if (r.ann) speak(r.ja, rate); else speakAs(r.ja, rate, FACE_OF[r.talk]); };
const whenDay = (day) => (day === localDay() ? '오늘' : day === addDays(localDay(), -1) ? '어제' : dayLabel(day).replace(/ \(.\)/, ''));

/** 적은 소리와 닮은 자리에 노란 칠 */
function Marked({ hit }) {
  const t = hit.row.ko;
  return <>{t.slice(0, hit.a)}<mark>{t.slice(hit.a, hit.b + 1)}</mark>{t.slice(hit.b + 1)}</>;
}

/** 이 말이었어요 */
function Found({ row, item, onBack }) {
  const [busy, setBusy] = useState(false);
  const rv = item?.rv;
  const add = async () => {
    if (busy) return;
    setBusy(true);
    if (!item) keepFound(row);
    await toReview(row.ko);
    setBusy(false);
  };
  return (
    <div className="page hr-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={onBack} aria-label="찾기로"><Back /></button>
        <div className="ttl">이 말이었어요</div>
        <AskBtn />
      </div>
      <div className="card">
        <div className="hr-line">
          <div>
            <b>{row.ko}</b>
            <Ja>{row.ja}</Ja>
            <p>{row.mean}</p>
          </div>
          <button className="icon-btn" onClick={() => sayRow(row)} aria-label="다시 듣기"><span className="play-dot"><Play size={13} /></span></button>
        </div>
        <p className="small muted" style={{ margin: '6px 0 0' }}>{row.place}에서 듣는 말</p>
      </div>
      <button className="hr-big" onClick={() => { unlock(); speak(row.big.say, 0.8); }} aria-label={`${row.big.ko}, ${row.big.mean}, 들어 보기`}>
        <b>{row.big.ko}</b><span>{row.big.mean}</span>
      </button>
      {(row.answers.length > 0 || row.todo) && (
        <div className="hr-ans">
          <small>{row.answers.length ? '이렇게 대답해요' : '이렇게 하면 돼요'}</small>
          {row.answers.map((a) => (
            <button key={a.ko} onClick={() => { unlock(); speak(a.ja, 0.85); }} aria-label={`${a.ko}, ${a.mean}, 들어 보기`}><b>{a.ko}</b><span>{a.mean}</span></button>
          ))}
          {!row.answers.length && <p>{row.todo}</p>}
        </div>
      )}
      {rv ? (
        <p className="small muted" role="status" style={{ margin: 0, textAlign: 'center' }}>{rv === 'ok' ? '오늘 복습에 넣었어요.' : '인터넷이 이어지면 복습에 넣을게요.'}</p>
      ) : (
        <button className="ob-btn coral wide" disabled={busy} onClick={add}><span className="t">복습에 넣기</span></button>
      )}
      {item && <button className="link-btn" onClick={() => { dropItem(item); onBack(); }}>모음에서 빼기</button>}
    </div>
  );
}

function HeardGame({ list, onBack }) {
  const [n, setN] = useState(0);
  const [today] = useState(localDay);
  const [start] = useState(list); // 한 판 하는 동안은 처음 모음 그대로
  const qs = useMemo(() => heardRound(start, today, n), [start, today, n]);
  return (
    <Drill
      key={n}
      game="hrd"
      title="들은 말로 한 판"
      qs={qs}
      ask="뭐라고 했을까요?"
      stage={false}
      optsClass="dr-opts cs-opts"
      speaker={(q) => q.ann}
      tag={(q) => q.place}
      nextLabel="다음 말"
      endNote="여행에서 들은 말을 다 알아들었어요."
      words={heardWords}
      onBack={onBack}
      onAgain={() => setN(n + 1)}
      result={(q) => (
        <>
          <p className="wn-all">{q.mean}</p>
          <div className="dr-parts"><DrillPiece ko={q.big.ko} mean={q.big.mean} say={q.big.say} /></div>
          {q.answers[0] && <p className="hr-say">이렇게 대답해요: <b>{q.answers[0].ko}</b> ({q.answers[0].mean})</p>}
          {!q.answers[0] && q.todo && <p className="hr-say">{q.todo}</p>}
        </>
      )}
    />
  );
}

export default function Heard() {
  const nav = useNavigate();
  const st = useStore();
  const [sp, setSp] = useSearchParams();
  const [text, setText] = useState('');
  const box = useRef(null);
  const list = st.heard || [];
  const hits = useMemo(() => findHeard(text), [text]);
  const raw = text.replace(/\s+/g, ' ').trim();
  const kept = list.some((x) => x.raw === raw.slice(0, 30));
  const play = useMemo(() => playable(list).length, [list]);
  const home = () => { if (window.history.state?.idx > 0) nav(-1); else nav('/review', { replace: true }); };

  const row = sp.get('m') ? rowOf(sp.get('m')) : null;
  if (row) return <Found key={row.ko} row={row} item={list.find((x) => x.ko === row.ko)} onBack={home} />;
  if (sp.has('go') && play >= HEARD_PLAY) return <HeardGame list={list} onBack={home} />;

  const open = (r, from) => {
    if (from !== undefined) keepFound(r, from);
    sayRow(r);
    setSp({ m: r.ko });
  };
  return (
    <div className="page hr-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={home} aria-label="뒤로"><Back /></button>
        <div className="ttl">방금 뭐라고 했지?</div>
        <AskBtn />
      </div>
      <p className="hr-lead">들린 대로 한글로 적어 보세요. 정확하지 않아도 돼요.</p>
      <div className="hr-box">
        <input id="heard-text" ref={box} value={text} onChange={(e) => setText(e.target.value)} maxLength={30} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" placeholder="예: 후쿠로" aria-label="들린 말" />
        {text && <button className="link-btn small" onClick={() => { setText(''); box.current?.focus(); }}>지우기</button>}
      </div>
      {!raw && (
        <div className="hr-try">
          {HEARD_TRY.map((t) => <button key={t} className="pill" onClick={() => setText(t)}>{t}</button>)}
        </div>
      )}
      {raw && (
        <div className="hr-hits" aria-live="polite">
          {hits.map((h) => (
            <button key={h.row.ko} className="hr-hit" onClick={() => open(h.row, raw)}>
              <b><Marked hit={h} /></b><span>{h.row.mean}</span><small>{h.row.place}</small>
            </button>
          ))}
          {!hits.length && !canFind(raw) && <p className="hr-none">조금만 더 적어 보세요. 두세 글자면 찾을 수 있어요.</p>}
          {canFind(raw) && (kept
            ? <p className="hr-none">"{raw}" 적어 뒀어요. 나중에 다시 찾아볼 수 있어요.</p>
            : (
              <>
                <p className="hr-none">{hits.length ? '이 중에 없나요?' : '비슷한 말을 못 찾았어요. 더 길게 적거나, 들린 그대로 적어 두세요.'}</p>
                <button className="ob-btn wide hr-keep" onClick={() => keepRaw(raw)}><span className="t">들린 그대로 적어 두기</span></button>
              </>
            ))}
        </div>
      )}
      {!raw && list.length > 0 && (
        <>
          <div className="hr-h"><h2>들은 말 모음</h2><span className="small muted">{list.length}마디</span></div>
          <div className="card hr-list">
            {list.map((x) => {
              const r = x.ko ? rowOf(x.ko) : null;
              const when = [whenDay(x.day), x.area && AREA_NAME[x.area], r?.place].filter(Boolean).join(' · ');
              return (
                <div key={x.ko || 'raw:' + x.raw} className="hr-li">
                  <button className="hr-li-t" onClick={() => (r ? open(r) : setText(x.raw || x.ko))}>
                    <b>{x.ko || `"${x.raw}"`}</b><span>{x.ko ? r?.mean || x.mean : '아직 못 찾았어요'}</span><small>{when}</small>
                  </button>
                  {r
                    ? <button className="icon-btn" onClick={() => sayRow(r)} aria-label={`${x.ko} 듣기`}><span className="play-dot sm"><Play size={10} /></span></button>
                    : <button className="link-btn small" onClick={() => dropItem(x)} aria-label={`${x.raw || x.ko} 지우기`}>지우기</button>}
                </div>
              );
            })}
          </div>
          {play >= HEARD_PLAY
            ? <button className="ob-btn coral wide" onClick={() => { unlock(); setSp({ go: '1' }); }}><span className="t">이 말들로 한 판</span></button>
            : <p className="small muted" style={{ margin: 0 }}>찾은 말이 {HEARD_PLAY}마디 모이면 그 말들로 한 판 할 수 있어요.</p>}
        </>
      )}
    </div>
  );
}
