// 신칸센 긴 대화 (시안 38 C, concept 11-149): 창밖 그림 셋 · 역 넷 · 구간 셋. 다 타면 "교토 도착!" (기억한 나 · 헤어지는 인사)
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { localDay } from '../lib/day.js';
import { loadResume, clearResume } from '../lib/resume.js';
import { speakAs, unlock, stopSpeaking } from '../lib/speech.js';
import { RIDE, RIDE_NAME, LEG_ABOUT, legName, rideOf, nextLeg, rideStarted, rideFacts, rideAgain, STATIONS } from '../lib/ride.js';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import ArtPic, { artFor, artByKey } from '../components/Art.jsx';
import RideLine from '../components/RideLine.jsx';
import Face, { FACE_OF } from '../components/Face.jsx';
import { Back, AskBtn, Ja, Play } from '../components/ui.jsx';
import { josa } from './Talk.jsx';

/** 기억한 말이 다시 나온 곳 */
const WHERE = ['후지산을 지나며', '나고야 가는 길에', '교토 가는 길에'];

export default function Ride() {
  const st = useStore();
  const nav = useNavigate();
  const [prog, setProg] = useState(null);
  const { start, overlays } = useStartTalk(prog);
  useEffect(() => { quiet('/progress').then((p) => setProg(p || {})); }, [st.user?.id]);
  useEffect(() => () => stopSpeaking(), []);
  const ride = rideOf(st.ride);
  const n = nextLeg(ride);
  const who = RIDE[0].partner;
  // 처음부터 다시: 옛 대답이 남은 하던 구간도 지워요
  const again = () => { RIDE.forEach((t) => clearResume(t.id)); store.set({ ride: rideAgain(st.ride, localDay()) }); window.scrollTo(0, 0); };
  const top = (title, sub) => (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav('/learn'))} aria-label="뒤로"><Back /></button>
      <div className="ttl">{title}<div className="small muted" style={{ fontFamily: 'var(--body)' }}>{sub}</div></div>
      <AskBtn />
    </div>
  );

  if (!n) {
    const last = RIDE[RIDE.length - 1];
    const bye = last.steps.filter((s) => s.type === 'them').pop().line;
    const facts = rideFacts(ride);
    return (
      <div className="page rd-page">
        {top('교토 도착!', `${who}${josa(who, '과', '와')} 세 구간`)}
        <div className="rd-stage end"><ArtPic art={artByKey('bullet')} cells={null} height="100%" width="100%" label="신칸센 브릭 그림" /></div>
        <div className="card rd-facts">
          <h2>{who}{josa(who, '이', '가')} 기억한 나</h2>
          <ul>{facts.map((f, i) => <li key={f}><b>{f}</b><small>{WHERE[i]}</small></li>)}</ul>
        </div>
        <button className="rd-bye" onClick={() => { unlock(); speakAs(bye.ja, 0.9, FACE_OF[last.id]); }} aria-label={`${bye.ko}, ${bye.mean}, 듣기`}>
          <Face kind={FACE_OF[last.id]} size={46} />
          <span><b>{bye.ko}</b><Ja>{bye.ja}</Ja><small>{bye.mean}</small></span>
          <span className="play-dot sm"><Play size={10} /></span>
        </button>
        <button className="ob-btn coral" onClick={() => nav('/tower?tab=art')}><span className="t">창밖 작품 보기</span></button>
        <button className="link-btn rd-again" onClick={again}>도쿄역부터 다시 타기</button>
      </div>
    );
  }

  const go = RIDE[n - 1];
  const begun = rideStarted(ride);
  return (
    <div className="page rd-page">
      {top(RIDE_NAME, `도쿄에서 교토까지 · ${who}`)}
      <div className="rd-stage">
        {RIDE.map((t) => {
          const on = ride.done.includes(t.ride);
          return (
            <span key={t.id} className={'rd-win' + (on ? ' on' : '')}>
              <ArtPic art={artFor(t)} cells={artFor(t).pieces.map(() => (on ? 'ok' : 'todo'))} height="100%" width="100%" label={`${artFor(t).name}${on ? '' : ' (아직)'}`} />
            </span>
          );
        })}
      </div>
      <RideLine at={n - 1} />
      <div className="card rd-legs">
        {RIDE.map((t) => {
          const on = ride.done.includes(t.ride);
          const now = t.ride === n;
          const row = <><span><b>{legName(t.ride)}</b><small>{LEG_ABOUT[t.ride - 1]}</small></span>{on ? <i>끝냈어요</i> : now ? <i className="now">{begun ? '여기부터' : '첫 구간'}</i> : null}</>;
          return on || now
            ? <button key={t.id} className="rd-leg" onClick={() => (on ? nav('/log/' + t.id) : start(t.id, 0))}>{row}</button>
            : <div key={t.id} className="rd-leg off">{row}</div>;
        })}
      </div>
      <p className="small muted rd-note">{begun ? '역에서 쉬었다 가도 돼요. 내일 와도 그 역부터 이어져요.' : `처음에 한 대답을 ${who}${josa(who, '이', '가')} 기억했다가 나중에 다시 꺼내요.`}</p>
      <button className="ob-btn coral" onClick={() => start(go.id, 0)}><span className="t">{loadResume(go.id) ? '하던 구간 이어서' : begun ? '이어서 타기' : `${STATIONS[0]}역에서 출발`}</span></button>
      {begun ? <button className="link-btn rd-again" onClick={again}>도쿄역부터 다시 타기</button> : null}
      {overlays}
    </div>
  );
}
