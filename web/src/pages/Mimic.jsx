// 흉내말 귀 (시안 48 B, concept 11-160): 소리나 모양을 흉내 낸 말을 듣고 무슨 뜻인지 골라요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MIMIC_GROUPS, MIMIC_WORDS, mimicAgain, mimicOf, mimicRound, mimicWord, mimicWords, missedMimic } from '../lib/mimic.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import MimicPic from '../components/MimicPic.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 한글 발음에서 흉내말만 진하게 */
const marked = (q) => { const i = q.ko.indexOf(q.word.ko); return i < 0 ? q.ko : <>{q.ko.slice(0, i)}<b className="en-tail">{q.word.ko}</b>{q.ko.slice(i + q.word.ko.length)}</>; };

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const MIMIC_KIT = {
  ask: '무슨 뜻일까요?',
  stage: false,
  optsClass: 'tst-opts mim-opts',
  renderOpt: (m) => <><MimicPic kind={mimicOf(m).key} width={46} /><span>{m}</span></>,
  words: mimicWords,
  line: (q, solved) => ({ ko: solved ? marked(q) : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <div className="pb-ans">
        <MimicPic kind={q.kind} width={84} />
        <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      </div>
      <p className="wn-all">{q.mean}</p>
    </>
  ),
};

const Say = ({ w, miss }) => (
  <button className={miss ? 'miss' : ''} onClick={() => { unlock(); speak(w.say, 0.8); }} aria-label={`${w.ko}, ${w.mean}, 들어 보기`}><b>{w.ko}</b><small>{w.mean}</small></button>
);

/** 끝: 네 묶음에 스무 마디. 누르면 들려줘요. 놓친 말은 노랑 */
function Boxes({ miss = [] }) {
  return (
    <div className="mim-boxes">
      {MIMIC_GROUPS.map(([g, name]) => (
        <div key={g} className="mim-box">
          <h3>{name}</h3>
          {MIMIC_WORDS.filter((w) => w.g === g).map((w) => <Say key={w.key} w={w} miss={miss.includes(w.key)} />)}
        </div>
      ))}
    </div>
  );
}

export default function Mimic() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (round.only ? mimicAgain(round.only, today, round.k) : mimicRound(today, round.n)), [today, round]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...MIMIC_KIT}
        game="mim"
        title="흉내말 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 흉내말이 다 들렸어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <Boxes miss={missedMimic(qs, marks)} />}
        again2={(marks) => {
          const only = missedMimic(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">흉내말 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>페꼬페꼬? 도끼도끼?</h2>
        <p className="small muted my-lead" style={{ margin: '2px 0 0' }}>밥 먹다가, 날씨 얘기하다가 툭툭 나오는 말이에요.</p>
        <div className="pb-rules tst-rules">
          {['saku', 'zaa', 'peko', 'doki'].map(mimicWord).map((w) => (
            <button key={w.key} onClick={() => { unlock(); speak(w.say, 0.8); }} aria-label={`${w.ko}, ${w.mean}, 들어 보기`}>
              <MimicPic kind={w.key} width={42} />
              <span><b>{w.ko}</b><small>{w.mean}</small></span>
            </button>
          ))}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
