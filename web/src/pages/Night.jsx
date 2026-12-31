// 자기 전 5분 (시안 49 C, concept 11-161): 불 끄고 누워서 듣기만. 말 → 뜻 → 브릭 하나, 점점 느리고 작아지다가 저절로 끝나요
// 브라우저 음성은 화면이 꺼지면 멈춰서, 끝날 때까지 아주 어둡게 켜 둬요. 끝나면 놓아 줘서 휴대폰이 알아서 꺼져요
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { localDay } from '../lib/day.js';
import { store, useStore } from '../lib/store.js';
import { canSpeak, setLoud, softBrick, speak, speakAs, speakKo, stopSpeaking, unlock } from '../lib/speech.js';
import { fadeNoise, startNoise, stopNoise } from '../lib/noiseAudio.js';
import { NIGHT_BG, NIGHT_MIN, NIGHT_WHAT, morningPick, nightAt, nightDay, nightLeft, nightLines, nightPace, nightTalks, nightWordLines } from '../lib/night.js';
import { talkById } from '../content/build.js';
import { faceFor } from '../components/Face.jsx';
import { applyTheme, nightBar } from '../lib/theme.js';
import { Back, AskBtn, Ja } from '../components/ui.jsx';

const wait = (ms, alive) => new Promise((r) => {
  const t0 = Date.now();
  const tick = () => (!alive() || Date.now() - t0 >= ms ? r() : setTimeout(tick, 100));
  tick();
});
const tonight = () => nightDay(localDay(), new Date().getHours());

/** 쌓인 브릭: 아래부터 여섯 개씩 */
function Stack({ n }) {
  return <div className="nt-stack" role="img" aria-label={`브릭 ${n}개`}>{Array.from({ length: n }, (_, k) => <i key={k} />)}</div>;
}

