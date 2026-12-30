// 시안 26 (concept 11-137)
//  A: 2분 듣고 내 레벨 찾기. 학습 › Lv 변경 창 맨 위 "2분 듣고 찾기" → Lv1부터 두 줄씩 뜻 고르기 → "Lv3에서 시작해 보세요" → 바꾸기
//     처음 온 사람(대화 5개 이하) 홈 "오늘 더"에 한 줄, 내 탑 기록 카드에 "내 귀 레벨"
//  B: 한국 얘기가 나올 때 대화 5개 (대사 · 보기는 check · doubletap · se-fit이 지켜요. 여기서는 열리는지만)
//  C: 들리면 탁. 복습 › 소리 칸 → /catch. 단어가 들리면 큰 브릭, 말이 끝나면 막대(노랑 단어 · 빨강 누른 곳) + 뜻, 10줄 끝 카드
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next26.mjs
// SHOT=폴더 를 주면 화면을 찍어 둬요
import { levelCheckRound } from '../src/lib/levelcheck.js';
import { catchRound, guessDur } from '../src/lib/catch.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const SHOT = process.env.SHOT || '';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const today = new Date().toLocaleDateString('sv-SE');
const seen = { seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: today, seenHelp: { learn: true, review: true, tower: true, shop: true, me: true } };
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const shot = async (p, name) => { if (SHOT) { await p.waitForTimeout(450); await p.screenshot({ path: `${SHOT}/${name}.png` }); } };

async function page(extra, w = 375, h = 700) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify(s)); }, { visitorId: 'n26-' + Date.now() + Math.random(), level: 1, ...seen, ...extra });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return [ctx, p];
}

// A-1: 처음 온 사람 홈에 "내 레벨 찾기" 한 줄 (한 번 재면 사라짐)
{
  const [ctx, p] = await page({});
  await p.goto(BASE + '/'); await p.locator('.hm-lvc').waitFor({ timeout: 8000 }).catch(() => {}); await p.waitForTimeout(400);
  ok(await p.locator('.hm-lvc').count(), 'A: 처음 온 사람 홈에 "내 레벨 찾기"가 없어요');
  await shot(p, 'a-home');
  await p.locator('.hm-lvc').click();
  await p.waitForURL(/\/levelcheck\?from=home/, { timeout: 5000 }).catch(() => fail.push('A: 홈 줄을 눌러도 레벨 찾기로 안 가요'));
  await ctx.close();
}
const [ctxL, pL] = await page({ levelChecks: [{ day: today, rec: 3 }] });
await pL.goto(BASE + '/'); await pL.waitForTimeout(1300);
ok(!(await pL.locator('.hm-lvc').count()), 'A: 이미 쟀는데 홈에 "내 레벨 찾기"가 또 있어요');
await ctxL.close();

// A-2: 학습 › Lv 변경 › 2분 듣고 찾기 → 한 판 → 결과 → 바꾸기 (SE 크기)
{
  const [ctx, p] = await page({}, 320, 568);
  const qs = levelCheckRound(today, 0, { done: [] });
  await p.goto(BASE + '/learn'); await p.waitForTimeout(1200);
  await p.locator('.lv-btn').click();
  await p.locator('.lv-find').click({ timeout: 5000 }).catch(() => fail.push('A: 레벨 창에 "2분 듣고 찾기"가 없어요'));
  await p.waitForURL(/\/levelcheck/, { timeout: 5000 }).catch(() => fail.push('A: 레벨 찾기로 안 가요'));
  await p.getByRole('button', { name: '듣기 시작' }).click({ timeout: 5000 }).catch(() => fail.push('A: "듣기 시작"이 없어요'));
  // Lv1 · 2 · 3은 맞히고, Lv4 둘 다 놓치면 멈춰요
  for (let k = 0; k < 8; k++) {
    const q = qs[k];
    await p.locator('.dr-opt').first().waitFor({ timeout: 5000 });
    if (k === 0) {
      const bottom = await p.locator('.dr-opt').last().evaluate((e) => e.getBoundingClientRect().bottom);
      ok(bottom <= 568, `A: 보기가 SE 화면 밖이에요 (${Math.round(bottom)})`);
      await shot(p, 'a-q');
    }
    const want = q.level <= 3 ? q.answer : q.options.find((o) => o !== q.answer);
    await p.locator('.dr-opt', { hasText: want }).first().click();
    await p.waitForTimeout(q.level <= 3 ? 1100 : 1900);
  }
  await p.getByText('Lv3에서 시작해 보세요').waitFor({ timeout: 4000 }).catch(() => fail.push('A: "Lv3에서 시작해 보세요"가 안 나와요'));
  ok(!(await wide(p)), 'A: 결과가 옆으로 넘쳐요');
  await shot(p, 'a-end');
  await p.getByRole('button', { name: /Lv3으로 바꾸기/ }).click({ timeout: 4000 }).catch(() => fail.push('A: "Lv3으로 바꾸기"가 없어요'));
  await p.waitForURL(/\/learn/, { timeout: 5000 }).catch(() => fail.push('A: 바꾼 뒤 학습으로 안 가요'));
  const s = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')));
  ok(s.level === 3, `A: 레벨이 3으로 안 바뀌었어요 (${s.level})`);
  ok(s.levelChecks?.length === 1 && s.levelChecks[0].rec === 3, 'A: 잰 기록이 안 남았어요');
  await p.goto(BASE + '/tower?tab=rec'); await p.waitForTimeout(1200);
  ok(await p.locator('.tw-lvc').count(), 'A: 내 탑 기록에 "내 귀 레벨"이 없어요');
  await ctx.close();
}

