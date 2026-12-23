// 시안 25 (concept 11-136)
//  A: 들어가기 전 1분. 여행 중에만 홈 "오늘 더" 맨 위에 장소 여섯, 누르면 그곳 말 6개를 소리 → 발음(핵심 단어) → 쉼 → 뜻으로. 끝 카드 + 다른 곳
//  B: Lv4 · Lv5 대화 5개 (대사 · 보기는 check · doubletap · se-fit이 지켜요. 여기서는 열리는지만)
//  C: 두 사람이 같이 말 거는 대화. 말풍선마다 이름 · 얼굴, 문제는 "아주머니가 뭐라고 했을까요?", 내 대답에 둘이 각자 맞받아요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next25.mjs
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const today = new Date().toLocaleDateString('sv-SE');
const seen = { seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: today, seenHelp: { learn: true, review: true, tower: true, shop: true, me: true } };
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

async function page(extra, w = 375, h = 700) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify(s)); }, { visitorId: 'n25-' + Date.now() + Math.random(), level: 2, ...seen, ...extra });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return [ctx, p];
}

// A-1: 여행 전에는 없고, 여행 중(출발한 날)에만 홈에 장소 여섯
{
  const [ctx, p] = await page({ trip: { date: addDays(today, 5) } });
  await p.goto(BASE + '/'); await p.waitForTimeout(1300);
  ok(!(await p.locator('.hm-warm').count()), 'A: 출발 5일 전인데 홈에 "지금 어디 들어가요?"가 있어요');
  await ctx.close();
}
for (const [w, h] of [[375, 700], [320, 568]]) {
  const [ctx, p] = await page({ trip: { date: today, area: 'osaka' } }, w, h);
  await p.goto(BASE + '/'); await p.waitForTimeout(1300);
  ok((await p.locator('.hm-warm-chip').count()) === 6, `A ${w}: 여행 중 홈에 장소 여섯이 없어요`);
  ok(!(await wide(p)), `A ${w}: 홈이 옆으로 넘쳐요`);
  await p.locator('.hm-warm-chip', { hasText: '편의점' }).click();
  await p.waitForURL(/\/warm\?p=konbini/, { timeout: 5000 }).catch(() => fail.push(`A ${w}: 편의점을 눌러도 1분 듣기로 안 가요`));
  await p.locator('.wm-card').waitFor({ timeout: 5000 }).catch(() => fail.push(`A ${w}: 듣기 카드가 없어요`));
  ok((await p.locator('.wm-dots i').count()) === 6, `A ${w}: 점이 6개가 아니에요`);
  ok(await p.locator('.wm-hit').count(), `A ${w}: 발음 줄에 핵심 단어 표시가 없어요`);
  // 뜻은 쉼 뒤에
  ok(!(await p.locator('.wm-word-m').count()), `A ${w}: 뜻이 처음부터 보여요`);
  await p.locator('.wm-word-m').waitFor({ timeout: 9000 }).catch(() => fail.push(`A ${w}: 쉼 뒤에 뜻이 안 나와요`));
  const bottom = await p.locator('.wm-ctrl').evaluate((e) => e.getBoundingClientRect().bottom);
  ok(bottom <= h + 1, `A ${w}: 다시 · 멈춤 · 다음이 화면 밖이에요 (${Math.round(bottom)} / ${h})`);
  ok(!(await wide(p)), `A ${w}: 1분 듣기가 옆으로 넘쳐요`);
  for (let i = 0; i < 8 && !(await p.locator('.wm-end').count()); i++) { await p.getByRole('button', { name: '다음', exact: true }).click(); await p.waitForTimeout(200); }
  ok(await p.locator('.wm-end').count(), `A ${w}: 끝 카드가 안 나와요`);
  ok((await p.locator('.wm-wd').count()) === 6, `A ${w}: 끝 카드에 단어 6개가 없어요`);
  ok(await p.getByText('들어가 보세요').count(), `A ${w}: "들어가 보세요"가 없어요`);
  ok((await p.locator('.wm-chip').count()) === 5, `A ${w}: 다른 곳 다섯이 없어요`);
  await p.locator('.wm-chip', { hasText: '온천' }).click(); await p.waitForTimeout(500);
  ok(/p=onsen/.test(p.url()) && (await p.locator('.wm-card').count()), `A ${w}: 다른 곳(온천)으로 안 바뀌어요`);
  ok(!(await wide(p)), `A ${w}: 끝 카드가 옆으로 넘쳐요`);
  await ctx.close();
}
// A-2: 장소 고르기 · 연습장 선반 · 브릭 없음
{
  const [ctx, p] = await page({});
  await p.goto(BASE + '/warm'); await p.waitForTimeout(900);
  ok((await p.locator('.wm-place').count()) === 6, 'A: /warm에 장소 여섯이 없어요');
  await p.goto(BASE + '/review?shelf=place'); await p.waitForTimeout(1200);
  ok(await p.getByText('들어가기 전 1분').count(), 'A: 연습장 가게 · 역 칸에 "들어가기 전 1분"이 없어요');
  const bricks = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).bricks || 0);
  ok(!bricks, 'A: 듣기만 했는데 브릭이 생겼어요');
  await ctx.close();
}

