// 닮은 소리 귀 (concept 11-138): 길게 끄는 소리 · 작은 쯔 · 흐린 소리처럼 한 박 차이로 뜻이 바뀌는 짝을 가려 들어요
// 소리 하나 → 뜻 5지선다(짝의 뜻이 꼭 같이). 맞히면 짝 두 카드를 나란히(눌러서 번갈아 듣기). 단어 다섯 → 그 단어가 든 말 다섯
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { sndRound, sndByKind, sndWeak, sndWords, SND, SND_KINDS, SND_N } from '../lib/soundalike.js';
import { speak, unlock, stopSpeaking, sfx } from '../lib/speech.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import useAutoNext from '../lib/useAutoNext.js';
import { DrillDots } from '../components/Drill.jsx';
import { Back, Ja, AskBtn, Play } from '../components/ui.jsx';

const KIND = Object.fromEntries(SND_KINDS.map(([k, name, short]) => [k, { name, short }]));
/** ▢ 자리를 점선 상자로 (글꼴에 ▢가 작게 나와서) */
const Boxed = ({ s }) => String(s).split('▢').flatMap((x, k) => (k ? [<i key={k} className="sn-box" aria-label="가린 자리" />, x] : [x]));
const fresh = { wrong: 0, shake: -1, n: 0, fb: '', solved: false, skipped: false };

/** 짝에서 서로 다른 자리: [앞, 다른 곳, 뒤] (길게 끄는 "-"만 다르면 앞 글자까지 같이) */
function diffParts(s, t) {
  let pre = 0;
  while (pre < s.length && pre < t.length && s[pre] === t[pre]) pre++;
  let suf = 0;
  while (suf < s.length - pre && suf < t.length - pre && s[s.length - 1 - suf] === t[t.length - 1 - suf]) suf++;
  let mid = s.slice(pre, s.length - suf);
  if ((mid === '-' || mid === '') && pre > 0) { pre--; mid = s.slice(pre, s.length - suf); }
  return [s.slice(0, pre), mid, s.slice(s.length - suf)];
}

/** 맞힌 뒤: 짝 두 카드를 나란히 (눌러서 번갈아 듣기) + 어디가 다른지 */
function SndPair({ q }) {
  const pair = SND[q.pairNo];
  const heard = pair[q.side];
  const card = (s, on) => {
    const [x, mid, y] = diffParts(s.ko, (s === pair.a ? pair.b : pair.a).ko);
    return (
      <button key={s.kana} className={'sn-pc' + (on ? ' on' : '')} onClick={() => { unlock(); speak(s.kana, 0.8); }} aria-label={`${s.ko}, ${s.mean}, 들어 보기`}>
        <b>{x}<em>{mid}</em>{y}</b>
        <small className="sn-ja">{s.kana}</small>
        <span>{s.mean}</span>
      </button>
    );
  };
  return (
    <>
      <div className="sn-pair">{card(heard, true)}{card(pair[q.side === 'a' ? 'b' : 'a'], false)}</div>
      <p className="small sn-tip">{pair.tip}. 눌러서 번갈아 들어 봐요</p>
      {q.form === 'line' && (
        <div className="sn-line">
          <Ja>{heard.ja}</Ja>
          <div className="sn-lm">{heard.lineMean}</div>
        </div>
      )}
    </>
  );
}
const sndAsk = (q) => (q.form === 'word' ? '무슨 말일까요?' : <><Boxed s="▢" /> 자리 단어는 무슨 뜻일까요?</>);
/** 문제 모양 (섞어서 한 판에서는 말풍선으로 들려줘요, concept 11-148) */
export const SND_KIT = {
  name: '닮은 소리 귀',
  ask: sndAsk,
  stage: false,
  line: (q, solved) => ({ ko: solved ? (q.form === 'word' ? SND[q.pairNo][q.side].ko : SND[q.pairNo][q.side].lineKo) : <Boxed s={q.shown} />, ja: '' }),
  result: (q) => <SndPair q={q} />,
};

