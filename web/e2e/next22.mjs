// 시안 22 (concept 11-133): 내 이름이 불릴 때 · 5월 대화 · 여행지 · 계절에 맞춘 꼭 만날 곳
//  - A: 내 정보 "내 이름" 창 → 김지훈 → 키무 사마 · 지훈 상 → 저장하면 목록에 "키무 사마"
//       내 이름 귀(/myname) 한 판 (3번째는 두 번 틀림) · 료칸 첫 인사가 "키무 사마, …"
//       이름(김지훈 · キム · ジフン)이 서버로 가는 요청에 한 번도 안 실려요
//  - B: 5월 대화 5개는 doubletap · se-fit · check-season이 지켜요
//  - C: 여행 날짜 창에서 7월 홋카이도 = "홋카이도 여름" · 1월 = "홋카이도 겨울", 홈 꼭 만날 곳 창에도 "홋카이도 여름"
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next22.mjs
import { localDay } from '../src/lib/day.js';
import { mynameRound, myCall } from '../src/lib/myname.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const leaks = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const today = localDay();
const seen = { seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true, me: true } };
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const bottom = (p, sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
const NAME_BITS = ['김지훈', 'キム', 'ジフン', '키무', encodeURIComponent('김지훈')];

async function page(init) {
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('oracy.v1') && s) localStorage.setItem('oracy.v1', JSON.stringify(s)); }, init);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  // 이름이 서버로 가면 안 돼요 (주소 · 몸통 모두)
  p.on('request', (r) => {
    const body = r.postData() || '';
    for (const bit of NAME_BITS) if (r.url().includes(bit) || body.includes(bit)) leaks.push(`${r.method()} ${r.url().replace(BASE, '')}`);
  });
  return [ctx, p];
}
const settings = { autoNext: false, preWords: 0, askMode: false, talkMode: 'hear' };

// A-1: 내 정보 › 내 이름
{
  const [ctx, p] = await page({ ...seen, visitorId: 'n22a-' + Date.now(), level: 1, settings });
  await p.goto(BASE + '/me'); await p.waitForTimeout(1200);
  ok(await p.locator('.me-li').count() === 11, '내 정보 목록이 열한 줄이 아니에요');
  const row = p.locator('.me-li', { hasText: '내 이름' });
  ok(await row.locator('.me-li-v').innerText() === '넣기', '이름이 없는데 "넣기"가 아니에요');
  await row.click(); await p.waitForTimeout(500);
  const sh = p.getByRole('dialog', { name: '내 이름' });
  ok(await sh.count() === 1, '내 이름 창이 안 떠요');
  ok(await sh.getByRole('button', { name: '저장' }).isDisabled(), '이름이 없는데 저장이 눌려요');
  await sh.locator('#mn-name').fill('김지훈'); await p.waitForTimeout(300);
  const calls = await sh.locator('.mn-call b').allInnerTexts();
  ok(calls[0] === '키무 사마' && calls[1] === '지훈 상', `부르는 소리가 이상해요: ${calls.join(' / ')}`);
  ok((await sh.locator('.mn-ja').allInnerTexts()).join() === 'キム様,ジフンさん', '일본어 글자가 이상해요');
  ok(!(await wide(p)), '내 이름 창이 320px에서 넘쳐요');
  // 고치기 → 기무 → ギム, 다시 키무로
  await sh.getByRole('button', { name: '소리가 다르면 고치기' }).click(); await p.waitForTimeout(200);
  await sh.getByLabel('성을 부르는 소리 (한글)').fill('기무'); await p.waitForTimeout(200);
  ok((await sh.locator('.mn-ja').first().innerText()) === 'ギム様', '고친 소리가 가타카나로 안 바뀌어요');
  await sh.getByLabel('성을 부르는 소리 (한글)').fill('키무'); await p.waitForTimeout(200);
  await sh.getByRole('button', { name: '저장' }).click(); await p.waitForTimeout(600);
  ok((await row.locator('.me-li-v').innerText()) === '키무 사마', '저장했는데 목록에 "키무 사마"가 없어요');
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).myName);
  ok(saved?.name === '김지훈', '이름이 이 기기에 안 남았어요');
  await ctx.close();
}

