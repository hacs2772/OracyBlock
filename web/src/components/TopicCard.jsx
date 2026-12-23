// 내 탑 › 기록 칸 "내가 해 본 얘기" (시안 38 A, concept 11-149): 얘깃거리마다 만난 사람 수. 누르면 그 얘깃거리로
import { useNavigate } from 'react-router-dom';
import { topicCounts } from '../lib/topics.js';

export default function TopicCard({ plays }) {
  const nav = useNavigate();
  const list = topicCounts(plays);
  if (!list.some((x) => x.n)) return null;
  const none = list.filter((x) => !x.n);
  return (
    <div className="card tw-tp">
      <span className="tw-dw-h"><h2>내가 해 본 얘기</h2><span className="small muted">{list.length - none.length}/{list.length}</span></span>
      <div className="tw-tp-g">
        {list.map(({ topic, n }) => (
          <button key={topic.key} className={n ? '' : 'none'} onClick={() => nav('/topic/' + topic.key)}><b>{topic.name}</b><span>{`${n}명`}</span></button>
        ))}
      </div>
      <p className="small muted">{none.length ? `옆자리에서 ${none[0].topic.name}가 나오면 아직 낯설 수 있어요` : '여덟 가지 얘기를 다 해 봤어요'}</p>
    </div>
  );
}
