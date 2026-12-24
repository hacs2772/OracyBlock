// PC 화면 (concept 11-86, 시안 B)
//  - 1280 폭: 아래 탭 대신 머리줄 가운데 메뉴, 홈 오른쪽에 내 작품 판(다음 작품), 학습 오른쪽에 고른 장소 판
//  - 학습에서 장소를 누르면 바로 시작하지 않고 오른쪽 판이 바뀌어요 → 판의 버튼으로 "어떻게 할까요?" 창 → 대화 화면
//  - 1024 · 1600 폭도 옆으로 넘치지 않아요. 휴대폰 폭(390)에서는 판이 없고 아래 탭 그대로
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/pc.mjs
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (cond, msg) => { if (!cond) fail.push(msg); };
const b = await lib.chromium.launch();
const seed = () => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'pc-' + Date.now(), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true } }));
};

for (const [w, h] of [[1280, 800], [1024, 768], [1600, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(seed);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(`${w}: ${e.message}`));
  for (const path of ['/', '/learn', '/review', '/tower', '/shop', '/me']) {
    await p.goto(BASE + path); await p.waitForTimeout(900);
    ok(await p.locator('.tabs-top').isVisible(), `${w} ${path}: 머리줄 메뉴가 안 보여요`);
    ok(!(await p.locator('.tabs:not(.tabs-top)').isVisible()), `${w} ${path}: 아래 탭이 보여요`);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(over <= 0, `${w} ${path}: 옆으로 ${over}px 넘쳐요`);
  }
  await p.goto(BASE + '/'); await p.waitForTimeout(900);
  ok(await p.locator('.pcb .pcb-next').count() === 1, `${w}: 홈에 다음 작품 판이 없어요`);

  await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(900);
  const third = p.locator('.spot').nth(2);
  const place = (await third.locator('.spot-name').innerText()).trim();
  await third.click(); await p.waitForTimeout(300);
  ok(new URL(p.url()).pathname === '/learn', `${w}: 장소를 누르자 바로 대화로 넘어갔어요`);
  ok((await p.locator('.pcb-place').innerText()).trim() === place, `${w}: 오른쪽 판이 고른 장소(${place})로 안 바뀌어요`);
  ok(await third.getAttribute('aria-pressed') === 'true', `${w}: 고른 칸에 표시가 없어요`);
  await p.locator('.pcb-btns .ob-btn.coral').click(); await p.waitForTimeout(500);
  const sheet = p.getByRole('dialog', { name: '어떻게 할까요?' });
  ok(await sheet.count() === 1, `${w}: 판의 대화 시작으로 방식 고르기 창이 안 떠요`);
  if (await sheet.count()) {
    await sheet.locator('.msk-card').first().click(); await p.waitForTimeout(1200);
    ok(/\/talk\//.test(p.url()), `${w}: 대화 화면으로 안 가요 ${p.url()}`);
    ok(!(await p.locator('.tabs-top').isVisible()), `${w}: 대화 화면에 메뉴가 보여요`);
  }
  await ctx.close();
}

// 휴대폰 폭은 그대로
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(seed);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(`390: ${e.message}`));
await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(900);
ok(await p.locator('.tabs:not(.tabs-top)').isVisible(), '390: 아래 탭이 안 보여요');
ok(!(await p.locator('.tabs-top').isVisible()), '390: 머리줄 메뉴가 보여요');
ok(await p.locator('.pcb').count() === 0, '390: 휴대폰에 오른쪽 판이 생겼어요');
await p.locator('.spot').nth(2).click(); await p.waitForTimeout(500);
ok(await p.getByRole('dialog', { name: '어떻게 할까요?' }).count() === 1, '390: 장소를 누르면 바로 방식 고르기 창이 떠야 해요');
await b.close();

if (errs.length) fail.push(...errs);
if (fail.length) { console.log('[pc] 실패\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('[pc] 1280 · 1024 · 1600 메뉴 · 두 칸 · 장소 고르고 시작 · 넘침 없음 · 휴대폰 그대로 · 오류 없음');