// A-2: 내 이름 귀 한 판
{
  const [ctx, p] = await page({ ...seen, visitorId: 'n22b-' + Date.now(), level: 1, myName: { name: '김지훈' }, settings });
  let drillBody = null;
  p.on('request', (r) => { if (r.url().includes('/api/v1/drill') && r.method() === 'POST') drillBody = r.postData(); });
  await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
  await p.locator('.rv-door[data-k="num"]').click(); await p.waitForTimeout(600);
  ok(await p.getByText('내 이름 귀').count() > 0, '연습장 숫자 · 이름 칸에 "내 이름 귀"가 없어요');
  await p.goto(BASE + '/myname'); await p.waitForTimeout(1000);
  ok((await p.locator('.mn-call b').first().innerText()) === '키무 사마', '내 이름 귀 첫 화면에 내 이름이 없어요');
  ok(!(await wide(p)), '내 이름 귀 첫 화면이 320px에서 넘쳐요');
  await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(900);
  const qs = mynameRound(myCall({ name: '김지훈' }), new Date().toLocaleDateString('sv-SE'), 0);
  let missed = 0;
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const shown = await p.locator('.dr-opt').evaluateAll((els) => els.map((e) => e.dataset.k));
    ok(shown.length === 5 && shown.includes(q.answer), `내 이름 귀 ${i + 1}번: 보기가 이상해요 ${shown.join('/')} (${q.answer})`);
    if (i === 0) {
      ok((await p.locator('.tk-b.them .tk-main').innerText()).trim() === q.ko, '내 이름 귀: 말풍선이 문제와 달라요');
      ok((await bottom(p, '.dr-opt')) <= 568, `내 이름 귀: 보기가 SE 화면 밖 (${await bottom(p, '.dr-opt')})`);
    }
    if (i === 2) {
      const bad = shown.filter((t) => t !== q.answer);
      await p.locator(`.dr-opt[data-k="${cssq(bad[0])}"]`).click(); await p.waitForTimeout(500);
      await p.locator(`.dr-opt[data-k="${cssq(bad[1])}"]`).click(); await p.waitForTimeout(600);
      missed++;
    } else {
      await p.locator(`.dr-opt[data-k="${cssq(q.answer)}"]`).click(); await p.waitForTimeout(600);
      ok(await p.getByRole('heading', { name: '딸깍! 알아들었어요' }).count(), `내 이름 귀 ${i + 1}번: 맞혔는데 결과가 없어요`);
      if (i === 0) {
        ok((await p.locator('.mn-key b').innerText()) === q.nameKo, '맞힌 뒤 이름 소리가 크게 안 보여요');
        ok(await p.getByText('가게 · 호텔은 성 + 사마, 친해진 사람은 이름 + 상').count() === 1, '맞힌 뒤 부르는 법 한 줄이 없어요');
        const nb = await bottom(p, '.result .ob-btn.coral');
        ok(nb <= 568, `내 이름 귀: 다음 버튼이 SE 화면 밖 (${nb})`);
        ok(!(await wide(p)), '내 이름 귀 결과가 320px에서 넘쳐요');
      }
    }
    await p.waitForTimeout(450);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(450);
  }
  ok(await p.getByRole('heading', { name: `10개 중 ${10 - missed}개 알아들었어요` }).count(), '내 이름 귀: 끝 화면 제목이 이상해요');
  await p.waitForTimeout(800);
  ok(drillBody && JSON.parse(drillBody).game === 'myn', '내 이름 귀 결과를 서버에 안 보냈어요');
  const last = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).lastDrill?.myn);
  ok(last?.total === 10 && last?.ok === 9, '내 이름 귀 지난번 점수가 안 남았어요');
  await ctx.close();
}

