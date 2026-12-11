// 시안 20 (concept 11-131): 여행 짝 · 글자 크게 보기
//  - A: 여행 날짜 창 "같이 가는 사람"에서 이름 넣고 초대 링크 → /p/코드 (내가 연 화면은 "내가 보낸 짝 초대")
//  - B: 처음 온 사람이 /p/코드 → 이름 넣고 "짝 되기" → 내 탑에 두 탑 나란히
//  - B가 오늘 대화를 끝내면 A 홈에 "민지도 오늘 n층 쌓았어요", A 내 탑 꼭 만날 곳에 B 칸
//  - 짝에게 튕김 · 놓친 단어가 보이지 않음, 없는 코드는 "초대를 찾지 못했어요"
//  - 짝 끊기 → 둘 다에게서 사라짐 · 글자 크게(내 정보 화면) · 320px에서 넘치지 않음
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/pal20.mjs
import { mustPlaces, addDays } from '../src/lib/trip.js';
import { localDay } from '../src/lib/day.js';
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const today = localDay();
const tripDate = addDays(today, 12);
const seen = { seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true, me: true } };
const VA = 'pal-a-' + Date.now();

async function page(init) {
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('oracy.v1') && s) localStorage.setItem('oracy.v1', JSON.stringify(s)); }, init);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return p;
}
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

// A: 여행 날짜(오사카, 12일 뒤)가 있는 사람
const pa = await page({ visitorId: VA, ...seen, level: 1, trip: { date: tripDate, area: 'osaka' } });
await pa.goto(BASE + '/me'); await pa.waitForTimeout(1200);
await pa.locator('.me-li', { hasText: '여행 날짜' }).first().click(); await pa.waitForTimeout(500);
const sheet = pa.getByRole('dialog', { name: '여행 날짜' });
ok(await sheet.count() === 1, '여행 날짜 창이 안 떠요');
ok(await sheet.getByText('같이 가는 사람').count() === 1, '여행 날짜 창에 "같이 가는 사람"이 없어요');
await sheet.locator('#pal-nick').fill('지훈');
await sheet.getByRole('button', { name: '짝 초대 링크 보내기' }).click(); await pa.waitForTimeout(900);
ok(await sheet.getByText('아직 안 열었어요').count() === 1, '초대한 뒤 "아직 안 열었어요"가 안 보여요');
ok(!(await wide(pa)), '여행 날짜 창이 320px에서 옆으로 넘쳐요');
const mine = await pa.evaluate(async (v) => (await (await fetch('/api/v1/pal', { headers: { 'X-Visitor-Id': v } })).json()), VA);
const code = mine?.invite?.code;
ok(/^[a-z2-9]{8}$/.test(code || ''), '초대 코드가 없어요 ' + JSON.stringify(mine));

// A가 자기 링크를 열면
await pa.goto(BASE + '/p/' + code); await pa.waitForTimeout(900);
ok(await pa.getByRole('heading', { name: '내가 보낸 짝 초대' }).count() === 1, '내 링크를 열었을 때 "내가 보낸 짝 초대"가 아니에요');

// 없는 코드
await pa.goto(BASE + '/p/zzzzzzzz'); await pa.waitForTimeout(900);
ok(await pa.getByRole('heading', { name: '초대를 찾지 못했어요' }).count() === 1, '없는 코드인데 "초대를 찾지 못했어요"가 아니에요');

// B: 처음 온 사람 (소개를 안 봤어도 초대 화면으로 바로)
const pb = await page(null);
await pb.goto(BASE + '/p/' + code); await pb.waitForTimeout(1200);
ok(new URL(pb.url()).pathname === '/p/' + code, '처음 온 사람이 초대 화면 대신 다른 곳으로 갔어요 ' + pb.url());
ok(await pb.getByRole('heading', { name: '지훈과 같이 준비해요' }).count() === 1, '초대 화면 제목이 "지훈과 같이 준비해요"가 아니에요');
ok(!(await wide(pb)), '초대 화면이 320px에서 옆으로 넘쳐요');
await pb.locator('#pli-nick').fill('민지');
await pb.getByRole('button', { name: '짝 되기' }).click(); await pb.waitForTimeout(1500);
ok(new URL(pb.url()).pathname === '/tower', '짝이 된 뒤 내 탑으로 안 가요 ' + pb.url());
ok(await pb.locator('.pal-board').count() === 1, 'B 내 탑에 두 탑 판이 없어요');
ok((await pb.locator('.pal-board').innerText()).includes('지훈'), 'B 내 탑 판에 짝 이름(지훈)이 없어요');
const VBreal = await pb.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1') || '{}').visitorId);

