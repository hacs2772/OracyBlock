// 시안 21 (concept 11-132): 비행기 모드 준비 · 3월 봄 대화 · 잠금 화면 단어 카드
//  - A: 출발 3일 전이면 홈 "오늘 더" 맨 위에 "비행기 모드 준비" → [받아 두기] → "인터넷 없이도 돼요"
//       받은 뒤엔 홈 줄이 사라지고, 인터넷을 끊어도 한 번도 안 연 화면(/numbers)이 열려요
//       여행 날짜 창의 "비행기 모드 준비"는 창을 바꿔 열어요 (겹치지 않음) · 320px에서 넘치지 않음
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next21.mjs
import { addDays } from '../src/lib/trip.js';
import { localDay } from '../src/lib/day.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const today = localDay();
const seen = { seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true, me: true } };
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const fits = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].every((e) => e.getBoundingClientRect().bottom <= window.innerHeight + 1), sel);

async function page(init) {
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('oracy.v1') && s) localStorage.setItem('oracy.v1', JSON.stringify(s)); }, init);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return [ctx, p];
}

// A-1: 여행이 12일 뒤면 홈에 줄이 없어요
{
  const [ctx, p] = await page({ ...seen, level: 1, trip: { date: addDays(today, 12), area: 'tokyo' } });
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  ok(await p.locator('.hm-off').count() === 0, '출발 12일 전인데 "비행기 모드 준비" 줄이 보여요');
  await ctx.close();
}

// A-2: 출발 2일 전
{
  const [ctx, p] = await page({ ...seen, level: 1, trip: { date: addDays(today, 2), area: 'tokyo' } });
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  await p.reload(); await p.waitForTimeout(1500); // 서비스 워커가 화면을 맡게
  const row = p.locator('.hm-off');
  ok(await row.count() === 1, '출발 2일 전인데 홈에 "비행기 모드 준비" 줄이 없어요');
  ok(await row.getByText('비행기 모드 준비').count() === 1, '홈 줄 제목이 "비행기 모드 준비"가 아니에요');
  await row.click(); await p.waitForTimeout(800);
  const sh = p.getByRole('dialog', { name: '비행기 모드 준비' });
  ok(await sh.count() === 1, '비행기 모드 준비 창이 안 떠요');
  ok(await sh.locator('.off-bricks i').count() === 48, '브릭 48칸이 아니에요');
  ok(await sh.locator('.off-voice').count() === 1, '목소리 확인 칸이 없어요');
  ok(!(await wide(p)), '비행기 모드 준비 창이 320px에서 옆으로 넘쳐요');
  await sh.getByRole('button', { name: '받아 두기' }).click();
  await sh.getByText('인터넷 없이도 돼요').waitFor({ timeout: 60000 }).catch(() => {});
  ok(await sh.getByText('인터넷 없이도 돼요').count() === 1, '다 받은 뒤 "인터넷 없이도 돼요"가 안 보여요');
  ok(await sh.locator('.off-bricks i.on').count() === 48, '다 받았는데 브릭이 48칸 다 안 찼어요');
  const caches = await p.evaluate(async () => {
    const keys = await caches.keys();
    const pk = keys.find((k) => k.startsWith('oracy-pack-'));
    return { pk, n: pk ? (await (await caches.open(pk)).keys()).length : 0 };
  });
  const list = await p.evaluate(async () => (await (await fetch('/offline.json')).json()));
  ok(caches.pk === 'oracy-pack-' + list.id, '받아 둔 상자 이름이 이상해요 ' + caches.pk);
  ok(caches.n >= list.files.length, `받아 둔 파일이 모자라요 ${caches.n}/${list.files.length}`);
  ok(await fits(p, '[role=dialog] .off-voice'), '목소리 칸이 320×568 화면 밖으로 나가요');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  ok(await p.locator('.hm-off').count() === 0, '다 받았는데 홈 줄이 그대로 있어요');

  // 인터넷을 끊고 한 번도 안 연 화면
  await ctx.setOffline(true);
  await p.goto(BASE + '/numbers').catch((e) => fail.push('인터넷 없이 /numbers를 못 열어요 ' + e.message));
  await p.waitForTimeout(2000);
  ok(await p.getByText('무슨 숫자를 들어 볼까요?').count() === 1, '인터넷 없이 숫자 귀가 안 열려요');
  await p.goto(BASE + '/learn').catch((e) => fail.push('인터넷 없이 /learn을 못 열어요 ' + e.message));
  await p.waitForTimeout(1500);
  ok(await p.locator('.tab, nav').count() > 0, '인터넷 없이 학습 탭이 안 열려요');
  await ctx.setOffline(false);
  await ctx.close();
}

// A-3: 여행 날짜 창에서
{
  const [ctx, p] = await page({ ...seen, level: 1, trip: { date: addDays(today, 20), area: 'tokyo' } });
  await p.goto(BASE + '/me'); await p.waitForTimeout(1200);
  await p.locator('.me-li', { hasText: '여행 날짜' }).first().click(); await p.waitForTimeout(500);
  const btn = p.locator('.trp-off');
  ok(await btn.count() === 1, '여행 날짜 창에 "비행기 모드 준비"가 없어요');
  await btn.click(); await p.waitForTimeout(600);
  ok(await p.getByRole('dialog', { name: '비행기 모드 준비' }).count() === 1, '여행 날짜 창에서 비행기 모드 준비 창이 안 떠요');
  ok(await p.getByRole('dialog').count() === 1, '창이 두 개 겹쳐 떠요');
  await ctx.close();
}

await b.close();
if (errs.length) fail.push('페이지 오류: ' + [...new Set(errs)].join(' | '));
if (fail.length) { console.log('FAIL\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('next21 OK: 비행기 모드 준비');
