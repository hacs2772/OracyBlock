// 복습 탭 연습장 타일 찾기 (concept 11-112): 선반이 접혀 있으면 하나씩 펼쳐 봐요
export async function rvTile(p, name) {
  const t = () => p.locator('.rv-tile:not(.rv-more)', { hasText: name });
  if (await t().count()) return t().first();
  for (const h of await p.locator('.rv-shelf-h').all()) {
    if ((await h.getAttribute('aria-expanded')) !== 'true') { await h.click(); await p.waitForTimeout(200); }
    if (await t().count()) return t().first();
  }
  return t().first();
}