// 이미 쓴 코드는 다시 못 씀
await pb.goto(BASE + '/p/' + code); await pb.waitForTimeout(900);
ok(await pb.getByRole('heading', { name: '초대를 찾지 못했어요' }).count() === 1, '쓴 코드를 다시 열었는데 찾지 못했다고 안 해요');

// A 홈: B가 오늘 아직 안 쌓았으면 짝 줄 없음
await pa.goto(BASE + '/'); await pa.waitForTimeout(1500);
ok(await pa.locator('.hm-pal').count() === 0, '짝이 오늘 안 쌓았는데 홈에 짝 줄이 보여요');

// B가 꼭 만날 곳 하나를 끝냄 (튕김 3번 · 놓친 단어 있음)
const must = mustPlaces('osaka', 1, []);
const tid = must[0].talk.id;
const talk = talkById(tid);
const bricks = JSON.stringify([...talk.steps.map((s) => ({ t: s.type === 'them' ? 'mint' : 'coral', s: 0, k: 0, m: '' })), { t: 'yellow', s: 1, k: 0, m: '' }]);
const made = await pb.evaluate(async ([v, id, br]) => {
  const h = { 'Content-Type': 'application/json', 'X-Visitor-Id': v };
  const r = await (await fetch('/api/v1/plays', { method: 'POST', headers: h, body: JSON.stringify({ talkId: id, level: 1, mode: 'both' }) })).json();
  const f = await fetch(`/api/v1/plays/${r.id}/finish`, { method: 'POST', headers: h, body: JSON.stringify({ crooked: true, bounces: 3, hints: 0, speakN: 0, writeN: 0, chooseN: 5, okN: 4, nearN: 0, rescueN: 0, bricks: br, words: [{ key: 'すみません', ko: '스미마셍', mean: '실례해요', say: '스미마셍', missed: true }], fixes: [], turns: [] }) });
  return f.status;
}, [VBreal, tid, bricks]);
ok(made === 200, 'B 대화 기록을 만들지 못했어요 ' + made);

// 짝에게 보이는 것: 층 · 작품 · 오늘 · 장소뿐
const seenByA = await pa.evaluate(async (v) => (await (await fetch('/api/v1/pal', { headers: { 'X-Visitor-Id': v } })).json()), VA);
ok(seenByA?.pal?.nick === '민지', 'A가 받은 짝 이름이 민지가 아니에요 ' + JSON.stringify(seenByA));
ok(seenByA?.pal?.today >= 1 && seenByA?.pal?.arts === 1 && (seenByA?.pal?.talks || []).includes(tid), 'A가 받은 짝 기록이 이상해요 ' + JSON.stringify(seenByA));
ok(JSON.stringify(Object.keys(seenByA.pal).sort()) === JSON.stringify(['arts', 'floors', 'nick', 'since', 'talks', 'today']), '짝에게 층 · 작품 · 장소 말고 다른 것이 가요 ' + Object.keys(seenByA.pal));

