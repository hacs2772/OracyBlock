// 다음 날 아침 (시안 49 C, concept 11-161): 어젯밤에 들은 말 하나만 살짝. 틀려도 튕김이 아니고, 지나가도 돼요
import { useState } from 'react';
import { store } from '../lib/store.js';
import { speak, speakAs, unlock } from '../lib/speech.js';
import { talkById } from '../content/build.js';
import { faceFor } from './Face.jsx';
import { Close, Ja, Play } from './ui.jsx';

export default function MorningAsk({ q, night, onSkip }) {
  const [got, setGot] = useState(null);
  const say = () => { unlock(); return q.talk ? speakAs(q.ja, 0.9, faceFor(talkById(q.talk), q.who)) : speak(q.ja, 0.9); };
  const done = () => store.set({ night: { ...night, done: true } });
  const pick = (m) => { if (got) return; setGot(m); done(); say(); };
  return (
    <div className="card nt-mor">
      <div className="nt-mor-h">
        <small>어젯밤에 들은 말</small>
        <button className="icon-btn" onClick={() => { done(); onSkip(); }} aria-label="지나가기"><Close /></button>
      </div>
      <button className="nt-mor-say" onClick={say} aria-label={`${q.ko}, 들어 보기`}>
        <span className="play-dot"><Play size={14} /></span>
        <span><b>{q.ko}</b><Ja>{q.ja}</Ja></span>
      </button>
      <p>{!got ? '무슨 뜻이었는지 기억나요?' : got === q.mean ? '기억하고 있었네요!' : `"${q.mean}"였어요. 자면서 들은 건데요, 뭐.`}</p>
      <div className="nt-mor-o">
        {q.options.map((m) => <button key={m} className={got ? (m === q.mean ? 'ok' : m === got ? 'no' : 'off') : ''} disabled={!!got} onClick={() => pick(m)}>{m}</button>)}
      </div>
    </div>
  );
}
