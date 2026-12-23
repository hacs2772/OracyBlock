// 얘깃거리 하나 (시안 38 A, concept 11-149): 자주 나오는 단어 넷 + 그 얘기를 하는 대화 목록. 학습 탭 "얘깃거리로"에서 와요
import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { speak, unlock, stopSpeaking } from '../lib/speech.js';
import { loadResume } from '../lib/resume.js';
import { topicOf, topicWords, topicTalks } from '../lib/topics.js';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import Face, { FACE_OF } from '../components/Face.jsx';
import { Back, AskBtn, Play } from '../components/ui.jsx';

const FIRST = 6; // 처음에 보여 주는 대화 수

export default function Topic() {
  const { key } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const topic = topicOf(key);
  const [prog, setProg] = useState(null);
  const [all, setAll] = useState(false);
  const { start, overlays } = useStartTalk(prog);
  useEffect(() => { quiet('/progress').then((p) => setProg(p || {})); }, [st.user?.id]);
  useEffect(() => () => stopSpeaking(), []);
  const words = useMemo(() => (topic ? topicWords(topic) : []), [topic]);
  const list = useMemo(() => (topic && prog ? topicTalks(topic, st.level || 1, prog.plays) : []), [topic, prog, st.level]);
  if (!topic) return <Navigate to="/learn" replace />;
  const did = list.filter((x) => x.done).length;
  return (
    <div className="page tp-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav('/learn'))} aria-label="뒤로"><Back /></button>
        <div className="ttl">{topic.name}<div className="small muted" style={{ fontFamily: 'var(--body)' }}>{topic.about}</div></div>
        <AskBtn />
      </div>
      <h2 className="tp-h">이 넷이 자주 나와요</h2>
      <div className="tp-words">
        {words.map((w) => (
          <button key={w.ko} onClick={() => { unlock(); speak(w.say, 0.85); }} aria-label={`${w.ko} 듣기 (${w.mean})`}><b>{w.ko}</b><span>{w.mean}</span><Play size={9} /></button>
        ))}
      </div>
      {prog && (
        <div className="card tp-list">
          {(all ? list : list.slice(0, FIRST)).map(({ talk: t, done }) => (
            <button key={t.id} className="mt-row tp-row" onClick={() => start(t.id, 0)}>
              <Face kind={FACE_OF[t.id]} size={38} />
              <span className="mt-row-t"><b>{t.place}</b><small>Lv{t.level} · {t.partnerDesc || t.partner}</small></span>
              <span className={'hm-go' + (done ? ' tp-did' : '')}>{loadResume(t.id) ? '이어서' : done ? '또 하기' : '시작'}</span>
            </button>
          ))}
          {list.length > FIRST && <button className="link-btn tp-all" onClick={() => setAll(!all)} aria-expanded={all}>{all ? '접기' : `대화 ${list.length}개 모두 보기${did ? ` · ${did}개 해 봄` : ''}`}</button>}
        </div>
      )}
      {overlays}
    </div>
  );
}
