// 연습장 정리 (11-112) · 내 귀 지도 (11-113) · 이야기 귀 (11-114) 해 보기
//  - 복습 탭: "오늘은 이거" 하나 + 선반 셋 (접으면 두 개 + 더 보기, 펼치면 모두). 펼친 선반은 기억
//  - 이야기 귀: 이야기 다섯 × 물음 둘. 물음 1 → 열쇠 단어, 물음 2 → 뜻 + 요점 단어 + 이렇게 받아요. SE 화면 안
//  - 내 귀 지도: 온천 대화에서 상대 말 둘을 놓친 기록 → 내 탑 탭 카드에서 숙소 · 온천이 "약해요" → 판 화면 → 놓친 말만 한 판
//  - 놓친 단어가 오늘 복습에 (서버 /words: sty: · plc:)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/drills5.mjs
import { rvTile } from './rv.mjs';
import { storyRound } from '../src/lib/story.js';
import { placeMissRound } from '../src/lib/place.js';
import { boardMissed } from '../src/lib/ears.js';
import { talkById } from '../src/content/build.js';
import { SHELVES } from '../src/lib/shelf.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'drl5-' + Date.now();
const today = new Date().toLocaleDateString('sv-SE');
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);

/** 한 판 돌기: 3번째 문제는 두 번 틀려요. 문제마다 SE 화면 안인지 봐요 */
async function play(name, qs, each) {
  let missed = 0;
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const shown = await p.locator('.dr-opt').evaluateAll((els) => els.map((e) => e.dataset.k));
    ok(shown.length === 5 && shown.includes(q.answer) && shown.every((s) => q.options.includes(s)), `${name} ${i + 1}번: 보기가 이상해요 ${shown.join('/')} (${q.answer})`);
    ok((await bottom('.dr-opt')) <= 568, `${name} ${i + 1}번: 보기가 SE 화면 밖 (${await bottom('.dr-opt')})`);
    ok(!(await wide()), `${name} ${i + 1}번: 문제 화면이 320 폭을 넘쳐요`);
    if (each) await each(q, i, 'q');
    if (i === 2) {
      const bad = shown.filter((t) => t !== q.answer);
      await p.locator(`.dr-opt[data-k="${cssq(bad[0])}"]`).click(); await p.waitForTimeout(500);
      await p.locator(`.dr-opt[data-k="${cssq(bad[1])}"]`).click(); await p.waitForTimeout(600);
      ok(await p.getByRole('heading', { name: '퉁. 이번에는 놓쳤어요' }).count(), `${name}: 두 번 틀렸는데 답을 안 보여 줘요`);
      missed++;
    } else {
      await p.locator(`.dr-opt[data-k="${cssq(q.answer)}"]`).click(); await p.waitForTimeout(600);
      ok(await p.getByRole('heading', { name: '딸깍! 알아들었어요' }).count(), `${name} ${i + 1}번: 맞혔는데 결과가 없어요`);
    }
    const nb = await bottom('.result .ob-btn.coral');
    ok(nb <= 568, `${name} ${i + 1}번(${q.place || q.group || q.ask}): 다음 버튼이 SE 화면 밖 (${nb})`);
    ok(!(await wide()), `${name} ${i + 1}번: 결과 화면이 320 폭을 넘쳐요`);
    if (each) await each(q, i, 'ok');
    await p.waitForTimeout(450);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(450);
  }
  ok(await p.getByRole('heading', { name: `${qs.length}개 중 ${qs.length - missed}개 알아들었어요` }).count(), `${name}: 끝 화면 제목이 이상해요`);
  ok(await p.getByText(/오늘 복습에 넣었어요/).count(), `${name}: 놓친 단어를 복습에 넣었다는 말이 없어요`);
  await p.waitForTimeout(800);
}

