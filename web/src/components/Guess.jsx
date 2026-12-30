// 맞혀 보라고 할 때 (시안 44 A, concept 11-156): 그림 다섯 + 부르는 말 다섯. 힌트를 듣고 거기에 맞게 다시 불러요
import { speak, unlock } from '../lib/speech.js';
import { GUESS_WORDS } from '../lib/guess.js';
import { GUESS_PIC } from '../content/guesspic.js';
import { ART_TONE } from '../content/art.js';
import { toneVar } from './Art.jsx';
import { Ja } from './ui.jsx';

function Pic({ talkId, i, pic }) {
  if (pic === 'thing') {
    return (
      <svg viewBox="-0.3 -0.3 10.6 7.6" aria-hidden="true">
        {GUESS_PIC[talkId][i].map(([x, y, w, h, c], k) => <rect key={k} x={x} y={y} width={w} height={h} rx="0.3" fill={toneVar(ART_TONE[c])} stroke="var(--art-line, var(--navy))" strokeWidth="0.3" />)}
      </svg>
    );
  }
  // 나이 · 햇수는 높이로, 고장은 북쪽일수록 위로
  return <span className={'gs-bar ' + pic}>{Array.from({ length: pic === 'map' ? 1 : i + 2 }, (_, k) => <i key={k} />)}</span>;
}

/** 부르는 말 단추 차례: 그림 차례와 달라서 소리로 찾아야 해요 */
const ORDER = [3, 0, 4, 2, 1];

export function GuessPanel({ talkId, step, g, fb, shake, n, onCall, onHint, onGive }) {
  const G = step.guess;
  const cols = [0, 1, 2, 3, 4];
  if (G.pic === 'map') cols.reverse(); // 지도처럼 남서쪽이 왼쪽 아래, 북동쪽이 오른쪽 위
  const last = g.calls[g.calls.length - 1];
  const off = (i) => g.dim && !g.cand.includes(i);
  return (
    <div className="tk-ask-in gs-in">
      <div className={'gs-pic ' + G.pic} role="img" aria-label={`보기: ${G.labels.join(', ')}`}>
        {cols.map((i) => (
          <div key={i} className={i === last ? 'mine' : g.calls.includes(i) || off(i) ? 'off' : ''} style={G.pic === 'map' ? { paddingBottom: (4 - i) * 7 } : undefined}>
            <Pic talkId={talkId} i={i} pic={G.pic} />
            <span>{G.labels[i]}</span>
          </div>
        ))}
      </div>
      <h2 className="tk-me-q">{g.calls.length ? '힌트에 맞게 다시 불러 볼까요?' : `${G.ask} 아무거나 불러 봐요`}</h2>
      {fb && <p className="fb" aria-live="polite">{fb}</p>}
      <div className="gs-calls opts">
        {ORDER.map((i) => (
          <button key={i} data-i={i} className={'opt' + (g.calls.includes(i) || off(i) ? ' no' : '') + (shake === i ? ' shake-' + (n % 2) : '')} disabled={g.calls.includes(i)} onClick={() => onCall(i)}>
            {step.options[i].natural.ko}<Ja>{step.options[i].natural.ja}</Ja>
          </button>
        ))}
      </div>
      {g.calls.length > 0 && (
        <div className="gs-help">
          <button onClick={onHint} disabled={!!g.told}><b>힌또!</b> 힌트 뜻 보기</button>
          <button onClick={onGive}><b>코-상!</b> 답 듣기</button>
        </div>
      )}
    </div>
  );
}

/** 대화 끝: 내가 부른 것과 돌아온 말 */
export function GuessTrail({ step, got }) {
  if (!got) return null;
  const rows = got.calls.map((i, k) => ({ me: step.options[i].natural, back: k < got.hints.length ? got.hints[k].line : step.options[i].react }));
  if (got.give != null) rows.push({ me: { ja: '降参！', ko: '코-상!', mean: '졌어요!' }, back: step.options[got.give].react });
  return (
    <div className="card gs-end">
      <h2>{got.give != null ? '답을 들었어요' : `${rows.length}번 만에 맞혔어요`}</h2>
      {rows.map((r, k) => (
        <button key={k} className="gs-row" onClick={() => { unlock(); speak(r.back.ja, 0.9); }} aria-label={`${r.me.ko} ${r.me.mean}, 돌아온 말 ${r.back.ko} ${r.back.mean}, 듣기`}>
          <span><b>{r.me.ko}</b><small>{r.me.mean}</small></span>
          <span className="b"><b>{r.back.ko}</b><small>{r.back.mean}</small></span>
        </button>
      ))}
      <p className="small muted">맞히기 놀이에서 쓰는 말</p>
      <div className="gs-words">
        {GUESS_WORDS.map(([ja, ko, mean]) => <button key={ko} onClick={() => { unlock(); speak(ja, 0.85); }} aria-label={`${ko}, ${mean}, 듣기`}><b>{ko}</b><span>{mean}</span></button>)}
      </div>
    </div>
  );
}
