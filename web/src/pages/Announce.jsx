// 안내 방송 귀 (concept 11-109): 비행기 · 신칸센 · 전철 · 공항 · 버스 방송을 듣고 무슨 내용인지 골라요
// 맞히면 핵심 단어 크게 + "그럼 이렇게 해요" 한 줄
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ANN_PLACES, ANN_PLACE_NAME, annKind, annRound, annWords } from '../lib/announce.js';
import { unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 맞힌 뒤: 뜻 + 핵심 단어 + 할 일 */
export function AnnResult({ q }) {
  return (
    <>
      <div className="an-mean">{q.mean}</div>
      <div className="dr-parts">{q.keys.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
      <div className="an-do"><b>그럼 이렇게 해요</b><span>{q.todo}</span></div>
    </>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const ANN_KIT = {
  name: '안내 방송 귀',
  speaker: true,
  tag: (q) => ANN_PLACE_NAME[q.place],
  ask: '무슨 방송일까요?',
  optsClass: 'dr-opts cs-opts',
  fold: true,
  words: annWords,
  result: (q) => <AnnResult q={q} />,
};

export default function Announce() {
  const st = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const kind = annKind(sp.get('k') || st.settings.annKind);
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => annRound(kind, today, round), [kind, today, round]);
  const start = (k) => {
    unlock();
    store.setSettings({ annKind: k });
    setRound(0);
    setSp({ go: '1', k }, { replace: true });
  };

  if (started) {
    return (
      <Drill
        key={kind + round}
        {...ANN_KIT}
        game="ann"
        title="안내 방송 귀"
        qs={qs}
        nextLabel="다음 방송"
        endNote="하나도 안 놓쳤어요. 방송이 나와도 당황하지 않아요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
        again2={<button className="ob-btn sm" onClick={() => setSp({}, { replace: true })}><span className="t">탈 것 바꾸기</span></button>}
      />
    );
  }

  return (
    <div className="page cs-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">안내 방송 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>어디 방송을 들어 볼까요?</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>알아야 할 건 단어 몇 개예요</p>
        <div className="cl-places">
          {[['mix', '섞어서'], ...ANN_PLACES].map(([k, name]) => (
            <button key={k} className={'ob-btn sm' + (k === kind ? ' coral' : '')} onClick={() => start(k)}><span className="t">{name}</span></button>
          ))}
        </div>
      </div>
      <div className="card an-tip">
        <b>이 단어만 들리면 돼요</b>
        <span>마모나꾸 (곧) · 쯔기와 (다음은) · 오꾸레 (늦어짐) · 노리까에 (갈아타기) · 히다리 / 미기 (왼쪽 / 오른쪽)</span>
      </div>
    </div>
  );
}
