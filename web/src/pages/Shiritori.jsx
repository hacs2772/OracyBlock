// 만난 사람과 끝말잇기 (시안 50 C, concept 11-162): 상대 말의 끝소리로 시작하는 단어를 골라 다섯 번 이어요. ?who=대화id 면 그 사람과
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SRT_LEN, cutLast, endsN, srtKnown, srtMissed, srtRound, srtTone } from '../lib/shiritori.js';
import { metPeople } from '../lib/people.js';
import { talkById } from '../content/build.js';
import { quiet } from '../lib/api.js';
import { sfx, speak, speakAs, stopSpeaking, unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import useAutoNext from '../lib/useAutoNext.js';
import Face, { FACE_OF } from '../components/Face.jsx';
import { josa } from '../components/Challenge.jsx';
import { Back, AskBtn, Ja, Play } from '../components/ui.jsx';

/** 지고 나서 하는 말 */
const LOSE = { ja: 'あ、「ん」がついた！負けた！', ko: '아, 응가 쯔이따! 마께따!', mean: '아, 받침이 붙었네! 졌다!' };

/** 끝소리만 진하게 */
function Tail({ ko }) {
  const [a, b] = cutLast(ko);
  return <>{a}<u>{b}</u></>;
}

function Game({ talk, round, onAgain, onOther, onBack }) {
  const st = useStore();
  const face = FACE_OF[talk.id];
  const [i, setI] = useState(0);
  const [ph, setPh] = useState({ bad: {}, wrong: 0, solved: false, skipped: false, shake: -1, n: 0, fb: '' });
  const [miss, setMiss] = useState([]);
  const sent = useRef(false);
  const at = useRef(0);
  const railEnd = useRef(null);
  const rate = st.settings.listenSlow ? 0.7 : 0.85;
  const done = i >= SRT_LEN;
  const t = done ? null : round.turns[i];
  // 이어진 말들: 상대(민트)와 나(코랄)가 번갈아
  const chain = round.turns.slice(0, i).flatMap((x) => [x.them, x.answer]);
  if (!done) { chain.push(t.them); if (ph.solved) chain.push(t.answer); } else chain.push(round.last);

  useEffect(() => {
    const id = setTimeout(() => {
      if (!done) speakAs(t.them.key, rate, face);
      else speakAs(round.last.key, rate, face).then((ok) => { if (ok) speakAs(LOSE.ja, 0.95, face); });
    }, 350);
    return () => clearTimeout(id);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => { const b = railEnd.current; if (b) b.scrollLeft = b.scrollWidth; }, [chain.length]);
  useEffect(() => {
    if (!done || sent.current) return;
    sent.current = true;
    const ok = SRT_LEN - miss.length;
    quiet('/drill', { method: 'POST', body: { game: 'srt', total: SRT_LEN, ok, words: srtMissed(miss) } });
    store.set({ lastDrill: { ...(store.s.lastDrill || {}), srt: { ok, total: SRT_LEN, day: new Date().toLocaleDateString('sv-SE') } } });
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => {
    if (Date.now() - at.current < 400) return;
    setPh({ bad: {}, wrong: 0, solved: false, skipped: false, shake: -1, n: 0, fb: '' });
    setI((x) => x + 1);
  };
  const auto = st.settings.autoNext !== false;
  useAutoNext(auto && !done && ph.solved && !ph.skipped, i, next, 1700);

  const pick = (w, k) => {
    if (ph.solved || ph.bad[k]) return;
    unlock();
    if (w === t.answer) {
      sfx('snap');
      at.current = Date.now();
      if (ph.wrong) setMiss((m) => [...m, w]);
      setPh({ ...ph, solved: true, fb: '' });
      setTimeout(() => speak(w.key, rate), 250);
      return;
    }
    sfx('bounce');
    const wrong = ph.wrong + 1;
    const why = w === t.trap ? '받침으로 끝나요' : `${w.ko[0]}로 시작해요`;
    if (wrong >= 2) {
      at.current = Date.now();
      setMiss((m) => [...m, t.answer]);
      setPh({ ...ph, wrong, solved: true, skipped: true, fb: '' });
      setTimeout(() => speak(t.answer.key, rate), 350);
      return;
    }
    setPh({ ...ph, wrong, bad: { ...ph.bad, [k]: why }, shake: k, n: ph.n + 1, fb: w === t.trap ? '퉁! 받침(ん)으로 끝나면 져요.' : `퉁! ${t.head}로 시작하는 말이어야 해요.` });
  };

  const rail = (
    <div className="srt-rail" ref={railEnd} role="img" aria-label={`이어진 말 ${chain.map((w) => w.ko).join(', ')}`}>
      {chain.map((w, k) => <i key={w.key} className={(k % 2 ? 'me' : 'them') + (endsN(w) ? ' end' : '')}>{w.ko}</i>)}
    </div>
  );
  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={onBack} aria-label="뒤로"><Back /></button>
      <div className="ttl">끝말잇기<span className="small muted dr-sub">{done ? '' : `${i + 1}/${SRT_LEN}`}</span></div>
      <AskBtn />
    </div>
  );

  if (done) {
    const words = round.turns.flatMap((x) => [[x.them, 0], [x.answer, 1]]);
    return (
      <div className="page srt-page">
        {top}
        <h1 className="srt-win">내가 이겼어요!</h1>
        <div className="srt-said">
          <Face kind={face} size={52} />
          <button className="srt-word small" onClick={() => { unlock(); speakAs(round.last.key, rate, face); }} aria-label={`${round.last.ko}, ${round.last.mean}, 다시 듣기`}>
            <b><Tail ko={round.last.ko} /></b><span>{round.last.mean} · {LOSE.ko}</span>
          </button>
        </div>
        {rail}
        <div className="srt-list">
          {words.map(([w, me]) => (
            <button key={w.key} className={(me ? 'me' : 'them') + (miss.includes(w) ? ' miss' : '')} onClick={() => { unlock(); speak(w.key, 0.8); }} aria-label={`${me ? '내가 이은 말' : talk.partner} ${w.ko}, ${w.mean}${miss.includes(w) ? ', 놓친 말' : ''}, 듣기`}>
              <b>{w.ko}</b><small>{w.mean}</small>
            </button>
          ))}
        </div>
        {miss.length > 0 && <p className="small muted srt-note">놓친 말 {miss.length}개는 오늘 복습에 넣었어요.</p>}
        <button className="ob-btn coral" onClick={onAgain}><span className="t">한 판 더</span></button>
        <button className="ob-btn sm wide" onClick={onOther}><span className="t">다른 사람과</span></button>
      </div>
    );
  }

  const [, tail] = cutLast(t.them.ko);
  return (
    <div className="page srt-page">
      {top}
      {rail}
      <div className="srt-said">
        <Face kind={face} size={56} />
        <button className="srt-word" onClick={() => { unlock(); speakAs(t.them.key, rate, face); }} aria-label={`${talk.partner} 말 ${t.them.ko} 다시 듣기`}>
          <b><Tail ko={t.them.ko} /></b><Ja>{t.them.key}</Ja>
          <span className="play-dot sm"><Play size={10} /></span>
        </button>
      </div>
      {ph.solved ? (
        <div className="result srt-ok">
          <h3>{ph.skipped ? '퉁. 이번에는 이 말이었어요' : '딸깍! 이어졌어요'}</h3>
          <div className="srt-pair">
            <p className="them"><b>{t.them.ko}</b><span>{t.them.mean}</span></p>
            <p className="me"><b>{t.answer.ko}</b><span>{t.answer.mean}</span></p>
          </div>
          {(!auto || ph.skipped) && <button className="ob-btn coral" onClick={next}><span className="t">다음 말 듣기</span></button>}
        </div>
      ) : (
        <>
          <h2 className="srt-ask"><i>{t.head}</i>{tail.replace('-', '') === t.head ? '' : <small>({tail})</small>}로 시작하는 말은?</h2>
          {ph.fb && <p className="fb" aria-live="polite">{ph.fb}</p>}
          <div className="srt-opts">
            {t.options.map((w, k) => (
              <button key={w.key} className={'opt' + (ph.bad[k] ? ' off' : '') + (ph.shake === k ? ' shake-' + (ph.n % 2) : '')} disabled={!!ph.bad[k]} onClick={() => pick(w, k)}>
                <b>{w.ko}</b><small>{ph.bad[k] || w.key}</small>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function Shiritori() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [data, setData] = useState(null);
  const [k, setK] = useState(0);
  useEffect(() => {
    Promise.all([quiet('/progress'), quiet('/words')]).then(([p, w]) => setData({ plays: p?.plays || [], missed: new Set((w || []).filter((x) => x.missed > 0).map((x) => x.key)) }));
  }, []);
  const people = useMemo(() => (data ? metPeople(data.plays, today).map((p) => p.talk).filter((t) => !t.phone) : []), [data, today]);
  const known = useMemo(() => srtKnown(data?.plays), [data]);
  const who = talkById(sp.get('who')) || people[0] || talkById('izakaya');
  const round = useMemo(() => (data ? srtRound(`${today}:${who.id}:${k}`, { known, missed: data.missed, tone: srtTone(FACE_OF[who.id]) }) : null), [data, known, today, who, k]);
  const set = (o) => setSp({ who: who.id, ...o }, { replace: true });

  if (!data) return <div className="page srt-page" />;
  if (sp.has('go')) return <Game key={who.id + k} talk={who} round={round} onAgain={() => { unlock(); setK((x) => x + 1); }} onOther={() => { set({}); window.scrollTo(0, 0); }} onBack={() => set({})} />;

  const met = people.some((t) => t.id === who.id);
  return (
    <div className="page srt-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav('/review'))} aria-label="뒤로"><Back /></button>
        <div className="ttl">끝말잇기</div>
        <AskBtn />
      </div>
      <div className="card srt-intro">
        <div className="srt-said"><Face kind={FACE_OF[who.id]} size={64} /><p><b>{who.partner}{josa(who.partner, '과', '와')} 시리또리</b><span className="small muted">{met ? `${who.place}에서 만났어요` : who.place}</span></p></div>
        <div className="srt-eg" aria-label="사꾸라 다음에는 라로 시작하는 라이또"><i className="them">사꾸<u>라</u></i><i className="me"><u>라</u>이또</i></div>
        <p>끝소리로 시작하는 말을 이어요. <b>받침(ん)</b>으로 끝나는 말을 하면 져요.</p>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); set({ go: '1' }); }}><span className="t">한 판 시작</span></button>
      {people.length > 1 && (
        <div className="srt-who" role="group" aria-label="누구와 할까요">
          {people.slice(0, 12).map((t) => (
            <button key={t.id} className={t.id === who.id ? 'on' : ''} aria-pressed={t.id === who.id} onClick={() => setSp({ who: t.id }, { replace: true })}><Face kind={FACE_OF[t.id]} size={44} /><span>{t.partner}</span></button>
          ))}
        </div>
      )}
    </div>
  );
}
