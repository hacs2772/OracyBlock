// 못 들은 데만 되묻기 (시안 39 B, concept 11-150): 한 단어가 전철 · 접시 · 바람 소리에 묻혀요. 앞뒤 말을 듣고 그 자리만 묻는 말을 골라요
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ABK_NOISE, ABK_Q, abkAgain, abkRound, abkScore, abkWords } from '../lib/askback.js';
import { speak, speakAs, speakGap, unlock } from '../lib/speech.js';
import Drill from '../components/Drill.jsx';
import { Back, AskBtn, Play, Ja } from '../components/ui.jsx';

/** 말풍선 안에서 단어가 소리에 묻힌 자리 */
function Noisy({ kind }) {
  return <span className="ak-noi" role="img" aria-label={`${ABK_NOISE[kind]}에 묻힌 자리`}>{[9, 18, 12, 22, 15, 20, 8, 17].map((h, i) => <i key={i} style={{ height: h }} />)}</span>;
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const ABK_KIT = {
  name: '못 들은 데만 되묻기',
  ask: '안 들린 데를 물어보려면?',
  stage: false,
  tag: (q) => q.who,
  words: abkWords,
  optLabel: (m) => ABK_Q[m][1],
  renderOpt: (m) => <>{ABK_Q[m][1]}<small className="aq-ja" lang="ja">{ABK_Q[m][0]}</small></>,
  play: (q, rate, solved, face) => (solved ? speakAs(q.say, rate, face) : speakGap(q.parts.ja[0], q.parts.ja[1], rate, face, q.noise)),
  line: (q, solved) => (solved
    ? { ko: <>{q.parts.ko[0]}<mark className="ak-mark">{q.hid.ko}</mark>{q.parts.ko[1]}</>, ja: q.say }
    : { ko: <>{q.parts.ko[0]}<Noisy kind={q.noise} />{q.parts.ko[1]}</>, ja: q.ja }),
  result: (q) => (
    <>
      <p className="ak-mean">{q.mean}</p>
      <button className="ak-word" onClick={() => { unlock(); speak(q.hid.ja, 0.8); }} aria-label={`${q.hid.ko} ${q.hid.mean}, 들어 보기`}>
        <b>{q.hid.ko}</b><span>{q.hid.mean}</span><span className="play-dot sm"><Play size={10} /></span>
      </button>
      <button className="ak-q" onClick={() => { unlock(); speak(ABK_Q[q.kind][0], 0.9); }} aria-label={`${ABK_Q[q.kind][1]} ${ABK_Q[q.kind][2]}, 들어 보기`}>
        <small>내가 물은 말</small><b>{ABK_Q[q.kind][1]}</b><span>{ABK_Q[q.kind][2]}</span>
      </button>
    </>
  ),
};

/** 끝 화면: 되묻는 말마다 몇 번 맞혔는지 */
function Score({ qs, marks }) {
  return (
    <div className="ak-score">
      {abkScore(qs, marks).map((s) => (
        <button key={s.kind} className={s.ok < s.total ? 'slow' : ''} onClick={() => { unlock(); speak(ABK_Q[s.kind][0], 0.9); }} aria-label={`${ABK_Q[s.kind][1]} ${ABK_Q[s.kind][2]} ${s.total}번 중 ${s.ok}번, 들어 보기`}>
          <b>{ABK_Q[s.kind][1]}</b><span>{ABK_Q[s.kind][2]}</span><i>{s.ok}/{s.total}</i>
        </button>
      ))}
      <p className="small muted">헷갈리면 "모- 이찌도" 하나로도 통해요</p>
    </div>
  );
}

export default function AskBack() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go') || sp.has('course');
  const [round, setRound] = useState(0);
  const [only, setOnly] = useState(null); // 놓친 말만 한 번 더
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const qs = useMemo(() => (only ? abkAgain(only, today + round) : abkRound(today, round)), [today, round, only]);

  if (started) {
    return (
      <Drill
        key={round}
        {...ABK_KIT}
        game="abk"
        title="되묻기"
        qs={qs}
        nextLabel="다음 말"
        endTitle={(ok, total) => `${total}개 중 ${ok}개 콕 집어 물었어요`}
        endNote="하나도 안 놓쳤어요. 안 들린 데만 물어볼 수 있어요."
        onBack={() => (sp.has('course') ? nav(-1) : setSp({}, { replace: true }))}
        onAgain={() => { setOnly(null); setRound((r) => r + 1); }}
        endExtra={(marks) => <Score qs={qs} marks={marks} />}
        again2={(marks) => {
          const miss = qs.filter((_, i) => marks[i] === 'miss');
          return miss.length ? <button className="ob-btn sm" onClick={() => { setOnly(miss); setRound((r) => r + 1); }}><span className="t">놓친 말만 한 번 더</span></button> : null;
        }}
      />
    );
  }

  return (
    <div className="page by-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">못 들은 데만 되묻기</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>한 단어만 소리에 묻혔을 때</h2>
        <p className="small muted" style={{ margin: '2px 0 0' }}>앞뒤 말을 듣고, 안 들린 데만 콕 집어 물어요.</p>
        <div className="ak-list">
          {Object.entries(ABK_Q).map(([k, [ja, ko, mean]]) => (
            <button key={k} onClick={() => { unlock(); speak(ja, 0.9); }} aria-label={`${ko} ${mean}, 들어 보기`}><b>{ko}</b><Ja>{ja}</Ja><span>{mean}</span></button>
          ))}
        </div>
      </div>
      <button className="ob-btn coral" onClick={() => { unlock(); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
