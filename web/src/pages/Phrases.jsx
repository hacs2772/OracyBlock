// 바로 쓰기 (복습 탭 → 모두 보기, concept 11-71): ★ 남긴 문장 · 끝낸 대화의 내 대답을 장소별로
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { talkById, talkPhrases, phraseByKey } from '../content/build.js';
import { Back } from '../components/ui.jsx';
import { IntroLines } from './Intro.jsx';
import { PhraseRow, PhraseBig, usePhraseStars, readPhraseCache, savePhraseCache } from '../components/Phrases.jsx';

/**
 * 끝낸 대화 (가장 최근에 끝낸 것부터, 한 번씩)
 * plays가 없으면(서버 기록을 아직 못 받았거나 인터넷이 없으면) 이 기기에 남겨 둔 목록으로
 */
export function finishedTalks(plays) {
  const seen = new Set();
  const ids = plays ? plays.map((p) => p.talkId).filter((id) => !seen.has(id) && seen.add(id)) : readPhraseCache().talkIds || [];
  if (plays) savePhraseCache({ talkIds: ids });
  return ids.filter((id) => talkById(id)).map(talkById);
}

export default function Phrases() {
  const st = useStore();
  const [prog, setProg] = useState(null);
  const [view, setView] = useState('star');
  const [open, setOpen] = useState(null); // 펼친 장소
  const [big, setBig] = useState(null);
  const stars = usePhraseStars();
  useEffect(() => {
    quiet('/progress').then(setProg);
  }, [st.user?.id]);

  const talks = useMemo(() => finishedTalks(prog?.plays), [prog]);
  const starred = stars.keys.map(phraseByKey).filter(Boolean);
  const total = talks.reduce((n, t) => n + talkPhrases(t).length, 0);
  // 처음 열 때 남긴 문장이 없으면 장소별부터
  useEffect(() => {
    if (stars.loaded && !stars.keys.length && talks.length) setView('place');
  }, [stars.loaded, talks.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page">
      <div className="talk-top">
        <Link className="icon-btn" to="/review" aria-label="복습으로"><Back /></Link>
        <div className="ttl">바로 쓰기</div>
        <span style={{ width: 44 }} />
      </div>
      <p className="small muted">끝낸 대화에서 내가 한 대답이 모여요. 누르면 들려주고, "크게"를 누르면 일본어를 크게 띄워 상대에게 보여 줄 수 있어요.</p>
      <div className="segs ph-segs" role="group" aria-label="보기">
        <button className={'seg' + (view === 'star' ? ' on' : '')} aria-pressed={view === 'star'} onClick={() => setView('star')}>남긴 문장 {starred.length}</button>
        <button className={'seg' + (view === 'place' ? ' on' : '')} aria-pressed={view === 'place'} onClick={() => setView('place')}>장소별 {talks.length}곳</button>
      </div>

      {view === 'star' && (
        starred.length ? (
          <div className="card ph-list">
            {starred.map((p) => <PhraseRow key={p.key} p={p} starred onStar={stars.toggle} onBig={setBig} showPlace />)}
          </div>
        ) : (
          <p className="card small">대화를 끝내면 "써먹을 말"이 나와요. 별을 누르면 여기에 남아요. 장소별에서도 별을 누를 수 있어요.</p>
        )
      )}

      {view === 'place' && (
        talks.length ? (
          <div className="ph-places">
            {talks.map((t) => {
              const on = open === t.id;
              const list = talkPhrases(t);
              return (
                <div key={t.id} className="card ph-place">
                  <button className="ph-place-h" onClick={() => setOpen(on ? null : t.id)} aria-expanded={on}>
                    <b>{t.place}</b>
                    <span className="small muted">{list.length}문장 · {on ? '접기' : '펼치기'}</span>
                  </button>
                  {on && list.map((p) => <PhraseRow key={p.key} p={p} starred={stars.keys.includes(p.key)} onStar={stars.toggle} onBig={setBig} />)}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="card small">대화를 하나 끝내면 그 대화의 내 대답이 여기에 모여요.</p>
        )
      )}
      {st.settings.intro && (
        <div className="card ph-intro">
          <div className="ph-card-h">
            <h2 style={{ fontSize: 18 }}>내 소개</h2>
            <Link className="small" to="/intro">바꾸기</Link>
          </div>
          <IntroLines saved={st.settings.intro} />
        </div>
      )}
      {total > 0 && <p className="small muted" style={{ textAlign: 'center' }}>끝낸 대화의 문장 모두 {total}개</p>}
      {big && <PhraseBig p={big} onClose={() => setBig(null)} />}
    </div>
  );
}
