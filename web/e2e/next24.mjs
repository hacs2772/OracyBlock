// 시안 24 (concept 11-135)
//  A: 둘 다 판(뜻 맞히고 대답도 고름)도 한 카드로. 뜻을 맞히면 "딸깍" 카드가 남고, 그 아래 "뭐라고 대답할까요?" + 보기 5개
//  B: 6월 · 9월 대화 5개 (대사 · 계절 · 보기는 check · doubletap · se-fit이 지켜요. 여기서는 열리는지만)
//  C: 내 귀에 맞춘 말 빠르기. 안 튕기고 끝내면 다음 대화부터 조금 빠르게, 끄면 레벨 빠르기 그대로
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next24.mjs
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const seen = { seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true, me: true } };
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const t = talkById('konbini');

async function page(extra, w = 375, h = 700) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript((s) => {
    if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify(s));
    // 일본어 소리 빠르기를 적어 둬요
    window.__rates = [];
    const ss = window.speechSynthesis;
    if (ss) {
      const orig = ss.speak.bind(ss);
      ss.speak = (u) => { if (/^ja/.test(u.lang || '')) window.__rates.push(u.rate); return orig(u); };
    }
  }, { visitorId: 'n24-' + Date.now() + Math.random(), level: 1, ...seen, ...extra });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return [ctx, p];
}
async function pickRight(p) {
  const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
  const s = t.steps.find((x) => x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)));
  const M = (s.line.ko === said ? s.line : s.alts.find((a) => a.ko === said)).mean;
  const texts = (await p.locator('.opt.mint').allInnerTexts()).map((x) => x.trim());
  await p.locator('.opt.mint').nth(texts.indexOf(M)).click();
}
const firstRate = async (p) => {
  for (let i = 0; i < 20; i++) {
    const r = await p.evaluate(() => window.__rates[0]);
    if (r) return r;
    await p.waitForTimeout(200);
  }
  return 0;
};

// A: 둘 다 판. 375×700에선 한 카드, 320×568(작은 화면)에선 카드 없이 질문 + 보기 5개만
for (const [w, h] of [[375, 700], [320, 568]]) {
  const big = w > 320;
  const [ctx, p] = await page({ settings: { preWords: 0, askMode: false, talkMode: 'both' } }, w, h);
  await p.goto(BASE + '/talk/konbini'); await p.waitForTimeout(1500);
  await pickRight(p);
  await p.getByRole('heading', { name: /뭐라고 대답할까요\?/ }).first().waitFor({ timeout: 7000 }).catch(() => fail.push(`A ${w}: 대답 차례로 안 넘어갔어요`));
  if (big) {
    ok(await p.locator('.tk-hb h3').count(), 'A: 맞힌 카드가 대답 차례에 안 남았어요');
    ok(await p.locator('.tk-hb .tk-hr-key').count(), 'A: 들은 단어 한 줄이 없어요');
    ok(!(await p.locator('.tk-hb').evaluate((e) => !!e.closest('.result')).catch(() => true)), 'A: 카드가 결과 칸으로 잡혀요 (두 번 누르기 검사와 겹침)');
  } else ok(!(await p.locator('.tk-hb').count()), 'A SE: 작은 화면인데 카드가 나와요 (보기가 밀려요)');
  ok((await p.locator('.opt').count()) === 5, `A ${w}: 대답 보기가 5개가 아니에요 ` + (await p.locator('.opt').count()));
  await p.waitForTimeout(500);
  const lastBottom = await p.locator('.opt').last().evaluate((e) => e.getBoundingClientRect().bottom);
  ok(lastBottom <= h + 1, `A ${w}: 마지막 보기가 화면 밖이에요 (${Math.round(lastBottom)} / ${h})`);
  ok(!(await wide(p)), `A ${w}: 옆으로 넘쳐요`);
  await ctx.close();
}

