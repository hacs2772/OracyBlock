// 내 이름 귀 (concept 11-133): 호텔 · 식당 줄 · 약국에서 부르는 말에 내 이름이 들어 있는지, 무슨 말인지 들어요
// 이름은 내 정보에서 넣어요 (안 넣었으면 예시 이름 "김지훈"으로). 이름은 서버로 보내지 않아요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { mynameRound, mynameWords, myCall, SAMPLE_NAME } from '../lib/myname.js';
import { speak, unlock } from '../lib/speech.js';
import { useStore } from '../lib/store.js';
import Drill from '../components/Drill.jsx';
import MyNameSheet from '../components/MyNameSheet.jsx';
import { Back, Play, AskBtn } from '../components/ui.jsx';

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const MYN_KIT = {
  name: '내 이름 귀',
  ask: '무슨 말일까요?',
  optsClass: 'dr-opts mn-opts',
  tag: (q) => q.place,
  fold: true,
  words: mynameWords,
  result: (q) => (
    <>
      <button className="mn-key" onClick={() => { unlock(); speak(q.nameJa, 0.85); }} aria-label={`${q.nameKo}, ${q.nameMean}, 들어 보기`}>
        <b>{q.nameKo}</b>
        <small className="mn-ja">{q.nameJa}</small>
        <span className="mn-key-m">{q.nameMean}{q.mine ? '' : ' (내 이름 아님)'}</span>
        <span className="play-dot sm"><Play size={10} /></span>
      </button>
      <p className="small mn-rule">가게 · 호텔은 성 + 사마, 친해진 사람은 이름 + 상</p>
    </>
  ),
};

export default function MyName() {
  const nav = useNavigate();
  const st = useStore();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [nameOpen, setNameOpen] = useState(false);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const mine = myCall(st.myName);
  const call = mine || myCall(SAMPLE_NAME);
  const qs = useMemo(() => mynameRound(call, today, round), [call?.f.ja, call?.g.ja, call?.name, today, round]); // eslint-disable-line react-hooks/exhaustive-deps

  if (started) {
    return (
      <Drill
        key={round}
        {...MYN_KIT}
        game="myn"
        title="내 이름 귀"
        qs={qs}
        nextLabel="다음 말"
        endNote="한 번도 안 놓쳤어요. 이름이 불리면 바로 대답할 수 있어요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page mn-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">내 이름 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>이렇게 불려요</h2>
        <p className="small muted" style={{ margin: '2px 0 6px' }}>{mine ? '호텔 · 식당 줄 · 약국에서 내 이름이 들리면' : '예시 이름으로 해요. 내 이름을 넣으면 내 이름으로 나와요'}</p>
        <div className="mn-calls">
          <button className="mn-call" onClick={() => { unlock(); speak(call.f.ja + '様', 0.85); }} aria-label={`${call.f.ko} 사마, 들어 보기`}>
            <span className="mn-call-t"><b>{call.f.ko} 사마</b><small className="mn-ja">{call.f.ja}様</small></span>
            <span className="mn-call-w">{call.family} 님 · 가게 · 호텔</span>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
          <button className="mn-call" onClick={() => { unlock(); speak(call.g.ja + 'さん', 0.85); }} aria-label={`${call.g.ko} 상, 들어 보기`}>
            <span className="mn-call-t"><b>{call.g.ko} 상</b><small className="mn-ja">{call.g.ja}さん</small></span>
            <span className="mn-call-w">{call.given} 씨 · 친해진 사람</span>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        </div>
        <button className="link-btn small mn-fixbtn" onClick={() => setNameOpen(true)}>{mine ? '이름 바꾸기' : '내 이름 넣기'}</button>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
      {nameOpen && <MyNameSheet onClose={() => setNameOpen(false)} />}
    </div>
  );
}
