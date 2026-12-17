// 옆 테이블 엿듣기 (concept 11-139): 두 사람끼리 하는 말 4줄을 듣고(말풍선에는 한글 발음 + 작은 일본어) 무슨 얘기인지 5지선다
// 맞히면 줄마다 뜻 + 이것만 들리면 되는 단어 셋 + 끼어들 한마디. 한 판 세 장면, 놓친 장면 단어는 복습으로 (서버 연습 'ovh')
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ovhRound, ovhWords, ovhPlaceName, OVH_N } from '../lib/overhear.js';
import { speak, speakAs, unlock, stopSpeaking, sfx } from '../lib/speech.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import useAutoNext from '../lib/useAutoNext.js';
import { DrillDots } from '../components/Drill.jsx';
import Face from '../components/Face.jsx';
import { Back, AskBtn, Play } from '../components/ui.jsx';

const fresh = { wrong: 0, shake: -1, n: 0, fb: '', solved: false, skipped: false, tried: [] };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SIDE = ['왼쪽 사람', '오른쪽 사람'];

export default function Overhear() {
  const nav = useNavigate();
  const st = useStore();
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [round, setRound] = useState(0);
  const [prefer, setPrefer] = useState([]);
  const qs = useMemo(() => ovhRound(today, round, { prefer }), [today, round, prefer]);
  const [i, setI] = useState(0);
  const [ph, setPh] = useState(fresh);
  const [marks, setMarks] = useState([]);
  const [shown, setShown] = useState(0); // 지금까지 들려준 줄 수
  const [heard, setHeard] = useState(false); // 한 번 끝까지 들었는지 (그다음에 묻기)
  const [playing, setPlaying] = useState(false);
  const [hold, setHold] = useState(-1);
  const run = useRef(0);
  const sent = useRef(false);
  const resultAt = useRef(0);
  const done = i >= qs.length;
  const q = qs[i];
  const base = st.settings.listenSlow ? 0.85 : 1.05; // 끼리끼리 하는 말이라 조금 빠르게

  /** 두 사람 말을 처음부터 이어서 (얼굴마다 목소리) */
  const play = async (rate = base) => {
    if (!q) return;
    const my = ++run.current;
    stopSpeaking();
    run.current = my;
    setPlaying(true);
    for (let k = 0; k < q.lines.length; k++) {
      if (run.current !== my) return;
      setShown((s) => Math.max(s, k + 1));
      const l = q.lines[k];
      await speakAs(l.ja, rate, q.faces[l.who - 1]);
      if (run.current !== my) return;
      await wait(280);
    }
    if (run.current !== my) return;
    setPlaying(false);
    setHeard(true);
  };

  useEffect(() => {
    if (done || !q) return undefined;
    setShown(0); setHeard(false);
    const t = setTimeout(() => play(), 450);
    return () => { clearTimeout(t); run.current++; };
  }, [done, i, round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { run.current++; stopSpeaking(); }, []);

  useEffect(() => {
    if (!done || sent.current) return;
    sent.current = true;
    const ok = marks.filter((m) => m === 'ok').length;
    quiet('/drill', { method: 'POST', body: { game: 'ovh', total: qs.length, ok, words: ovhWords(qs, marks) } });
    store.set({ lastDrill: { ...(store.s.lastDrill || {}), ovh: { ok, total: qs.length, day: today } } });
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (opt, idx) => {
    if (ph.solved || Date.now() - resultAt.current < 300 || ph.tried.includes(opt)) return;
    if (opt === q.answer) {
      sfx('snap');
      resultAt.current = Date.now();
      setPh({ ...ph, solved: true, fb: '' });
      setMarks((m) => [...m, ph.wrong ? 'miss' : 'ok']);
      return;
    }
    sfx('bounce');
    const wrong = ph.wrong + 1;
    if (wrong >= 2) {
      resultAt.current = Date.now();
      setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, solved: true, skipped: true, fb: '', tried: [...ph.tried, opt] });
      setMarks((m) => [...m, 'miss']);
      return;
    }
    setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, fb: '퉁! 단어 하나만 잡아 보세요. 한 번 더 들려줄게요.', tried: [...ph.tried, opt] });
    setTimeout(() => play(0.85), 500);
  };
  const go = () => { run.current++; stopSpeaking(); setI((x) => x + 1); setPh(fresh); };
  const next = () => { if (Date.now() - resultAt.current >= 400) go(); };
  const auto = st.settings.autoNext !== false && hold !== i;
  // 줄마다 뜻 · 단어 셋 · 끼어들 한마디를 읽을 시간을 넉넉히
  useAutoNext(auto && !done && ph.solved && !ph.wrong, i, go, 6000);
  const again = () => {
    run.current++; stopSpeaking();
    setPrefer(qs.filter((_, k) => marks[k] === 'miss').map((x) => x.id));
    setRound((r) => r + 1); setI(0); setPh(fresh); setMarks([]); setHold(-1); sent.current = false;
  };

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
      <div className="ttl">옆 테이블 엿듣기{!done && q ? <span className="small muted dr-sub">{i + 1}/{qs.length} · {ovhPlaceName(q.place)}</span> : null}</div>
      <AskBtn />
    </div>
  );

  if (done) {
    const ok = marks.filter((m) => m === 'ok').length;
    const missed = qs.filter((_, k) => marks[k] === 'miss');
    return (
      <div className="page oh-page">
        {top}
        <div className="result" style={{ marginTop: 12 }}>
          <h3>{qs.length}장면 중 {ok}장면 알아들었어요</h3>
          <div className="oh-sum">
            {qs.map((x, k) => (
              <div key={x.id} className={'oh-sum-row' + (marks[k] === 'miss' ? ' miss' : '')}>
                <span className="oh-sum-p">{ovhPlaceName(x.place)}</span>
                <b>{x.gist}</b>
              </div>
            ))}
          </div>
          {missed.length > 0 ? (
            <>
              <p className="small muted">놓친 장면의 단어는 오늘 복습에 넣었어요.</p>
              <div className="oh-kw">
                {missed.flatMap((x) => x.keys).map((k) => (
                  <button key={k.kana} onClick={() => { unlock(); speak(k.kana, 0.85); }} aria-label={`${k.ko}, ${k.mean}, 들어 보기`}><b>{k.ko}</b>{k.mean}</button>
                ))}
              </div>
            </>
          ) : <p className="small oh-allok">세 장면 모두 알아들었어요</p>}
          <button className="ob-btn coral" onClick={again}><span className="t">{missed.length ? '놓친 장면 넣어 한 판 더' : '한 판 더'}</span></button>
          <Link className="ob-btn sm" to="/review"><span className="t">복습으로</span></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page oh-page">
      {top}
      <DrillDots marks={marks} total={OVH_N} now={i} />
      <p className="oh-scene">{ovhPlaceName(q.place)} · {q.who[0] === q.who[1] ? `${q.who[0]} 둘` : q.who.join(' · ')}</p>
      <div className={'oh-two' + (ph.solved ? ' done' : heard ? ' ask' : '')}>
        {q.lines.slice(0, ph.solved ? q.lines.length : shown).map((l, k) => (
          <button key={k} className={'oh-b w' + l.who} onClick={() => { unlock(); speakAs(l.ja, 0.85, q.faces[l.who - 1]); }} aria-label={`${SIDE[l.who - 1]} 말 다시 듣기`}>
            <span className="oh-face"><Face kind={q.faces[l.who - 1]} size={26} /></span>
            <span className="oh-t">
              {(k === 0 || q.lines[k - 1].who !== l.who) && <span className="oh-who">{SIDE[l.who - 1]}</span>}
              <b>{l.ko}</b>
              <small lang="ja">{l.ja}</small>
              {ph.solved && <span className="oh-mean">{l.mean}</span>}
            </span>
          </button>
        ))}
      </div>
      {!ph.solved && (
        <div className="oh-ctl">
          <button className="link-btn" disabled={playing && !heard} onClick={() => { unlock(); play(); }}><Play size={11} /> 다시 듣기</button>
          <button className="link-btn" disabled={playing && !heard} onClick={() => { unlock(); play(0.75); }}>천천히</button>
        </div>
      )}
      {heard && !ph.solved && (
        <>
          <h2 className="tk-qh oh-q">두 사람은 무슨 얘기를 하고 있을까요?</h2>
          {ph.fb && <p className="fb oh-fb" aria-live="polite">{ph.fb}</p>}
          <div className="oh-opts">
            {q.options.map((o, k) => (
              <button key={o} className={'opt mint oh-opt' + (ph.tried.includes(o) ? ' out' : '') + (ph.shake === k ? ' shake-' + (ph.n % 2) : '')} disabled={ph.tried.includes(o)} onClick={() => pick(o, k)}>{o}</button>
            ))}
          </div>
        </>
      )}
      {ph.solved && (
        <div className="result dr-ok oh-res" onPointerDown={() => setHold(i)}>
          <h3>{ph.skipped ? `퉁. ${q.gist}였어요` : `딸깍! ${q.gist}`}</h3>
          <p className="oh-kw-h">이것만 들리면 돼요</p>
          <div className="oh-kw">
            {q.keys.map((k) => (
              <button key={k.kana} onClick={() => { unlock(); speak(k.kana, 0.85); }} aria-label={`${k.ko}, ${k.mean}, 들어 보기`}><b>{k.ko}</b>{k.mean}</button>
            ))}
          </div>
          <button className="oh-join" onClick={() => { unlock(); speak(q.join.ja, 0.85); }} aria-label="끼어들 한마디 듣기">
            <span className="oh-join-h">끼어들 한마디</span>
            <b>{q.join.ko}</b>
            <small lang="ja">{q.join.ja}</small>
            <span>{q.join.mean}</span>
          </button>
          {(!auto || ph.wrong > 0) && <button className="ob-btn coral" onClick={next}><span className="t">{i + 1 < qs.length ? '다음 장면' : '결과 보기'}</span></button>}
        </div>
      )}
    </div>
  );
}
