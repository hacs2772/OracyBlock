// 신칸센 긴 대화의 역 줄 (concept 11-149): 지나온 역은 채우고, 지금 역은 노랑. going이면 다음 역으로 가는 중
import { STATIONS } from '../lib/ride.js';

export default function RideLine({ at, going = false }) {
  return (
    <ol className={'rd-line' + (going ? ' going' : '')} aria-label={`지금 ${STATIONS[at]}역${going ? `에서 ${STATIONS[at + 1]}역으로 가는 중` : ''}`}>
      {STATIONS.map((x, i) => <li key={x} className={i < at ? 'did' : i === at ? 'now' : ''} aria-hidden="true">{x}</li>)}
    </ol>
  );
}
