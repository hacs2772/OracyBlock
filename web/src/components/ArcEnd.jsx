// 사흘 동안 같은 사람 (concept 11-117): 대화 끝 카드 · 홈 줄의 사흘 칸
import ArtPic, { artFor } from './Art.jsx';
import Face, { FACE_OF } from './Face.jsx';
import { artCells } from '../content/art.js';
import { arcOf, ARC_DAYS, DAY_NAME } from '../lib/arcs.js';
import { latestByTalk, parseBricks } from '../lib/progress.js';

/** 사흘 칸 세 개: 끝낸 날만큼 채워요 */
export function ArcDays({ n }) {
  return (
    <span className="ar-days" role="img" aria-label={`사흘 중 ${n}일 끝냄`}>
      {[0, 1, 2].map((i) => <i key={i} className={i < n ? 'on' : ''} />)}
    </span>
  );
}

/** 대화 끝: 첫날 · 둘째 날이면 "내일 열려요", 셋째 날이면 사흘 작품을 나란히. plays = 서버 /progress (못 받았으면 null) */
export default function ArcEnd({ talk, plays, cells }) {
  const a = arcOf(talk.id);
  if (!a) return null;
  if (a.day < ARC_DAYS) {
    return (
      <div className="card ar-end">
        <Face kind={FACE_OF[talk.id]} size={44} />
        <div style={{ minWidth: 0 }}>
          <b>내일 {DAY_NAME[a.day + 1]}이 열려요</b>
          <ArcDays n={a.day} />
          <p className="small muted" style={{ marginTop: 2 }}>{talk.partner}, 내일 또 만나요. 오늘 들은 말을 다시 꺼낼지도 몰라요.</p>
        </div>
      </div>
    );
  }
  const latest = latestByTalk(plays || []);
  return (
    <div className="card ar-end3">
      <b>{talk.partner}와 보낸 사흘</b>
      <span className="small muted">사흘 이야기를 다 만들었어요. 작품 세 개가 모였어요</span>
      <div className="ar-trio">
        {a.talks.map((t) => {
          const p = latest.get(t.id);
          const c = t.id === talk.id ? cells : artCells(t, p ? parseBricks(p.bricks) : []).cells;
          return (
            <span key={t.id} className="ar-trio-c">
              <span className="ar-trio-art"><ArtPic art={artFor(t)} cells={c} height="100%" width="100%" label={`${DAY_NAME[t.day]} 작품`} /></span>
              <span className="small">{DAY_NAME[t.day]}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