export default function Sound() {
  const nav = useNavigate();
  const st = useStore();
  const [sp] = useSearchParams();
  const kind = KIND[sp.get('kind')] ? sp.get('kind') : null;
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [round, setRound] = useState(0);
  const qs = useMemo(() => sndRound(today, round, { kind }), [today, round, kind]);
  const [i, setI] = useState(0);
  const [ph, setPh] = useState(fresh);
  const [marks, setMarks] = useState([]);
  const [hold, setHold] = useState(-1);
  const sent = useRef(false);
  const resultAt = useRef(0);
  const done = i >= qs.length;
  const q = qs[i];
  const pair = q ? SND[q.pairNo] : null;
  const rate = st.settings.listenSlow ? 0.75 : 0.9;
  const say = (r = rate) => { if (q) speak(q.say, r); };

  useEffect(() => {
    if (done || !q) return undefined;
    const t = setTimeout(() => say(), 350);
    return () => clearTimeout(t);
  }, [done, i, round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (!done || sent.current) return;
    sent.current = true;
    const ok = marks.filter((m) => m === 'ok').length;
    quiet('/drill', { method: 'POST', body: { game: 'snd', total: qs.length, ok, words: sndWords(qs, marks) } });
    store.set({ lastDrill: { ...(store.s.lastDrill || {}), snd: { ok, total: qs.length, day: today } } });
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (opt, idx) => {
    if (ph.solved || Date.now() - resultAt.current < 300) return;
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
      setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, solved: true, skipped: true, fb: '' });
      setMarks((m) => [...m, 'miss']);
      return;
    }
    setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, fb: '퉁! 한 번 더 들어 보세요.' });
    setTimeout(() => say(0.75), 450);
  };
  const next = () => {
    if (Date.now() - resultAt.current < 400) return;
    setI((x) => x + 1);
    setPh(fresh);
  };
  const auto = st.settings.autoNext !== false && hold !== i;
  useAutoNext(auto && !done && ph.solved && !ph.wrong, i, () => { setI((x) => x + 1); setPh(fresh); }, 2200);
  const again = (k = kind) => {
    stopSpeaking();
    if (k !== kind) nav(k ? `/soundalike?kind=${k}` : '/soundalike', { replace: true });
    setRound((r) => r + 1); setI(0); setPh(fresh); setMarks([]); setHold(-1); sent.current = false;
  };

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
      <div className="ttl">닮은 소리 귀{!done && q ? <span className="small muted dr-sub">{i + 1}/{qs.length} · {KIND[q.kind].name}</span> : null}</div>
      <AskBtn />
    </div>
  );

  if (done) {
    const ok = marks.filter((m) => m === 'ok').length;
    const by = sndByKind(qs, marks);
    const weak = sndWeak(qs, marks);
    const pairsMissed = [...new Set(qs.filter((_, k) => marks[k] === 'miss').map((x) => x.pairNo))];
    return (
      <div className="page sn-page">
        {top}
        <div className="result" style={{ marginTop: 12 }}>
          <h3>{qs.length}개 중 {ok}개 가려 들었어요</h3>
          <div className="sn-kinds">
            {SND_KINDS.filter(([k]) => by[k][1]).map(([k]) => (
              <div key={k} className="sn-kind">
                <span>{KIND[k].short}</span>
                <i><u className={by[k][0] < by[k][1] ? 'lo' : ''} style={{ width: `${(by[k][0] / by[k][1]) * 100}%` }} /></i>
                <span>{by[k][0]}/{by[k][1]}</span>
              </div>
            ))}
          </div>
          {weak ? <p className="small sn-weak">나는 {KIND[weak].name}를 자주 놓쳐요</p> : <p className="small sn-weak">{ok === qs.length ? '한 번도 안 헷갈렸어요' : '골고루 잘 들었어요'}</p>}
          {pairsMissed.length > 0 && (
            <>
              <p className="small muted">헷갈린 단어는 오늘 복습에 넣었어요.</p>
              <div className="sn-misspairs">
                {pairsMissed.map((n) => (
                  <div key={n} className="sn-mp"><b>{SND[n].a.ko} / {SND[n].b.ko}</b><span>{SND[n].a.mean} / {SND[n].b.mean}</span></div>
                ))}
              </div>
            </>
          )}
          {weak ? (
            <button className="ob-btn coral" onClick={() => again(weak)}><span className="t">{KIND[weak].name}만 한 판</span></button>
          ) : (
            <button className="ob-btn coral" onClick={() => again()}><span className="t">한 판 더</span></button>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {weak || kind ? <button className="ob-btn sm" onClick={() => again(null)}><span className="t">섞어서 한 판</span></button> : <button className="ob-btn sm" onClick={() => again()}><span className="t">한 판 더</span></button>}
            <Link className="ob-btn sm" to="/review"><span className="t">복습으로</span></Link>
          </div>
        </div>
      </div>
    );
  }

  const heard = pair[q.side];
  return (
    <div className="page sn-page">
      {top}
      <DrillDots marks={marks} total={SND_N} now={i} />
      <div className="sn-hear">
        <b className={q.form === 'line' ? 'ln' : ''}>{ph.solved ? (q.form === 'word' ? heard.ko : heard.lineKo) : <Boxed s={q.shown} />}</b>
        <button className="icon-btn sn-play" onClick={() => { unlock(); say(); }} aria-label="다시 듣기"><span className="play-dot"><Play size={13} /></span></button>
      </div>
      {!ph.solved && <button className="link-btn small sn-slow" onClick={() => { unlock(); say(0.6); }}>천천히 듣기</button>}
      {ph.solved ? (
        <div className="result dr-ok sn-res" onPointerDown={() => setHold(i)}>
          <h3>{ph.skipped ? '퉁. 이번에는 놓쳤어요' : `딸깍! ${heard.mean}`}</h3>
          <SndPair q={q} />
          {(!auto || ph.wrong > 0) && <button className="ob-btn coral" onClick={next}><span className="t">{i + 1 < qs.length ? '다음' : '결과 보기'}</span></button>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 className="tk-qh" style={{ fontSize: 21, marginTop: 2 }}>{sndAsk(q)}</h2>
          {ph.fb && <p className="fb" aria-live="polite">{ph.fb}</p>}
          <div className="dr-opts">
            {q.options.map((m, k) => (
              <button key={m} data-k={m} className={'opt dr-opt' + (ph.shake === k ? ' shake-' + (ph.n % 2) : '')} onClick={() => pick(m, k)}>{m}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
