// 사흘 동안 같은 사람 (11-117) 해 보기 (아이폰 SE 320×568)
//  - 학습 판: 첫날만 보이고 "사흘 이야기" 표시, 둘째 날은 잠겨 있어요
//  - 첫날 대화를 끝내면 끝 화면에 "내일 둘째 날이 열려요", 홈에는 "둘째 날은 내일 열려요"
//  - 다음 날(서버 기록의 날짜를 하루 앞으로 당겨서): 홈 "다시 만날 사람" 맨 위에 둘째 날, 시작 창에 어제 들은 말 3개
//  - 셋째 날을 끝내면 사흘 작품 3개가 나란히
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/arcs.mjs
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'arcs-' + Date.now();
const dayAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv-SE'); };
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, level: 1, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0, talkMode: 'both' } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

/** 서버 /progress의 기록 날짜를 바꿔요: shift[talkId] = 며칠 전, extra = 더할 기록 */
let shift = null;
let extra = [];
await p.route('**/api/v1/progress', async (route) => {
  const r = await route.fetch();
  if (!shift) return route.fulfill({ response: r });
  const j = await r.json();
  const plays = (j.plays || []).map((x) => (x.talkId in shift ? { ...x, day: dayAgo(shift[x.talkId]) } : x));
  const base = plays.find((x) => x.talkId === 'archaru1');
  j.plays = [...plays, ...extra.map(([id, n]) => ({ ...(base || {}), talkId: id, day: dayAgo(n) }))];
  return route.fulfill({ response: r, json: j });
});

/** 대화 하나 끝까지 (알아듣고 대답하기) */
async function playTalk(id) {
  const talk = talkById(id);
  await p.goto(BASE + '/talk/' + id + '?mode=both');
  await p.waitForTimeout(1200);
  let last = -1;
  for (let guard = 0; guard < 40; guard++) {
    if (await p.getByRole('heading', { name: '대화 하나 완성!' }).count()) return true;
    if (await p.locator('.opt.mint').count()) {
      const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
      const s = talk.steps.find((x) => x.idx > last && x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)));
      if (!s) { fail.push(`${id}: 상대 말을 못 찾음 ${said}`); return false; }
      last = s.idx;
      const M = ((s.line.ko === said ? null : s.alts.find((a) => a.ko === said)) || s.line).mean;
      const texts = (await p.locator('.opt.mint').allInnerTexts()).map((t) => t.trim());
      ok(texts.length === 5 && texts.includes(M), `${id} ${s.idx}: 뜻 보기가 이상해요`);
      await p.locator('.opt.mint').nth(texts.indexOf(M)).click();
      await p.waitForTimeout(450);
      await p.getByRole('button', { name: '대답하러 가기' }).click();
      await p.waitForTimeout(350);
      continue;
    }
    const me = talk.steps[last + 1];
    if (!me || me.type !== 'me') { fail.push(`${id}: 내 차례가 아니에요 (${last})`); return false; }
    last = me.idx;
    const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
    const o = me.options.find((x) => shown.includes(x.natural.ko));
    if (!o) { fail.push(`${id} ${me.idx}: 맞는 대답이 보기에 없어요`); return false; }
    await p.locator('.opt').nth(shown.indexOf(o.natural.ko)).click();
    await p.waitForTimeout(500);
    for (let k = 0; k < 2; k++) {
      const n = p.locator('.result .ob-btn.coral');
      if (await n.count()) { await n.first().click(); await p.waitForTimeout(350); }
    }
  }
  return !!(await p.getByRole('heading', { name: '대화 하나 완성!' }).count());
}

// 1. 학습 판: 첫날만, "사흘 이야기" 표시
await p.goto(BASE + '/learn?in=all');
await p.waitForTimeout(1500);
const spot1 = p.locator('.spot', { hasText: '게스트하우스 첫날' });
ok(await spot1.count() === 1, '학습 판에 게스트하우스 첫날이 없어요');
ok(await spot1.locator('.lr-arc').count() === 1, '첫날에 "사흘 이야기" 표시가 없어요');
ok(await p.locator('.spot', { hasText: '게스트하우스 둘째 날' }).count() === 0, '안 열린 둘째 날이 학습 판에 보여요');
ok(!(await wide()), '학습 판이 320 폭을 넘쳐요');

// 2. 첫날 끝: 내일 둘째 날
ok(await playTalk('archaru1'), '첫날 대화를 못 끝냈어요');
await p.waitForTimeout(1500);
const end1 = p.locator('.ar-end');
ok(await end1.count() === 1 && /내일 둘째 날이 열려요/.test(await end1.innerText()), '첫날 끝 화면에 "내일 둘째 날이 열려요"가 없어요');
ok(!(await wide()), '첫날 끝 화면이 320 폭을 넘쳐요');
await p.screenshot({ path: (process.env.SHOT || '.') + '/arc-end1.png' }).catch(() => {});

