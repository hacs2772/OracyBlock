// 하루 여행 거리 (시안 33 A, concept 11-144): 아침 · 낮 · 저녁 · 밤 하늘 아래 브릭 작품 넷. 아직 안 한 자리는 흐린 윤곽만
import ArtPic, { artFor } from './Art.jsx';
import { talkById } from '../content/build.js';
import { DAY_SLOTS } from '../lib/daytrip.js';

/** ids: 대화 넷, done: 채운 자리 번호, at: 고른 자리, onPick(n): 누를 수 있게 */
export default function DayStreet({ ids, done, at = -1, onPick }) {
  return (
    <div className="dt-street">
      {ids.map((id, n) => {
        const t = talkById(id);
        const ok = done.includes(n);
        const art = artFor(t);
        const inner = (
          <>
            <i className="dt-sun" aria-hidden="true" />
            <span className="dt-when">{DAY_SLOTS[n][1]}</span>
            <span className="dt-art"><ArtPic art={art} cells={art.pieces.map(() => 'ok')} height="100%" width="100%" label={`${t.place} 그림`} /></span>
          </>
        );
        const cls = `dt-sky ${DAY_SLOTS[n][0]}${ok ? '' : ' yet'}${n === at ? ' at' : ''}`;
        return onPick
          ? <button key={id} className={cls} onClick={() => onPick(n)} aria-pressed={n === at} aria-label={`${DAY_SLOTS[n][1]}, ${t.place}${ok ? ', 만났어요. 대화 다시 보기' : ''}`}>{inner}</button>
          : <div key={id} className={cls}>{inner}</div>;
      })}
    </div>
  );
}
