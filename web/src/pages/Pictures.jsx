// 그림으로 듣기 (concept 11-138): 단어를 듣고(위에는 한글 발음만) 브릭 그림 다섯 개 중 하나를 골라요
// 맞히면 뜻 · 일본어 글자 · 그 단어가 나온 대화 한 줄. 고른 뒤에는 그림마다 이름이 붙어서 눌러 들어 볼 수 있어요
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { picRound, picByGroup, picWords, picByKana, picGroupName, PIC_GROUPS, PIC_N } from '../lib/picword.js';
import { artPieces, BUILDS } from '../content/art.js';
import { speak, unlock, stopSpeaking, sfx } from '../lib/speech.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import useAutoNext from '../lib/useAutoNext.js';
import { DrillDots } from '../components/Drill.jsx';
import ArtPic from '../components/Art.jsx';
import { Back, Ja, AskBtn, Play } from '../components/ui.jsx';

const fresh = { wrong: 0, shake: -1, n: 0, fb: '', solved: false, skipped: false, tried: [] };
const ARTS = {};
/** 브릭 그림 하나 (처음 그린 것을 다시 써요) */
const artOf = (key) => (ARTS[key] ||= artPieces(key, BUILDS[key].parts.length));

export function PicTile({ kana, height = 62 }) {
  const p = picByKana(kana);
  return <ArtPic art={artOf(p.pic)} height={height} label="그림" className="pw-art" />;
}

