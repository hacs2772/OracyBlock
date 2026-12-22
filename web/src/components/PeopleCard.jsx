// 내 탑 › 기록 칸 "만난 사람" (시안 32 A, concept 11-143): 얼굴 몇 명과 사람 수. 누르면 /people
import { useNavigate } from 'react-router-dom';
import { metPeople } from '../lib/people.js';
import Face, { FACE_OF } from './Face.jsx';

export default function PeopleCard({ plays }) {
  const nav = useNavigate();
  const list = metPeople(plays, new Date().toLocaleDateString('sv-SE'));
  if (!list.length) return null;
  const due = list.filter((p) => p.due).length;
  return (
    <button className="card tw-pp" onClick={() => nav('/people')} aria-label={`만난 사람 ${list.length}명, 자세히 보기`}>
      <span className="tw-dw-h"><h2>만난 사람</h2><span className="small muted">{list.length}명{due ? ` · 오늘 다시 ${due}` : ''}</span></span>
      <span className="tw-pp-f">{list.slice(0, 5).map((p) => <Face key={p.key} kind={FACE_OF[p.talk.id]} size={40} />)}</span>
      <span className="small tw-pp-s">{list[0].talk.partner}: {list[0].said}</span>
    </button>
  );
}
