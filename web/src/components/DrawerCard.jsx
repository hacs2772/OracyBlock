// 내 탑 › 기록 칸 "단어 서랍" (시안 31 C, concept 11-142): 서랍 여섯 막대를 작게. 누르면 /drawer
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { drawers, drawerTotals } from '../lib/drawer.js';
import { DrawerBar } from '../pages/Drawer.jsx';

export default function DrawerCard({ plays }) {
  const nav = useNavigate();
  const st = useStore();
  const [words, setWords] = useState(null);
  useEffect(() => { quiet('/words').then((w) => setWords(w || [])); }, []);
  const list = useMemo(() => (words ? drawers(words, (plays || []).map((p) => p.talkId), { level: st.level || 1, month: new Date().getMonth() + 1 }) : null), [words, plays, st.level]);
  if (!list || !words.length) return null;
  const tot = drawerTotals(list);
  return (
    <button className="card tw-dw" onClick={() => nav('/drawer')} aria-label={`단어 서랍, 모은 단어 ${tot.got + tot.miss}개, 자세히 보기`}>
      <span className="tw-dw-h"><h2>단어 서랍</h2><span className="small muted">모은 단어 {tot.got + tot.miss}{tot.miss ? ` · 놓친 ${tot.miss}` : ''}</span></span>
      <span className="tw-dw-bars">
        {list.map((x) => (
          <span key={x.board}>
            <small>{x.name} {x.heard}/{x.total}</small>
            <DrawerBar cells={x.cells} board={x.board} />
          </span>
        ))}
      </span>
    </button>
  );
}
