// 이번 주 내 귀 (11-120) 해 보기
//  - 지난주 기록이 없으면 내 탑 탭에 카드가 없어요
//  - 지난주 기록(서버 /progress 답을 바꿔 넣어요)이 있으면 맨 위에 카드: 만난 사람 · 들은 말 · 알아들음 · 단어 · 작품
//  - 단어를 누르면 들려줘요, "놓친 단어 복습"은 복습 탭으로, "사진으로 보내기"는 지난주 카드가 골라진 보내기 창
//  - SE(320) 폭을 넘치지 않아요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/week.mjs
import { GAME_TALKS } from '../src/content/build.js';
import { lastWeek, weekSummary } from '../src/lib/week.js';
import { localDay } from '../src/lib/day.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'week-' + Date.now();
const today = localDay();
const { from } = lastWeek(today);
const addDays = (d, n) => new Date(new Date(d + 'T00:00:00Z').getTime() + n * 864e5).toISOString().slice(0, 10);

// 지난주 대화 셋 (하나는 상대 말 하나를 놓침), 그 전 주에 한 번 만난 사람 하나
const talks = GAME_TALKS.filter((t) => t.steps.filter((s) => s.type === 'them').length >= 2).slice(0, 4);
const mk = (talk, day, missFirst = false) => {
  const firstThem = talk.steps.find((s) => s.type === 'them').idx;
  return { talkId: talk.id, day, level: talk.level, crooked: false, bounces: 0, bricks: JSON.stringify([...talk.steps.map((s) => (missFirst && s.idx === firstThem ? { t: 'coral', s: 0, k: 0, m: 'x' } : { t: 'mint', s: 0, k: 0, m: '' })), { t: 'gold', s: 0, k: 0, m: '' }]) };
};
const plays = [mk(talks[0], addDays(from, 5), true), mk(talks[1], addDays(from, 3)), mk(talks[2], addDays(from, 1)), mk(talks[3], addDays(from, 2)), mk(talks[3], addDays(from, -6))];
const want = weekSummary(plays, today);
let fake = false;

const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
await p.route('**/api/v1/progress', async (route) => {
  const r = await route.fetch();
  if (!fake) return route.fulfill({ response: r });
  const j = await r.json();
  return route.fulfill({ response: r, json: { ...j, plays } });
});
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

// 기록 없음 → 카드 없음
await p.goto(BASE + '/tower?tab=rec'); await p.waitForTimeout(1500);
ok(!(await p.locator('.wk-card').count()), '지난주 기록이 없는데 카드가 나와요');

// 지난주 기록 → 카드
fake = true;
await p.goto(BASE + '/tower?tab=rec'); await p.waitForTimeout(1800);
const card = p.locator('.wk-card');
ok(await card.count(), '지난주 기록이 있는데 카드가 없어요');
if (await card.count()) {
  const txt = await card.innerText();
  ok(txt.includes(want.label), `날짜가 없어요 (${want.label})`);
  ok(txt.includes(`${want.people}명`) && txt.includes(`${want.lines}줄`) && txt.includes(`${want.acc}%`), `숫자가 이상해요: ${txt.slice(0, 120)}`);
  ok((await p.locator('.wk-chip.on').count()) === want.fresh.length, '새로 알아들은 단어 수가 달라요');
  ok((await p.locator('.wk-chip:not(.on)').count()) === want.missed.length && want.missed.length > 0, '놓친 단어 수가 달라요');
  ok((await p.locator('.wk-art').count()) === want.works.length, '작품 수가 달라요');
  ok(!(await wide()), '내 탑 화면이 320 폭을 넘쳐요');
  const top = await p.evaluate(() => {
    const c = document.querySelector('.wk-card').getBoundingClientRect().top;
    const h = document.querySelector('.title-row h1')?.getBoundingClientRect().top ?? 1e9;
    return c < h;
  });
  ok(top, '카드가 내 탑 제목보다 위에 있지 않아요');
  await p.locator('.wk-chip.on').first().click(); await p.waitForTimeout(200);
  // 보내기 창
  await p.getByRole('button', { name: '사진으로 보내기' }).click(); await p.waitForTimeout(800);
  ok(await p.locator('.sc-week').count(), '보내기 창에 지난주 카드가 없어요');
  ok(await p.locator('.seg.on', { hasText: '지난주' }).count(), '보내기 창에서 지난주가 골라져 있지 않아요');
  ok(!(await wide()), '보내기 창이 320 폭을 넘쳐요');
  const over = await p.evaluate(() => { const c = document.querySelector('.sc-week'); return [...c.children].some((k) => k.getBoundingClientRect().bottom > c.getBoundingClientRect().bottom + 1); });
  ok(!over, '지난주 카드 안 내용이 카드 밖으로 넘쳐요');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  if (await p.locator('.sc-week').count()) await p.locator('[aria-label="닫기"]').first().click().catch(() => {});
  await p.waitForTimeout(300);
  await p.getByRole('link', { name: '놓친 단어 복습' }).click(); await p.waitForTimeout(800);
  ok(p.url().endsWith('/review'), '놓친 단어 복습이 복습 탭으로 안 가요');
}

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('✗ ' + fail.length + '\n' + fail.map((x) => '  ' + x).join('\n')); process.exit(1); }
console.log(`이번 주 내 귀 문제 없음 (${want.people}명 · ${want.lines}줄 · ${want.acc}% · 새 단어 ${want.fresh.length} · 놓친 단어 ${want.missed.length})`);
