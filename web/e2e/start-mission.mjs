// 대화 시작할 때 방식 고르기 + 미션 바로 가기 (concept 11-84)
//  - 홈 큰 버튼 → "어떻게 할까요?" 창 (처음 만남이면 알아듣기 추천) → 대답하기를 고르면 대답하기 판으로 (?mode=reply)
//  - "다음부터 묻지 않고 추천대로"를 켜고 고르면 다음엔 창 없이 바로
//  - 상점·미션: 오늘 4개 · 이번 주 2개 · 도전, 못 한 미션 줄을 누르면 그 화면으로 (복습 → /review)
//  - 대화 전 단어 맞혀 보기는 기본 끄기
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/start-mission.mjs
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript(() => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'sm-' + Date.now(), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true } }));
});
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const ok = (cond, msg) => { if (!cond) fail.push(msg); };

await p.goto(BASE + '/'); await p.waitForTimeout(1200);
ok(await p.evaluate(() => !JSON.parse(localStorage.getItem('oracy.v1')).settings?.preWords), '단어 맞혀 보기 기본값이 끄기가 아님');
await p.locator('.hm-next .ob-btn.coral').first().click(); await p.waitForTimeout(500);
const sheet = p.getByRole('dialog', { name: '어떻게 할까요?' });
ok(await sheet.count() === 1, '방식 고르기 창이 안 떠요');
ok(await sheet.locator('.msk-card.rec').innerText().then((t) => t.includes('알아듣기')), '처음 만남인데 알아듣기 추천이 아님');
const box = await sheet.boundingBox();
ok(box && box.y >= 0 && box.y + box.height <= 568, 'SE 화면에 창이 다 안 들어와요 ' + JSON.stringify(box));
await sheet.locator('.msk-card', { hasText: '대답하기' }).click(); await p.waitForTimeout(1200);
ok(/mode=reply/.test(p.url()), '대답하기를 골랐는데 주소에 mode=reply 없음 ' + p.url());
for (let i = 0; i < 12 && !(await p.locator('.opt').count()); i++) {
  const n = p.getByRole('button', { name: /대답하러 가기|다음/ }).first();
  if (await n.count()) await n.click().catch(() => {});
  await p.waitForTimeout(500);
}
ok(await p.locator('.opt.mint').count() === 0, '대답하기 판인데 뜻 보기가 나와요');
ok(await p.locator('.opt').count() >= 5, '대답하기 판인데 대답 보기가 안 나와요');

// 묻지 않기
await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1200);
await p.locator('.spot').nth(3).click(); await p.waitForTimeout(500);
const s2 = p.getByRole('dialog', { name: '어떻게 할까요?' });
ok(await s2.count() === 1, '학습 장소에서도 창이 떠야 해요');
await s2.locator('.msk-check input').check();
await s2.locator('.msk-card.rec').click(); await p.waitForTimeout(900);
ok(/\/talk\//.test(p.url()), '고른 뒤 대화로 안 감');
ok(await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).settings.askMode === false), '묻지 않기가 저장 안 됨');
await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1200);
await p.locator('.spot').nth(5).click(); await p.waitForTimeout(900);
ok(/\/talk\//.test(p.url()) && !(await p.getByRole('dialog', { name: '어떻게 할까요?' }).count()), '묻지 않기인데 창이 떠요');

// 미션
await p.goto(BASE + '/shop'); await p.waitForTimeout(1500);
const heads = await p.locator('.sp-h h2').allInnerTexts();
ok(heads.some((h) => h.startsWith('도전')), '도전 칸 없음 ' + heads.join(','));
const lists = await p.locator('.sp-list').evaluateAll((ls) => ls.map((l) => l.querySelectorAll('.sp-row').length));
ok(lists[0] === 4 && lists[1] === 2 && lists[2] === 2, '미션 수 (도전은 처음 둘만) ' + lists.join(','));
// 줄 안에 빨간 "하러 가기" 글씨는 없어요 (시안 14 B). 받을 것만 노란 줄
ok(!(await p.locator('.sp-go-t').count()), '"하러 가기" 글씨가 남아 있어요');
ok((await p.locator('.sp-row.ready').count()) === (await p.locator('button.sp-get').count()), '받을 줄과 노란 줄 수가 달라요');
await p.locator('.sp-more').click(); await p.waitForTimeout(200);
ok((await p.locator('.sp-list').nth(2).locator('.sp-row').count()) >= 5, '도전 더 보기를 눌러도 다 안 나와요');
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '320에서 가로로 넘쳐요');
const rev = p.getByRole('button', { name: /복습하러 가기/ }).first();
if (await rev.count()) {
  await rev.click(); await p.waitForTimeout(800);
  ok(/\/review/.test(p.url()), '복습 미션을 눌렀는데 복습으로 안 감 ' + p.url());
} else {
  await p.getByRole('button', { name: /대화하러 가기/ }).first().click(); await p.waitForTimeout(900);
  ok(/\/talk\//.test(p.url()), '대화 미션을 눌렀는데 대화로 안 감 ' + p.url());
}
await b.close();
if (errs.length) fail.push('페이지 오류: ' + errs.join(' | '));
if (fail.length) { console.log('✗ ' + fail.join('\n✗ ')); process.exit(1); }
console.log('방식 고르기 · 미션 바로 가기: 문제 없음');
