// 골라 달라고 할 때 (시안 46 A, concept 11-158): 상대가 든 두 물건 그림 + 대화 끝 "내가 골라 준 것"
import { speak, speakAs, unlock } from '../lib/speech.js';
import { ART_TONE } from '../content/art.js';
import { PICK_PIC, PICK_WEAR } from '../content/pickpic.js';
import Face, { FACE_OF } from './Face.jsx';
import { toneVar } from './Art.jsx';

function PickPic({ go, width }) {
  return (
    <svg className="pk-pic" viewBox="-0.3 -0.3 10.6 7.6" width={width} aria-hidden="true">
      {PICK_PIC[go].map(([x, y, w, h, c], i) => typeof x === 'string' ? <path key={i} d={x} fill={y === 'w' ? 'none' : toneVar(ART_TONE[y])} stroke={y === 'w' ? 'var(--pic-white, #fff)' : 'var(--art-line, var(--navy))'} strokeWidth={y === 'w' ? 0.6 : 0.3} strokeLinejoin="round" /> : <rect key={i} x={x} y={y} width={w} height={h} rx="0.3" fill={toneVar(ART_TONE[c])} stroke="var(--art-line, var(--navy))" strokeWidth="0.3" />)}
    </svg>
  );
}

/** 지금 묻는 것: 고르는 차례의 바로 앞 상대 말부터 다음 물음 전까지 */
export const pickNow = (talk, si) => talk.steps.filter((s) => s.pick && s.idx - 1 <= si).length;

/** 대화하는 동안 위에 붙는 두 물건. got: 고른 go, named: 물음을 알아들었으면 이름도 */
export function PickStrip({ talk, si, got, named, small }) {
  const pair = talk.picks[pickNow(talk, si) - 1];
  const done = pair.find((x) => got.includes(x.go));
  return (
    <div className={'pk-strip' + (small ? ' small' : '')} role="group" aria-label={done ? `${done.name}, 내가 골라 준 것` : named ? pair.map((x) => x.name).join(', ') : `${talk.partner} 앞에 놓인 두 가지`}>
      {pair.map((x) => (
        <div key={x.go} className={done ? (done === x ? 'on' : 'off') : ''}>
          {done === x && PICK_WEAR.includes(x.go)
            ? <span className="pk-wear"><Face kind={FACE_OF[talk.id]} size={small ? 40 : 52} /><PickPic go={x.go} width={small ? 27 : 35} /></span>
            : <PickPic go={x.go} width={small ? 46 : 62} />}
          {(named || done) && <b>{x.name}</b>}
        </div>
      ))}
    </div>
  );
}

const WORDS = [['どっち', '돗찌', '어느 쪽'], ['似合う', '니아우', '어울려'], ['これ', '코레', '이거']];

/** 대화 끝: 골라 준 것 셋 + 왜 골랐는지 (마지막 것은 상대가 정한 말) */
export function PickTrail({ talk, answers, tags }) {
  const rows = talk.steps.filter((s) => s.pick).map((s) => {
    const pair = talk.picks[s.pick - 1];
    const go = pair.find((x) => tags.includes(x.go)) || pair[0];
    const why = talk.steps.find((x) => x.why && x.when === go.go);
    const said = why && why.options.find((o) => o.natural.ko === answers[why.idx]);
    const end = !why && s.options.find((o) => o.go === go.go).react;
    return { s, go, no: pair.find((x) => x !== go), line: said ? said.natural : end || null, them: !!end };
  });
  return (
    <div className="pk-end">
      <h2>내가 골라 준 것</h2>
      <div className="pk-rows">
        {rows.map(({ s, go, no, line, them }) => (
          <button key={s.idx} disabled={!line} onClick={() => { unlock(); if (them) speakAs(line.ja, 0.9, FACE_OF[talk.id]); else speak(line.ja, 0.9); }} aria-label={`${go.name}, ${no.name} 말고.${line ? ` ${them ? talk.partner : '나'}: ${line.ko}, ${line.mean}. 다시 듣기` : ''}`}>
            <PickPic go={go.go} width={46} />
            <span><b>{go.name}</b><small>{no.name} 말고</small></span>
            {line && <span className={them ? 'them' : 'me'}><b>{line.ko}</b><small>{line.mean}</small></span>}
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
