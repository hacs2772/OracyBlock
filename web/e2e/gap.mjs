// 빈칸 귀 (11-121) · 이름 귀 (11-122) 해 보기
//  - 이름 귀: 첫 화면 힌트 말 표 → 한 판 10문제. 보기는 늘 같은 다섯 (동네 · 사람 · 가게 · 음식 · 역)
//  - 맞히면 뜻 + 힌트 말 (+ 동네면 일본 지도 점). 놓친 힌트 말이 복습에 (name:)
//  - 복습 탭 "귀 열기" 선반 → 첫 화면 (예시 듣기) → 한 판 10문제
//  - 문제: 말풍선에 "삐-" 칸, 보기 5개마다 가린 자리, 소리는 앞 말 → 삐- → 뒷말. SE 화면 안
//  - 맞히면 말풍선에 가린 단어가 드러나고, 뜻 + 가린 말 + 잡은 말
//  - 놓친 문제의 잡은 말이 오늘 복습에 (서버 /words: gap:)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/gap.mjs
import { rvTile } from './rv.mjs';
import { gapRound } from '../src/lib/gap.js';
import { nameRound, NAME_KINDS } from '../src/lib/names.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'gap-' + Date.now();
const today = new Date().toLocaleDateString('sv-SE');
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 } }));
}, VIS);
// 삐- 소리(1000Hz)를 세요
await ctx.addInitScript(() => {
  window.__bleeps = 0;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const make = AC.prototype.createOscillator;
  AC.prototype.createOscillator = function () {
    const o = make.call(this);
    const set = o.frequency.setValueAtTime.bind(o.frequency);
    o.frequency.setValueAtTime = (v, t) => { if (v === 1000) window.__bleeps++; return set(v, t); };
    return o;
  };
});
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

await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
await (await rvTile(p, '빈칸 귀')).click(); await p.waitForTimeout(800);
ok(await p.getByRole('heading', { name: '모르는 말이 하나 섞여도' }).count(), '빈칸 귀 첫 화면이 없어요');
ok(!(await wide()), '빈칸 귀 첫 화면이 320 폭을 넘쳐요');
ok((await bottom('.ob-btn.coral')) <= 568, `빈칸 귀: 시작 버튼이 SE 화면 밖 (${await bottom('.ob-btn.coral')})`);
await p.locator('.gp-ex').click();
await p.waitForFunction(() => window.__bleeps > 0, null, { timeout: 6000 }).catch(() => ok(false, '빈칸 귀: 예시에서 삐- 소리가 안 나요'));
await p.waitForTimeout(1500);
const before = await p.evaluate(() => window.__bleeps);
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(800);
await p.waitForFunction((n) => window.__bleeps > n, before, { timeout: 12000 }).catch(() => ok(false, '빈칸 귀: 문제에서 삐- 소리가 안 나요'));
await play('빈칸 귀', gapRound([], 1, today, 0), async (q, i, at) => {
  const main = await p.locator('.tk-b.them .tk-main').innerText();
  if (at === 'q') {
    ok((await p.locator('.tk-b.them .gp-beep').count()) === 1 && !main.includes(q.word.ko + q.gap.ko[1]), `빈칸 귀 ${i + 1}번: 말풍선에 삐- 칸이 없어요`);
    ok((await p.locator('.dr-opt .gp-hole').count()) === 5, `빈칸 귀 ${i + 1}번: 보기에 가린 자리가 없어요`);
  }
  if (at === 'ok') {
    ok((await p.locator('.tk-b.them .gp-word').innerText()) === q.word.ko, `빈칸 귀 ${i + 1}번: 맞힌 뒤 가린 단어가 안 드러나요`);
    ok((await p.locator('.dr-pair .t').innerText()).includes(q.mean), `빈칸 귀 ${i + 1}번: 뜻이 없어요`);
    if (q.caught.length) ok((await p.locator('.gp-row').count()) === 2, `빈칸 귀 ${i + 1}번: 잡은 말이 없어요`);
  }
});

// 이름 귀
await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
await (await rvTile(p, '이름 귀')).click(); await p.waitForTimeout(800);
ok(await p.getByRole('heading', { name: '처음 듣는 이름이 나와도' }).count(), '이름 귀 첫 화면이 없어요');
ok((await p.locator('.nm-kinds > div').count()) === 5, '이름 귀: 힌트 말 표가 다섯 줄이 아니에요');
ok(!(await wide()), '이름 귀 첫 화면이 320 폭을 넘쳐요');
ok((await bottom('.ob-btn.coral')) <= 568, `이름 귀: 시작 버튼이 SE 화면 밖 (${await bottom('.ob-btn.coral')})`);
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(800);
await play('이름 귀', nameRound(today, 0), async (q, i, at) => {
  if (at === 'q') {
    const order = await p.locator('.dr-opt').evaluateAll((els) => els.map((e) => e.dataset.k));
    ok(order.join() === NAME_KINDS.map(([, l]) => l).join(), `이름 귀 ${i + 1}번: 보기 순서가 바뀌었어요`);
    ok((await p.locator('.tk-b.them .nm-name').innerText()) === q.name.ko, `이름 귀 ${i + 1}번: 말풍선에 이름 표시가 없어요`);
    ok((await p.locator('.tk-qh').innerText()).includes(q.name.ko), `이름 귀 ${i + 1}번: 물음에 이름이 없어요`);
  }
  if (at === 'ok') {
    ok((await p.locator('.an-mean').innerText()) === q.mean, `이름 귀 ${i + 1}번: 뜻이 없어요`);
    ok((await p.locator('.nm-why').innerText()).includes(q.answer), `이름 귀 ${i + 1}번: 힌트 한 줄이 없어요`);
    ok((await p.locator('.nm-map').count()) === (q.kind === 'town' ? 1 : 0), `이름 귀 ${i + 1}번: 지도가 ${q.kind === 'town' ? '없어요' : '나와요'}`);
  }
});

const words = await p.evaluate(async (v) => (await fetch('/api/v1/words', { headers: { 'X-Visitor-Id': v } })).json(), VIS);
for (const pre of ['gap:', 'name:']) ok(words.some((w) => w.key.startsWith(pre)), `${pre} 놓친 단어가 복습에 없어요`);

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('✗ ' + fail.length + '\n' + fail.map((x) => '  ' + x).join('\n')); process.exit(1); }
console.log('빈칸 귀 · 이름 귀: 문제 없음');
