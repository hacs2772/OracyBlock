// 여행 날짜 추천 (concept 11-87)
//  - 내 정보 "여행 날짜 넣기" → 창에서 날짜(12일 뒤) · 오사카 → 저장 → 홈 상태 줄 "여행까지 12일" → 누르면 꼭 만날 곳 6곳 · 다음 대화가 "여행에서 꼭"
//  - 꼭 만날 곳을 누르면 대화 방식 창 → 대화 화면
//  - 내일 출발이면 "내일" + 써먹을 말 링크, 내 정보에서 지우면 카드가 사라져요
//  - SE(320)에서 옆으로 넘치지 않아요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/trip.mjs
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (cond, msg) => { if (!cond) fail.push(msg); };
const pad = (n) => String(n).padStart(2, '0');
const dayAfter = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript(() => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'trip-' + Date.now(), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true } }));
});
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const over = async (where) => {
  const x = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(x <= 0, `${where}: 옆으로 ${x}px 넘쳐요`);
};

const statB = async () => (await p.locator('.hm-stat b').innerText().catch(() => '')).trim();
await p.goto(BASE + '/'); await p.waitForTimeout(1500);
ok(/^오늘 탑/.test(await statB()), '날짜가 없는데 상태 줄이 오늘 탑이 아니에요');
ok(await p.locator('.hm-trip-add').count() === 0, '홈에 여행 날짜 넣기 줄이 남아 있어요 (내 정보로 옮김)');
await p.goto(BASE + '/me'); await p.waitForTimeout(1000);
await p.locator('.set-row', { hasText: '여행 날짜' }).getByRole('button', { name: '넣기' }).click(); await p.waitForTimeout(300);
const sheet = p.getByRole('dialog', { name: '여행 날짜' });
ok(await sheet.count() === 1, '여행 날짜 창이 안 떠요');
await over('여행 날짜 창');
ok(await sheet.getByRole('button', { name: '저장' }).isDisabled(), '날짜 없이 저장할 수 있어요');
await sheet.locator('#trip-date').fill(dayAfter(12));
await sheet.getByRole('button', { name: '오사카' }).click();
await sheet.getByRole('button', { name: '저장' }).click(); await p.waitForTimeout(500);
await p.goto(BASE + '/'); await p.waitForTimeout(1500);
ok((await statB()) === '여행까지 12일', '상태 줄에 "여행까지 12일"이 아니에요: ' + (await statB()));
ok((await p.locator('.hm-stat span').innerText()).includes('꼭 만날 곳 0/6'), '상태 줄에 꼭 만날 곳 0/6이 없어요');
ok((await p.locator('.hm-next .small.muted').first().innerText()).includes('여행에서 꼭'), '다음 대화가 여행에서 꼭 만날 곳이 아니에요');
await over('여행 날짜가 있는 홈');
await p.locator('.hm-stat').click(); await p.waitForTimeout(400);
const must = p.getByRole('dialog', { name: '오사카 여행에서 꼭 만날 곳' });
ok(await must.count() === 1, '상태 줄을 눌렀는데 꼭 만날 곳 창이 안 떠요');
ok(await must.locator('.hm-must-c').count() === 6, '꼭 만날 곳이 6곳이 아니에요');
ok((await must.locator('.hm-must-c').first().locator('.hm-must-s').innerText()).includes('아직'), '처음인데 "아직"이 아니에요');
await over('꼭 만날 곳 창');

await must.locator('.hm-must-c').nth(1).click(); await p.waitForTimeout(500);
const mode = p.getByRole('dialog', { name: '어떻게 할까요?' });
ok(await mode.count() === 1, '꼭 만날 곳을 눌렀는데 방식 창이 안 떠요');
if (await mode.count()) {
  await mode.locator('.msk-card').first().click(); await p.waitForTimeout(1000);
  ok(/\/talk\//.test(p.url()), '꼭 만날 곳에서 대화로 안 가요');
}

// 내일 출발
await p.evaluate((d) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); s.trip = { date: d, area: '' }; localStorage.setItem('oracy.v1', JSON.stringify(s)); }, dayAfter(1));
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
ok((await statB()) === '내일 출발', '내일 출발인데 상태 줄이 "내일 출발"이 아니에요');
await p.locator('.hm-stat').click(); await p.waitForTimeout(400);
ok(await p.getByRole('dialog').locator('a[href="/phrases"]').count() === 1, '출발 전날 써먹을 말 링크가 없어요');

// 내 정보에서 지우기
await p.goto(BASE + '/me'); await p.waitForTimeout(1000);
await p.locator('.set-row', { hasText: '여행 날짜' }).getByRole('button', { name: '바꾸기' }).click(); await p.waitForTimeout(300);
await p.getByRole('button', { name: '여행 날짜 지우기' }).click(); await p.waitForTimeout(300);
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
ok(/^오늘 탑/.test(await statB()), '지웠는데 상태 줄에 여행이 남아 있어요');

// 끝난 여행(출발하고 8일 지남)은 저절로 사라져요
await p.evaluate((d) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); s.trip = { date: d, area: 'tokyo' }; localStorage.setItem('oracy.v1', JSON.stringify(s)); }, dayAfter(-8));
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
ok(/^오늘 탑/.test(await statB()), '끝난 여행인데 상태 줄에 여행이 남아 있어요');
await b.close();

if (errs.length) fail.push(...errs);
if (fail.length) { console.log('[trip] 실패\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('[trip] 날짜 넣기 · 12일 카드 · 꼭 만날 곳 6곳 · 여행에서 꼭 다음 대화 · 내일 출발 · 지우기 · 끝난 여행 · SE 넘침 없음 · 오류 없음');
