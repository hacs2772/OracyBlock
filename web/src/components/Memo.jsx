// 추천해 줄 때 대화의 쪽지 (시안 42 A, concept 11-153): 무엇 · 어디 · 언제. 알아들을 때마다 한 칸씩 적혀요. 대화 위 · 대화 끝 · 만난 사람이 같이 써요
// 차례로 알려 줄 때 대화(시안 43 A, concept 11-155)도 같은 칸을 써요: 먼저 · 그다음 · 마지막 + 하라는 대로 바뀌는 작은 그림
import { speak, speakAs, unlock } from '../lib/speech.js';
import { HOW_PIC } from '../content/howpic.js';
import { ART_TONE } from '../content/art.js';
import { faceFor } from './Face.jsx';
import { toneVar } from './Art.jsx';
import { Ja, Play } from './ui.jsx';

export const memoSteps = (talk) => talk.steps.filter((s) => s.memo);

/** 하라는 대로 바뀌는 작은 브릭 그림. at: 0 처음 ~ 3 다 했을 때 */
export function HowPic({ id, at, width = 60 }) {
  const list = HOW_PIC[id]?.[at] || [];
  return (
    <svg className="hw-pic" viewBox="-0.3 -0.3 10.6 7.6" width={width} aria-hidden="true" key={at}>
      {list.map(([x, y, w, h, c], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="0.3" fill={toneVar(ART_TONE[c])} stroke="var(--art-line, var(--navy))" strokeWidth="0.3" />)}
    </svg>
  );
}

/** 대화하는 동안 위에 붙는 세 칸. si: 지금 차례, solved: 이 차례를 알아들었는지 */
export function MemoStrip({ talk, si, solved, small }) {
  const list = memoSteps(talk);
  const on = (s) => s.idx < si || (s.idx === si && solved);
  const n = list.filter(on).length;
  return (
    <div className={'mm-strip' + (small ? ' small' : '') + (talk.how ? ' how' : '')} role="group" aria-label={talk.how ? `차례 ${n}가지 알아들었어요` : `쪽지 ${n}칸 적었어요`}>
      {talk.how && <HowPic id={talk.id} at={n} width={small ? 46 : 58} />}
      {list.map((s) => <div key={s.idx} className={on(s) ? 'on' : ''}>{on(s) ? <b>{s.memo.text}</b> : <span>{s.memo.slot}</span>}</div>)}
    </div>
  );
}

/** 차례를 알리는 말 셋: 끝에 다시 들어 봐요 */
const ORDER = [['まず', '마즈', '먼저'], ['つぎ', '쯔기', '다음'], ['さいご', '사이고', '마지막']];

/** 다 채운 쪽지. 줄을 누르면 그 말을 다시 들려줘요. last: 마지막에 한 말 */
export function MemoCard({ talk, last }) {
  const say = (s) => { unlock(); speakAs(s.line.ja, 0.9, faceFor(talk, 1)); };
  const josa = (talk.partner.charCodeAt(talk.partner.length - 1) - 44032) % 28 ? '이' : '가';
  return (
    <div className="card mm-card">
      <h2>{talk.partner}{josa} {talk.how ? '알려 준 차례' : '준 쪽지'}</h2>
      {memoSteps(talk).map((s, i) => (
        <button key={s.idx} className={'mm-row' + (talk.how ? ' how' : '')} onClick={() => say(s)} aria-label={`${s.memo.slot}: ${s.memo.text}, ${s.line.ko} 듣기`}>
          {talk.how ? <HowPic id={talk.id} at={i + 1} width={48} /> : <span>{s.memo.slot}</span>}
          <span className="mm-t"><b>{s.memo.text}</b><small>{talk.how ? s.memo.slot + ' · ' : ''}{!talk.how && s.memo.note ? s.memo.note + ' · ' : ''}{s.memo.ko}{talk.how && s.memo.note ? ' · ' + s.memo.note : ''}</small></span>
          <span className="play-dot sm"><Play size={10} /></span>
        </button>
      ))}
      {talk.how && (
        <div className="hw-order" role="group" aria-label="차례를 알리는 말">
          {ORDER.map(([ja, ko, mean]) => <button key={ko} onClick={() => { unlock(); speak(ja, 0.85); }} aria-label={`${ko}, ${mean}, 들어 보기`}><b>{ko}</b><small>{mean}</small></button>)}
        </div>
      )}
      {last && !talk.how && (
        <button className="mm-row mm-last" onClick={() => say(last)} aria-label={`마지막에 한 말 ${last.line.ko}, ${last.line.mean}, 듣기`}>
          <span>끝에</span>
          <span className="mm-t"><b className="ko">{last.line.ko}</b><Ja>{last.line.ja}</Ja><small>{last.line.mean}</small></span>
          <span className="play-dot sm"><Play size={10} /></span>
        </button>
      )}
    </div>
  );
}