// B: 새 대화가 열려요
for (const id of ['kasa', 'sakuranbo', 'taifu', 'nashi', 'hiyaoroshi']) {
  const [ctx, p] = await page({ settings: { preWords: 0, askMode: false, talkMode: 'hear' } });
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1200);
  ok(await p.locator('.opt.mint').count() === 5, `B ${id}: 뜻 보기 5개가 안 나와요`);
  await ctx.close();
}

// C-1: 빠르기 배수가 소리에 곱해지고, 끄면 그대로
let on = 0, off = 0;
{
  const [ctx, p] = await page({ ear: { f: 1.1, hist: [] }, settings: { preWords: 0, askMode: false, talkMode: 'hear' } });
  await p.goto(BASE + '/talk/konbini'); await p.waitForTimeout(1500);
  on = await firstRate(p);
  ok(await p.locator('.tk-ear').count(), 'C: 1.1배인데 무대에 말 빠르기 표시가 없어요');
  ok(!(await wide(p)), 'C: 옆으로 넘쳐요');
  await ctx.close();
}
{
  const [ctx, p] = await page({ ear: { f: 1.1, hist: [] }, settings: { preWords: 0, askMode: false, talkMode: 'hear', earAuto: false } });
  await p.goto(BASE + '/talk/konbini'); await p.waitForTimeout(1500);
  off = await firstRate(p);
  ok(!(await p.locator('.tk-ear').count()), 'C: 꺼도 말 빠르기 표시가 있어요');
  await ctx.close();
}
if (on && off) ok(Math.abs(on / off - 1.1) < 0.03, `C: 1.1배가 소리에 안 곱해졌어요 (${on} / ${off})`);
else console.log('  (이 브라우저는 소리 빠르기를 못 적어요: 건너뜀)');

// C-2: 한 번도 안 튕기고 끝내면 1.05배 + 끝 화면 한 줄
{
  const [ctx, p] = await page({ settings: { preWords: 0, askMode: false, talkMode: 'hear' } });
  await p.goto(BASE + '/talk/konbini'); await p.waitForTimeout(1500);
  ok(!(await p.locator('.tk-ear').count()), 'C: 처음(1배)인데 표시가 있어요');
  for (let i = 0; i < 80; i++) {
    if (await p.locator('.tk-end-sum').count()) break;
    if (await p.locator('.tk-b.them.guess').count() && await p.locator('.opt.mint').count()) { await pickRight(p); await p.waitForTimeout(300); continue; }
    await p.waitForTimeout(800);
  }
  await p.locator('.tk-end-sum').waitFor({ timeout: 15000 }).catch(() => fail.push('C: 대화가 안 끝났어요'));
  const note = await p.locator('.tk-ear-note').innerText().catch(() => '');
  ok(/빨라져요/.test(note), 'C: 끝 화면에 "조금 빨라져요" 한 줄이 없어요 ' + note);
  const ear = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).ear);
  ok(ear?.f === 1.05, 'C: 배수가 1.05로 안 올랐어요 ' + JSON.stringify(ear));
  // 내 정보 › 듣기에 스위치와 지금 배수
  await p.goto(BASE + '/me'); await p.waitForTimeout(800);
  await p.getByRole('button', { name: /^듣기/ }).first().click(); await p.waitForTimeout(400);
  ok(await p.getByRole('switch', { name: '내 귀에 맞추기' }).count(), 'C: 내 정보 듣기에 "내 귀에 맞추기"가 없어요');
  ok(await p.getByText('지금 1.05배').count(), 'C: 내 정보에 지금 배수가 안 보여요');
  await p.getByRole('switch', { name: '내 귀에 맞추기' }).click(); await p.waitForTimeout(200);
  const s2 = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).settings.earAuto);
  ok(s2 === false, 'C: 스위치를 꺼도 안 꺼져요');
  await ctx.close();
}

await b.close();
if (errs.length) fail.push('페이지 오류: ' + errs.slice(0, 3).join(' / '));
if (fail.length) { console.error('시안 24 실패:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log(`시안 24 OK: 둘 다 판 한 카드 · 6월 · 9월 대화 · 내 귀 빠르기 (${on} / ${off})`);
