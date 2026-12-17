// 외래어 귀 (11-115) · 어디서 들었을까 (11-116) 해 보기
//  - 외래어 귀: 섞어서 10문제, 맞힌 뒤 소리 규칙 한 줄. 문제마다 SE 화면 안
//  - 어디서 들었을까: 보기가 그림 5개(판이 모두 다름), 맞힌 뒤 장소 이름 + 같은 곳에서 또 들을 말. 아직 안 끝낸 곳 그림은 흐리게
//  - 놓친 단어가 오늘 복습에 (서버 /words: loan: · where:)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/drills6.mjs
import { rvTile } from './rv.mjs';
import { loanRound } from '../src/lib/loan.js';
import { whereRound } from '../src/lib/where.js';
import { boardOf } from '../src/lib/place.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'drl6-' + Date.now();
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

// 외래어 귀
await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
await (await rvTile(p, '외래어 귀')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '어떤 말을 들어 볼까요?' }).count(), '외래어 귀 첫 화면이 없어요');
ok(!(await wide()), '외래어 귀 첫 화면이 320 폭을 넘쳐요');
await p.locator('.cl-places .ob-btn', { hasText: '섞어서' }).click(); await p.waitForTimeout(700);
await play('외래어 귀', loanRound('mix', today, 0), async (q, i, at) => {
  if (at === 'ok' && i !== 2) ok((await p.locator('.ln-rule').innerText()).includes(q.rule[0]), `외래어 귀 ${i + 1}번: 소리 규칙이 없어요`);
});

// 어디서 들었을까
await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
await (await rvTile(p, '어디서 들었을까')).click(); await p.waitForTimeout(800);
ok(await p.getByRole('heading', { name: '한마디로 어딘지 맞혀요' }).count(), '어디서 들었을까 첫 화면이 없어요');
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(900);
await play('어디서 들었을까', whereRound(today, 0, []), async (q, i, at) => {
  if (at === 'q') {
    ok((await p.locator('.dr-opt svg').count()) >= 5, `어디서 들었을까 ${i + 1}번: 그림 보기가 없어요`);
    ok((await p.locator('.dr-opt .wh-dim').count()) === 5, `어디서 들었을까 ${i + 1}번: 안 끝낸 곳 그림이 흐리지 않아요`);
    ok(new Set(q.options.map(boardOf)).size === 5, `어디서 들었을까 ${i + 1}번: 같은 판 그림이 둘`);
  }
  if (at === 'ok') ok((await p.locator('.sy-reply').innerText()).includes(q.more.ko), `어디서 들었을까 ${i + 1}번: 같은 곳에서 또 들을 말이 없어요`);
});

// 놓친 단어가 오늘 복습에
const words = await p.evaluate(async (v) => (await fetch('/api/v1/words', { headers: { 'X-Visitor-Id': v } })).json(), VIS);
const keys = words.map((w) => w.key);
for (const pre of ['loan:', 'where:']) ok(keys.some((k) => k.startsWith(pre)), `${pre} 놓친 단어가 복습에 없어요`);

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('✗ ' + fail.length + '\n' + fail.map((x) => '  ' + x).join('\n')); process.exit(1); }
console.log('외래어 귀 · 어디서 들었을까: 문제 없음');
