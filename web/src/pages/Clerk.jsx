// 점원 말 귀 (concept 11-105): 점원이 묻는 정해진 말을 듣고 뜻을 골라요. 맞히면 핵심 단어 + 바로 쓸 대답
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CLERK_PLACES, CLERK_PLACE_NAME, clerkKind, clerkRound, clerkWords } from '../lib/clerk.js';
import { speak, unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, Play, AskBtn } from '../components/ui.jsx';

/** 맞힌 뒤: 뜻 크게 + 핵심 단어 + 이렇게 대답해요 */
export function ClerkResult({ q }) {
  return (
    <>
      <div className="cs-mean">{q.mean}</div>
      <div className="dr-parts"><DrillPiece ko={q.key.ko} mean={q.key.mean} say={q.key.say} /></div>
      <div className="cl-ans">
        <b>이렇게 대답해요</b>
        {q.answers.map((a) => (
          <button key={a.ko} onClick={() => { unlock(); speak(a.ja, 0.85); }} aria-label={`${a.ko}, ${a.mean}, 들어 보기`}>
            <span><strong>{a.ko}</strong><small>{a.mean}</small></span>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        ))}
      </div>
    </>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const CLERK_KIT = {
  name: '점원 말 귀',
  tag: (q) => CLERK_PLACE_NAME[q.place],
  ask: '무슨 뜻일까요?',
  optsClass: 'dr-opts cs-opts',
  fold: true,
  words: clerkWords,
  result: (q) => <ClerkResult q={q} />,
};

export default function Clerk() {
  const st = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const kind = clerkKind(sp.get('k') || st.settings.clerkKind);
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => clerkRound(kind, today, round), [kind, today, round]);
  const start = (k) => {
    unlock();
    store.setSettings({ clerkKind: k });
    setRound(0);
    setSp({ go: '1', k }, { replace: true });
  };

  if (started) {
    return (
      <Drill
        key={kind + round}
        {...CLERK_KIT}
        game="clk"
        title="점원 말 귀"
        qs={qs}
        nextLabel="다음 말"
        endNote="하나도 안 놓쳤어요. 계산대에서 얼어붙지 않아요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
        again2={<button className="ob-btn sm" onClick={() => setSp({}, { replace: true })}><span className="t">장소 바꾸기</span></button>}
      />
    );
  }

  return (
    <div className="page cs-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">점원 말 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>어디서 들어 볼까요?</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>점원이 묻는 말은 거의 정해져 있어요</p>
        <div className="cl-places">
          {[['mix', '섞어서'], ...CLERK_PLACES].map(([k, name]) => (
            <button key={k} className={'ob-btn sm' + (k === kind ? ' coral' : '')} onClick={() => start(k)}><span className="t">{name}</span></button>
          ))}
        </div>
      </div>
      <div className="card cl-tip">
        <b>대답은 거의 이 넷이면 돼요</b>
        <span>하이, 오네가이시마스 · 다이죠-부데스 · 코꼬데 · 카-도데</span>
      </div>
    </div>
  );
}
