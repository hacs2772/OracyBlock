// 속뜻 귀 (시안 33 C, concept 11-144): 돌려서 하는 말을 듣고 진짜 하고 싶은 말을 골라요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { hntRound, hntWords, HNT_SIGNS } from '../lib/hint.js';
import { speak, unlock } from '../lib/speech.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, AskBtn, Play } from '../components/ui.jsx';

/** 자주 나오는 신호 (누르면 들려줘요) */
function Signs({ title }) {
  return (
    <div className="hn-signs">
      <h3>{title}</h3>
      {HNT_SIGNS.map(([ko, mean, ja]) => (
        <button key={ko} className="hn-sign" onClick={() => { unlock(); speak(ja, 0.85); }} aria-label={`${ko} ${mean}, 들어 보기`}>
          <b>{ko}</b><span>{mean}</span><span className="play-dot sm"><Play size={10} /></span>
        </button>
      ))}
    </div>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const HNT_KIT = {
  name: '속뜻 귀',
  ask: '진짜 하고 싶은 말은?',
  stage: false,
  tag: (q) => q.where,
  words: hntWords,
  result: (q) => (
    <>
      <div className="hn-two">
        <p><small>글자 그대로</small>{q.mean}</p>
        <p className="in"><small>속뜻</small>{q.answer}</p>
      </div>
      <div className="hn-sig"><DrillPiece ko={q.sig.ko} mean={q.sig.mean} say={q.sig.say} /><span className="small">{q.note}</span></div>
    </>
  ),
};

export default function Hint() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => hntRound(today, round), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        {...HNT_KIT}
        game="hnt"
        title="속뜻 귀"
        qs={qs}
        nextLabel="다음 말"
        endNote="하나도 안 놓쳤어요. 속뜻까지 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => r + 1)}
        endExtra={() => <Signs title="자주 나오는 신호" />}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">속뜻 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>돌려서 하는 말의 진짜 뜻</h2>
        <p className="small muted" style={{ margin: '2px 0 0' }}>거절도 마무리도 부드럽게 돌려 말해요. 정말 좋다는 말도 섞여 있으니 잘 들어 봐요.</p>
        <Signs title="이런 말이 신호예요" />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
