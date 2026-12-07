// 출발 전 한 판 카드 (concept 11-104): 홈(출발 3일 전부터) · 섞어서 한 판 첫 화면
import { MIX_KINDS, MIX_EACH, mixKinds } from '../lib/mix.js';

/** 홈 · 연습장에서 쓰는 카드: 무엇이 섞이는지 + 시작 버튼 */
export default function MixCard({ saved, onStart, last }) {
  return (
    <div className="card mx-card">
      <h2 style={{ fontSize: 21 }}>출발 전 한 판</h2>
      <p className="small muted" style={{ margin: 0 }}>지금까지 한 연습을 섞어서 10문제 · 3분쯤{last ? ` · 지난번 ${last.ok}/${last.total}` : ''}</p>
      <div className="mx-chips">
        {mixKinds(saved).map((k) => <span key={k}>{MIX_KINDS[k].name} {MIX_EACH}</span>)}
      </div>
      <button className="ob-btn coral" onClick={onStart}><span className="t">섞어서 시작</span></button>
    </div>
  );
}
