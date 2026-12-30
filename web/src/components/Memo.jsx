// 추천해 줄 때 대화의 쪽지 (시안 42 A, concept 11-153): 무엇 · 어디 · 언제. 알아들을 때마다 한 칸씩 적혀요. 대화 위 · 대화 끝 · 만난 사람이 같이 써요
import { speakAs, unlock } from '../lib/speech.js';
import { faceFor } from './Face.jsx';
import { Ja, Play } from './ui.jsx';

export const memoSteps = (talk) => talk.steps.filter((s) => s.memo);

/** 대화하는 동안 위에 붙는 세 칸. si: 지금 차례, solved: 이 차례를 알아들었는지 */
export function MemoStrip({ talk, si, solved, small }) {
  const list = memoSteps(talk);
  const on = (s) => s.idx < si || (s.idx === si && solved);
  return (
    <div className={'mm-strip' + (small ? ' small' : '')} role="group" aria-label={`쪽지 ${list.filter(on).length}칸 적었어요`}>
      {list.map((s) => <div key={s.idx} className={on(s) ? 'on' : ''}>{on(s) ? <b>{s.memo.text}</b> : <span>{s.memo.slot}</span>}</div>)}
    </div>
  );
}

/** 다 채운 쪽지. 줄을 누르면 그 말을 다시 들려줘요. last: 마지막에 한 말 */
export function MemoCard({ talk, last }) {
  const say = (s) => { unlock(); speakAs(s.line.ja, 0.9, faceFor(talk, 1)); };
  return (
    <div className="card mm-card">
      <h2>{talk.partner}{(talk.partner.charCodeAt(talk.partner.length - 1) - 44032) % 28 ? '이' : '가'} 준 쪽지</h2>
      {memoSteps(talk).map((s) => (
        <button key={s.idx} className="mm-row" onClick={() => say(s)} aria-label={`${s.memo.slot}: ${s.memo.text}, ${s.line.ko} 듣기`}>
          <span>{s.memo.slot}</span>
          <span className="mm-t"><b>{s.memo.text}</b><small>{s.memo.note ? s.memo.note + ' · ' : ''}{s.memo.ko}</small></span>
          <span className="play-dot sm"><Play size={10} /></span>
        </button>
      ))}
      {last && (
        <button className="mm-row mm-last" onClick={() => say(last)} aria-label={`마지막에 한 말 ${last.line.ko}, ${last.line.mean}, 듣기`}>
          <span>끝에</span>
          <span className="mm-t"><b className="ko">{last.line.ko}</b><Ja>{last.line.ja}</Ja><small>{last.line.mean}</small></span>
          <span className="play-dot sm"><Play size={10} /></span>
        </button>
      )}
    </div>
  );
}