// B: 새 대화가 열려요
for (const id of ['planework', 'yuushoku', 'sento', 'kakueki', 'minato']) {
  const [ctx, p] = await page({ level: 4, settings: { preWords: 0, askMode: false, talkMode: 'hear' } });
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1200);
  ok(await p.locator('.opt.mint').count() === 5, `B ${id}: 뜻 보기 5개가 안 나와요`);
  await ctx.close();
}

// C: 두 사람 대화
{
  const t = talkById('ramenfufu');
  const [ctx, p] = await page({ settings: { preWords: 0, askMode: false, talkMode: 'both', autoNext: false } });
  const pickRight = async () => {
    const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
    const s = t.steps.find((x) => x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)));
    const M = (s.line.ko === said ? s.line : s.alts.find((a) => a.ko === said)).mean;
    const texts = (await p.locator('.opt.mint').allInnerTexts()).map((x) => x.trim());
    await p.locator('.opt.mint').nth(texts.indexOf(M)).click();
  };
  const coral = () => p.locator('.result .ob-btn.coral').click();
  await p.goto(BASE + '/talk/ramenfufu'); await p.waitForTimeout(1500);
  ok((await p.locator('.tk-b.them.guess .tk-who').innerText().catch(() => '')) === '아저씨', 'C: 첫 말풍선에 "아저씨" 이름이 없어요');
  ok(await p.getByRole('heading', { name: '아저씨가 뭐라고 했을까요?' }).count(), 'C: 첫 문제가 "아저씨가 뭐라고 했을까요?"가 아니에요');
  await pickRight(); await p.waitForTimeout(400); await coral(); await p.waitForTimeout(600);
  await p.getByRole('button', { name: '하이, 히또리데스' }).first().click(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: '아주머니 반응 듣기' }).click(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: '아주머니 말 듣기' }).click(); await p.waitForTimeout(1200);
  ok((await p.locator('.tk-b.them.guess .tk-who').innerText().catch(() => '')) === '아주머니', 'C: 둘째 상대 말에 "아주머니" 이름이 없어요');
  ok(await p.getByRole('heading', { name: '아주머니가 뭐라고 했을까요?' }).count(), 'C: 문제가 "아주머니가 뭐라고 했을까요?"가 아니에요');
  await pickRight(); await p.waitForTimeout(400); await coral(); await p.waitForTimeout(600);
  await p.getByRole('button', { name: '스꼬시다께' }).first().click({ timeout: 5000 }).catch(async () => { await p.screenshot({ path: process.env.DBG || '/dev/null' }); fail.push('C: 대답 보기에 스꼬시다께가 없어요'); }); await p.waitForTimeout(500);
  await p.getByRole('button', { name: '두 사람 반응 듣기' }).click({ timeout: 5000 }).catch(() => fail.push('C: "두 사람 반응 듣기" 버튼이 없어요'));
  await p.waitForTimeout(1500);
  const who = await p.locator('.tk-row.them .tk-who').allInnerTexts();
  ok(who.join(',') === '아주머니,아저씨', 'C: 둘이 차례로 맞받는 말풍선이 아니에요 ' + who.join(','));
  const faces = await p.locator('.tk-row.them').evaluateAll((es) => es.map((e) => e.firstElementChild.outerHTML));
  ok(faces.length === 2 && faces[0] !== faces[1], 'C: 두 사람 얼굴이 같아요');
  ok(!(await wide(p)), 'C: 옆으로 넘쳐요');
  await ctx.close();
}

await b.close();
if (errs.length) fail.push('페이지 오류: ' + errs.slice(0, 3).join(' / '));
if (fail.length) { console.error('시안 25 실패:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('시안 25 OK: 들어가기 전 1분 · Lv4 · Lv5 대화 · 두 사람 대화');
