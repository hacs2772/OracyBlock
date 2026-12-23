// 내 소개 + 질문 귀 (concept 11-96)
// 처음: 내 사실(어디서 · 일본 몇 번째 · 며칠 · 하는 일 · 누구랑 · 일본 음식 · 좋았던 것 · 한국 추천)을 고르면 "내 대답" 9줄 (칭찬 받으면 한 줄은 늘, concept 11-100). 그다음: 옆자리 사람이 여러 말투로 물으면 내 대답 중에서 골라요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { INTRO_FACTS, introFacts, introLines, introRound, introWords } from '../lib/intro.js';
import { speak, unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';

/** 고를 것 없이 늘 들어가는 칸 → 이름 (칭찬 받으면) */
const ONE = Object.fromEntries(INTRO_FACTS.filter(([, , list]) => list.length === 1).map(([k, name]) => [k, name]));
import { Back, Play, AskBtn } from '../components/ui.jsx';

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const INTRO_KIT = {
  name: '내 소개',
  ask: '내 대답을 골라요',
  optsClass: 'dr-opts in-opts',
  words: introWords,
  result: (q) => (
    <div className="dr-pair">
      <div className="t"><b>{q.key.ko}</b>{q.mean}</div>
      <div className="me"><b>{q.mine.ko}</b>{q.mine.mean}</div>
    </div>
  ),
};

export default function Intro() {
  const st = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const saved = st.settings.intro;
  const facts = introFacts(saved);
  const lines = introLines(saved);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => introRound(saved, today, round), [JSON.stringify(facts), today, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, v) => store.setSettings({ intro: { ...facts, [k]: v } });

  if (started) {
    return (
      <Drill
        key={round}
        {...INTRO_KIT}
        game="intro"
        title="내 소개"
        qs={qs.map((q) => ({ ...q, after: q.mine.ja }))}
        nextLabel="다음 질문"
        endNote="하나도 안 놓쳤어요. 이제 어떤 말투로 물어도 대답할 수 있어요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
        again2={<button className="ob-btn sm" onClick={() => setSp({}, { replace: true })}><span className="t">나 바꾸기</span></button>}
      />
    );
  }

  return (
    <div className="page in-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">내 소개</div>
        <AskBtn />
      </div>
      <div className="card in-set">
        <h2 style={{ fontSize: 21 }}>나를 골라요</h2>
        <p className="small muted" style={{ margin: 0 }}>옆자리 사람이 자주 묻는 것들이에요.</p>
        {INTRO_FACTS.filter(([, , list]) => list.length > 1).map(([k, name, list]) => (
          <div className="in-fact" key={k} role="group" aria-label={name}>
            <b>{name}</b>
            <div className="in-chips">
              {list.map(([v, label]) => (
                <button key={v} className={'in-chip' + (facts[k] === v ? ' on' : '')} aria-pressed={facts[k] === v} onClick={() => set(k, v)}>{label}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <h2 className="in-h">내 대답 {lines.length}줄</h2>
      <div className="in-mine">
        {lines.map((l) => (
          <button key={l.fact} className="in-line" onClick={() => { unlock(); speak(l.ja, 0.85); }} aria-label={`${l.ko}, ${l.mean}, 들어 보기`}>
            <span><b>{l.ko}</b><small>{l.mean}{ONE[l.fact] ? ` (${ONE[l.fact]})` : ''}</small></span>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        ))}
      </div>
      <p className="small muted" style={{ margin: 0 }}>바로 쓰기에도 들어가요. 여행 중에 눌러서 들려줘도 돼요.</p>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">질문 들어 보기</span></button>
    </div>
  );
}

/** 내 소개 대답 조각 (복습 카드 · 바로 쓰기에서 써요) */
export function IntroLines({ saved }) {
  return (
    <div className="dr-parts in-parts">
      {introLines(saved).map((l) => <DrillPiece key={l.fact} ko={l.ko} mean={l.mean} say={l.ja} />)}
    </div>
  );
}
