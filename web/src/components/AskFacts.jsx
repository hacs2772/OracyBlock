// 내가 물어보는 대화 (시안 39 A, concept 11-150): 물어봐서 알아낸 것 넷. 대화 끝 · 만난 사람이 같이 써요. 누르면 그 질문을 다시 들려줘요
import { speak, unlock } from '../lib/speech.js';
import { Play } from './ui.jsx';

export default function AskFacts({ talk }) {
  return (
    <div className="card aq-facts">
      <h2>내가 알아낸 것</h2>
      {talk.asks.map((a, k) => {
        const q = talk.steps[2 * k].options[0].natural;
        return (
          <button key={a.name} className="aq-fact" onClick={() => { unlock(); speak(q.ja, 0.85); }} aria-label={`${a.fact}, 물어본 말 ${q.ko} 들어 보기`}>
            <span><b>{a.fact}</b><small>{q.ko}</small></span>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        );
      })}
    </div>
  );
}
