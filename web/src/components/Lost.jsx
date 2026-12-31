// 말이 안 떠오를 때 (시안 47 A, concept 11-159): 상대 머릿속 구름 + 알아들은 단서. 찾아 주면 구름에 그림이 떠요 + 대화 끝 "내가 찾아 준 말"
import { speak, unlock } from '../lib/speech.js';
import { ART_TONE } from '../content/art.js';
import { LOST_PIC } from '../content/lostpic.js';
import { toneVar } from './Art.jsx';

export function LostPic({ id, width }) {
  return (
    <svg className="lw-pic" viewBox="-0.3 -0.3 10.6 7.6" width={width} aria-hidden="true">
      {LOST_PIC[id].map(([x, y, w, h, c], i) => (typeof x === 'string'
        ? <path key={i} d={x} fill={toneVar(ART_TONE[y])} stroke="var(--art-line, var(--navy))" strokeWidth="0.3" strokeLinejoin="round" />
        : <rect key={i} x={x} y={y} width={w} height={h} rx="0.3" fill={toneVar(ART_TONE[c])} stroke="var(--art-line, var(--navy))" strokeWidth="0.3" />))}
    </svg>
  );
}

/** 지금 떠올리려는 말의 차례: 그 설명부터 다음 설명 전까지. 인사 차례(첫마디)면 null */
export const lostNow = (talk, si) => talk.steps.filter((s) => s.lost && s.idx - 1 <= si).pop() || null;

/** 대화하는 동안 위에 붙는 구름. clues: 이번에 들은 설명의 단서, heard: 설명을 알아들었는지, found: 단어를 찾았는지 */
export function LostStrip({ talk, si, clues, heard, found, small }) {
  const s = lostNow(talk, si);
  const got = found || si > s.idx;
  const w = s.options[0].words[0];
  const know = heard || si >= s.idx;
  return (
    <div className={'lw-strip' + (small ? ' small' : '')} role="group" aria-label={got ? `${w.ko}, ${w.mean}. 찾았어요` : know ? `단서: ${clues.join(', ')}` : `${talk.partner} 머릿속에 떠오르지 않는 말`}>
      <span className={'lw-cloud' + (got ? ' got' : '')} key={s.lost + (got ? 'g' : '')}>{got ? <LostPic id={talk.lost[s.lost - 1]} width={small ? 44 : 62} /> : '?'}</span>
      <span className="lw-dots" aria-hidden="true"><i /><i /></span>
      {got ? <span className="lw-name"><b>{w.ko}</b><small>{w.mean}</small></span>
        : know ? <span className="lw-clues">{clues.map((c, i) => <b key={c} style={{ animationDelay: i * 0.35 + 's' }}>{c}</b>)}</span>
          : <span className="lw-wait">뭐더라…</span>}
    </div>
  );
}

const WORDS = [['なんだっけ', '난닷께', '뭐더라'], ['あれ', '아레', '그거'], ['そうそう', '소-소-', '맞아 맞아']];

/** 대화 끝: 찾아 준 말 셋. 누르면 그 말을 들려줘요 */
export function LostTrail({ talk }) {
  return (
    <div className="lw-end">
      <h2>내가 찾아 준 말</h2>
      <div className="lw-rows">
        {talk.steps.filter((s) => s.lost).map((s) => {
          const w = s.options[0].words[0];
          const said = talk.steps[s.idx - 1].line.mean;
          return (
            <button key={s.idx} onClick={() => { unlock(); speak(w.say, 0.85); }} aria-label={`${w.ko}, ${w.mean}. ${said} 듣기`}>
              <LostPic id={talk.lost[s.lost - 1]} width={56} />
              <span><b>{w.ko}{w.ko !== w.mean && <i>{w.mean}</i>}</b><small>{said}</small></span>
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
