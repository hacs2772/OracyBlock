// 숫자 귀 (concept 11-93): 상대가 말한 가격 · 시간 · 번호 · 며칠을 듣고 숫자 브릭 5개 중에서 골라요
// 맞히면 숫자를 단어 조각으로 나눠 크게 보여 주고 들려줘요. 두 번 튕기면 답을 보여 주고 그 숫자는 복습으로
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { NUM_KINDS, NUM_ROUND, numKind, numRound, numWords } from '../lib/numbers.js';
import { talkById } from '../content/build.js';
import { speak, speakAs, unlock, stopSpeaking, sfx } from '../lib/speech.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import useAutoNext from '../lib/useAutoNext.js';
import Face, { FACE_OF } from '../components/Face.jsx';
import ArtPic, { artFor } from '../components/Art.jsx';
import { Back, Play, Ja, AskBtn } from '../components/ui.jsx';

const KIND_NAME = Object.fromEntries(NUM_KINDS);
const fresh = { wrong: 0, shake: -1, n: 0, fb: '', solved: false, skipped: false };

export default function Numbers() {
  const st = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const kind = numKind(sp.get('k') || st.settings.numKind);
  const started = sp.has('k');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => numRound(kind, today, round), [kind, today, round]);
  const [i, setI] = useState(0);
  const [ph, setPh] = useState(fresh);
  const [marks, setMarks] = useState([]); // 문제마다 'ok' | 'miss'
  const [sent, setSent] = useState(false);
  const resultAt = useRef(0);
  const [hold, setHold] = useState(-1); // 결과 카드를 누른 문제는 저절로 안 넘어가요
  const q = qs[i];
  const done = started && i >= NUM_ROUND; // 열 번째 답 카드를 본 다음에 끝 화면
  const rate = st.settings.listenSlow ? 0.75 : 0.9;

  // 새 문제가 나오면 상대 말을 들려줘요
  useEffect(() => {
    if (!started || done || !q) return undefined;
    const t = setTimeout(() => speakAs(q.say, rate, FACE_OF[q.talk]), 350);
    return () => clearTimeout(t);
  }, [started, done, q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopSpeaking(), []);

  // 다 끝나면 놓친 숫자 단어를 복습에 (오늘 바로)
  useEffect(() => {
    if (!done || sent) return;
    setSent(true);
    const missed = qs.filter((_, k) => marks[k] === 'miss');
    const ok = marks.filter((m) => m === 'ok').length;
    quiet('/numbers', { method: 'POST', body: { kind, total: NUM_ROUND, ok, words: numWords(missed) } });
    store.set({ lastDrill: { ...(store.s.lastDrill || {}), numbers: { ok, total: NUM_ROUND, day: new Date().toLocaleDateString('sv-SE') } } }); // 복습 탭 연습장 타일 (concept 11-101)
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = (k) => {
    unlock();
    store.set({ settings: { ...store.s.settings, numKind: k } });
    setI(0); setPh(fresh); setMarks([]); setSent(false); setHold(-1);
    setSp({ k }, { replace: true });
  };
  const again = () => { setRound((r) => r + 1); setI(0); setPh(fresh); setMarks([]); setSent(false); setHold(-1); };

  const pick = (opt, idx) => {
    if (ph.solved || Date.now() - resultAt.current < 300) return;
    if (opt === q.answer) {
      sfx('snap');
      resultAt.current = Date.now();
      setPh({ ...ph, solved: true, fb: '' });
      setMarks((m) => [...m, ph.wrong ? 'miss' : 'ok']);
      setTimeout(() => speakAs(q.say, rate, FACE_OF[q.talk]), 300);
      return;
    }
    sfx('bounce');
    const wrong = ph.wrong + 1;
    if (wrong >= 2) {
      resultAt.current = Date.now();
      setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, solved: true, skipped: true, fb: '' });
      setMarks((m) => [...m, 'miss']);
      return;
    }
    setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, fb: '퉁! 한 번 더 들어 보세요.' });
    setTimeout(() => speakAs(q.say, 0.75, FACE_OF[q.talk]), 450);
  };
  const next = () => {
    if (Date.now() - resultAt.current < 400) return;
    setI((x) => x + 1);
    setPh(fresh);
  };
  // 맞히면 저절로 다음 숫자로 (concept 11-130). 놓친 숫자 · 결과 카드를 누르면 버튼으로
  const auto = st.settings.autoNext !== false && hold !== i;
  useAutoNext(auto && started && ph.solved && !ph.skipped, `${round}:${i}`, () => { setI((x) => x + 1); setPh(fresh); });

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => (started && !done ? setSp({}, { replace: true }) : nav('/review'))} aria-label={started && !done ? '종류 다시 고르기' : '복습으로'}><Back /></button>
      <div className="ttl">숫자 귀{started && !done ? <span className="small muted nm-sub">{KIND_NAME[q.kind]} · {i + 1}/{NUM_ROUND}</span> : null}</div>
      <AskBtn />
    </div>
  );

  // 고르기
  if (!started) {
    return (
      <div className="page">
        {top}
        <div className="card nm-pick">
          <h2 style={{ fontSize: 22 }}>무슨 숫자를 들어 볼까요?</h2>
          <p className="small muted">한 판 {NUM_ROUND}문제 · 2~3분. 상대가 말한 숫자를 골라요.</p>
          <div className="nm-kinds">
            {NUM_KINDS.map(([k, name]) => (
              <button key={k} className={'ob-btn' + (k === kind ? ' coral' : '')} onClick={() => start(k)}>
                <span className="t">{name}</span>
                <span className="s">{{ mix: '네 가지를 골고루', price: '계산대 · 택시 · 호텔', time: '버스 · 전철 · 체크아웃', no: '승강장 · 버스 · 탑승구', date: '예약 · 돌아가는 날 · 축제' }[k]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 한 판 끝
  if (done) {
    const ok = marks.filter((m) => m === 'ok').length;
    const missedWords = numWords(qs.filter((_, k) => marks[k] === 'miss'));
    return (
      <div className="page">
        {top}
        <div className="result" style={{ marginTop: 12 }}>
          <h3>{NUM_ROUND}개 중 {ok}개 알아들었어요</h3>
          <NumDots marks={marks} />
          {missedWords.length ? (
            <>
              <p className="small muted">헷갈린 숫자 단어 {missedWords.length}개는 오늘 복습에 넣었어요.</p>
              <div className="nm-parts">{missedWords.map((w) => <Piece key={w.key} pc={{ ko: w.ko, ja: w.say, mean: w.mean }} />)}</div>
            </>
          ) : <p className="small muted">하나도 안 놓쳤어요. 다른 종류도 들어 볼까요?</p>}
          <button className="ob-btn coral" onClick={again}><span className="t">한 판 더</span></button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button className="ob-btn sm" onClick={() => setSp({}, { replace: true })}><span className="t">종류 바꾸기</span></button>
            <Link className="ob-btn sm" to="/review"><span className="t">복습으로</span></Link>
          </div>
        </div>
      </div>
    );
  }

  const talk = talkById(q.talk);
  const art = artFor(talk);
  return (
    <div className="page nm-page">
      {top}
      <NumDots marks={marks} now={i} />
      {!ph.solved && ( /* 맞힌 뒤엔 그림을 접어서 숫자 조각 · 다음 버튼이 SE 화면 안에 */
        <div className="nm-stage">
          <ArtPic art={art} cells={art.pieces.map(() => 'ok')} height="100%" width="100%" label={`${talk.place} 그림`} />
        </div>
      )}
      <div className="tk-row them">
        <Face kind={FACE_OF[talk.id]} />
        <div className={'tk-b them' + (ph.solved ? '' : ' guess')}>
          {st.settings.kana && <div className="tk-main">{q.ko}</div>}
          <Ja>{q.ja}</Ja>
          <button className="icon-btn tk-play" onClick={() => { unlock(); speakAs(q.say, rate, FACE_OF[q.talk]); }} aria-label={`${talk.partner} 말 다시 듣기`}>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        </div>
      </div>
      {ph.solved ? (
        <div className="result nm-ok" onPointerDown={() => setHold(i)}>
          <h3>{ph.skipped ? '퉁. 이번 숫자는 놓쳤어요' : ph.wrong ? '딸깍! 다시 듣고 알아들었어요' : '딸깍! 알아들었어요'}</h3>
          <div className="nm-big">{q.answer}</div>
          <p className="small muted nm-where">{talk.place}에서 들은 말{ph.wrong ? ' · 이 숫자는 복습에 넣어요' : ''}</p>
          <div className="nm-parts">{q.num.map((pc) => <Piece key={pc.ja} pc={pc} />)}</div>
          {q.hint && <div className="nm-hint"><b>헷갈리기 쉬워요</b><span>{q.hint}</span></div>}
          {(!auto || ph.skipped) && <button className="ob-btn coral" onClick={next}><span className="t">{i + 1 < NUM_ROUND ? '다음 숫자' : '결과 보기'}</span></button>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 className="tk-qh" style={{ fontSize: 21, marginTop: 2 }}>{q.ask}</h2>
          {ph.fb && <p className="fb" aria-live="polite">{ph.fb}</p>}
          <div className="nm-opts">
            {q.options.map((m, k) => (
              <button key={m} className={'opt nm-opt' + (ph.shake === k ? ' shake-' + (ph.n % 2) : '')} onClick={() => pick(m, k)}>{m}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** 숫자 단어 조각: 누르면 그 조각만 들려줘요 */
function Piece({ pc }) {
  return (
    <button className="nm-piece" onClick={() => { unlock(); speak(pc.ja, 0.8); }} aria-label={`${pc.ko}, ${pc.mean}, 들어 보기`}>
      <b>{pc.ko}</b>
      <small>{pc.mean}</small>
    </button>
  );
}

/** 한 판 10문제: 맞힌 것은 민트 브릭, 놓친 것은 코랄, 지금 문제는 테두리 */
function NumDots({ marks, now = -1 }) {
  return (
    <div className="nm-dots" role="img" aria-label={`${NUM_ROUND}문제 중 ${marks.length}개 했어요`}>
      {Array.from({ length: NUM_ROUND }, (_, k) => <i key={k} className={marks[k] || (k === now ? 'now' : '')} />)}
    </div>
  );
}
