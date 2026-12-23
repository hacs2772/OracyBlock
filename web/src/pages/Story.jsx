// 이야기 귀 (concept 11-114): 두세 문장 이야기를 듣고 물음 둘로 요점을 잡아요. 맞힌 뒤 "이렇게 받아요"
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { STY_TOPIC_NAME, storyRound, storyWords } from '../lib/story.js';
import { speak, unlock } from '../lib/speech.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import { Back, Play, AskBtn } from '../components/ui.jsx';

function StyResult({ q }) {
  if (q.qn === 1) {
    return (
      <>
        <div className="an-mean">{q.answer}</div>
        <div className="dr-parts"><DrillPiece ko={q.key.ko} mean={q.key.mean} say={q.key.say} /></div>
      </>
    );
  }
  return (
    <>
      <div className="sy-mean">{q.mean}</div>
      <div className="dr-parts">{q.keys.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
      <button className="an-do sy-reply" onClick={() => { unlock(); speak(q.reply[0], 0.85); }} aria-label={`${q.reply[1]}, ${q.reply[2]}, 들어 보기`}>
        <b>이렇게 받아요</b>
        <span>{q.reply[1]} ({q.reply[2]})</span>
      </button>
    </>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const STORY_KIT = {
  name: '이야기 귀',
  stage: false,
  tag: (q) => `${STY_TOPIC_NAME[q.topic]} · 물음 ${q.qn}`,
  ask: (q) => q.ask,
  optsClass: 'dr-opts cs-opts',
  fold: true,
  words: storyWords,
  result: (q) => <StyResult q={q} />,
};

export default function Story() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => storyRound(today, round), [today, round]);

  if (started) {
    return (
      <Drill
        key={round}
        {...STORY_KIT}
        game="sty"
        title="이야기 귀"
        qs={qs}
        nextLabel={(q) => (q.qn === 1 ? '물음 2' : '다음 이야기')}
        endNote="하나도 안 놓쳤어요. 긴 이야기도 요점이 들려요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page sy-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">이야기 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>다 못 알아들어도 괜찮아요</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>단어 몇 개로 요점을 잡아요</p>
        <button className="sy-sample" onClick={() => { unlock(); speak('昨日、嵐山に行ったんですけど、すごい人で…。', 0.85); }} aria-label="예시 들어 보기">
          <span className="play-dot sm"><Play size={10} /></span>
          <span><b>키노-, 아라시야마니 잇딴데스께도, 스고이 히또데….</b><small>어제 · 아라시야마 · 사람이 엄청: 이 셋만 들리면 돼요</small></span>
        </button>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
