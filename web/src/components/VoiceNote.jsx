// 음성 메시지 한 줄 (concept 11-148): 얼굴 + 재생 버튼 + 소리 막대. 음성 메시지 화면과 만난 사람 화면이 같이 써요
import { useEffect, useRef, useState } from 'react';
import { speakAs, stopSpeaking, unlock } from '../lib/speech.js';
import { voiceSecs } from '../lib/voicemail.js';
import { useStore } from '../lib/store.js';
import Face, { FACE_OF } from './Face.jsx';
import { Play } from './ui.jsx';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** 세 마디를 이어서 들려줘요. now: 지금 읽는 마디 (-1이면 멈춤). 끝나면 onEnd */
export function useVoicePlay(m) {
  const st = useStore();
  const [now, setNow] = useState(-1);
  const turn = useRef(0);
  const stop = () => { turn.current += 1; setNow(-1); stopSpeaking(); };
  const play = async () => {
    const my = ++turn.current;
    const rate = st.settings.listenSlow ? 0.75 : 0.9;
    for (let i = 0; i < m.lines.length; i++) {
      if (my !== turn.current) return;
      setNow(i);
      const ok = await speakAs(m.lines[i][0], rate, FACE_OF[m.talk]);
      if (my !== turn.current) return;
      if (!ok) break; // 목소리가 없거나 다른 소리가 끼어들었어요
      await wait(260);
    }
    if (my === turn.current) setNow(-1);
  };
  useEffect(() => () => { turn.current += 1; stopSpeaking(); }, []);
  return { now, play, stop };
}

/** 소리 막대: 마디마다 글자 수만큼, 높이는 글자에서 뽑아요 (늘 같은 모양) */
function bars(m) {
  const out = [];
  m.lines.forEach((l, i) => {
    const t = l[1].replace(/[^가-힣]/g, '');
    const n = Math.max(6, Math.round(t.length * 0.75));
    for (let k = 0; k < n; k++) out.push({ i, h: 28 + (t.charCodeAt(k % t.length) * (k + 3)) % 72 });
  });
  return out;
}

export default function VoiceNote({ m, now, play, stop, name, size = 40 }) {
  return (
    <div className="vm-note">
      <Face kind={FACE_OF[m.talk]} size={size} />
      <button className={'vm-play' + (now >= 0 ? ' on' : '')} onClick={() => { unlock(); if (now >= 0) stop(); else play(); }} aria-label={now >= 0 ? '멈추기' : `${name} 음성 듣기`}>
        <span className="play-dot">{now >= 0 ? <i className="vm-stop" /> : <Play size={13} />}</span>
        <span className="vm-bars" aria-hidden="true">{bars(m).map((b, k) => <i key={k} className={b.i === now ? 'on' : ''} style={{ height: b.h + '%' }} />)}</span>
        <small>{voiceSecs(m)}초</small>
      </button>
    </div>
  );
}
