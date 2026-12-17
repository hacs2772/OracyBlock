// 2분 듣고 내 레벨 찾기 (concept 11-137): Lv1부터 두 줄씩, 그 레벨 빠르기로 듣고 뜻 고르기 (한 번만 골라요)
// 한 레벨에서 둘 다 놓치면 멈추고 "Lv3에서 시작해 보세요". 바꿀지는 내가 골라요. 브릭은 없어요
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { speakAs, unlock, stopSpeaking, sfx } from '../lib/speech.js';
import { levelCheckRound, levelCheckStop, levelVerdict, addCheck, lastCheck, LC_PER } from '../lib/levelcheck.js';
import { talkById } from '../content/build.js';
import { finishedTalks } from './Phrases.jsx';
import Face, { faceFor } from '../components/Face.jsx';
import { DrillDots } from '../components/Drill.jsx';
import { Back, Ja, AskBtn, Play } from '../components/ui.jsx';

const today = () => new Date().toLocaleDateString('sv-SE');
const md = (d) => { const [, m, dd] = String(d).split('-').map(Number); return `${m}월 ${dd}일`; };

export default function LevelCheck() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const st = useStore();
  const back = sp.get('from') === 'home' ? '/' : '/learn';
  const [round, setRound] = useState(0);
  const [started, setStarted] = useState(false);
  const [done] = useState(() => finishedTalks(null).map((t) => t.id));
  const qs = useMemo(() => levelCheckRound(today(), round, { done }), [round, done]);
  const [i, setI] = useState(0);
  const [marks, setMarks] = useState([]);
  const [picked, setPicked] = useState(null);
  const [end, setEnd] = useState(false);
  const saved = useRef(false);
  const prev = useRef(lastCheck(st.levelChecks));
  const q = qs[i];
  const talk = q ? talkById(q.talk) : null;
  const say = (rate) => { if (q) speakAs(q.say, rate || q.rate, faceFor(talk, q.who)); };

  useEffect(() => {
    if (!started || end || !q) return undefined;
    const t = setTimeout(() => say(), 350);
    return () => clearTimeout(t);
  }, [started, i, end]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopSpeaking(), []);

  const verdict = end ? levelVerdict(qs, marks) : null;
  useEffect(() => {
    if (!end || saved.current) return;
    saved.current = true;
    store.set({ levelChecks: addCheck(store.s.levelChecks, today(), verdict.rec), levelCheckOffer: false });
  }, [end]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (opt) => {
    if (picked != null) return;
    const ok = opt === q.answer;
    sfx(ok ? 'snap' : 'bounce');
    setPicked(opt);
    const m = [...marks, ok];
    setMarks(m);
    // 맞히면 바로, 놓치면 맞는 뜻을 잠깐 보여 주고 다음으로
    setTimeout(() => {
      setPicked(null);
      if (levelCheckStop(qs, m)) { stopSpeaking(); setEnd(true); } else setI((x) => x + 1);
    }, ok ? 900 : 1700);
  };

  const setLevel = (n) => {
    store.set({ level: n });
    if (st.user) quiet('/me', { method: 'PUT', body: { level: n } });
    nav('/learn');
  };
  const again = () => { setRound((r) => r + 1); setI(0); setMarks([]); setPicked(null); setEnd(false); saved.current = false; prev.current = lastCheck(store.s.levelChecks); };

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => nav(back)} aria-label="뒤로"><Back /></button>
      <div className="ttl">내 레벨 찾기{started && !end && q ? <span className="small muted dr-sub">Lv{q.level} · {i + 1}/{qs.length}</span> : null}</div>
      <AskBtn />
    </div>
  );

  if (!started) {
    const last = prev.current;
    return (
      <div className="page lc-page">
        {top}
        <div className="result lc-intro">
          <h3>2분 듣고 내 레벨 찾기</h3>
          <p className="small muted">Lv1부터 레벨마다 두 줄을 그 레벨 빠르기로 들어요. 뜻을 한 번만 골라요. 한 레벨에서 둘 다 놓치면 거기서 멈춰요.</p>
          {last && <p className="small lc-last">지난번 {md(last.day)} · Lv{last.rec}</p>}
          <button className="ob-btn coral" onClick={() => { unlock(); setStarted(true); }}><span className="t">듣기 시작</span></button>
        </div>
      </div>
    );
  }

  if (end) {
    const { rec, stop, oks } = verdict;
    const now = st.level || 1;
    const last = prev.current;
    return (
      <div className="page lc-page">
        {top}
        <div className="result lc-end">
          <h3>Lv{rec}에서 시작해 보세요</h3>
          <div className="lc-bars" role="img" aria-label={oks.map((v) => `Lv${v.level} ${v.ok}/${v.asked}`).join(', ')}>
            {oks.map((v) => (
              <div key={v.level} className="lc-bar">
                <span>Lv{v.level}</span>
                <span className="lc-cells">{Array.from({ length: LC_PER }, (_, k) => <i key={k} className={k < v.ok ? 'ok' : k < v.asked ? 'miss' : ''} />)}</span>
                <span>{v.ok}/{v.asked}</span>
              </div>
            ))}
          </div>
          <p className="small muted">{stop ? `Lv${stop}에서 두 줄 다 놓쳐서 멈췄어요` : 'Lv5까지 모두 들었어요'}{last ? ` · 지난번 ${md(last.day)} Lv${last.rec}` : ''}</p>
          {rec !== now ? (
            <>
              <button className="ob-btn coral" onClick={() => setLevel(rec)}><span className="t">Lv{rec}으로 바꾸기</span></button>
              <button className="ob-btn sm" onClick={() => nav(back)}><span className="t">그대로 Lv{now}</span></button>
            </>
          ) : (
            <>
              <p className="small lc-same">지금 Lv{now}이 딱 맞아요.</p>
              <button className="ob-btn coral" onClick={() => nav('/learn')}><span className="t">학습으로</span></button>
            </>
          )}
          <button className="ob-btn sm" onClick={again}><span className="t">다른 말로 다시 재기</span></button>
        </div>
      </div>
    );
  }

  const solved = picked != null;
  return (
    <div className="page dr-page lc-page">
      {top}
      <DrillDots marks={marks.map((m) => (m ? 'ok' : 'miss'))} total={qs.length} now={i} />
      <div className="tk-row them">
        <Face kind={faceFor(talk, q.who)} />
        <div className={'tk-b them' + (solved ? '' : ' guess')}>
          {st.settings.kana && <div className="tk-main">{q.ko}{q.casual && <span className="tag-casual">반말</span>}</div>}
          <Ja>{q.ja}</Ja>
          {solved && <div className="lc-mean">{q.mean}</div>}
          <button className="icon-btn tk-play" onClick={() => { unlock(); say(); }} aria-label={`${talk.partner} 말 다시 듣기`}>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        </div>
      </div>
      <h2 className="tk-qh" style={{ fontSize: 21, marginTop: 2 }}>무슨 말일까요?</h2>
      <div className="dr-opts lc-opts">
        {q.options.map((m) => (
          <button key={m} data-k={m} className={'opt dr-opt' + (solved && m === q.answer ? ' lc-right' : '') + (solved && m === picked && m !== q.answer ? ' lc-wrong' : '')} onClick={() => pick(m)} disabled={solved && m !== picked && m !== q.answer}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
