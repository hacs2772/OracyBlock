// 들리면 탁 (concept 11-137): 잡을 단어 하나(한글 발음)를 정하고, 상대 말이 흐르는 동안 그 단어가 들리면 큰 브릭을 눌러요
// 한 판 10줄 중 3줄은 단어가 안 나와요 (안 누르면 맞음). 말이 끝나면 그 줄을 보여 주고, 단어 자리(노랑)와 누른 자리(빨강)를 한 줄 막대로
// 판정은 말이 끝난 뒤 그 줄 길이로 단어 자리를 셈해요 (lib/catch.js). 뜻은 이때 보여요
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { catchRound, catchJudge, caught, tapAt, guessDur, catchWordsOut, CATCH_N } from '../lib/catch.js';
import { talkById } from '../content/build.js';
import { speak, speakAs, speechStartedAt, unlock, stopSpeaking, sfx } from '../lib/speech.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import useAutoNext from '../lib/useAutoNext.js';
import { faceFor } from '../components/Face.jsx';
import { DrillDots, DrillPiece } from '../components/Drill.jsx';
import { Back, Ja, AskBtn, Play } from '../components/ui.jsx';

const SAY = {
  ok: '딱 그때 잡았어요',
  late: '조금 늦었지만 잡았어요',
  early: '조금 빨랐어요',
  miss: '놓쳤어요',
  quiet: '안 나온 줄 맞아요',
  wrong: '이 줄엔 안 나왔어요',
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** 말이 끝나고 이만큼 더 누를 수 있어요 (ms) */
const TAIL = 1000;

export default function Catch() {
  const nav = useNavigate();
  const st = useStore();
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [seed, setSeed] = useState({ n: 0, word: null });
  const maxLevel = Math.min(5, (st.level || 1) + 1);
  const round = useMemo(() => catchRound(today, seed.n, { maxLevel, word: seed.word }), [today, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState('intro'); // intro · wait · play · tail · show · end
  const [i, setI] = useState(0);
  const [marks, setMarks] = useState([]);
  const [shown, setShown] = useState(null); // { v, at }
  const [tapped, setTapped] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const [hold, setHold] = useState(-1);
  const tm = useRef({ run: 0, start: 0, end: 0, tap: null });
  const sent = useRef(false);
  const word = round?.word;
  const q = round?.qs[i];
  const talk = q ? talkById(q.talk) : null;

  useEffect(() => () => { tm.current.run++; stopSpeaking(); }, []);

  const finish = () => {
    const { start, end, tap } = tm.current;
    const v = catchJudge(q, start / 1000, end / 1000, tap == null ? null : tap / 1000);
    sfx(caught(v) ? 'snap' : 'bounce');
    setShown({ v, at: tapAt(start, end, tap) });
    setMarks((m) => [...m, v]);
    setPhase('show');
  };

  const playLine = async () => {
    const run = ++tm.current.run;
    const t0 = performance.now();
    tm.current = { run, start: t0, end: 0, tap: null };
    setTapped(false);
    setPhase('play');
    const ok = await speakAs(q.say, q.rate, faceFor(talk, q.who));
    if (run !== tm.current.run) return;
    let now = performance.now();
    const began = speechStartedAt();
    let start = began > t0 && began < now ? began : t0;
    // 소리가 안 나는 기기: 그 줄 길이를 어림해서 지금부터 그만큼 흐른 걸로 쳐요
    if (!ok || now - t0 < 300) {
      setNoVoice(true);
      start = now;
      await sleep(guessDur(q) * 1000);
      if (run !== tm.current.run) return;
      now = performance.now();
    }
    tm.current.start = start;
    tm.current.end = now;
    setPhase('tail');
    await sleep(TAIL);
    if (run !== tm.current.run) return;
    finish();
  };

  useEffect(() => {
    if (phase !== 'wait' || !q) return undefined;
    const t = setTimeout(playLine, 500);
    return () => clearTimeout(t);
  }, [phase, i]); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = () => {
    if ((phase !== 'play' && phase !== 'tail') || tm.current.tap != null) return;
    tm.current.tap = performance.now();
    setTapped(true);
  };

  const next = () => {
    if (i + 1 >= round.qs.length) { setPhase('end'); return; }
    setI((x) => x + 1);
    setShown(null);
    setPhase('wait');
  };
  // 잡았으면 저절로 다음 줄로 (concept 11-130). 놓친 줄 · 카드 안을 누르면 버튼으로
  const auto = st.settings.autoNext !== false && hold !== i;
  useAutoNext(auto && phase === 'show' && shown && caught(shown.v), i, next, 2400);

  useEffect(() => {
    if (phase !== 'end' || sent.current) return;
    sent.current = true;
    const total = round.qs.length;
    const ok = marks.filter(caught).length;
    quiet('/drill', { method: 'POST', body: { game: 'tak', total, ok, words: catchWordsOut(word, marks) } });
    store.set({ lastDrill: { ...(store.s.lastDrill || {}), tak: { ok, total, day: today } } });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = (s) => { tm.current.run++; stopSpeaking(); setSeed(s); setI(0); setMarks([]); setShown(null); setHold(-1); sent.current = false; setPhase('wait'); };
  const sayWord = () => { unlock(); speak(word.kana, 0.85); };

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
      <div className="ttl">들리면 탁{phase !== 'intro' && phase !== 'end' ? <span className="small muted dr-sub">{i + 1}/{round.qs.length}</span> : null}</div>
      <AskBtn />
    </div>
  );

  if (!round) return <div className="page">{top}<p className="muted">잡을 단어가 아직 없어요.</p></div>;

  if (phase === 'intro') {
    return (
      <div className="page ct-page">
        {top}
        <div className="card ct-intro">
          <h2 style={{ fontSize: 21 }}>긴 말 속에서 단어 하나</h2>
          <p className="small muted" style={{ margin: '2px 0 0' }}>이 단어가 들리면 바로 누르세요. {CATCH_N}줄 중 3줄엔 안 나와요</p>
          <button className="ct-word big" onClick={sayWord} aria-label={`${word.ko}, 들어 보기`}>
            <b>{word.ko}</b>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        </div>
        <button className="ob-btn coral" onClick={() => { unlock(); setPhase('wait'); }}><span className="t">한 판 시작</span></button>
        <button className="link-btn small ct-other" onClick={() => setSeed((s) => ({ n: s.n + 1, word: null }))}>다른 단어로</button>
      </div>
    );
  }

  if (phase === 'end') {
    const ok = marks.filter(caught).length;
    const out = catchWordsOut(word, marks);
    const absent = round.qs.map((x, k) => (x.has ? null : marks[k])).filter(Boolean);
    const wrongs = absent.filter((m) => m === 'wrong').length;
    return (
      <div className="page ct-page">
        {top}
        <div className="result" style={{ marginTop: 12 }}>
          <h3>{round.qs.length}줄 중 {ok}줄 잡았어요</h3>
          <DrillDots marks={marks.map((m) => (caught(m) ? 'ok' : 'miss'))} total={round.qs.length} />
          <p className="small ct-absent">{wrongs ? `안 나온 줄 ${absent.length}개 중 ${wrongs}개에서 눌렀어요` : `안 나온 줄 ${absent.length}개 모두 안 눌렀어요`}</p>
          {out.length ? (
            <>
              <p className="small muted">놓친 단어는 오늘 복습에 넣었어요.</p>
              <div className="dr-parts">{out.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
            </>
          ) : (
            <div className="dr-parts"><DrillPiece ko={word.ko} mean={word.mean} say={word.kana} /></div>
          )}
          <button className="ob-btn coral" onClick={() => restart({ n: seed.n + 100, word: word.kana })}><span className="t">한 판 더</span></button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button className="ob-btn sm" onClick={() => restart({ n: seed.n + 1, word: null })}><span className="t">다른 단어로</span></button>
            <Link className="ob-btn sm" to="/review"><span className="t">복습으로</span></Link>
          </div>
        </div>
      </div>
    );
  }

  const playing = phase === 'play' || phase === 'tail';
  if (phase === 'show' && shown) {
    const at = word && q.has ? q.ko.indexOf(word.ko) : -1;
    const good = caught(shown.v);
    return (
      <div className="page ct-page">
        {top}
        <DrillDots marks={marks.map((m) => (caught(m) ? 'ok' : 'miss'))} total={round.qs.length} now={i} />
        <div className="result ct-res" onPointerDown={() => setHold(i)}>
          <h3 className={good ? '' : 'ct-bad'}>{SAY[shown.v]}</h3>
          <TimeBar span={q.span} at={shown.at} />
          <div className="ct-keys small"><span>{q.has ? <><i className="ct-k w" />{word.ko}</> : `${word.ko} 안 나옴`}</span><span><i className="ct-k t" />내가 누른 곳</span></div>
          <div className="ct-line">
            {st.settings.kana && (
              <div className="ct-ko">
                {at >= 0 ? <>{q.ko.slice(0, at)}<mark>{word.ko}</mark>{q.ko.slice(at + word.ko.length)}</> : q.ko}
              </div>
            )}
            <Ja>{q.ja}</Ja>
            <div className="ct-mean">{q.mean}</div>
            <button className="icon-btn ct-replay" onClick={() => { unlock(); speakAs(q.say, q.rate, faceFor(talk, q.who)); }} aria-label={`${talk.partner} 말 다시 듣기`}>
              <span className="play-dot sm"><Play size={10} /></span>
            </button>
          </div>
          <div className="ct-place small muted">{talk.place} · {talk.partner}</div>
          {(!auto || !good) && <button className="ob-btn coral" onClick={next}><span className="t">{i + 1 < round.qs.length ? '다음 줄' : '결과 보기'}</span></button>}
        </div>
        <div className="dr-parts"><DrillPiece ko={word.ko} mean={word.mean} say={word.kana} /></div>
      </div>
    );
  }

  return (
    <div className="page ct-page">
      {top}
      <DrillDots marks={marks.map((m) => (caught(m) ? 'ok' : 'miss'))} total={round.qs.length} now={i} />
      <div className="ct-target">
        <small>이 단어가 들리면 누르세요</small>
        <b>{word.ko}</b>
      </div>
      <div className={'ct-wave' + (playing ? ' on' : '')} aria-hidden="true">
        {Array.from({ length: 18 }, (_, k) => <i key={k} style={{ animationDelay: `${(k * 37) % 300}ms` }} />)}
      </div>
      <div className="ct-tl" aria-hidden="true">
        <div key={i} className={'f' + (phase === 'play' ? ' run' : phase === 'tail' ? ' full' : '')} style={{ animationDuration: `${guessDur(q)}s` }} />
      </div>
      <button className={'ct-tap' + (tapped ? ' on' : '')} onPointerDown={tap} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } }} disabled={!playing && phase !== 'wait'} aria-label="들렸어요">
        <span>{tapped ? '탁!' : '들렸어요!'}</span>
      </button>
      <p className="small muted ct-note">{noVoice ? '소리가 안 나요. 내 정보 › 듣기에서 목소리를 확인해 주세요' : '안 나오면 누르지 않아요'}</p>
    </div>
  );
}

/** 한 줄 막대: 단어 자리(노랑) · 누른 자리(빨강) */
function TimeBar({ span, at }) {
  return (
    <div className="ct-tl done" role="img" aria-label={at == null ? '안 눌렀어요' : '누른 자리'}>
      {span && <div className="w" style={{ left: `${span.from * 100}%`, width: `${Math.max(4, (span.to - span.from) * 100)}%` }} />}
      {at != null && <div className="t" style={{ left: `calc(${at * 100}% - 2px)` }} />}
    </div>
  );
}