await pa.goto(BASE + '/'); await pa.waitForTimeout(1500);
ok(await pa.locator('.hm-pal').count() === 1, 'B가 오늘 쌓았는데 A 홈에 짝 줄이 없어요');
ok(/민지도 오늘 \d+층 쌓았어요/.test(await pa.locator('.hm-pal').innerText().catch(() => '')), 'A 홈 짝 줄 글이 이상해요');
ok(!(await wide(pa)), 'A 홈이 320px에서 넘쳐요');
await pa.locator('.hm-pal').click(); await pa.waitForTimeout(1200);
ok(new URL(pa.url()).pathname === '/tower', '짝 줄을 누르면 내 탑으로 안 가요');
const board = pa.locator('.pal-board');
ok(await board.count() === 1, 'A 내 탑에 두 탑 판이 없어요');
ok(await board.getByRole('heading', { name: `꼭 만날 곳, 둘이 1/${must.length}` }).count() === 1, 'A 꼭 만날 곳이 "둘이 1/6"이 아니에요 ' + await board.innerText().catch(() => ''));
ok(await board.locator('.pal-m.pal').count() === 1, 'A 꼭 만날 곳에 민지 칸이 하나가 아니에요');
ok(!(await board.innerText()).match(/튕|놓친|스미마셍|순위|연속/), '짝 판에 튕김 · 놓친 단어 · 순위가 보여요');
ok(!(await wide(pa)), 'A 내 탑이 320px에서 넘쳐요');

// 글자 크게: 내 정보 › 화면 › 글자 크기
await pa.goto(BASE + '/me'); await pa.waitForTimeout(1000);
await pa.locator('.me-li', { hasText: '화면' }).first().click(); await pa.waitForTimeout(400);
const disp = pa.getByRole('dialog');
ok(await disp.getByText('글자 크기').count() >= 1, '화면 창에 글자 크기가 없어요');
await disp.getByRole('button', { name: '크게' }).click(); await pa.waitForTimeout(300);
ok(await pa.evaluate(() => document.documentElement.dataset.text) === 'big', '글자 크게를 눌러도 html에 data-text="big"이 없어요');
ok(!(await wide(pa)), '글자 크게 화면 창이 넘쳐요');
await pa.keyboard.press('Escape'); await pa.waitForTimeout(300);
ok((await pa.locator('.me-li', { hasText: '화면' }).first().innerText()).includes('글자 크게'), '내 정보 화면 줄에 "글자 크게"가 안 보여요');
await pa.reload(); await pa.waitForTimeout(1000);
ok(await pa.evaluate(() => document.documentElement.dataset.text) === 'big', '새로 고침하면 글자 크게가 풀려요');
await pa.goto(BASE + '/tower'); await pa.waitForTimeout(1200);
ok(!(await wide(pa)), '글자 크게 내 탑이 320px에서 넘쳐요');

// 짝 끊기 (A)
await pa.goto(BASE + '/me'); await pa.waitForTimeout(1000);
await pa.locator('.me-li', { hasText: '여행 날짜' }).first().click(); await pa.waitForTimeout(600);
const sh2 = pa.getByRole('dialog', { name: '여행 날짜' });
ok((await sh2.innerText()).includes('민지와 짝이에요'), '여행 날짜 창에 "민지와 짝이에요"가 없어요');
await sh2.getByRole('button', { name: '짝 끊기' }).click(); await pa.waitForTimeout(200);
await sh2.getByRole('button', { name: '끊기', exact: true }).click(); await pa.waitForTimeout(900);
ok(await sh2.getByRole('button', { name: '짝 초대 링크 보내기' }).count() === 1, '짝을 끊은 뒤 초대 버튼으로 안 돌아와요');
await pb.goto(BASE + '/tower'); await pb.waitForTimeout(1200);
ok(await pb.locator('.pal-board').count() === 0, '짝을 끊었는데 B 내 탑에 판이 남아 있어요');
await pa.goto(BASE + '/'); await pa.waitForTimeout(1200);
ok(await pa.locator('.hm-pal').count() === 0, '짝을 끊었는데 A 홈에 짝 줄이 남아 있어요');

ok(errs.length === 0, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) {
  console.error('[pal20] 문제 ' + fail.length + '개\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log(`[pal20] 짝 초대 · 받기 · 홈 한 줄 · 두 탑 · 꼭 만날 곳 ${must.length}곳 · 끊기 · 글자 크게 모두 맞아요`);