// B: 한국 얘기 대화 5개가 열려요
for (const id of ['kankoku', 'kdrama', 'kpop', 'hanguru', 'yakiniku']) {
  const [ctx, p] = await page({ level: 3, settings: { preWords: 0, askMode: false, talkMode: 'hear' } });
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1200);
  ok(await p.locator('.opt.mint').count() === 5, `B ${id}: 뜻 보기 5개가 안 나와요`);
  await ctx.close();
}

// C: 들리면 탁 (소리 없는 브라우저라 줄 길이 어림으로 흘러요)
{
  const [ctx, p] = await page({ settings: { autoNext: false } }, 320, 568);
  const r = catchRound(today, 0, { maxLevel: 2 });
  await p.goto(BASE + '/review?shelf=sound'); await p.waitForTimeout(1200);
  await p.getByText('들리면 탁').first().click({ timeout: 5000 }).catch(() => fail.push('C: 소리 칸에 "들리면 탁"이 없어요'));
  await p.waitForURL(/\/catch/, { timeout: 5000 }).catch(() => fail.push('C: /catch로 안 가요'));
  ok((await p.locator('.ct-word b').innerText().catch(() => '')) === r.word.ko, `C: 오늘 잡을 단어가 ${r.word.ko}가 아니에요`);
  await shot(p, 'c-intro');
  const missAt = r.qs.findIndex((q) => q.has); // 날마다 첫 줄이 단어 없는 줄일 수도 있어요
  await p.getByRole('button', { name: '한 판 시작' }).click();
  for (let k = 0; k < r.qs.length; k++) {
    const q = r.qs[k];
    await p.locator('.ct-wave.on').waitFor({ timeout: 6000 }).catch(() => fail.push(`C: ${k + 1}번째 줄이 안 흘러요`));
    if (k === 0) {
      ok((await p.locator('.ct-target b').innerText()) === r.word.ko, 'C: 위에 잡을 단어가 없어요');
      const bottom = await p.locator('.ct-tap').evaluate((e) => e.getBoundingClientRect().bottom);
      ok(bottom <= 568, `C: 큰 브릭이 SE 화면 밖이에요 (${Math.round(bottom)})`);
      ok(!(await p.locator('.ct-mean').count()), 'C: 말이 흐를 때 뜻이 보여요');
      await shot(p, 'c-play');
    }
    // 단어 줄은 단어 자리쯤에서, 안 나온 줄은 안 눌러요 (단어가 나오는 첫 줄만 일부러 놓쳐 봐요)
    if (q.has && k !== missAt) {
      await p.waitForTimeout(Math.round(((q.span.from + q.span.to) / 2) * guessDur(q) * 1000)); // 줄 길이 어림의 단어 자리쯤
      await p.locator('.ct-tap').dispatchEvent('pointerdown');
      ok(await p.locator('.ct-tap.on').count(), 'C: 누른 브릭이 "탁!"으로 안 바뀌어요');
    }
    await p.locator('.ct-res').waitFor({ timeout: 12000 }).catch(() => fail.push(`C: ${k + 1}번째 줄 결과가 안 나와요`));
    const h = await p.locator('.ct-res h3').innerText().catch(() => '');
    if (!q.has) ok(h === '안 나온 줄 맞아요', `C: 안 나온 줄 판정이 "${h}"`);
    else if (k === missAt) ok(h === '놓쳤어요', `C: 안 누른 단어 줄 판정이 "${h}"`);
    else ok(/잡았어요|빨랐어요/.test(h), `C: 누른 단어 줄 판정이 "${h}"`);
    ok(await p.locator('.ct-mean').count(), 'C: 결과에 뜻이 없어요');
    if (q.has) ok(await p.locator('.ct-tl.done .w').count() && await p.locator('.ct-ko mark').count(), 'C: 단어 자리(노랑)가 없어요');
    if (q.has && k !== missAt) ok(await p.locator('.ct-tl.done .t').count(), 'C: 누른 자리(빨강)가 없어요');
    if (k < 3) await shot(p, `c-res${k}`);
    ok(!(await wide(p)), `C: ${k + 1}번째 결과가 옆으로 넘쳐요`);
    const nb = await p.locator('.ct-res .ob-btn').evaluate((e) => e.getBoundingClientRect().bottom).catch(() => 999);
    ok(nb <= 568 + 1, `C: ${k + 1}번째 "다음 줄" 버튼이 SE 화면 밖이에요 (${Math.round(nb)})`);
    await p.locator('.ct-res .ob-btn').click();
  }
  await p.getByText(/10줄 중 \d+줄 잡았어요/).waitFor({ timeout: 4000 }).catch(() => fail.push('C: 끝 카드가 안 나와요'));
  ok(await p.getByText('안 나온 줄 3개 모두 안 눌렀어요').count(), 'C: 안 나온 줄 한 줄이 없어요');
  ok(await p.getByText('놓친 단어는 오늘 복습에 넣었어요.').count(), 'C: 놓친 단어 줄이 없어요');
  ok(!(await wide(p)), 'C: 끝 카드가 옆으로 넘쳐요');
  await shot(p, 'c-end');
  const s = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')));
  ok(s.lastDrill?.tak?.total === 10, 'C: 지난번 기록(lastDrill.tak)이 없어요');
  await p.getByRole('button', { name: '한 판 더' }).click();
  await p.locator('.ct-target b').waitFor({ timeout: 4000 });
  ok((await p.locator('.ct-target b').innerText()) === r.word.ko, 'C: 한 판 더가 같은 단어가 아니에요');
  await ctx.close();
}

await b.close();
if (errs.length) fail.push('페이지 오류: ' + errs.slice(0, 3).join(' / '));
if (fail.length) { console.error('시안 26 실패:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('시안 26 OK: 내 레벨 찾기 · 한국 얘기 대화 · 들리면 탁');
