// 벌써 · 아직 귀 (시안 49 B, concept 11-161): 듣고 지금 어떻게 됐는지 그림 다섯에서 골라요. 다섯 자리는 늘 같아요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { YET_KINDS, missedYet, yetAgain, yetRound, yetWords } from '../lib/yet.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import YetPic from '../components/YetPic.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 한글 발음에서 갈라 주는 말만 진하게 */
const marked = (q) => { const i = q.ko.indexOf(q.word.ko); return i < 0 ? q.ko : <>{q.ko.slice(0, i)}<b className="en-tail">{q.word.ko}</b>{q.ko.slice(i + q.word.ko.length)}</>; };

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const YET_KIT = {
  ask: '지금 어떻대요?',
  stage: false,
  optsClass: 'tst-opts yet-opts',
  renderOpt: (m, q) => <><YetPic scene={q.pic} kind={YET_KINDS[q.options.indexOf(m)].key} width={52} /><span>{m}</span></>,
  words: yetWords,
  line: (q, solved) => ({ ko: solved ? marked(q) : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <div className="pb-ans yet-ans">
        <YetPic scene={q.pic} kind={q.kind} width={78} />
        <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      </div>
      <p className="wn-all">{q.mean}</p>
    </>
  ),
};

/** 갈라 주는 말 다섯. 누르면 들려줘요. 놓친 말은 노랑 */
function Rules({ miss = [] }) {
  return (
    <div className="pb-rules yet-rules">
      {YET_KINDS.map((k) => (
        <button key={k.key} className={miss.includes(k.key) ? 'miss' : ''} onClick={() => { unlock(); speak(k.say, 0.8); }} aria-label={`${k.ko}, ${k.mean}, ${k.eg}, 들어 보기`}>
          <b>{k.ko}</b>
          <span><strong>{k.mean}</strong><small>{k.eg}</small></span>
        </button>
      ))}
    </div>
  );
}

export default function Yet() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? yetAgain(round.only, today, round.k) : yetRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...YET_KIT}
        game="yet"
        title="벌써 · 아직 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 기다릴지 돌아설지 바로 알겠어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <><p className="tst-near-h">갈라 주는 말</p><Rules miss={missedYet(qs, marks)} /></>}
        again2={(marks) => {
          const only = missedYet(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">벌써 · 아직 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>다 팔렸대요? 이제 안 판대요?</h2>
        <p className="small muted my-lead" style={{ margin: '2px 0 0' }}>"모-"는 뒷말까지 들어야 알아요.</p>
        <Rules />
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
