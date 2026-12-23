// 만난 사람이 보낸 음성 메시지 (시안 37 C, concept 11-148): 세 마디 듣기 → 무슨 얘기였는지 → 대답 → 돌아오는 말
// 홈 "오늘 더"와 만난 사람 화면에서 와요. 대답까지 하면 그 사람 화면 "주고받은 음성"에 남아요
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { nextVoice, voiceQuestion, voiceReplies, voiceWords, voicePlace } from '../lib/voicemail.js';
import { talkById } from '../content/build.js';
import { localDay } from '../lib/day.js';
import { quiet } from '../lib/api.js';
import { speak, speakAs, sfx, unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Face, { FACE_OF } from '../components/Face.jsx';
import VoiceNote, { useVoicePlay } from '../components/VoiceNote.jsx';
import { DrillPiece } from '../components/Drill.jsx';
import { Back, AskBtn, Ja, Play } from '../components/ui.jsx';

function Msg({ m, onBack }) {
  const st = useStore();
  const talk = talkById(m.talk);
  const q = useMemo(() => voiceQuestion(m), [m]);
  const { now, play, stop } = useVoicePlay(m);
  const [step, setStep] = useState('about'); // about → reply → end
  const [ph, setPh] = useState({ wrong: 0, shake: -1, n: 0, fb: '' });
  const [miss, setMiss] = useState([false, false]);
  const [mine, setMine] = useState(null);
  const [back, setBack] = useState(false); // 돌아온 말이 도착했는지
  const solved = useRef(false);
  const here = useRef(true); // 화면을 떠난 뒤에는 돌아오는 말을 읽지 않아요
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  useEffect(() => { const t = setTimeout(play, 400); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const bounce = (k, fb) => {
    sfx('bounce');
    setPh((p) => ({ wrong: p.wrong + 1, shake: k, n: p.n + 1, fb }));
    return ph.wrong + 1 >= 2;
  };
  const toReply = (missed) => {
    solved.current = true;
    stop();
    setMiss([missed, false]);
    setPh({ wrong: 0, shake: -1, n: 0, fb: '' });
    setStep('reply');
  };
  const pickAbout = (o, k) => {
    if (o === q.about.answer) { sfx('snap'); toReply(ph.wrong > 0); return; }
    if (bounce(k, '퉁! 한 번 더 들어 보세요.')) toReply(true);
    else setTimeout(() => { if (here.current && !solved.current) play(); }, 450);
  };
  const finish = (r, missed) => {
    const ms = [miss[0], missed];
    setMiss(ms);
    setMine(voiceReplies(m)[r]);
    setStep('end');
    store.set({ voices: { ...(store.s.voices || {}), [m.id]: { day: localDay(), r, ...(ms[0] ? { miss: 1 } : {}) } } });
    quiet('/drill', { method: 'POST', body: { game: 'vce', total: 2, ok: ms.filter((x) => !x).length, words: ms[0] ? voiceWords(m) : [] } });
    const my = voiceReplies(m)[r];
    setTimeout(async () => {
      if (!here.current) return;
      await Promise.race([speak(my.ja, 0.9), new Promise((ok) => setTimeout(ok, 2600))]);
      setTimeout(() => { if (!here.current) return; setBack(true); speakAs(m.react[0], 0.9, FACE_OF[m.talk]); }, 500);
    }, 250);
  };
  const pickReply = (o, k) => {
    if (o.ok) { sfx('snap'); finish(o.r, ph.wrong > 0); return; }
    if (bounce(k, '퉁! 이 얘기에는 안 어울려요.')) finish(q.reply.options.find((x) => x.ok).r, true);
  };
  const known = step !== 'about';

  return (
    <div className="page vm-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={onBack} aria-label="뒤로"><Back /></button>
        <div className="ttl">{talk.partner}의 음성 메시지<span className="small muted vm-sub">{voicePlace(m)}</span></div>
        <AskBtn />
      </div>
      <VoiceNote m={m} now={now} play={play} stop={stop} name={talk.partner} />
      <div className="vm-lines">
        {m.lines.map((l, i) => (
          <p key={l[0]} className={i === now ? 'on' : ''}>
            {st.settings.kana && <b>{l[1]}</b>}
            {known ? <span>{l[2]}</span> : <Ja>{l[0]}</Ja>}
            {known && !st.settings.kana && <Ja>{l[0]}</Ja>}
          </p>
        ))}
      </div>
      {step === 'about' && (
        <>
          <h2 className="tk-qh vm-qh">무슨 얘기예요?</h2>
          {ph.fb && <p className="fb" aria-live="polite">{ph.fb}</p>}
          <div className="opts vm-opts">
            {q.about.options.map((o, k) => <button key={o} className={'opt mint' + (ph.shake === k ? ' shake-' + (ph.n % 2) : '')} onClick={() => pickAbout(o, k)}>{o}</button>)}
          </div>
        </>
      )}
      {known && (
        <div className="vm-keys">
          <span>{miss[0] ? '놓친 단어' : '딸깍!'}</span>
          {m.keys.map(([, kana, ko, mean]) => <DrillPiece key={kana} ko={ko} mean={mean} say={kana} />)}
        </div>
      )}
      {step === 'reply' && (
        <>
          <h2 className="tk-qh vm-qh">뭐라고 대답할까요?</h2>
          {ph.fb && <p className="fb" aria-live="polite">{ph.fb}</p>}
          <div className="opts vm-opts">
            {q.reply.options.map((o, k) => (
              <div key={o.ja} className="opt-row">
                <button className={'opt' + (ph.shake === k ? ' shake-' + (ph.n % 2) : '')} onClick={() => pickReply(o, k)}>{o.ko}</button>
                <button className="icon-btn" onClick={() => { unlock(); speak(o.ja, 0.85); }} aria-label={`${o.ko} 들어 보기`}><span className="play-dot"><Play size={11} /></span></button>
              </div>
            ))}
          </div>
        </>
      )}
      {step === 'end' && (
        <>
          <div className="tk-row me">
            <button className="tk-b me vm-say" onClick={() => { unlock(); speak(mine.ja, 0.85); }} aria-label={`내 대답 ${mine.ko}, ${mine.mean}, 다시 듣기`}>
              <span className="tk-main">{mine.ko}</span>
              <Ja>{mine.ja}</Ja>
              <span className="tk-mean">{mine.mean}</span>
            </button>
            <Face kind="me" />
          </div>
          <div className={'vm-back' + (back ? ' on' : '')} aria-live="polite">
            {back && (
              <div className="tk-row them">
                <Face kind={FACE_OF[m.talk]} />
                <button className="tk-b them vm-say" onClick={() => { unlock(); speakAs(m.react[0], 0.9, FACE_OF[m.talk]); }} aria-label={`${talk.partner} ${m.react[1]}, ${m.react[2]}, 다시 듣기`}>
                  <span className="tk-main">{m.react[1]}</span>
                  <Ja>{m.react[0]}</Ja>
                  <span className="tk-mean">{m.react[2]}</span>
                </button>
              </div>
            )}
          </div>
          <p className="small muted vm-end">{miss[0] ? '놓친 단어 2개는 오늘 복습에 넣었어요. ' : ''}주고받은 음성은 만난 사람에 남아요.</p>
          <button className="ob-btn coral wide" onClick={onBack}><span className="t">다 들었어요</span></button>
          <Link className="ob-btn sm wide" to={'/people?who=' + m.talk}><span className="t">{talk.partner} 보기</span></Link>
        </>
      )}
    </div>
  );
}

export default function Voice() {
  const nav = useNavigate();
  const [m, setM] = useState(undefined);
  useEffect(() => { quiet('/progress').then((p) => setM(p ? nextVoice(p.plays, store.s.voices, localDay()) : 'off')); }, []);
  const home = () => { if (window.history.state?.idx > 0) nav(-1); else nav('/', { replace: true }); };
  if (m && m !== 'off') return <Msg key={m.id} m={m} onBack={home} />;
  return (
    <div className="page vm-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={home} aria-label="뒤로"><Back /></button>
        <div className="ttl">음성 메시지</div>
        <AskBtn />
      </div>
      {m === 'off' && <div className="card pp-none"><p>인터넷이 이어지면 음성 메시지를 들을 수 있어요.</p></div>}
      {m === null && (
        <div className="card pp-none">
          <p>지금은 온 메시지가 없어요. 대화를 끝내면 다음 날부터 그 사람이 가끔 음성을 남겨요.</p>
          <Link className="ob-btn coral" to="/people"><span className="t">만난 사람 보기</span></Link>
        </div>
      )}
    </div>
  );
}
