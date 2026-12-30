// 농담할 때 대화 끝 (시안 45 A, concept 11-157): 오늘 들은 농담과 진짜 + 내가 받아친 말, 농담할 때 들리는 말 셋
import { speak, speakAs, unlock } from '../lib/speech.js';
import { FACE_OF } from './Face.jsx';

const WORDS = [['冗談', '죠-단', '농담'], ['まさか', '마사까', '설마'], ['ばれた', '바레따', '들켰네']];
const N = ['', '하나', '둘', '셋'];

export function JokeTrail({ talk, answers }) {
  const rows = talk.steps.filter((s) => s.joke).map((s) => ({ s, them: talk.steps[s.idx - 1], mine: answers[s.idx] || '' }));
  const real = rows.filter((r) => r.s.joke.real).length;
  return (
    <div className="jk-end">
      <h2>농담 {N[rows.length - real]}, 진짜 {N[real]}를 들었어요</h2>
      <div className="jk-rows">
        {rows.map(({ s, them, mine }) => (
          <button key={s.idx} onClick={() => { unlock(); speakAs(them.line.ja, 0.9, FACE_OF[talk.id]); }} aria-label={`${s.joke.real ? '진짜' : '농담'}. ${them.line.mean}. 실은 ${s.joke.truth}. ${mine ? `내가 한 말 ${mine}` : ''} 다시 듣기`}>
            <i className={s.joke.real ? 'real' : ''}>{s.joke.real ? '진짜' : '농담'}</i>
            <span><b>{them.line.mean}</b><small>{s.joke.truth}</small></span>
            {mine && <em>{mine}</em>}
          </button>
        ))}
      </div>
      <div className="jk-words">
        {WORDS.map(([ja, ko, mean]) => (
          <button key={ko} onClick={() => { unlock(); speak(ja, 0.85); }} aria-label={`${ko}, ${mean}, 듣기`}><b>{ko}</b><span>{mean}</span></button>
        ))}
      </div>
    </div>
  );
}
