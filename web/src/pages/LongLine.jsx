// 긴 말 잡기 (시안 32 C, concept 11-143): 긴 말을 듣고 들린 단어 둘을 골라요. 글자와 뜻은 다 고른 다음에 펼쳐져요
// 하나만 맞으면 남은 단어가 나오는 토막만 다시. 두 번째에도 못 건지면 알려 주고, 처음에 못 건진 단어는 복습으로 (서버 연습 'lng', 점수 = 건진 단어 수)
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { longRound, longJudge, longMissed, markWords, pieceWith, LONG_N } from '../lib/longline.js';
import { talkById } from '../content/build.js';
import { speak, speakAs, unlock, stopSpeaking, sfx } from '../lib/speech.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import useAutoNext from '../lib/useAutoNext.js';
import Face, { faceFor } from '../components/Face.jsx';
import { DrillDots, DrillPiece } from '../components/Drill.jsx';
import { Back, AskBtn, Ja, Play } from '../components/ui.jsx';

const fresh = { sel: [], got: [], out: [], tries: 0, solved: false, peek: false, shake: 0 };
const WAVE = [8, 18, 12, 22, 9, 16, 20, 7, 14, 19, 10, 15, 8, 17];

export default function LongLine() {
  const nav = useNavigate();
  const st = useStore();
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [round, setRound] = useState({ n: 0, prefer: [] });
  const qs = useMemo(() => longRound(today, round.n, { level: st.level || 1, prefer: round.prefer }), [today, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [ph, setPh] = useState(fresh);
  const [caught, setCaught] = useState([]); // 문제마다 처음에 건진 단어
  const [hold, setHold] = useState(-1);
  const sent = useRef(false);
  const resultAt = useRef(0);
  const timer = useRef(null);
  const q = qs[i];
  const done = i >= qs.length;
  const talk = q ? talkById(q.talk) : null;
  const slow = st.settings.listenSlow ? 0.8 : 1;
  const face = q ? faceFor(talk, q.who) : null;
  const marks = caught.map((c) => (c.length === 2 ? 'ok' : 'miss'));

  const say = (text, r = 1) => speakAs(text, q.rate * slow * r, face);
  const later = (fn, ms) => { clearTimeout(timer.current); timer.current = setTimeout(fn, ms); };
  useEffect(() => {
    if (done || !q) return undefined;
    later(() => say(q.ja), 450);
    return () => clearTimeout(timer.current);
  }, [done, i, round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(timer.current); stopSpeaking(); }, []);

  const ok = caught.reduce((n, c) => n + c.length, 0);
  useEffect(() => {
    if (!done || sent.current) return;
    sent.current = true;
    const total = qs.length * 2;
    quiet('/drill', { method: 'POST', body: { game: 'lng', total, ok, words: longMissed(qs, caught) } });
    store.set({ lastDrill: { ...(store.s.lastDrill || {}), lng: { ok, total, day: today } } });
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (w) => {
    if (ph.solved || ph.got.includes(w.kana) || ph.out.includes(w.kana) || Date.now() - resultAt.current < 250) return;
    unlock();
    const sel = ph.sel.includes(w.kana) ? ph.sel.filter((k) => k !== w.kana) : [...ph.sel, w.kana];
    if (ph.got.length + sel.length < 2) { setPh({ ...ph, sel }); return; }
    const v = longJudge(q, [...ph.got, ...sel]);
    if (ph.tries === 0) setCaught((c) => [...c, v.got]);
    resultAt.current = Date.now();
    if (!v.left.length || ph.tries >= 1) {
      sfx(v.left.length ? 'bounce' : 'snap');
      setPh({ ...ph, sel: [], got: v.got, out: [...ph.out, ...v.bad], tries: ph.tries + 1, solved: true });
      later(() => say(q.ja), 350);
      return;
    }
    sfx('bounce');
    setPh({ ...ph, sel: [], got: v.got, out: [...ph.out, ...v.bad], tries: 1, shake: ph.shake + 1 });
    // 하나를 건졌으면 남은 단어가 나오는 토막만, 둘 다 놓쳤으면 처음부터 천천히
    later(() => say(v.got.length ? pieceWith(q.ja, v.left[0]) : q.ja, 0.8), 500);
  };
  const go = () => { clearTimeout(timer.current); stopSpeaking(); setI((x) => x + 1); setPh(fresh); };
  const next = () => { if (Date.now() - resultAt.current >= 400) go(); };
  const auto = st.settings.autoNext !== false && hold !== i;
  const all = ph.solved && ph.got.length === 2;
  useAutoNext(auto && !done && all && ph.tries === 1, i, go, 4200);
  const again = () => {
    const prefer = qs.filter((_, k) => (caught[k] || []).length < 2).map((x) => x.ja);
    setRound((r) => ({ n: r.n + 1, prefer })); setI(0); setPh(fresh); setCaught([]); setHold(-1); sent.current = false;
  };

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
      <div className="ttl">긴 말 잡기{!done && q ? <span className="small muted dr-sub">{i + 1}/{qs.length} · {talk.place}</span> : null}</div>
      <AskBtn />
    </div>
  );

  if (done) {
    const missed = longMissed(qs, caught);
    const longest = [...qs].filter((_, k) => (caught[k] || []).length === 2).sort((a, b) => b.ko.length - a.ko.length)[0];
    return (
      <div className="page ll-page">
        {top}
        <div className="result" style={{ marginTop: 12 }}>
          <h3>긴 말 {qs.length}개에서 단어 {ok}개를 건졌어요</h3>
          <DrillDots marks={marks} total={qs.length} />
          {missed.length ? (
            <>
              <p className="small muted">놓친 단어 {missed.length}개는 오늘 복습에 넣었어요.</p>
              <div className="dr-parts">{missed.slice(0, 9).map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
            </>
          ) : <p className="small muted">스무 개를 모두 건졌어요.</p>}
          {longest && (
            <button className="ll-best" onClick={() => { unlock(); speakAs(longest.ja, 0.9, faceFor(talkById(longest.talk), longest.who)); }} aria-label="가장 길었던 말 듣기">
              <small>둘 다 건진 말 중 가장 긴 말</small>
              <b>{longest.ko}</b>
              <span>{longest.mean}</span>
            </button>
          )}
          <button className="ob-btn coral" onClick={again}><span className="t">{missed.length ? '놓친 말 넣어 한 판 더' : '한 판 더'}</span></button>
          <Link className="ob-btn sm" to="/review"><span className="t">복습으로</span></Link>
        </div>
      </div>
    );
  }

  const text = markWords(q.ko, ph.solved ? q.answer : []);
  const ask = ph.solved
    ? (all ? '딸깍! 둘 다 건졌어요' : '퉁. 이 둘이 나왔어요')
    : ph.tries ? (ph.got.length ? '하나 건졌어요. 하나 더!' : '퉁! 천천히 다시 들려줄게요') : '들린 단어 둘을 골라요';
  return (
    <div className="page ll-page">
      {top}
      <DrillDots marks={marks.slice(0, i)} total={LONG_N} now={i} />
      <div className="tk-row them">
        <Face kind={face} />
        <div className={'tk-b them ll-b' + (ph.solved ? '' : ' guess')}>
          {ph.solved || ph.peek ? (
            <>
              <div className="tk-main ll-ko">{text.map((x, k) => (x.on >= 0 ? <mark key={k}>{x.t}</mark> : <span key={k}>{x.t}</span>))}</div>
              <Ja>{q.ja}</Ja>
              {ph.solved && <div className="ll-mean">{q.mean}</div>}
            </>
          ) : (
            <div className="ll-wait">
              <span className="ll-wave" role="img" aria-label="글자는 고른 다음에 나와요">{WAVE.map((h, k) => <i key={k} style={{ height: h }} />)}</span>
              <button className="tk-eo-peek" onClick={() => setPh({ ...ph, peek: true })}>글자 보기</button>
            </div>
          )}
          <button className="icon-btn tk-play" onClick={() => { unlock(); say(q.ja); }} aria-label={`${talk.partner} 말 다시 듣기`}>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        </div>
      </div>
      <h2 className="tk-qh ll-q" aria-live="polite">{ask}</h2>
      <div className={'ll-grid' + (ph.shake ? ' shake-' + (ph.shake % 2) : '')}>
        {q.options.map((w) => {
          const right = q.answer.some((a) => a.kana === w.kana);
          const got = ph.got.includes(w.kana) || (ph.solved && right);
          const cls = got ? ' got' : ph.out.includes(w.kana) ? ' out' : ph.sel.includes(w.kana) ? ' sel' : '';
          return (
            <button
              key={w.kana} data-k={w.kana} className={'ll-w' + cls} aria-pressed={ph.sel.includes(w.kana)}
              disabled={!ph.solved && (ph.got.includes(w.kana) || ph.out.includes(w.kana))}
              onClick={() => { if (ph.solved) { unlock(); setHold(i); speak(w.kana, 0.85); } else pick(w); }}
              aria-label={ph.solved ? `${w.ko}, ${w.mean}, 들어 보기` : w.ko}
            >
              <b>{w.ko}</b>
              {(got || ph.solved) && <small>{w.mean}</small>}
            </button>
          );
        })}
      </div>
      {ph.solved && (!auto || !all || ph.tries > 1) && <button className="ob-btn coral wide" onClick={next}><span className="t">{i + 1 < qs.length ? '다음 말' : '결과 보기'}</span></button>}
    </div>
  );
}
