// 복습 탭 연습장 찾기 (concept 11-112 · 11-124): 오늘은 이거에 있으면 그걸, 아니면 선반 문을 하나씩 열어 한 줄 목록에서 찾아요
export async function rvTile(p, name) {
  const exact = new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$');
  const li = () => p.locator('.rv-li').filter({ has: p.locator('.rv-li-t b', { hasText: exact }) });
  if (await li().count()) return li().first();
  for (const k of ['sound', 'mean', 'num', 'place', 'reply', 'long']) {
    if (await p.locator('.rv-back').count()) { await p.locator('.rv-back').click(); await p.waitForTimeout(200); }
    await p.locator(`.rv-door[data-k="${k}"]`).click(); await p.waitForTimeout(250);
    if (await li().count()) return li().first();
  }
  return li().first();
}
