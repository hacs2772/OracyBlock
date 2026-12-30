// 돌아보기 그림 한 장 (시안 44 C, concept 11-156): 세로 사진 360×640 (3배로 저장). 이름은 넣지 않아요
import { useRef, useState } from 'react';
import { recapSpan, recapTone } from '../lib/recap.js';
import { saveFile, toPng } from './ShareCard.jsx';
import { LogoMark, Sheet, toast } from './ui.jsx';

/** 막대 하나 (화면과 그림이 같이 써요) */
export const RecapBar = ({ h, tone }) => <>{Array.from({ length: h }, (_, i) => <i key={i} style={{ background: tone }} />)}<i className="p" /></>;

function Poster({ r, name }) {
  const word = r.first || r.cols.reduce((a, c) => (c.wordN > (a?.wordN || 0) ? c : a), null)?.word;
  return (
    <div className="rc-post">
      <b className="rc-post-h">{name}<br />{r.floors}층</b>
      <p>옆자리 사람 {r.people}명을 만났어요.{word && <><br />{r.first ? '처음 알아들은 말은' : '자주 들은 말은'} &quot;{word.ko}&quot;</>}</p>
      <div className="rc-post-c" style={{ gridTemplateColumns: `repeat(${r.cols.length}, minmax(0, 1fr))` }}>
        {r.cols.map((c, i) => <div key={c.key}><RecapBar h={c.h} tone={recapTone(c, i)} /></div>)}
      </div>
      <div className="rc-post-f"><LogoMark size={22} /><b>OracyBlock</b><span>{recapSpan(r)}</span></div>
    </div>
  );
}

export default function RecapSheet({ r, name, onClose }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const run = async (how) => {
    if (busy) return;
    setBusy(true);
    try {
      const file = await toPng(ref.current.firstChild, `oracyblock-${r.id}.png`, 640);
      if (how === 'share' && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${name} 일본어로 옆자리 사람 ${r.people}명을 만나 ${r.floors}층을 쌓았어요!\noracyblock.com` }).catch((e) => { if (e?.name !== 'AbortError') throw e; });
      } else {
        saveFile(file);
        if (how === 'share') toast('이 브라우저는 바로 보내기가 안 돼서 사진으로 저장했어요');
      }
    } catch {
      toast('사진을 만들지 못했어요. 다시 눌러 주세요');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet title="그림 한 장으로" onClose={onClose} labelId="rc-sheet">
      <div className="rc-prev"><div ref={ref}><Poster r={r} name={name} /></div></div>
      <div className="rc-two">
        <button className="ob-btn" disabled={busy} onClick={() => run('save')}><span className="t">사진 저장</span></button>
        <button className="ob-btn coral" disabled={busy} onClick={() => run('share')}><span className="t">{busy ? '만드는 중…' : '보내기'}</span></button>
      </div>
    </Sheet>
  );
}