// 복습 탭: 오늘은 이거 + 선반
await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
ok((await p.locator('.rv-today').innerText()).includes('장소 한 판'), '처음 온 사람에게 오늘은 이거가 장소 한 판이 아니에요');
ok((await p.locator('.rv-door').count()) === 3, '연습장 선반 문이 셋이 아니에요');
ok(!(await wide()), '복습 탭이 320 폭을 넘쳐요');
await p.locator('.rv-door[data-k="ear"]').click(); await p.waitForTimeout(300);
ok((await p.locator('.rv-li').count()) === SHELVES[0][2].length, `귀 열기 선반을 열었는데 연습이 ${SHELVES[0][2].length}개가 아니에요`);
ok(!(await wide()), '선반 목록이 320 폭을 넘쳐요');
const wrapped = await p.$$eval('.rv-li-t b', (els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
ok(!wrapped.length, '선반 목록에서 이름이 잘려요: ' + wrapped.join(', '));
await p.reload(); await p.waitForTimeout(1500);
ok((await p.locator('.rv-li').count()) === SHELVES[0][2].length, '새로 고치면 열린 선반이 닫혀요');
await p.locator('.rv-back').click(); await p.waitForTimeout(300);
ok((await p.locator('.rv-door').count()) === 3, '뒤로 가기로 연습장에 안 돌아와요');

// 이야기 귀
await (await rvTile(p, '이야기 귀')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '다 못 알아들어도 괜찮아요' }).count(), '이야기 귀 첫 화면이 없어요');
ok((await bottom('.ob-btn.coral')) <= 568, '이야기 귀: 시작 버튼이 SE 화면 밖');
ok(!(await wide()), '이야기 귀 첫 화면이 320 폭을 넘쳐요');
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(700);
const sqs = storyRound(today, 0);
await play('이야기 귀', sqs, async (q, i, at) => {
  if (at === 'q') {
    ok((await p.locator('.dr-tag').innerText()).includes('물음 ' + q.qn), `이야기 ${i + 1}번: 꼬리표에 물음 번호가 없어요`);
    ok((await p.locator('.tk-qh').innerText()).trim() === q.ask, `이야기 ${i + 1}번: 물음이 이상해요`);
  }
  if (at === 'ok' && q.qn === 2) {
    ok((await p.locator('.sy-mean').innerText()).trim() === q.mean, `이야기 ${i + 1}번: 뜻이 안 보여요`);
    ok((await p.locator('.dr-ok .dr-piece').count()) === 3, `이야기 ${i + 1}번: 요점 단어 셋이 안 보여요`);
    ok((await p.locator('.sy-reply').innerText()).includes(q.reply[1]), `이야기 ${i + 1}번: 이렇게 받아요가 없어요`);
  }
  if (at === 'ok' && q.qn === 1) ok((await p.locator('.result .ob-btn.coral').innerText()).includes('물음 2'), `이야기 ${i + 1}번: 다음 버튼이 물음 2가 아니에요`);
});
await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
ok(await (await rvTile(p, '이야기 귀')).getByText('9/10').count(), '연습장 타일에 이야기 귀 지난번 결과가 없어요');

// 내 귀 지도: 온천에서 상대 말 둘을 놓친 기록을 만들어요
const onsen = talkById('onsen');
const them = onsen.steps.filter((s) => s.type === 'them');
const bricks = onsen.steps.map((s) => (s.type === 'them' && (s.idx === them[0].idx || s.idx === them[1].idx) ? { t: 'mint', s: 0, k: 0, m: '', g: 1 } : { t: s.type === 'them' ? 'mint' : 'coral', s: 0, k: 0, m: '' }));
bricks.push({ t: 'yellow', s: 1, k: 0, m: '' });
const made = await p.evaluate(async ([v, b]) => {
  const h = { 'Content-Type': 'application/json', 'X-Visitor-Id': v };
  const r = await (await fetch('/api/v1/plays', { method: 'POST', headers: h, body: JSON.stringify({ talkId: 'onsen', level: 1, mode: 'both' }) })).json();
  const f = await fetch(`/api/v1/plays/${r.id}/finish`, { method: 'POST', headers: h, body: JSON.stringify({ crooked: true, bounces: 2, hints: 0, speakN: 0, writeN: 0, chooseN: 5, okN: 5, nearN: 0, rescueN: 0, bricks: JSON.stringify(b), words: [], fixes: [], turns: [] }) });
  return f.status;
}, [VIS, bricks]);
ok(made === 200, '대화 기록을 만들지 못했어요 ' + made);
await p.goto(BASE + '/tower?tab=rec'); await p.waitForTimeout(1800);
const card = p.locator('.em-card');
ok(await card.count(), '내 탑 탭에 귀 지도가 없어요');
ok(await card.locator('.em-row', { hasText: '숙소 · 온천' }).locator('small.weak').count(), '귀 지도: 숙소 · 온천이 약해요로 안 나와요');
ok((await card.locator('.em-row').count()) === 6, '귀 지도: 판이 여섯이 아니에요');
ok(!(await wide()), '내 탑 탭이 320 폭을 넘쳐요');
await card.locator('.em-row', { hasText: '숙소 · 온천' }).click(); await p.waitForTimeout(1500);
ok(p.url().includes('/ear?b=stay'), '귀 지도에서 판을 누르면 판 화면으로 가야 해요');
const first = p.locator('.ea-row').first();
ok((await first.innerText()).includes(onsen.place) && (await first.locator('.ea-st.miss').innerText()).includes('놓친 말 2'), '판 화면: 온천이 놓친 말 2로 맨 위에 안 나와요');
ok(!(await wide()), '판 화면이 320 폭을 넘쳐요');
await p.locator('.ea-go').click(); await p.waitForTimeout(1500);
const plays = await p.evaluate(async (v) => (await (await fetch('/api/v1/progress', { headers: { 'X-Visitor-Id': v } })).json()).plays, VIS);
const mqs = placeMissRound('stay', boardMissed('stay', plays), today, 0, { done: ['onsen'], maxLevel: 1 });
ok((await p.locator('.talk-top .ttl').innerText()).includes('놓친 말'), '놓친 말만 한 판 제목이 아니에요');
await play('놓친 말만 한 판', mqs);

// 놓친 단어가 오늘 복습에
const words = await p.evaluate(async (v) => (await fetch('/api/v1/words', { headers: { 'X-Visitor-Id': v } })).json(), VIS);
const keys = words.map((w) => w.key);
for (const pre of ['sty:', 'plc:']) ok(keys.some((k) => k.startsWith(pre)), `${pre} 놓친 단어가 복습에 없어요`);

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('✗ ' + fail.length + '\n' + fail.map((x) => '  ' + x).join('\n')); process.exit(1); }
console.log('연습장 정리 · 내 귀 지도 · 이야기 귀: 문제 없음');
