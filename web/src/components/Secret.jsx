// 비밀 얘기를 들을 때 (시안 50 A, concept 11-162): 위에 "들은 비밀" 한 줄 + 대화 끝 "내가 지킨 비밀"과 모른 척하는 말
import { speak, speakAs, unlock } from '../lib/speech.js';
import { faceFor } from './Face.jsx';

const secrets = (talk) => talk.steps.filter((s) => s.hush);

/** 대화하는 동안 위에 붙는 한 줄. heard: 지금 차례의 비밀을 알아들었는지 */
export function SecStrip({ talk, si, heard }) {
  const rows = secrets(talk);
  const got = rows.filter((s) => s.idx < si || (s.idx === si && heard));
  return (
    <div className="sct-strip" role="group" aria-label={`들은 비밀 ${got.length}개`}>
      <small>들은 비밀</small>
      {rows.map((s) => (got.includes(s) ? <b key={s.idx}>{s.keys[0].ko}</b> : <i key={s.idx} aria-hidden="true" />))}
    </div>
  );
}

/** 비밀 둘: 단어 크게 + 무슨 얘기였는지. 누르면 그 사람 목소리로 */
export function SecRows({ talk }) {
  return (
    <div className="sct-rows">
      {secrets(talk).map((s) => (
        <button key={s.idx} onClick={() => { unlock(); speakAs(s.line.ja, 0.9, faceFor(talk)); }} aria-label={`${s.keys[0].ko}, ${s.keys[0].mean}. ${s.line.mean} 듣기`}>
          <b>{s.keys[0].ko}<i>{s.keys[0].mean}</i></b><small>{s.line.mean}</small>
        </button>
      ))}
    </div>
  );
}

/** 대화 끝: 지킨 비밀 둘 + 모른 척하는 말 둘 (내가 고른 말은 노랑) */
export function SecTrail({ talk, answers }) {
  const k = talk.steps.find((s) => s.keep);
  const mine = answers[k.idx];
  return (
    <div className="sct-end">
      <h2>{mine ? '내가 지킨 비밀' : '둘만 아는 얘기'}</h2>
      <SecRows talk={talk} />
      <h2>모른 척할 때</h2>
      <div className="sct-keep">
        {k.options.map((o) => (
          <button key={o.natural.ko} className={o.natural.ko === mine ? 'on' : ''} onClick={() => { unlock(); speak(o.natural.ja, 0.9); }} aria-label={`${o.natural.ko}, ${o.natural.mean}${o.natural.ko === mine ? ', 내가 고른 말' : ''}, 듣기`}>
            <b>{o.natural.ko}</b><span>{o.natural.mean}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