// A-3: 대화 속 내 이름 (료칸 첫 인사)
{
  const [ctx, p] = await page({ ...seen, visitorId: 'n22c-' + Date.now(), level: 2, myName: { name: '김지훈' }, settings });
  await p.goto(BASE + '/talk/ryokan'); await p.waitForTimeout(1800);
  const said = (await p.locator('.tk-b.them .tk-main').first().innerText()).trim();
  ok(said.startsWith('키무 사마, '), `료칸 첫 인사에 내 이름이 없어요: ${said}`);
  ok((await p.locator('.opt.mint').count()) === 5, '이름을 붙여도 뜻 보기가 5개여야 해요');
  await ctx.close();
  // 이름이 없으면 그대로
  const [ctx2, p2] = await page({ ...seen, visitorId: 'n22d-' + Date.now(), level: 2, settings });
  await p2.goto(BASE + '/talk/ryokan'); await p2.waitForTimeout(1800);
  ok(!(await p2.locator('.tk-b.them .tk-main').first().innerText()).includes('사마'), '이름이 없는데 이름을 불러요');
  await ctx2.close();
}

// C-1: 여행 날짜 창의 지역 칸
const ymd = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const nextOf = (m) => { const [y, mm] = today.split('-').map(Number); return ymd(m > mm ? y : y + 1, m, 10); };
{
  const [ctx, p] = await page({ ...seen, visitorId: 'n22e-' + Date.now(), level: 1, settings });
  await p.goto(BASE + '/me'); await p.waitForTimeout(1200);
  await p.locator('.me-li', { hasText: '여행 날짜' }).click(); await p.waitForTimeout(500);
  const sh = p.getByRole('dialog', { name: '여행 날짜' });
  await sh.locator('#trip-date').fill(nextOf(7));
  await sh.getByRole('button', { name: '홋카이도' }).click(); await p.waitForTimeout(300);
  const summer = await sh.locator('.trp-slot').innerText();
  ok(summer.includes('홋카이도 여름') && summer.includes('라벤더 밭'), `7월 홋카이도가 여름 칸이 아니에요: ${summer}`);
  await sh.locator('#trip-date').fill(nextOf(1)); await p.waitForTimeout(300);
  const winter = await sh.locator('.trp-slot').innerText();
  ok(winter.includes('홋카이도 겨울') && !winter.includes('라벤더'), `1월 홋카이도가 겨울 칸이 아니에요: ${winter}`);
  await sh.locator('#trip-date').fill(nextOf(2));
  await sh.getByRole('button', { name: '후쿠오카' }).click(); await p.waitForTimeout(300);
  ok((await sh.locator('.trp-slot').innerText()).includes('다자이후'), '2월 후쿠오카에 다자이후 매화 신사가 없어요');
  ok(!(await wide(p)), '여행 날짜 창이 320px에서 넘쳐요');
  await ctx.close();
}

// C-2: 홈 꼭 만날 곳 창에 "홋카이도 여름"
{
  const [ctx, p] = await page({ ...seen, visitorId: 'n22f-' + Date.now(), level: 1, trip: { date: nextOf(7), area: 'hokkaido' }, settings });
  await p.goto(BASE + '/'); await p.waitForTimeout(1800);
  await p.getByText(/꼭 만날 곳 \d\/6/).first().click(); await p.waitForTimeout(600);
  ok(await p.getByText('홋카이도 여름').count() > 0, '홈 꼭 만날 곳 창에 "홋카이도 여름"이 없어요');
  ok(await p.getByText('라벤더 밭').count() > 0, '7월 홋카이도 꼭 만날 곳에 라벤더 밭이 없어요');
  await ctx.close();
}

await b.close();
ok(!leaks.length, '이름이 서버로 갔어요: ' + leaks.slice(0, 3).join(', '));
ok(!errs.length, '화면 오류: ' + errs.slice(0, 3).join(' / '));
console.log(fail.length ? '[next22] ✗ ' + fail.join('\n✗ ') : '[next22] 내 이름 · 내 이름 귀 · 대화 속 이름 · 계절 맞춤 꼭 만날 곳 모두 맞아요');
process.exit(fail.length ? 1 : 0);
