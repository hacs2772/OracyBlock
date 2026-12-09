// 여행 다녀와서 "써 본 말" (concept 11-91) 해 보기
//  - 여행 2일째는 카드 없음, 3일째부터 홈에 "여행에서 써 본 말을 골라 주세요"
//  - 써 본 말 2개 + 못 알아들은 말 1개 고르기 → "다 골랐어요 (3개)" → 카드 대신 "여행 기념판 보러 가기"
//  - 못 알아들은 말의 단어가 오늘 복습에 들어가요 (서버 /words)
//  - 내 탑 기념판: 써 본 곳에 "써 봤어요", 공유하기 버튼
//  - "이번엔 넘어가기"면 기념판이 생기지 않아요
//  - 320 폭에서 넘치지 않아요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/trip-memo.mjs
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
const b = await lib.chromium.launch();

async function open(vis, tripDay) {
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
  await ctx.addInitScript(([v, d]) => {
    if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, trip: { date: d, area: 'osaka' } }));
  }, [vis, tripDay]);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return { ctx, p };
}
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const card = (p) => p.getByRole('region', { name: /여행에서 써 본 말을 골라 주세요/ });

// 1) 여행 2일째: 아직 없음
{
  const { ctx, p } = await open('memo-a-' + Date.now(), day(-1));
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  ok(!(await card(p).count()), '여행 2일째인데 써 본 말 카드가 떠요');
  await ctx.close();
}

// 2) 여행 5일째: 고르기
const VIS = 'memo-b-' + Date.now();
{
  const { ctx, p } = await open(VIS, day(-4));
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  const c = card(p);
  ok(await c.count(), '여행 5일째인데 써 본 말 카드가 없어요');
  ok(await c.getByText(/오사카 여행 5일째/).count(), '카드에 가는 곳 · 며칠째가 없어요');
  const rows = c.getByRole('checkbox');
  ok((await rows.count()) === 6, `써 본 말 보기가 6개가 아니에요 (${await rows.count()})`);
  ok(await c.getByRole('button', { name: '써 본 말을 골라 주세요' }).isDisabled(), '아무것도 안 골랐는데 버튼이 눌려요');
  await rows.nth(0).click(); await rows.nth(2).click();
  ok((await rows.nth(0).getAttribute('aria-checked')) === 'true', '고른 줄이 표시되지 않아요');
  await c.getByRole('button', { name: '못 알아들은 말도 있었나요?' }).click(); await p.waitForTimeout(200);
  const all = c.getByRole('checkbox');
  ok((await all.count()) === 12, `못 알아들은 말을 펼쳤는데 줄 수가 이상해요 (${await all.count()})`);
  await all.nth(6).click();
  ok(!(await wide(p)), '홈 카드가 320 폭을 넘쳐요');
  await c.getByRole('button', { name: '다 골랐어요 (3개)' }).click(); await p.waitForTimeout(1200);
  ok(!(await card(p).count()), '다 골랐는데 카드가 남아 있어요');
  ok(await p.getByRole('link', { name: /여행 기념판을 만들었어요/ }).count(), '"여행 기념판 보러 가기"가 없어요');
  const memos = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).tripMemos);
  ok(memos?.[0]?.used?.length === 2 && memos[0].missed.length === 1 && memos[0].places.length === 6, '기기에 기념판이 안 남았어요');
  const words = await (await fetch(BASE + '/api/v1/words', { headers: { 'X-Visitor-Id': VIS } })).json();
  ok(words.length > 0 && words.every((w) => w.dueDay === day(0) && w.missed === 1), '못 알아들은 말의 단어가 오늘 복습에 없어요');

  // 3) 내 탑 기념판
  await p.getByRole('link', { name: /여행 기념판을 만들었어요/ }).click(); await p.waitForTimeout(1500);
  const board = p.getByRole('region', { name: '오사카 여행 기념판' });
  ok(await board.count(), '내 탑에 기념판이 없어요');
  const gold = await board.locator('.tmb-cell.used').count();
  ok(gold >= 1 && gold <= 2, `"써 봤어요" 표시 수가 이상해요 (${gold})`);
  ok(await board.getByText('써 본 말 2개 · 못 알아들은 말 1개는 복습에 넣었어요').count(), '기념판 요약 줄이 이상해요');
  ok(await board.getByRole('button', { name: '기념판 공유하기' }).count(), '공유하기 버튼이 없어요');
  const top = await board.evaluate((el) => el.getBoundingClientRect().top);
  ok(top < 568, '기념판까지 내려가지 않았어요');
  ok(!(await wide(p)), '내 탑이 320 폭을 넘쳐요');
  await ctx.close();
}

// 4) 넘어가기
{
  const { ctx, p } = await open('memo-c-' + Date.now(), day(-10));
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  ok(await card(p).count(), '출발 10일 뒤인데 카드가 없어요');
  await card(p).getByRole('button', { name: '이번엔 넘어가기' }).click(); await p.waitForTimeout(500);
  ok(!(await card(p).count()), '넘어갔는데 카드가 남아 있어요');
  ok(!(await p.getByRole('link', { name: /여행 기념판을 만들었어요/ }).count()), '넘어갔는데 기념판 줄이 떠요');
  await p.goto(BASE + '/tower?tab=art'); await p.waitForTimeout(1200);
  ok(!(await p.locator('#trip-board').count()), '넘어갔는데 기념판이 생겼어요');
  await ctx.close();
}

await b.close();
if (errs.length) fail.push('화면 오류: ' + errs.join(' / '));
if (fail.length) {
  console.log('써 본 말 문제:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log('써 본 말 · 기념판 문제 없음');
