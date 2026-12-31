// 한국말 가르쳐 줄 때 (시안 49 A, concept 11-161): 위에 "알려 준 말" 한 줄 + 대화 끝 "내가 가르쳐 준 한국말"
import { speakAs, unlock } from '../lib/speech.js';
import Face, { FACE_OF, faceFor } from './Face.jsx';
import { Ja } from './ui.jsx';

const krSteps = (talk) => talk.steps.filter((s) => s.kr && s.type === 'me');
/** 상대가 따라 한 서툰 한국말만: "마싯소요? 카와이-!" → 마싯소요 */
const copyOf = (o) => ({ ko: o.react.ko.split(/[?!…]/)[0], ja: o.react.ja.split(/[？！…]/)[0] });

/** 대화하는 동안 위에 붙는 한 줄: 알려 준 말은 채워지고 남은 자리는 점선 */
export function KrStrip({ talk, answers, now }) {
  const rows = krSteps(talk);
  const got = rows.filter((s) => s.idx === now || answers[s.idx]);
  return (
    <div className="krt-strip" role="group" aria-label={`알려 준 말 ${got.length}개`}>
      <small>알려 준 말</small>
      {rows.map((s) => (got.includes(s) ? <b key={s.idx}>{s.options[0].natural.ko}</b> : <i key={s.idx} aria-hidden="true" />))}
    </div>
  );
}

/** 셋을 나란히: 한국말 크게 · 물어본 일본어 · 상대가 따라 한 소리. 누르면 그 목소리로 */
export function KrRows({ talk, answers = null }) {
  return (
    <div className="krt-rows">
      {krSteps(talk).map((s) => {
        const o = s.options[0];
        const c = copyOf(o);
        const told = !answers || answers[s.idx];
        return (
          <button key={s.idx} className={told ? '' : 'no'} onClick={() => { unlock(); speakAs(c.ja, 0.85, faceFor(talk)); }} aria-label={`${o.natural.ko}, ${o.words[0].ko}, ${talk.partner}의 ${c.ko} 듣기`}>
            <span><b>{o.natural.ko}</b><small>{o.words[0].ko} <i lang="ja">{o.natural.ja}</i></small></span>
            <em>{told ? c.ko + '!' : '다음에'}</em>
          </button>
        );
      })}
    </div>
  );
}

/** 대화 끝: 가르쳐 준 말 셋 + 바로 써먹는 한마디 */
export function KrTrail({ talk, answers }) {
  const use = talk.steps[talk.steps.length - 1].options[0].react;
  return (
    <div className="krt-end">
      <h2>내가 가르쳐 준 한국말</h2>
      <KrRows talk={talk} answers={answers} />
      <button className="krt-use" onClick={() => { unlock(); speakAs(use.ja, 0.9, faceFor(talk)); }} aria-label={`${talk.partner}, 바로 써먹었어요. ${use.ko} 듣기`}>
        <Face kind={FACE_OF[talk.id]} size={42} />
        <span><small>바로 써먹었어요</small><b>{use.ko}</b><Ja>{use.ja}</Ja></span>
      </button>
    </div>
  );
}
