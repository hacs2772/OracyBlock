// 오늘 10분 (concept 11-140): 순서 한 줄 (대화 › 놓친 단어 4 › 숫자 귀) + 다음 칸 카드
// 지난 칸은 줄 긋고, 지금 칸은 노랑. 다음 칸 카드는 맞히면 저절로 다음과 같은 설정으로 조금 뒤 넘어가요 (누르면 멈춤)
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseLine, nextLabel, stepPath } from '../lib/today10.js';
import { useStore } from '../lib/store.js';
import { unlock } from '../lib/speech.js';

/** 다음 칸으로 저절로 넘어가기까지 (ms) */
export const T10_WAIT = 3500;

export default function CourseLine({ c, cls = '' }) {
  const line = courseLine(c, '대화');
  return (
    <p className={'t10-line ' + cls} aria-label={'오늘 10분 순서: ' + line.map((x) => x.label + (x.state === 'done' ? ' 끝' : x.state === 'now' ? ' 지금' : '')).join(', ')}>
      {line.map((x, i) => (
        <span key={x.k} className="t10-line-i" aria-hidden="true">
          {i > 0 && <em>›</em>}
          <span className={'t10-step ' + x.state}>{x.label}</span>
        </span>
      ))}
    </p>
  );
}

/** 다음 칸 카드 + 버튼 + "여기서 그만하기". extra = 큰 버튼 왼쪽에 둘 버튼 (대화 끝 고치기), line = 순서 줄 (대화 끝은 한 화면이라 뺌) */
export function CourseNext({ c, words = [], extra = null, line = true }) {
  const st = useStore();
  const nav = useNavigate();
  const auto = st.settings.autoNext !== false;
  const [stop, setStop] = useState(false);
  const went = useRef(false);
  const go = () => { if (went.current) return; went.current = true; unlock(); nav(stepPath(c)); };
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    if (!auto || stop) return undefined;
    const tm = setTimeout(() => goRef.current(), T10_WAIT);
    return () => clearTimeout(tm);
  }, [auto, stop, c.step]);
  const label = nextLabel(c);
  return (
    <>
      {line && <CourseLine c={c} cls="t10-line-c" />}
      <button className="t10-next" onClick={() => setStop(!stop)} aria-label={`다음은 ${label}. ${auto ? (stop ? '멈췄어요. 다시 누르면 이어서' : '눌러서 멈추기') : ''}`}>
        <b>다음은 {label}</b>
        {words.length > 0 && c.step === 'words' && <span className="t10-next-w">{words.join(' · ')}</span>}
        {auto && (
          <span className="t10-run">
            <span className={'t10-bar' + (stop ? '' : ' run')} style={{ '--t10-ms': T10_WAIT + 'ms' }}><i /></span>
            <span className="t10-next-s">{stop ? '멈춤 · 누르면 이어서' : '누르면 멈춤'}</span>
          </span>
        )}
      </button>
      <div className={'tk-end-btns' + (extra ? '' : ' one')}>
        {extra}
        <button className="ob-btn coral t10-go" onClick={go}><span className="t">{c.step === 'words' ? '놓친 단어 듣기' : c.step === 'drill' ? `${label} 하기` : '결과 보기'}</span></button>
      </div>
      <button className="link-btn tk-nx-home" onClick={() => { went.current = true; nav('/'); }}>여기서 그만하기</button>
    </>
  );
}
