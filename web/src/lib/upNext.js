// 다음 대화 하나 (홈의 큰 칸 · 대화 끝 "다음 대화" 카드가 같이 써요, concept 11-130)
// 하던 대화 → (여행 날짜가 있으면) 꼭 만날 곳 중 아직 안 한 곳 → 내 레벨에서 아직 안 한 대화 → 비뚤어진 대화
import { nextTalk } from './progress.js';
import { loadResume, resumeIds } from './resume.js';
import { tripState, tripMust } from './trip.js';

export function upNext(level, plays, trip) {
  const base = nextTalk(level, plays, resumeIds());
  const t = tripState(trip);
  if (t && !(base && loadResume(base.id))) {
    // 도시가 여럿이면 오늘(출발 전이면 첫) 도시 칸부터 (concept 11-141)
    const must = tripMust(t, level, plays);
    const m = must.find((x) => !x.done && x.area && x.area === t.area) || must.find((x) => !x.done);
    if (m) return m.talk;
  }
  return base;
}
