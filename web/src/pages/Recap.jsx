// 한 달, 한 해 돌아보기 (시안 44 C, concept 11-156): 칸을 누르면 그때 만난 사람과 들은 말. /recap?of=2026 · ?of=2026-12
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { localDay } from '../lib/day.js';
import { speak, unlock } from '../lib/speech.js';
import { goodId, isYear, recapName, recapNow, recapOf, recapTone, RECAP_MIN } from '../lib/recap.js';
import Face, { FACE_OF } from '../components/Face.jsx';
import RecapSheet, { RecapBar } from '../components/RecapPoster.jsx';
import { AskBtn, Back } from '../components/ui.jsx';

export default function Recap() {
  const st = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const today = localDay();
  const id = goodId(sp.get('of')) ? sp.get('of') : recapNow(today) || today.slice(0, 4);
  const [data, setData] = useState(null);
  const [at, setAt] = useState(null);
  const [post, setPost] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.all([quiet('/recap'), quiet('/tower')]).then(async ([rows, tower]) => {
      // 인터넷이 없으면 이 휴대폰에 남은 기록으로
      const list = rows || [...((await quiet('/progress'))?.plays || [])].reverse();
      if (live) setData({ rows: list, floors: tower?.bricks || list });
    });
    return () => { live = false; };
  }, [st.user?.id]);
  useEffect(() => { setAt(null); if (recapNow(today) === id && store.s.settings.recapSeen !== id) store.setSettings({ recapSeen: id }); }, [id, today]);
  const r = useMemo(() => (data ? recapOf(data.rows, data.floors, id, today) : null), [data, id, today]);
  const name = recapName(id, today);

  const best = r ? r.cols.reduce((a, c, i) => (c.floors > r.cols[a].floors ? i : a), 0) : 0;
  const i = at ?? best;
  const c = r?.cols[i];
  const back = () => (window.history.state?.idx > 0 ? nav(-1) : nav('/tower?tab=rec'));
  return (
    <div className="page rc-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={back} aria-label="뒤로"><Back /></button>
        <div className="ttl">{name} 돌아보기<div className="small muted" style={{ fontFamily: 'var(--body)' }}>{r ? `${r.floors}층 · 만난 사람 ${r.people}명` : ' '}</div></div>
        <AskBtn />
      </div>
      {data && !r && (
        <div className="card rc-none">
          <p>{name}에는 끝낸 대화가 없어요. 대화를 {RECAP_MIN}개쯤 하면 여기에 쌓여요.</p>
          <Link className="ob-btn coral" to="/"><span className="t">대화하러 가기</span></Link>
        </div>
      )}
      {r && (
        <>
          <div className="rc-chart">
            <div className="rc-cols" role="group" aria-label={isYear(id) && r.cols[0].month ? '달 고르기' : '주 고르기'} style={{ gridTemplateColumns: `repeat(${r.cols.length}, minmax(0, 1fr))` }}>
              {r.cols.map((x, k) => (
                <button key={x.key} aria-pressed={k === i} aria-label={`${x.title} ${x.floors}층`} onClick={() => setAt(k)}>
                  <RecapBar h={x.h} tone={k === i ? recapTone(x, k) : 'var(--surface)'} />
                  <span>{x.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="card rc-fact" aria-live="polite">
            <h2>{c.title} {c.talks ? `${c.floors}층 쌓았어요` : '쉬어 갔어요'}</h2>
            {c.talks ? (
              <>
                {c.people > 0 && <div className="rc-row"><small>새로 만난 사람</small><b>{c.people}명</b></div>}
                {c.word && (
                  <button className="rc-row" onClick={() => { unlock(); speak(c.word.say, 0.85); }} aria-label={`${c.word.ko}, ${c.word.mean}, 들어 보기`}>
                    <small>{c.wordN > 1 ? '자주 들은 말' : '들은 말'}</small><span><b className="k">{c.word.ko}</b> {c.word.mean}</span>
                  </button>
                )}
                <div className="rc-who">
                  <Face kind={FACE_OF[c.who.talk.id]} size={40} />
                  <span><small>{c.whoN > 1 ? `${c.whoN}번 만난 사람` : '기억나는 사람'}</small><b>{c.who.talk.place}, {c.who.talk.partner}</b>{c.who.said && <small>{c.who.said}</small>}</span>
                </div>
                {c.month && c.talks >= RECAP_MIN && <button className="link-btn" onClick={() => setSp({ of: c.key })}>{c.month}월만 자세히 보기</button>}
              </>
            ) : <p className="small muted">쉬는 동안에도 쌓았던 층은 그대로 세요.</p>}
          </div>
          <button className="ob-btn coral" onClick={() => setPost(true)}><span className="t">그림으로 저장</span></button>
        </>
      )}
      {post && r && <RecapSheet r={r} name={name} onClose={() => setPost(false)} />}
    </div>
  );
}
