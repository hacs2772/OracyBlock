// 내가 먼저 말 걸기 (concept 11-92) 해 보기
//  - 첫 화면에 장면 상자("먼저 말 걸어 볼까요?") + "~에게 첫마디를 골라요" + 대답 보기 5개, 상대 말풍선은 아직 없음
//  - 알아듣기 판이어도 첫마디는 직접 골라요 (저절로 대답 안 함)
//  - 안 맞는 첫마디는 "이 장면엔 안 맞는 말이에요"로 튕기고, 맞는 첫마디를 고르면 상대가 대답해요
//  - 장면 상자 + 보기 5개가 아이폰 SE(320×568) 안에, 가로로 넘치지 않아요
//  - 홈 다음 대화 줄이 "내가 먼저 ~에게 말을 걸어요"
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/opener.mjs
import { talkById, GAME_TALKS } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const openers = GAME_TALKS.filter((t) => t.opener).map((t) => t.id);
ok(openers.length >= 6, `먼저 말 거는 대화가 ${openers.length}개뿐이에요`);

async function open(settings) {
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 }, deviceScaleFactor: 2 });
  await ctx.addInitScript((s) => {
    if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'opener-' + Date.now(), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0, ...s } }));
  }, settings);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return { ctx, p };
}

// 1) 처음 만남(알아듣기 판)에서 첫마디 고르기
for (const id of ['bento', 'tonari', 'askphoto']) {
  const talk = talkById(id);
  const { ctx, p } = await open({});
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1500);
  ok(await p.getByText('먼저 말 걸어 볼까요?').count(), `${id}: 장면 상자가 없어요`);
  ok(await p.getByRole('heading', { name: `${talk.partner}에게 첫마디를 골라요` }).count(), `${id}: "첫마디를 골라요"가 없어요`);
  ok(!(await p.locator('.tk-b.them').count()), `${id}: 첫마디 전에 상대 말풍선이 나왔어요`);
  ok(!(await p.getByRole('heading', { name: '이렇게 대답해요' }).count()) && !(await p.locator('.tk-hr-more').count()), `${id}: 알아듣기 판에서 첫마디를 저절로 했어요`);
  const r = await p.evaluate(() => ({ n: document.querySelectorAll('.opt').length, bottom: Math.round(Math.max(...[...document.querySelectorAll('.opt')].map((o) => o.getBoundingClientRect().bottom))), wide: document.documentElement.scrollWidth > innerWidth + 1 }));
  ok(r.n === 5, `${id}: 첫마디 보기가 ${r.n}개예요`);
  ok(r.bottom <= 568, `${id}: 다섯째 첫마디가 SE 화면 밖 (${r.bottom}/568)`);
  ok(!r.wide, `${id}: 가로로 넘쳐요`);
  console.log(`${id}: 첫마디 보기 ${r.n}개 · 아래 ${r.bottom}/568`);

  const step = talk.steps[0];
  const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
  const good = step.options.map((o) => o.natural.ko);
  const bad = shown.findIndex((t) => !good.includes(t));
  await p.locator('.opt').nth(bad).click(); await p.waitForTimeout(600);
  ok(await p.getByText('이 장면엔 안 맞는 말이에요').count(), `${id}: 안 맞는 첫마디인데 장면 안내가 없어요`);
  const after = await p.evaluate(() => Math.round(Math.max(...[...document.querySelectorAll('.opt')].map((o) => o.getBoundingClientRect().bottom))));
  ok(after <= 568, `${id}: 튕긴 뒤 다섯째 첫마디가 SE 화면 밖 (${after}/568)`);
  await p.waitForTimeout(500);
  const right = shown.findIndex((t) => good.includes(t));
  await p.locator('.opt').nth(right).click(); await p.waitForTimeout(700);
  for (let k = 0; k < 2; k++) { const n = p.locator('.result .ob-btn.coral'); if (await n.count()) { await n.first().click(); await p.waitForTimeout(500); } }
  ok(await p.locator('.tk-b.them').count(), `${id}: 첫마디 뒤에 상대가 대답하지 않아요`);
  await ctx.close();
}

// 2) 홈 다음 대화 줄 (Lv1 첫 대화가 먼저 말 거는 대화가 아닐 수 있어서, 레벨 상관없이 대화 화면 머리줄만 봐요)
{
  const { ctx, p } = await open({});
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  const line = await p.locator('body').innerText();
  if (/내가 먼저/.test(line)) ok(/내가 먼저 .+에게 말을 걸어요/.test(line), '홈 다음 대화 줄 모양이 이상해요');
  await ctx.close();
}

await b.close();
if (errs.length) fail.push('화면 오류: ' + errs.join(' / '));
if (fail.length) {
  console.log('먼저 말 걸기 문제:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log(`먼저 말 걸기 문제 없음 (대화 ${openers.length}개)`);
