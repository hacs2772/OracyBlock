// 내 탑 알림 한 줄 (시안 13): 오늘 밤까지 공부하지 않으면 금이 가거나 떨어질 때 미리 알려 줘요
// 홈 · 내 탑 맨 위 상태 줄에 써요. 빨간색은 정말 떨어지기 직전에만
import { speedOf, tonight } from '../lib/speed.js';
import { buildTower } from '../lib/tower.js';

/** null | { kind: 'rest' | 'shield' | 'crack' | 'fall', n, shields, text } */
export function towerWarn(tower, speed) {
  if (!tower) return null;
  const t = buildTower(tower.bricks, tower.activeDays, tower.todayDate, speed, tower.guardDays);
  const w = t.capped ? null : tonight(t.rest, speedOf(speed), t.stack.length);
  if (!w) return null;
  // 오늘을 쉬어가기권으로 골랐거나, 방어권이 있으면 금은 막혀요 (상점·미션)
  if ((tower.guardDays || []).some((g) => g.day === tower.todayDate)) return { kind: 'rest', text: '오늘은 쉬어 가는 날이라 탑이 그대로예요' };
  if (w.kind !== 'fall' && tower.shields > 0) return { kind: 'shield', shields: tower.shields, text: `오늘 밤 금은 방어권이 막아 줘요 (남은 ${tower.shields}개)` };
  if (w.kind === 'fall') return { kind: 'fall', n: w.n, text: `오늘 밤 ${w.n}층이 떨어져요. 하나만 하면 지켜요` };
  return { kind: 'crack', text: '밤까지 하나만 하면 탑을 지켜요' };
}
