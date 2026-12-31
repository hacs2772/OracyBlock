// 소리로 듣기 (concept 11-89): 끝낸 대화를 라디오처럼 이어서 들려줘요
// 한 줄 = 상대 말 → 잠깐 쉼(3초) → 한국어 뜻 → 내 대답. 뜻은 들려준 다음에야 보여요
// 브라우저 음성이라 화면이 꺼지면 멈춰요. 그래서 듣는 동안 화면이 꺼지지 않게 해 둬요 (되는 브라우저만)
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { speak, speakAs, speakKo, unlock, stopSpeaking, canSpeak } from '../lib/speech.js';
import { listenQueue, LISTEN_PAUSE } from '../lib/listen.js';
import { finishedTalks } from './Phrases.jsx';
import ArtPic, { artFor } from '../components/Art.jsx';
import Face, { FACE_OF, faceFor } from '../components/Face.jsx';
import { Back, Ja, AskBtn } from '../components/ui.jsx';

const wait = (ms, alive) => new Promise((r) => {
  const t0 = Date.now();
  const tick = () => (!alive() || Date.now() - t0 >= ms ? r() : setTimeout(tick, 100));
  tick();
});

/** 듣기 고르기 (복습 탭 카드와 같이 써요) */
export function ListenOptions() {
  const s = useStore().settings;
  return (
    <div className="lsn-opts">
      <div className="segs" role="group" aria-label="뜻 들려주기">
        {[['both', '뜻도 들려주기'], ['ja', '일본어만']].map(([v, l]) => (
          <button key={v} className={'seg' + (s.listenMode === v ? ' on' : '')} aria-pressed={s.listenMode === v} onClick={() => store.setSettings({ listenMode: v })}>{l}</button>
        ))}
      </div>
      <button className={'seg lsn-slow' + (s.listenSlow ? ' on' : '')} aria-pressed={!!s.listenSlow} onClick={() => store.setSettings({ listenSlow: !s.listenSlow })}>천천히</button>
    </div>
  );
}