export default function Pictures() {
  const nav = useNavigate();
  const st = useStore();
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [round, setRound] = useState(0);
  const [prefer, setPrefer] = useState([]);
  const qs = useMemo(() => picRound(today, round, { prefer }), [today, round, prefer]);
  const [i, setI] = useState(0);
  const [ph, setPh] = useState(fresh);
  const [marks, setMarks] = useState([]);
  const [hold, setHold] = useState(-1);
  const sent = useRef(false);
  const resultAt = useRef(0);
  const done = i >= qs.length;
  const q = qs[i];
  const rate = st.settings.listenSlow ? 0.75 : 0.9;
  const say = (r = rate) => { if (q) speak(q.kana, r); };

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
    quiet('/drill', { method: 'POST', body: { game: 'pic', total: qs.length, ok, words: picWords(qs, marks) } });
    store.set({ lastDrill: { ...(store.s.lastDrill || {}), pic: { ok, total: qs.length, day: today } } });
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (kana, idx) => {
    if (ph.solved) {
      unlock();
      speak(kana, 0.85);
      return;
    }
    if (Date.now() - resultAt.current < 300 || ph.tried.includes(kana)) return;
    if (kana === q.answer) {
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
      setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, solved: true, skipped: true, fb: '', tried: [...ph.tried, kana] });
      setMarks((m) => [...m, 'miss']);
      return;
    }
    setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, fb: '퉁! 한 번 더 들어 보세요.', tried: [...ph.tried, kana] });
    setTimeout(() => say(0.75), 450);
  };
  const next = () => {
    if (Date.now() - resultAt.current < 400) return;
    setI((x) => x + 1);
    setPh(fresh);
  };
  const auto = st.settings.autoNext !== false && hold !== i;
  useAutoNext(auto && !done && ph.solved && !ph.wrong, i, () => { setI((x) => x + 1); setPh(fresh); }, 2400);
  const again = () => {
    stopSpeaking();
    setPrefer(qs.filter((_, k) => marks[k] === 'miss').map((x) => x.kana));
    setRound((r) => r + 1); setI(0); setPh(fresh); setMarks([]); setHold(-1); sent.current = false;
  };

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
      <div className="ttl">그림으로 듣기{!done && q ? <span className="small muted dr-sub">{i + 1}/{qs.length} · {picGroupName(q.group)}</span> : null}</div>
      <AskBtn />
    </div>
  );

  if (done) {
    const ok = marks.filter((m) => m === 'ok').length;
    const by = picByGroup(qs, marks);
    const missed = qs.filter((_, k) => marks[k] === 'miss');
    return (
      <div className="page pw-page">
        {top}
        <div className="result" style={{ marginTop: 12 }}>
          <h3>{qs.length}개 중 {ok}개 그림으로 알아들었어요</h3>
          <div className="pw-groups">
            {PIC_GROUPS.filter(([g]) => by[g][1]).map(([g, name]) => (
              <div key={g} className="pw-group">
                <span>{name}</span>
                <i><u className={by[g][0] < by[g][1] ? 'lo' : ''} style={{ width: `${(by[g][0] / by[g][1]) * 100}%` }} /></i>
                <span>{by[g][0]}/{by[g][1]}</span>
              </div>
            ))}
          </div>
          {missed.length > 0 ? (
            <>
              <p className="small muted">놓친 단어는 오늘 복습에 넣었어요.</p>
              <div className="pw-missed">
                {missed.map((x) => (
                  <button key={x.kana} className="pw-mw" onClick={() => { unlock(); speak(x.kana, 0.85); }} aria-label={`${x.ko}, ${x.mean}, 들어 보기`}>
                    <PicTile kana={x.kana} height={38} />
                    <b>{x.ko}</b>
                    <span>{x.mean}</span>
                  </button>
                ))}
              </div>
            </>
          ) : <p className="small pw-allok">하나도 안 놓쳤어요</p>}
          <button className="ob-btn coral" onClick={again}><span className="t">{missed.length ? '놓친 단어 넣어 한 판 더' : '한 판 더'}</span></button>
          <Link className="ob-btn sm" to="/review"><span className="t">복습으로</span></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page pw-page">
      {top}
      <DrillDots marks={marks} total={PIC_N} now={i} />
      <div className="pw-hear">
        <b>{q.ko}</b>
        <button className="icon-btn pw-play" onClick={() => { unlock(); say(); }} aria-label="다시 듣기"><span className="play-dot"><Play size={13} /></span></button>
      </div>
      {!ph.solved && <h2 className="tk-qh pw-q">어떤 걸까요?</h2>}
      {ph.fb && <p className="fb pw-fb" aria-live="polite">{ph.fb}</p>}
      <div className={'pw-grid' + (ph.solved ? ' done' : '')}>
        {q.options.map((kana, k) => {
          const p = picByKana(kana);
          const right = ph.solved && kana === q.answer;
          const out = ph.tried.includes(kana);
          return (
            <button key={kana} data-k={kana} className={'pw-pic' + (right ? ' right' : '') + (out ? ' out' : '') + (ph.shake === k ? ' shake-' + (ph.n % 2) : '')} onClick={() => pick(kana, k)} aria-label={ph.solved ? `${p.ko}, 들어 보기` : `그림 ${k + 1}`}>
              <PicTile kana={kana} height={ph.solved ? 46 : 76} />
              {ph.solved && <span className="pw-name">{p.ko}</span>}
            </button>
          );
        })}
      </div>
      {ph.solved && (
        <div className="result dr-ok pw-res" onPointerDown={() => setHold(i)}>
          <h3>{ph.skipped ? `퉁. ${q.ko} = ${q.mean}` : `딸깍! ${q.ko} = ${q.mean}`}</h3>
          <Ja>{q.ja === q.kana ? q.ja : `${q.ja} · ${q.kana}`}</Ja>
          {q.line && (
            <button className="pw-line" onClick={() => { unlock(); speak(q.line.ja, 0.85); }} aria-label="대화 한 줄 듣기">
              <b>{q.line.ko}</b>
              <span>{q.line.mean} · {q.line.place}</span>
            </button>
          )}
          {(!auto || ph.wrong > 0) && <button className="ob-btn coral" onClick={next}><span className="t">{i + 1 < qs.length ? '다음' : '결과 보기'}</span></button>}
        </div>
      )}
    </div>
  );
}
