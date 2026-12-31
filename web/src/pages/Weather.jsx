// 날씨 귀 (시안 50 B, concept 11-162): 날씨 얘기를 듣고 그림 다섯에서 골라요. 맞히면 받아 주는 한마디까지. 다섯 자리는 늘 같아요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { WEA_KINDS, missedWea, weaAgain, weaRound, weaWords } from '../lib/weather.js';
import { tripState } from '../lib/trip.js';
import { useStore } from '../lib/store.js';
import { speak, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import WeatherPic from '../components/WeatherPic.jsx';
import { Back, AskBtn } from '../components/ui.jsx';

/** 한글 발음에서 날씨 말만 진하게 */
const marked = (q) => { const i = q.ko.indexOf(q.word.ko); return i < 0 ? q.ko : <>{q.ko.slice(0, i)}<b className="en-tail">{q.word.ko}</b>{q.ko.slice(i + q.word.ko.length)}</>; };

/** 문제 모양 (섞어서 한 판도 같이 써요) */
export const WEATHER_KIT = {
  ask: '날씨가 어떻대요?',
  stage: false,
  optsClass: 'tst-opts wea-opts',
  renderOpt: (m) => <><WeatherPic kind={WEA_KINDS.find((k) => k.answer === m).key} /><span>{m}</span></>,
  words: weaWords,
  line: (q, solved) => ({ ko: solved ? marked(q) : q.ko, ja: q.ja }),
  result: (q) => (
    <>
      <div className="pb-ans wea-ans">
        <WeatherPic kind={q.kind} width={78} />
        <p className="ct-big"><b>{q.word.ko}</b><span>{q.word.mean}</span></p>
      </div>
      <p className="wn-all">{q.mean}</p>
      <button className="wea-reply" onClick={() => { unlock(); speak(q.reply.ja, 0.85); }} aria-label={`이렇게 받아 줘요. ${q.reply.ko}, ${q.reply.mean}, 들어 보기`}>
        <small>이렇게 받아 줘요</small><b>{q.reply.ko}</b><span>{q.reply.mean}</span>
      </button>
    </>
  ),
};

/** 끝 화면: 이번 판의 날씨 말과 받아 준 말. 놓친 말은 노랑 */
function Said({ qs, marks }) {
  const rows = [...new Map(qs.map((q, i) => [q.word.say, { q, miss: marks[i] === 'miss' }])).values()].sort((a, b) => b.miss - a.miss);
  return (
    <>
      <p className="tst-near-h">날씨 말과 받아 준 말</p>
      <div className="wea-said">
        {rows.map(({ q, miss }) => (
          <button key={q.word.say} className={miss ? 'miss' : ''} onClick={() => { unlock(); speak(q.word.say, 0.8); }} aria-label={`${q.word.ko}, ${q.word.mean}${miss ? ', 놓친 말' : ''}, 들어 보기`}>
            <b>{q.word.ko}</b><span><strong>{q.word.mean}</strong><small>{q.reply.ko}</small></span>
          </button>
        ))}
      </div>
    </>
  );
}

export default function Weather() {
  const nav = useNavigate();
  const st = useStore();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState({ n: 0, k: 0, only: null });
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [month] = useState(() => tripState(st.trip, today)?.month || 0); // 여행 가는 달에 자주 듣는 말부터
  const qs = useMemo(() => (round.only ? weaAgain(round.only, today, round.k) : weaRound(today, round.n, month)), [today, round, month]);

  if (started) {
    return (
      <Drill
        key={round.k}
        {...WEATHER_KIT}
        game="wea"
        title="날씨 귀"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 맞혔어요`}
        endNote="하나도 안 놓쳤어요. 날씨 얘기로 말문을 열 수 있어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => setRound((r) => ({ n: r.n + 1, k: r.k + 1, only: null }))}
        endExtra={(marks) => <Said qs={qs} marks={marks} />}
        again2={(marks) => {
          const only = missedWea(qs, marks);
          return only.length ? <button className="ob-btn sm" onClick={() => setRound((r) => ({ ...r, k: r.k + 1, only }))}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">날씨 귀</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>말문은 늘 날씨로 열려요</h2>
        <p className="small muted my-lead" style={{ margin: '2px 0 0' }}>{month ? `${month}월 여행에서 자주 듣는 말부터 나와요.` : '듣고 그림을 고르면, 받아 주는 한마디가 나와요.'}</p>
        <div className="wea-five" aria-hidden="true">{WEA_KINDS.map((k) => <span key={k.key}><WeatherPic kind={k.key} width={50} /></span>)}</div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
