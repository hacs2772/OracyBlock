// 내 탑 › 기록 칸 "돌아보기" (concept 11-156): 지난 해와 달을 언제든 다시 봐요
import { Link } from 'react-router-dom';
import { localDay } from '../lib/day.js';
import { recapList, recapName } from '../lib/recap.js';

export default function RecapCard({ days }) {
  const { years, months } = recapList(days);
  if (!years.length) return null;
  const today = localDay();
  return (
    <div className="card rc-card">
      <h2>돌아보기</h2>
      <div className="rc-pills">
        {[...years, ...months].map((id) => <Link key={id} className={'pill' + (id.length === 4 ? ' y' : '')} to={'/recap?of=' + id}>{recapName(id, today)}</Link>)}
      </div>
    </div>
  );
}