export default function Night() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const st = useStore();
  const s = st.settings;
  const [data, setData] = useState(null); // { plays, words }
  const [mode, setMode] = useState('pick'); // pick · play · rest(멈춤) · end
  const [show, setShow] = useState(null); // { l, mean, p, left }
  const [n, setN] = useState(0); // 들은 줄 = 쌓인 브릭
  const [woke, setWoke] = useState(false); // 다 끝난 까만 화면을 건드렸는지
  const [faded, setFaded] = useState(false); // 끝나고 글자까지 다 사라졌는지
  useEffect(() => { if (mode !== 'end') return undefined; const t = setTimeout(() => setFaded(true), 7000); return () => clearTimeout(t); }, [mode]);
  const run = useRef(0);
  const used = useRef(0); // 지금까지 들은 시간 (ms)
  const t0 = useRef(0);
  const count = useRef(0);
  const heard = useRef([]);
  const lock = useRef(null);
  const auto = useRef(sp.has('go') && s.nightSet && navigator.userActivation?.hasBeenActive !== false);
  useEffect(() => { Promise.all([quiet('/progress'), quiet('/words')]).then(([p, w]) => setData({ plays: p?.plays || [], words: w || [] })); }, [st.user?.id]);

  const met = data ? nightTalks(data.plays, tonight()) : null;
  const missLines = data ? nightWordLines(data.words) : [];
  const what = s.nightWhat === 'miss' && missLines.length ? 'miss' : 'met';
  const lines = !data ? [] : what === 'miss' ? missLines : nightLines(met.talks);
  const total = (NIGHT_MIN.includes(s.nightMin) ? s.nightMin : 5) * 60000;

  const keepAwake = async (on) => {
    try {
      if (on && !lock.current && navigator.wakeLock) lock.current = await navigator.wakeLock.request('screen');
      if (!on && lock.current) { await lock.current.release(); lock.current = null; }
    } catch { lock.current = null; }
  };
  const quietAll = () => { run.current++; stopSpeaking(); stopNoise(); setLoud(1); keepAwake(false); };
  useEffect(() => () => { quietAll(); applyTheme(store.s.settings.theme); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const dark = mode !== 'pick';
  useEffect(() => { if (dark) nightBar(); else applyTheme(store.s.settings.theme); }, [dark]);
  // 다른 앱에 갔다 오면 화면 켜 두기가 풀려요
  useEffect(() => {
    const back = () => { if (document.visibilityState === 'visible' && mode === 'play') { lock.current = null; keepAwake(true); } };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const play = async () => {
    const my = ++run.current;
    const alive = () => my === run.current;
    unlock();
    setMode('play');
    keepAwake(true);
    t0.current = Date.now() - used.current;
    const spent = () => Date.now() - t0.current;
    if (s.nightBg === 'rain') startNoise('rain', 1);
    while (alive() && spent() < total) {
      const l = nightAt(lines, count.current);
      const p = spent() / total;
      const pace = nightPace(p);
      setLoud(pace.vol);
      if (s.nightBg === 'rain') fadeNoise(pace.bg);
      setShow({ l, k: count.current, mean: false, p, left: nightLeft(total, spent()) });
      await (l.word ? speak(l.ja, pace.rate) : speakAs(l.ja, pace.rate, faceFor(talkById(l.talk), l.who)));
      if (!alive()) return;
      await wait(pace.pause, alive);
      if (!alive()) return;
      setShow((x) => ({ ...x, mean: true }));
      await speakKo(l.mean, 0.95);
      if (!alive()) return;
      await wait(500, alive);
      if (!alive()) return;
      count.current += 1;
      setN(count.current);
      if (s.nightBg === 'brick') softBrick(pace.vol);
      // 내일 아침에 하나만 물어볼 말: 잠들기 전에 들었을 처음 몇 줄에서
      if (heard.current.length < 6) {
        heard.current.push(l);
        const pick = morningPick(heard.current);
        if (pick) store.set({ night: { day: tonight(), pick, done: false } });
      }
      await wait(pace.gap, alive);
    }
    if (!alive()) return;
    quietAll();
    setWoke(false);
    setFaded(false);
    setMode('end');
  };
  const rest = () => { used.current = Date.now() - t0.current; quietAll(); setMode('rest'); };
  const begin = () => { used.current = 0; count.current = 0; heard.current = []; setN(0); store.setSettings({ nightSet: true }); play(); };
  const repick = () => { setMode('pick'); setShow(null); setSp({}, { replace: true }); };
  // 한 번 골라 두었으면 바로 시작해요
  useEffect(() => { if (data && auto.current && lines.length) { auto.current = false; begin(); } }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (dark) {
    if (mode === 'end') {
      return (
        <div className={'nt-page nt-end' + (woke ? ' woke' : '')} onClick={() => setWoke(true)}>
          <p>잘 자요</p>
          <Stack n={n} />
          <div className="nt-ctrl"><button onClick={() => (faded && !woke ? setWoke(true) : nav('/'))}>홈으로</button></div>
        </div>
      );
    }
    const l = show?.l;
    return (
      <div className="nt-page" style={{ '--nt-on': 1 - 0.45 * (show?.p || 0) }}>
        <div className="nt-top"><span>남은 시간 {show?.left ?? nightLeft(total, 0)}분</span></div>
        <div className="nt-say" key={show?.k ?? 'none'}>
          {l && (
            <>
              <small>{l.word ? '놓친 단어' : talkById(l.talk).partner}</small>
              <b>{l.ko}</b>
              <Ja>{l.ja}</Ja>
              <span className={show.mean ? 'on' : ''}>{show.mean ? l.mean : ' '}</span>
            </>
          )}
        </div>
        <Stack n={n} />
        <div className="nt-ctrl">
          {mode === 'play' ? <button onClick={rest}>잠깐 멈춤</button> : (
            <>
              <button onClick={play}>이어서 듣기</button>
              <button onClick={repick}>다시 고르기</button>
              <button onClick={() => nav('/')}>그만 듣기</button>
            </>
          )}
        </div>
      </div>
    );
  }

  const seg = (name, now, list, set) => (
    <>
      <h2 className="nt-h">{name}</h2>
      <div className="segs" role="group" aria-label={name}>
        {list.map(([v, label, off]) => <button key={v} className={'seg' + (now === v ? ' on' : '')} aria-pressed={now === v} disabled={!!off} onClick={() => set(v)}>{label}</button>)}
      </div>
    </>
  );
  return (
    <div className="page nt-pick">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/')} aria-label="홈으로"><Back /></button>
        <div className="ttl">자기 전 {total / 60000}분</div>
        <AskBtn />
      </div>
      {!data ? <p className="small muted">불러오는 중…</p> : !met.talks.length ? (
        <div className="card"><p style={{ margin: 0 }}>대화를 하나 끝내면, 그 사람 말을 누워서 들을 수 있어요.</p></div>
      ) : (
        <>
          <div className="card">
            {seg('무엇을 들을까요?', what, [['met', met.today ? NIGHT_WHAT[0][1] : '요즘 만난 사람'], ['miss', NIGHT_WHAT[1][1], !missLines.length]], (v) => store.setSettings({ nightWhat: v }))}
            {seg('얼마나요?', total / 60000, NIGHT_MIN.map((m) => [m, `${m}분`]), (v) => store.setSettings({ nightMin: v }))}
            {seg('뒤에 깔 소리', s.nightBg, NIGHT_BG, (v) => store.setSettings({ nightBg: v }))}
            <p className="small muted nt-note">{canSpeak ? '화면이 아주 어두워져요. 소리는 점점 작아지다가 저절로 끝나요. 충전기를 꽂아 두면 좋아요.' : '이 브라우저는 소리를 낼 수 없어요.'}</p>
          </div>
          <button className="ob-btn coral" onClick={begin}><span className="t">불 끄고 시작</span></button>
        </>
      )}
    </div>
  );
}
