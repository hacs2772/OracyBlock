// 저녁 알림의 한마디 (시안 43 C, concept 11-155): 알림을 누르면 만난 사람의 그 말 하나만 맞혀요. 맞히면 복습 한 번
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { talkById } from '../content/build.js';
import { oneLine } from '../lib/oneline.js';
import { meanLine, TELL_FB } from '../lib/tell.js';
import { speakAs, sfx, stopSpeaking, unlock } from '../lib/speech.js';
import { quiet } from '../lib/api.js';
import { syncBadge } from '../lib/badge.js';
import { useStore } from '../lib/store.js';
import Face, { FACE_OF } from '../components/Face.jsx';
import { DrillPiece } from '../components/Drill.jsx';
import { ToldIn, toldLabel, Mixed } from '../components/Told.jsx';
import { Back, AskBtn, Ja, Play } from '../components/ui.jsx';

const fresh = { wrong: 0, shake: -1, n: 0, fb: '', done: '', told: null };

function One({ talk, l }) {
  const st = useStore();
  const nav = useNavigate();
  const [ph, setPh] = useState(fresh);
  const [bye, setBye] = useState(false);
  const telling = useRef(0);
  const say = (r = st.settings.listenSlow ? 0.75 : 0.9) => speakAs(l.ja, r, FACE_OF[talk.id]);
  useEffect(() => {
    const t = setTimeout(say, 400); // 알림에서 바로 열면 휴대폰이 소리를 막을 수 있어요. 그때는 ▶
    return () => { clearTimeout(t); telling.current = -1; stopSpeaking(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const end = (ok, told, k) => {
    setPh((p) => ({ ...p, done: ok ? 'ok' : 'miss', fb: '', told, ...(ok ? {} : { shake: k, n: p.n + 1 }) }));
    const w = l.word;
    quiet('/line', { method: 'POST', body: { key: w.key, ko: w.ko, mean: w.mean, say: w.say, ok } }).then(() => quiet('/words')).then((w) => syncBadge(w));
  };
  const pick = (m, k) => {
    unlock();
    if (m === l.mean) { telling.current++; sfx('snap'); end(ph.wrong === 0, ph.told, k); setTimeout(say, 300); return; }
    if (ph.told?.k === k) { speakAs(ph.told.t.ja, 0.9, FACE_OF[talk.id]); return; }
    sfx('bounce');
    const t = st.settings.tellMiss !== false ? meanLine(m, talk.id) : null;
    const told = t ? { k, t } : null;
    if (ph.wrong) { telling.current++; end(false, told || ph.told, k); return; }
    setPh({ ...ph, wrong: 1, shake: k, n: ph.n + 1, fb: t ? TELL_FB.hear : '퉁! 한 번 더 들어 보세요.', told });
    const at = ++telling.current;
    setTimeout(async () => {
      if (telling.current !== at) return;
      if (t) { await speakAs(t.ja, 0.9, FACE_OF[talk.id]); await new Promise((r) => { setTimeout(r, 350); }); }
      if (telling.current === at) say(0.75);
    }, 450);
  };

  return (
    <div className="page ln-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/')} aria-label="홈으로"><Back /></button>
        <div className="ttl">{talk.partner}의 한마디<span className="small muted ln-place">{talk.place}</span></div>
        <AskBtn />
      </div>
      <div className="tk-row them">
        <Face kind={FACE_OF[talk.id]} />
        <div className={'tk-b them' + (ph.done ? '' : ' guess')}>
          {st.settings.kana && <div className="tk-main">{l.ko}{l.casual && <span className="tag-casual">반말</span>}</div>}
          <Ja>{l.ja}</Ja>
          {ph.done && <div className="tk-mean">{l.mean}</div>}
          <button className="icon-btn tk-play" onClick={() => { unlock(); say(); }} aria-label={`${talk.partner} 말 다시 듣기`}><span className="play-dot sm"><Play size={10} /></span></button>
        </div>
      </div>
      {!ph.done && (
        <div className="ln-q">
          <h2 className="tk-qh">무슨 말일까요?</h2>
          {ph.fb && <p className="fb" aria-live="polite">{ph.fb}</p>}
          <div className="dr-opts">
            {l.options.map((m, k) => {
              const t = ph.told?.k === k ? ph.told.t : null;
              return <button key={m} className={'opt dr-opt' + (t ? ' told' : '') + (ph.shake === k ? ' shake-' + (ph.n % 2) : '')} onClick={() => pick(m, k)} aria-label={t ? toldLabel(t) : undefined}>{t ? <ToldIn t={t} /> : m}</button>;
            })}
          </div>
        </div>
      )}
      {ph.done && (
        <div className="result ln-end" aria-live="polite">
          <h3>{ph.done === 'ok' ? '딸깍! 알아들었어요' : '이 말은 내일 다시 들어요'}</h3>
          <div className="dr-parts"><DrillPiece ko={l.word.ko} mean={l.word.mean} say={l.word.say} /></div>
          {ph.told && <Mixed t={ph.told.t} />}
          <p className="ln-note">{bye ? '내일 저녁에 또 한마디 보낼게요. 이제 화면을 닫아도 돼요.' : '복습 한 번으로 셌어요. 오늘은 이것만 해도 돼요.'}</p>
          <button className="ob-btn coral wide" onClick={() => nav('/')}><span className="t">대화도 하나 하기</span></button>
          {!bye && <button className="ob-btn sm wide" onClick={() => { stopSpeaking(); setBye(true); }}><span className="t">여기까지 할게요</span></button>}
        </div>
      )}
    </div>
  );
}

export default function Line() {
  const { id, n } = useParams();
  const talk = talkById(id);
  const l = talk && oneLine(talk, n);
  if (!l) return <Navigate to="/" replace />; // 대사가 바뀌어 없어진 말
  return <One key={id + n} talk={talk} l={l} />;
}
