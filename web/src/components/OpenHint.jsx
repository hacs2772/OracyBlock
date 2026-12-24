// 아직 안 열린 칸 (concept 11-152): 점선 카드. 누르면 지금 다 여는 창
import { useState } from 'react';
import { store } from '../lib/store.js';
import { OPEN_ALL, OPEN_SOME } from '../lib/openup.js';
import { Sheet } from './ui.jsx';

/** name 무엇이, what 열리면 보이는 것, stage 몇 칸에서 열리는지, count 지금까지 끝낸 대화 */
export default function OpenHint({ name, what, stage = 1, count }) {
  const [open, setOpen] = useState(false);
  const need = stage === 1 ? OPEN_SOME : OPEN_ALL;
  return (
    <>
      <button className="op-hint" onClick={() => setOpen(true)}>
        <b>{name}</b>
        <span>대화를 {need}개 끝내면 {what}</span>
        <i aria-label={`${need}개 중 ${Math.min(count, need)}개 했어요`}>{Math.min(count, need)}/{need}</i>
      </button>
      {open && <OpenAllSheet onClose={() => setOpen(false)} />}
    </>
  );
}

/** 모두 열기 창 (점선 카드 · 내 정보가 같이 써요) */
export function OpenAllSheet({ onClose }) {
  return (
    <Sheet title="지금 모두 열까요?" onClose={onClose} labelId="op-all-t">
      <p className="small" style={{ margin: '6px 0 12px' }}>대화를 {OPEN_SOME}개, {OPEN_ALL}개 끝낼 때마다 저절로 열려요. 지금 다 보고 싶으면 한 번에 열 수도 있어요.</p>
      <button className="ob-btn coral wide" onClick={() => { store.setSettings({ openAll: true }); onClose(); }}><span className="t">모두 열기</span></button>
      <button className="ob-btn wide" style={{ marginTop: 10 }} onClick={onClose}><span className="t">하나씩 열래요</span></button>
    </Sheet>
  );
}
