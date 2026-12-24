// 처음 며칠은 화면을 조금씩 열기 (시안 41 C, concept 11-152)
//  0칸 처음 온 날 (대화 0~2개): 할 것 하나만 · 1칸 (대화 3개): 동네 · 오늘 연습 하나 · 상점 · 2칸 (대화 10개): 모두
// 전부터 쓰던 사람, 여행이 2주 안인 사람, 내 정보에서 [모두 열기]를 누른 사람은 처음부터 모두 보여요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { boardOf } from './place.js';
import { talkTopic } from './topics.js';

export const OPEN_SOME = 3;
export const OPEN_ALL = 10;
export const OPEN_TRIP_DAYS = 14;

/** 왜 다 열렸는지 'all'(눌러서) | 'before'(전부터 쓰던 사람) | 'trip'(여행 코앞) | null */
export function openWhy({ all, before, trip }) {
  if (all) return 'all';
  if (before) return 'before';
  return trip && trip.days <= OPEN_TRIP_DAYS ? 'trip' : null;
}
/** 몇 칸까지 열렸는지 0 | 1 | 2 */
export function openStage(count, why) {
  if (why || count >= OPEN_ALL) return 2;
  return count >= OPEN_SOME ? 1 : 0;
}
/** 전부터 쓰던 사람: 예전에는 탭에 처음 들어갈 때 안내 창을 닫으면 여기에 적혔어요. 이제는 새로 적지 않아요 */
export const usedBefore = (seenHelp) => Object.values(seenHelp || {}).some(Boolean);

/** 홈에 "열렸어요" 한 줄을 보일지: 대화를 끝내서 열린 칸이고, 아직 안 본 칸이면 그 칸 번호 */
export const openNews = (stage, why, seen) => (!why && stage > (seen || 0) ? stage : 0);

/** 처음 온 날 학습 탭에 보일 대화 셋: 다음 대화 먼저, 나머지는 다른 건물 · 다른 얘깃거리로. plain(t): 표시 없는 보통 대화인지 */
export function firstTalks(talks, doneIds, nextId, plain = () => true) {
  const left = talks.filter((t) => !doneIds.includes(t.id));
  const next = left.find((t) => t.id === nextId);
  const out = next ? [next] : [];
  const about = (t) => talkTopic(t.id)?.key || '';
  const add = (ok) => {
    for (const t of left) {
      if (out.length >= 3) return;
      if (!out.includes(t) && ok(t)) out.push(t);
    }
  };
  add((t) => plain(t) && about(t) && out.every((o) => boardOf(o.id) !== boardOf(t.id) && about(o) !== about(t)));
  add((t) => plain(t) && out.every((o) => boardOf(o.id) !== boardOf(t.id)));
  add(() => true);
  return out;
}

/** 상점 · 미션에서 보일 것. 다 해서 받을 수 있는 미션은 언제나 보여요 */
const LATER = ['drill', 'numbers', 'meet', 'fix', 'nobounce'];
export function openMissions(missions, stage) {
  if (stage >= 2) return missions;
  const ready = (m) => !m.claimed && m.n >= m.target;
  const second = stage ? missions.find((m) => m.kind === 'day' && m.id !== 'talk' && !LATER.includes(m.id)) : null;
  return missions.filter((m) => ready(m) || m.id === 'talk' || m === second);
}
