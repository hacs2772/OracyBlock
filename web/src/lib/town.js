// 학습 판 = 동네 한 장 (시안 39 C, concept 11-150): 장소 묶음 여섯이 건물 여섯. 그 묶음의 대화를 끝낼수록 건물이 지어져요.
// 정해진 길은 없어요: 어느 건물이든 먼저 들어가요. 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { PLACE_BOARDS, boardOf } from './place.js';

/** 묶음 → 건물 그림 (content/art.js BUILDS) */
export const TOWN_ART = { ride: 'bullet', food: 'noren', shop: 'house', stay: 'ryokan', sights: 'torii', nature: 'tree' };

/** 건물이 지어진 만큼: 하나라도 끝냈으면 한 조각은 서고, 다 끝내야 마지막 조각이 올라가요 */
export function townCells(pieces, done, total) {
  const n = total > 0 && done >= total ? pieces : done > 0 ? Math.min(pieces - 1, Math.max(1, Math.floor((pieces * done) / total))) : 0;
  return Array.from({ length: pieces }, (_, i) => (i < n ? 'ok' : 'todo'));
}

/** 이 레벨의 동네: 건물마다 대화 수 · 끝낸 수. 이 레벨에 대화가 없는 묶음은 빈 땅으로 안 보여요 */
export function townOf(talks, doneIds) {
  const did = new Set(doneIds);
  return PLACE_BOARDS.map(([key, name]) => {
    const list = talks.filter((t) => boardOf(t.id) === key);
    return { key, name, art: TOWN_ART[key], total: list.length, done: list.filter((t) => did.has(t.id)).length };
  }).filter((b) => b.total > 0);
}

/** 건물 안 목록 차례: 하던 대화 → 다음 차례 → 안 한 곳 → 끝낸 곳 */
export function townOrder(talks, doneIds, resumeIds = [], nextId = null) {
  const did = new Set(doneIds);
  const open = new Set(resumeIds);
  const rank = (t) => (open.has(t.id) ? 0 : t.id === nextId && !did.has(t.id) ? 1 : did.has(t.id) ? 3 : 2);
  return talks.map((t, i) => ({ t, i, r: rank(t) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.t);
}
