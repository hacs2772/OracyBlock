// 단어 하나로 다시 (11-118) · 빠른 말 귀 (11-119) 해 보기
//  - 빠른 말 귀: 첫 화면 소리 여섯 가지 → 한 판 10문제. 맞힌 뒤 빠르게 · 천천히 나란히 + 들어 보기 둘 + 소리 한 줄
//  - 복습 탭 "대답하기" 선반 → 첫 화면 → 한 판 10문제. 장면 상자 + 내 긴 말 + 상대 "에?" + 보기 5개가 SE 화면 안
//  - 맞히면 상대가 단어를 되짚고, "짧게 말하면" 한 줄
//  - 놓친 단어가 오늘 복습에 (서버 /words: one: · fast:)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/drills7.mjs
import { rvTile } from './rv.mjs';
import { onewordRound } from '../src/lib/oneword.js';
import { fastRound, FAST_RULE } from '../src/lib/fast.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'drl7-' + Date.now();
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

// 단어 하나로 다시
await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
await (await rvTile(p, '단어 하나로 다시')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: /길게 말했는데/ }).count(), '단어 하나로 다시 첫 화면이 없어요');
ok(!(await wide()), '단어 하나로 다시 첫 화면이 320 폭을 넘쳐요');
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(800);
await play('단어 하나로 다시', onewordRound(today, 0), async (q, i, at) => {
  if (at === 'q') {
    ok((await p.locator('.ow-scene').innerText()).includes(q.scene), `단어 하나로 다시 ${i + 1}번: 장면 상자가 없어요`);
    ok((await p.locator('.tk-b.me .tk-main').innerText()) === q.me.ko, `단어 하나로 다시 ${i + 1}번: 내 말풍선이 이상해요`);
  }
  if (at === 'ok') {
    ok((await p.locator('.ow-short').innerText()).includes(q.short.ko), `단어 하나로 다시 ${i + 1}번: 짧게 말하면이 없어요`);
    if (i !== 2) ok((await p.locator('.dr-pair .t').innerText()).includes(q.back.ko), `단어 하나로 다시 ${i + 1}번: 상대가 알아듣는 말이 없어요`);
  }
});

// 빠른 말 귀
await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
await (await rvTile(p, '빠른 말 귀')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '친구끼리 하는 빠른 말' }).count(), '빠른 말 귀 첫 화면이 없어요');
ok((await p.locator('.fs-rules > div').count()) === 6, '빠른 말 귀: 소리 여섯 가지가 안 보여요');
ok(!(await wide()), '빠른 말 귀 첫 화면이 320 폭을 넘쳐요');
ok((await bottom('.ob-btn.coral')) <= 568, `빠른 말 귀: 시작 버튼이 SE 화면 밖 (${await bottom('.ob-btn.coral')})`);
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(800);
await play('빠른 말 귀', fastRound(today, 0), async (q, i, at) => {
  if (at === 'ok') {
    const cmp = await p.locator('.fs-cmp').innerText();
    ok(cmp.includes(q.piece.ko) && cmp.includes(q.piece.slowKo), `빠른 말 귀 ${i + 1}번: 빠르게 · 천천히가 없어요`);
    ok((await p.locator('.ln-rule').innerText()).includes(FAST_RULE[q.rule].name), `빠른 말 귀 ${i + 1}번: 소리 한 줄이 없어요`);
    ok((await p.locator('.fs-btns button').count()) === 2, `빠른 말 귀 ${i + 1}번: 들어 보기 버튼이 둘이 아니에요`);
  }
});

const words = await p.evaluate(async (v) => (await fetch('/api/v1/words', { headers: { 'X-Visitor-Id': v } })).json(), VIS);
for (const pre of ['one:', 'fast:']) ok(words.some((w) => w.key.startsWith(pre)), `${pre} 놓친 단어가 복습에 없어요`);

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('✗ ' + fail.length + '\n' + fail.map((x) => '  ' + x).join('\n')); process.exit(1); }
console.log('단어 하나로 다시 · 빠른 말 귀: 문제 없음');