export default function Listen() {
  const nav = useNavigate();
  const st = useStore();
  const [prog, setProg] = useState(null);
  const [at, setAt] = useState(0); // 몇째 줄
  const [phase, setPhase] = useState('ready'); // ready · lead · them · pause · mean · me · gap · end
  const [playing, setPlaying] = useState(false);
  const run = useRef(0);
  const lock = useRef(null);
  useEffect(() => { quiet('/progress').then((p) => setProg(p || { plays: [] })); }, [st.user?.id]);

  const talks = finishedTalks(prog?.plays);
  const faceOf = (n, who = 1) => (talks[n] ? faceFor(talks[n], who) : null); // 두 사람 대화는 말한 사람 얼굴로 (concept 11-136)
  const lines = listenQueue(talks);
  const line = lines[at];
  const talk = line ? talks[line.talkNo] : null;
  const art = talk ? artFor(talk) : null;
  const both = st.settings.listenMode !== 'ja';
  const rate = st.settings.listenSlow ? 0.75 : 0.95;

  const keepAwake = async (on) => {
    try {
      if (on && !lock.current && navigator.wakeLock) lock.current = await navigator.wakeLock.request('screen');
      if (!on && lock.current) { await lock.current.release(); lock.current = null; }
    } catch { lock.current = null; }
  };
  const stop = () => {
    run.current++;
    stopSpeaking();
    setPlaying(false);
    keepAwake(false);
  };
  useEffect(() => () => { run.current++; stopSpeaking(); keepAwake(false); }, []);
  // 다른 앱에 갔다 오면 화면 켜 두기가 풀려요. 듣는 중이면 다시 걸어요
  useEffect(() => {
    const back = () => { if (document.visibilityState === 'visible' && playing) { lock.current = null; keepAwake(true); } };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  // 한 줄씩 끝까지: 멈추면(run이 바뀌면) 바로 그만둬요
  const play = async (from) => {
    const my = ++run.current;
    const alive = () => my === run.current;
    unlock();
    setPlaying(true);
    keepAwake(true);
    for (let i = from; i < lines.length && alive(); i++) {
      const l = lines[i];
      setAt(i);
      if (l.lead) {
        // 먼저 말 걸기: 내 첫마디부터
        setPhase('lead');
        await speak(l.lead.ja, rate);
        if (!alive()) return;
        await wait(600, alive);
        if (!alive()) return;
      }
      setPhase('them');
      await speakAs(l.them.ja, rate, faceOf(l.talkNo, l.who)); // 상대는 얼굴마다 목소리 (concept 11-123)
      if (!alive()) return;
      setPhase('pause');
      await wait(LISTEN_PAUSE, alive);
      if (!alive()) return;
      if (both) {
        setPhase('mean');
        await speakKo(l.them.mean, rate + 0.1);
        if (!alive()) return;
        await wait(500, alive);
      }
      if (l.me) {
        setPhase('me');
        await (l.me.kr ? speakKo(l.me.ko, rate) : speak(l.me.ja, rate)); // 알려 준 한국말은 한국어 목소리로 (concept 11-161)
        if (!alive()) return;
      }
      setPhase('gap');
      await wait(1300, alive);
    }
    if (!alive()) return;
    setPhase('end');
    setPlaying(false);
    keepAwake(false);
  };
  // 듣는 중에 고르기를 바꾸면 그 줄부터 새로 들려줘요
  const opts = `${both}-${rate}`;
  const firstOpts = useRef(opts);
  useEffect(() => {
    if (opts === firstOpts.current) return;
    firstOpts.current = opts;
    if (playing) play(at);
  }, [opts]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = () => (playing ? stop() : play(phase === 'end' ? 0 : at));
  const jump = (d) => {
    const n = Math.max(0, Math.min(lines.length - 1, at + d));
    const was = playing;
    stop();
    setAt(n);
    setPhase('ready');
    if (was) setTimeout(() => play(n), 50);
  };

  // 뜻은 들려준 다음에만 (일본어만이면 한 줄이 끝난 다음)
  const ORDER = ['ready', 'lead', 'them', 'pause', 'mean', 'me', 'gap', 'end'];
  const past = (p) => ORDER.indexOf(phase) >= ORDER.indexOf(p);
  const meanShown = both ? past('mean') : past('gap');
  const now = (p) => playing && phase === p;

  return (
    <div className="page lsn-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => { stop(); nav('/review'); }} aria-label="소리로 듣기 그만하기"><Back /></button>
        <div className="ttl">소리로 듣기</div>
        <AskBtn />
      </div>

      {!prog ? (
        <p className="small muted" style={{ textAlign: 'center', marginTop: 40 }}>불러오는 중…</p>
      ) : !lines.length ? (
        <div className="card" style={{ marginTop: 16 }}>
          <p style={{ margin: 0 }}>대화를 하나 끝내면 여기서 소리로 들을 수 있어요.</p>
        </div>
      ) : (
        <>
          <div className="lsn-where small">
            <Face kind={FACE_OF[talk.id]} size={28} />
            <span>{line.talkNo + 1}/{talks.length} · {talk.place} · {talk.partner}</span>
          </div>
          <div className="lsn-art"><ArtPic art={art} cells={art.pieces.map(() => 'ok')} height="100%" width="100%" label={`${talk.place} 작품`} /></div>
          <div className="lsn-bar" role="progressbar" aria-label="들은 줄" aria-valuemin={0} aria-valuemax={lines.length} aria-valuenow={at + (phase === 'end' ? 1 : 0)}>
            <i style={{ width: `${((at + (phase === 'end' || phase === 'gap' ? 1 : 0)) / lines.length) * 100}%` }} />
          </div>

          <ol className="lsn-steps">
            {line.lead && (
              <li className={now('lead') ? 'now' : ''}>
                <span className="lsn-n">0</span>
                <div><div className="lsn-ko">{line.lead.ko}</div><Ja>{line.lead.ja}</Ja></div>
              </li>
            )}
            <li className={now('them') ? 'now' : ''}>
              <span className="lsn-n">1</span>
              <div><div className="lsn-ko">{line.them.ko}</div><Ja>{line.them.ja}</Ja></div>
            </li>
            <li className={now('pause') ? 'now' : ''}>
              <span className="lsn-n">2</span>
              <div><b>잠깐 쉼 (3초)</b><div className="small muted">무슨 뜻일까 속으로 떠올려 봐요</div></div>
            </li>
            <li className={(now('mean') ? 'now' : '') + (both ? '' : ' lsn-off')}>
              <span className="lsn-n">3</span>
              <div>{meanShown ? <div className="lsn-mean">{line.them.mean}</div> : <div className="small muted">뜻 {both ? '(쉼이 끝나면 들려주고 보여 줘요)' : '(한 줄이 끝나면 보여 줘요)'}</div>}</div>
            </li>
            {line.me && (
              <li className={now('me') ? 'now' : ''}>
                <span className="lsn-n">4</span>
                <div><div className="lsn-ko">{line.me.ko}</div><Ja>{line.me.ja}</Ja></div>
              </li>
            )}
          </ol>

          <div className="lsn-ctrl">
            <button className="icon-btn lsn-skip" onClick={() => jump(-1)} disabled={at === 0} aria-label="앞 줄">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M19 5L9 12l10 7z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
            </button>
            <button className="lsn-play" onClick={toggle} disabled={!canSpeak} aria-label={playing ? '멈추기' : phase === 'end' ? '처음부터 다시 듣기' : '듣기'}>
              {playing ? (
                <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></svg>
              ) : (
                <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
              )}
            </button>
            <button className="icon-btn lsn-skip" onClick={() => jump(1)} disabled={at >= lines.length - 1} aria-label="다음 줄">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 5v14M5 5l10 7-10 7z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
            </button>
          </div>
          <ListenOptions />
          <button className="link-btn lsn-night" onClick={() => { stop(); nav('/night'); }}>누워서 듣기만 하려면, 자기 전 {st.settings.nightMin}분</button>
          <p className="small muted lsn-note">
            {phase === 'end' ? `끝낸 대화 ${talks.length}개를 다 들었어요.` : !canSpeak ? '이 브라우저는 소리를 낼 수 없어요.' : '화면을 켜 두면 끝까지 이어서 들려줘요. 화면이 꺼지면 소리도 멈춰요.'}
          </p>
        </>
      )}
    </div>
  );
}
