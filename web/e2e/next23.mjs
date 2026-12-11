// 시안 23 A (concept 11-134): 알아듣기 판, 한 카드로 이어서
//  - 저절로 넘기기 켬: 뜻을 맞히면 "딸깍! 알아들었어요" 카드가 그대로 남고, 들은 단어가 한 줄로 줄고, 그 아래에 "내 대답에 쓴 단어"가 붙어요
//    "이렇게 대답해요" 카드로 따로 갈리지 않아요. 내 말풍선 뜻은 굵게. 다음 질문에서도 지난 내 말풍선에 뜻이 남아요
//  - 저절로 넘기기 끔: 같은 카드에 "알아듣기 판이라 대답은 저절로 해요" + 다음 버튼
//  - 320×568에서 옆으로 넘치지 않아요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next23.mjs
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

async function page(settings, w = 375, h = 700) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify(s)); }, { visitorId: 'n23-' + Date.now() + w, level: 1, ...seen, settings });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return [ctx, p];
}
// 지금 상대 말의 뜻을 골라요
async function pickRight(p) {
  const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
  const s = t.steps.find((x) => x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)));
  const M = (s.line.ko === said ? s.line : s.alts.find((a) => a.ko === said)).mean;
  const texts = (await p.locator('.opt.mint').allInnerTexts()).map((x) => x.trim());
  await p.locator('.opt.mint').nth(texts.indexOf(M)).click();
}

// 저절로 넘기기 켬
{
  const [ctx, p] = await page({ preWords: 0, askMode: false, talkMode: 'hear' });
  await p.goto(BASE + '/talk/konbini'); await p.waitForTimeout(1500);
  await pickRight(p);
  await p.waitForTimeout(600);
  ok(await p.getByRole('heading', { name: '딸깍! 알아들었어요' }).count(), '켬: 맞힌 카드가 없어요');
  await p.locator('.tk-hr-more').waitFor({ timeout: 6000 }).catch(() => fail.push('켬: 내 대답 단어가 같은 카드에 안 붙었어요'));
  ok(await p.getByRole('heading', { name: '딸깍! 알아들었어요' }).count(), '켬: 내 대답이 붙을 때 제목이 바뀌었어요');
  ok(!(await p.getByRole('heading', { name: '이렇게 대답해요' }).count()), '켬: "이렇게 대답해요" 카드로 따로 갈렸어요');
  ok(await p.locator('.tk-hr-key').count(), '켬: 들은 단어 한 줄이 없어요');
  ok(await p.locator('.tk-hr-more .word-big').count(), '켬: 내 대답 단어가 크게 안 나와요');
  ok(!(await p.locator('.tk-hr .ob-btn.coral').count()), '켬: 다음 버튼이 나왔어요');
  const mw = await p.locator('.tk-b.me .tk-mean').first().evaluate((e) => +getComputedStyle(e).fontWeight).catch(() => 0);
  ok(mw >= 700, '켬: 내 말풍선 뜻이 굵지 않아요 ' + mw);
  const myMean = (await p.locator('.tk-b.me .tk-mean').first().innerText().catch(() => '')).trim();
  // 다음 질문으로 저절로
  await p.locator('.opt.mint').first().waitFor({ timeout: 9000 }).catch(() => fail.push('켬: 다음 질문으로 안 넘어갔어요'));
  const prevMean = (await p.locator('.tk-b.me .tk-mean').first().innerText().catch(() => '')).trim();
  ok(prevMean && prevMean === myMean, `켬: 다음 질문에서 지난 내 말풍선 뜻이 없어요 (${myMean} / ${prevMean})`);
  ok(!(await wide(p)), '켬: 옆으로 넘쳐요');
  await ctx.close();
}

// 저절로 넘기기 끔 + 320×568
{
  const [ctx, p] = await page({ autoNext: false, preWords: 0, askMode: false, talkMode: 'hear' }, 320, 568);
  await p.goto(BASE + '/talk/konbini'); await p.waitForTimeout(1500);
  await pickRight(p);
  await p.waitForTimeout(500);
  await p.getByRole('button', { name: '내 대답 듣기' }).click();
  await p.waitForTimeout(700);
  ok(await p.locator('.tk-hr-more').count(), '끔: 내 대답 단어가 같은 카드에 안 붙었어요');
  ok(await p.getByText('알아듣기 판이라 대답은 저절로 해요.').count(), '끔: 저절로 대답한다는 한 줄이 없어요');
  ok(await p.locator('.tk-hr .ob-btn.coral').count(), '끔: 다음 버튼이 없어요');
  ok(!(await wide(p)), '끔 SE: 옆으로 넘쳐요');
  await p.locator('.tk-hr .ob-btn.coral').click(); await p.waitForTimeout(800);
  ok(await p.locator('.opt.mint').count(), '끔: 다음 질문으로 안 갔어요');
  await ctx.close();
}

await b.close();
if (errs.length) fail.push('페이지 오류: ' + errs.slice(0, 3).join(' / '));
if (fail.length) { console.error('시안 23 실패:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('시안 23 OK: 알아듣기 판 한 카드로 이어서 · 내 대답 뜻 굵게 · 지난 말풍선 뜻 · 끔일 때 버튼');
