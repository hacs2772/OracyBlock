// 들어가기 전 1분 (concept 11-136): 가게 문 앞에서 그곳에서 꼭 듣는 말 6개
// 한 마디 = 소리 → 한글 발음(핵심 단어 크게) → 1.5초 쉼 → 뜻 → 단어 한 번 더. 저절로 다음 마디로, 브릭은 없어요
// 휴대폰 안의 말 · 목소리만 써서 비행기 모드에서도 돼요
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { speak, speakAs, unlock, stopSpeaking, canSpeak } from '../lib/speech.js';
import { WARM_PLACES, warmPlaces, WARM_NAME, WARM_PAUSE, warmLines, splitKey } from '../lib/warm.js';
import { talkById } from '../content/build.js';
import { finishedTalks } from './Phrases.jsx';
import Face, { faceFor } from '../components/Face.jsx';
import { Back, Ja, AskBtn, Play } from '../components/ui.jsx';

const wait = (ms, alive) => new Promise((r) => {
  const t0 = Date.now();
  const tick = () => (!alive() || Date.now() - t0 >= ms ? r() : setTimeout(tick, 100));
  tick();
});
const RATE = 0.92;

export default function Warm() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const place = WARM_NAME[sp.get('p')] ? sp.get('p') : null;
  const back = sp.get('go') === 'home' ? '/' : '/review';
  // 끝낸 대화는 이 기기에 남은 목록으로 (비행기 모드에서도). 서버 기록은 뒤에서 받아 다음번에 써요
  const [done] = useState(() => new Set(finishedTalks(null).map((t) => t.id)));
  useEffect(() => { quiet('/progress').then((p) => { if (p?.plays?.length) finishedTalks(p.plays); }); }, []);
  const lines = useMemo(() => warmLines(place, done), [place, done]);
  const [at, setAt] = useState(0);
  const [phase, setPhase] = useState('ready'); // ready · say · look · mean · end
  const [playing, setPlaying] = useState(false);
  const run = useRef(0);
  const voiceOf = (l) => (l.talk ? faceFor(talkById(l.talk), l.who) : WARM_PLACES.find((p) => p[0] === place)[3]);

  const stop = () => { run.current++; stopSpeaking(); setPlaying(false); };
  useEffect(() => () => { run.current++; stopSpeaking(); }, []);

  const play = async (from) => {
    const my = ++run.current;
    const alive = () => my === run.current;
    unlock();
    setPlaying(true);
    for (let i = from; i < lines.length && alive(); i++) {
      const l = lines[i];
      setAt(i);
      setPhase('say');
      await speakAs(l.ja, RATE, voiceOf(l));
      if (!alive()) return;
      setPhase('look');
      await wait(WARM_PAUSE, alive);
      if (!alive()) return;
      setPhase('mean');
      await wait(300, alive);
      if (!alive()) return;
      await speak(l.key.say, 0.8);
      if (!alive()) return;
      await wait(1400, alive);
    }
    if (!alive()) return;
    setPhase('end');
    setPlaying(false);
  };
  // 장소를 고르면 바로 들려줘요 (눌러서 들어왔으면 소리가 나요. 링크로 바로 왔으면 재생 버튼)
  useEffect(() => {
    run.current++;
    stopSpeaking();
    setAt(0);
    setPhase('ready');
    setPlaying(false);
    if (!place || !canSpeak) return undefined;
    const ua = typeof navigator !== 'undefined' ? navigator.userActivation : null;
    if (ua && !ua.hasBeenActive) return undefined;
    const t = setTimeout(() => play(0), 400);
    return () => clearTimeout(t);
  }, [place]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (k) => setSp(sp.get('go') ? { p: k, go: sp.get('go') } : { p: k }, { replace: true });
  const jump = (n) => { stop(); setAt(n); setPhase('ready'); setTimeout(() => play(n), 50); };

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => { stop(); nav(back); }} aria-label="들어가기 전 1분 그만하기"><Back /></button>
      <div className="ttl">
        {place ? `${WARM_NAME[place]} 들어가기 전` : '들어가기 전 1분'}
        <div className="small muted" style={{ fontFamily: 'var(--body)' }}>
          {!place ? '그곳에서 꼭 듣는 말 6개' : phase === 'end' ? `${lines.length} / ${lines.length}` : `${at + 1} / ${lines.length} · 저절로 다음`}
        </div>
      </div>
      <AskBtn />
    </div>
  );

  // 장소 고르기
  if (!place) {
    return (
      <div className="page wm-page">
        {top}
        <h2 className="wm-q">지금 어디 들어가요?</h2>
        <div className="wm-places">
          {warmPlaces().map(([k, name]) => (
            <button key={k} className="wm-place" onClick={() => { unlock(); go(k); }}>
              <b>{name}</b>
              <span>{warmLines(k, done).slice(0, 2).map((l) => l.key.ko).join(' · ')} …</span>
            </button>
          ))}
        </div>
        <p className="small muted wm-note">한 곳에 1분쯤. 문 앞에서 들어 두면 안에서 들려요.</p>
      </div>
    );
  }

  // 다 들었어요
  if (phase === 'end') {
    return (
      <div className="page wm-page">
        {top}
        <div className="card wm-end">
          <h2>다 들었어요. 들어가 보세요</h2>
          <div className="wm-words">
            {lines.map((l) => (
              <button key={l.key.key} className="wm-wd" onClick={() => speak(l.key.say, 0.8)} aria-label={`${l.key.ko} ${l.key.mean} 들어 보기`}>
                <b>{l.key.ko}</b><span>{l.key.mean}</span>
              </button>
            ))}
          </div>
          <button className="ob-btn coral" onClick={() => play(0)}><span className="t">한 번 더 듣기</span></button>
        </div>
        <div className="wm-other">
          <span className="small muted">1분 다른 곳</span>
          <div className="wm-chips">
            {warmPlaces().filter(([k]) => k !== place).map(([k, name]) => (
              <button key={k} className="pill wm-chip" onClick={() => { unlock(); go(k); }}>{name}</button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const l = lines[at];
  const [pre, hit, post] = splitKey(l.ko, l.key.ko);
  const meanShown = phase === 'mean' || !canSpeak;
  return (
    <div className="page wm-page">
      {top}
      <div className="wm-dots" aria-hidden="true">
        {lines.map((x, i) => <i key={x.key.key} className={i < at ? 'on' : i === at ? 'now' : ''} />)}
      </div>
      <div className="wm-card">
        <div className="wm-row">
          <Face kind={voiceOf(l)} size={40} talking={playing && phase === 'say'} />
          <div className="wm-line">
            <div className="wm-ko">{pre}{hit && <b className="wm-hit">{hit}</b>}{post}</div>
            <Ja>{l.ja}</Ja>
          </div>
          <button className="icon-btn tk-play wm-again" onClick={() => { unlock(); speakAs(l.ja, RATE, voiceOf(l)); }} aria-label="이 말 다시 듣기">
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        </div>
        <div className={'wm-mean' + (meanShown ? ' fade-up' : ' wm-wait')}>{meanShown ? l.mean : phase === 'look' ? '무슨 뜻일까요?' : '잘 들어 봐요'}</div>
      </div>
      <button className="wm-word" onClick={() => speak(l.key.say, 0.8)} aria-label={`${l.key.ko} 들어 보기`}>
        <span className="play-dot"><Play /></span>
        <b>{l.key.ko}</b>
        {meanShown && <span className="wm-word-m fade-up">{l.key.mean}</span>}
      </button>
      <div className="wm-ctrl">
        <button className="pill wm-btn" onClick={() => jump(at)}>다시</button>
        <button className="pill wm-btn" onClick={() => (playing ? stop() : play(at))} disabled={!canSpeak}>{playing ? '멈춤' : phase === 'ready' && at === 0 ? '듣기' : '계속'}</button>
        <button className="pill wm-btn" onClick={() => (at + 1 < lines.length ? jump(at + 1) : (stop(), setPhase('end')))}>다음</button>
      </div>
      {!canSpeak && <p className="small muted wm-note">이 브라우저는 소리를 낼 수 없어요. 글자로 읽고 다음을 눌러요.</p>}
    </div>
  );
}
