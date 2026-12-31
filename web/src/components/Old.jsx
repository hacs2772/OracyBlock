// 옛날 얘기를 들려줄 때 (시안 48 A, concept 11-160): 같은 자리의 옛날 | 지금. 얘기를 알아들으면 옛날 칸이 채워져요 + 대화 끝 "내가 들은 옛날"
import { speak, unlock } from '../lib/speech.js';
import { ART_TONE } from '../content/art.js';
import { OLD_PIC } from '../content/oldpic.js';
import { toneVar } from './Art.jsx';

export function OldPic({ id, side, width }) {
  return (
    <svg className="odt-pic" viewBox="-0.3 -0.3 10.6 7.6" width={width} aria-hidden="true">
      {OLD_PIC[id][side][1].map(([x, y, w, h, c], i) => (typeof x === 'string'
        ? <path key={i} d={x} fill={toneVar(ART_TONE[y])} stroke="var(--art-line, var(--navy))" strokeWidth="0.25" strokeLinejoin="round" />
        : <rect key={i} x={x} y={y} width={w} height={h} rx="0.2" fill={toneVar(ART_TONE[c])} stroke="var(--art-line, var(--navy))" strokeWidth="0.25" />))}
    </svg>
  );
}

/** 지금 듣는 자리: 그 얘기부터 다음 얘기 전까지. 인사 차례(첫마디)면 null */
export const oldNow = (talk, si) => talk.steps.filter((s) => s.old && s.idx - 1 <= si).pop() || null;

/** 대화하는 동안 위에 붙는 두 칸. heard: 옛날 얘기를 알아들었는지 */
export function OldStrip({ talk, si, heard, small }) {
  const s = oldNow(talk, si);
  const id = talk.olds[s.old - 1];
  const p = OLD_PIC[id];
  const know = heard || si >= s.idx;
  const w = small ? 48 : 70;
  return (
    <div className={'odt-strip' + (small ? ' small' : '')} role="group" aria-label={`옛날에는 ${know ? p.was[0] : '아직 몰라요'}, 지금은 ${p.now[0]}`}>
      <span className={'odt-half was' + (know ? ' got' : '')} key={id + (know ? 'g' : '')}>
        <small>옛날</small>
        {know ? <OldPic id={id} side="was" width={w} /> : <i className="odt-q" style={{ width: w }}>?</i>}
        <b>{know ? p.was[0] : ' '}</b>
      </span>
      <span className="odt-half">
        <small>지금</small>
        <OldPic id={id} side="now" width={w} />
        <b>{p.now[0]}</b>
      </span>
    </div>
  );
}

const WORDS = [['むかし', '무까시', '옛날'], ['いま', '이마', '지금'], ['そうなんだ', '소-난다', '그렇구나']];

/** 대화 끝: 들은 옛날 셋. 누르면 그 단어를 들려줘요 */
export function OldTrail({ talk }) {
  return (
    <div className="odt-end">
      <h2>내가 들은 옛날</h2>
      <div className="odt-rows">
        {talk.steps.filter((s) => s.old).map((s) => {
          const w = s.options[0].words[0];
          const id = talk.olds[s.old - 1];
          const said = talk.steps[s.idx - 1].line.mean;
          return (
            <button key={s.idx} onClick={() => { unlock(); speak(w.say, 0.85); }} aria-label={`${w.ko}, ${w.mean}. ${said} 듣기`}>
              <span className="odt-two"><OldPic id={id} side="was" width={52} /><OldPic id={id} side="now" width={52} /></span>
              <span><b>{w.ko}<i>{w.mean}</i></b><small>{said}</small></span>
            </button>
          );
        })}
      </div>
      <div className="jk-words">
        {WORDS.map(([ja, ko, mean]) => (
          <button key={ko} onClick={() => { unlock(); speak(ja, 0.85); }} aria-label={`${ko}, ${mean}, 듣기`}><b>{ko}</b><span>{mean}</span></button>
        ))}
      </div>
    </div>
  );
}
