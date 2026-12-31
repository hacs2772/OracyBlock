// 단어 하나 들여다보기 (시안 47 C, concept 11-159): 단어를 누르면 소리와 함께 "이 말을 한 사람"이 아래에서 올라와요
// 대화 끝 · 내 단어 창 · 단어 서랍 · 만난 사람이 같이 써요. 복습에서 놓쳤을 때는 WhoRow 한 줄만
import { useEffect, useMemo, useRef, useState } from 'react';
import { talkById } from '../content/build.js';
import { quiet } from '../lib/api.js';
import { speak, speakAs, unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import { markWord, wordKnown, wordWho } from '../lib/wordwho.js';
import Face, { faceFor } from './Face.jsx';
import { Close, Ja, Play, useDialog } from './ui.jsx';

const FIRST = 4;
const nameOf = (t, who) => (who === 2 ? t.partner2 : t.partner);

/** 그 사람이 한 말 한 줄. 누르면 그 목소리로 */
export function WhoRow({ x, on, onTap }) {
  const t = talkById(x.talk);
  const rate = useStore().settings.listenSlow ? 0.75 : 0.9;
  const [a, b, c] = markWord(x.ko, x.word);
  const tap = () => { unlock(); if (x.who) speakAs(x.ja, rate, faceFor(t, x.who)); else speak(x.ja, rate); onTap?.(); };
  return (
    <button type="button" className={'ww-row' + (on ? ' on' : '')} onClick={tap} aria-label={`${x.who ? nameOf(t, x.who) : '나'}: ${x.ko}, ${x.mean}. ${t.place}. 듣기`}>
      <Face kind={x.who ? (t.phone ? 'phone' : faceFor(t, x.who)) : 'me'} size={40} />
      <span className="ww-t">
        <b>{a}{b && <mark>{b}</mark>}{c}</b>
        <span>{x.mean}</span>
        <small>{x.who ? `${nameOf(t, x.who)}, ${t.place}` : `내 대답, ${t.place}`}</small>
      </span>
    </button>
  );
}

function WordSheet({ w, plays, now, onGo, onClose }) {
  const ref = useRef(null);
  useDialog(ref, onClose);
  const level = useStore().level || 1;
  const [on, setOn] = useState(-1);
  const [all, setAll] = useState(false);
  const got = useMemo(() => (plays ? wordWho(w, plays, { now, level, month: new Date().getMonth() + 1 }) : null), [w, plays, now, level]);
  const list = got ? (got.met.length ? got.met : got.mine) : [];
  return (
    <>
      <div className="dim ww-dim" onClick={onClose} aria-hidden="true" />
      <div className="sheet ww-sheet" role="dialog" aria-modal="true" aria-labelledby="ww-h" ref={ref} tabIndex={-1}>
        <div className="ww-head">
          <button type="button" className="icon-btn" onClick={() => { unlock(); speak(w.say, 0.8); }} aria-label={`${w.ko} 다시 듣기`}><span className="play-dot"><Play size={13} /></span></button>
          <div className="ww-w"><h2 id="ww-h">{w.ko}</h2><p><span>{w.mean}</span><Ja>{w.say}</Ja></p></div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기"><Close /></button>
        </div>
        {got && got.met.length > 0 && <p className="ww-n"><b>{got.met.length}명</b>이 말했어요</p>}
        {got && !got.met.length && got.mine.length > 0 && <p className="ww-n">내가 하는 말이에요</p>}
        {got && !list.length && <p className="ww-n">이 말을 한 사람을 아직 못 만났어요</p>}
        {list.length > 0 && (
          <div className="ww-list">
            {(all ? list : list.slice(0, FIRST)).map((x, i) => <WhoRow key={x.talk + x.idx + x.who} x={x} on={on === i} onTap={() => setOn(i)} />)}
          </div>
        )}
        {!all && list.length > FIRST && <button type="button" className="link-btn ww-all" onClick={() => setAll(true)}>{list.length - FIRST}명 더 보기</button>}
        {got && got.more > 0 && (got.go
          ? <button type="button" className="ww-more" onClick={() => onGo(got.go.id)} aria-label={`아직 못 만난 사람 ${got.more}명도 이 말을 해요. ${got.go.place}, ${got.go.partner} 만나기`}><i aria-hidden="true">?</i><span>아직 못 만난 사람 {got.more}명도 이 말을 해요</span><em>만나기</em></button>
          : <p className="ww-more"><i aria-hidden="true">?</i><span>아직 못 만난 사람 {got.more}명도 이 말을 해요</span></p>)}
      </div>
    </>
  );
}

/** 끝낸 대화 기록 (부르는 화면이 이미 갖고 있으면 그대로) */
function usePlays(given, need) {
  const [mine, setMine] = useState(null);
  useEffect(() => {
    if (given || mine || !need) return undefined;
    let live = true;
    quiet('/progress').then((p) => { if (live) setMine(p?.plays || []); });
    return () => { live = false; };
  }, [given, need]); // eslint-disable-line react-hooks/exhaustive-deps
  return given || mine;
}

/** 화면에서: const { openWord, wordSheet, wordOpen } = useWordSheet({ plays, now, start }). start: 대화 시작 창 여는 함수 */
export function useWordSheet({ plays, now, start }) {
  const [w, setW] = useState(null);
  const all = usePlays(plays, !!w);
  const openWord = (x) => { unlock(); speak(x.say, 0.85); if (wordKnown(x)) setW(x); };
  return {
    openWord,
    wordOpen: !!w,
    wordSheet: w ? <WordSheet w={w} plays={all} now={now} onGo={(id) => { setW(null); start(id, 0); }} onClose={() => setW(null)} /> : null,
  };
}

/** 단어 복습에서 놓쳤을 때: 만난 사람 가운데 이 말을 한 사람 한 줄 */
export function MissWho({ w }) {
  const plays = usePlays(null, true);
  const x = useMemo(() => (plays ? wordWho(w, plays, { level: store.s.level || 1 }).met[0] : null), [w, plays]);
  if (!x) return null;
  return <div className="ww-miss"><h4>이 말을 한 사람</h4><div className="ww-list"><WhoRow x={x} /></div></div>;
}