// 3. 같은 날 홈: 내일 열려요
await p.goto(BASE + '/');
await p.waitForTimeout(1500);
const wait = p.locator('.ar-wait');
ok(await wait.count() === 1 && /치히로/.test(await wait.innerText()) && /둘째 날은 내일 열려요/.test(await wait.innerText()), '홈에 "둘째 날은 내일 열려요"가 없어요');
ok(await p.locator('.mt-row:not(.ar-row)', { hasText: '게스트하우스 첫날' }).count() === 0, '첫날이 다시 만나기 줄에도 나와요');

// 4. 다음 날: 둘째 날이 열려요 (기록 날짜를 하루 앞으로)
shift = { archaru1: 1 };
await p.goto(BASE + '/');
await p.waitForTimeout(1500);
const row2 = p.locator('button.ar-row');
ok(await row2.count() === 1 && /둘째 날 열렸어요/.test(await row2.innerText()), '다음 날 홈에 둘째 날 줄이 없어요');
ok(await p.locator('.mt-row:not(.ar-row)', { hasText: '게스트하우스 첫날' }).count() === 0, '다음 날 첫날이 다시 만나기 줄에도 나와요 (둘째 날과 겹쳐요)');
ok(!(await wide()), '홈이 320 폭을 넘쳐요');
await p.screenshot({ path: (process.env.SHOT || '.') + '/arc-home.png' }).catch(() => {});
if (await row2.count()) {
  await row2.click();
  await p.waitForTimeout(700);
  const sheet = p.locator('.msk');
  ok(/어제 만난 치히로 · 둘째 날/.test(await sheet.innerText()), '시작 창에 "어제 만난 치히로 · 둘째 날"이 없어요');
  ok(await p.locator('.ar-rw').count() === 3, '시작 창에 어제 들은 말이 3개가 아니에요');
  ok(!(await wide()), '시작 창이 320 폭을 넘쳐요');
  await p.screenshot({ path: (process.env.SHOT || '.') + '/arc-sheet.png' }).catch(() => {});
  await p.locator('.msk-card', { hasText: '알아듣기' }).click();
  await p.waitForTimeout(1000);
  ok(/\/talk\/archaru2/.test(p.url()), '둘째 날 대화로 가지 않아요: ' + p.url());
}
await p.goto(BASE + '/learn?in=all');
await p.waitForTimeout(1500);
ok(await p.locator('.spot', { hasText: '게스트하우스 둘째 날' }).count() === 1, '열린 둘째 날이 학습 판에 없어요');
ok(await p.locator('.spot', { hasText: '게스트하우스 셋째 날' }).count() === 0, '안 열린 셋째 날이 학습 판에 보여요');

// 5. 셋째 날 끝: 사흘 작품 나란히 (첫날 2일 전, 둘째 날 어제)
shift = { archaru1: 2 };
extra = [['archaru2', 1]];
await p.goto(BASE + '/');
await p.waitForTimeout(1200);
ok(/셋째 날 열렸어요/.test(await p.locator('button.ar-row').innerText().catch(() => '')), '셋째 날 줄이 없어요');
ok(await playTalk('archaru3'), '셋째 날 대화를 못 끝냈어요');
await p.waitForTimeout(1500);
const end3 = p.locator('.ar-end3');
ok(await end3.count() === 1 && /치히로와 보낸 사흘/.test(await end3.innerText()), '셋째 날 끝 화면 카드가 없어요');
ok(await p.locator('.ar-trio-c').count() === 3, '사흘 작품이 3개가 아니에요');
ok(await p.locator('.ar-trio-c').first().locator('.art-p').count() > 0, '첫날 작품이 비어 있어요');
ok(!(await wide()), '셋째 날 끝 화면이 320 폭을 넘쳐요');
await end3.scrollIntoViewIfNeeded().catch(() => {});
await p.screenshot({ path: (process.env.SHOT || '.') + '/arc-end3.png' }).catch(() => {});

// 6. 다 끝낸 날: 홈에 사흘 이야기 줄이 없어요
extra = [['archaru2', 1], ['archaru3', 0]];
await p.goto(BASE + '/');
await p.waitForTimeout(1200);
ok(await p.locator('.ar-row', { hasText: '치히로' }).count() === 0, '사흘을 다 끝냈는데 홈에 남아요');

await b.close();
if (errs.length) fail.push('화면 오류: ' + errs.join(' | '));
if (fail.length) {
  console.log('✗ 사흘 이야기\n' + fail.map((x) => '  ' + x).join('\n'));
  process.exit(1);
}
console.log('사흘 이야기 문제 없음');
