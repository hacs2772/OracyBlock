// 반말 귀 (11-102) · 헤어질 때 (11-103) · 출발 전 한 판 (11-104) 해 보기
//  - 복습 탭 연습장 타일 → 반말 귀 · 헤어질 때. 끝나면 타일에 "지난번 n/10"
//  - 문제마다: 보기 5개 · 맞힌 뒤 "다음" 버튼이 아이폰 SE(320×568) 안에, 가로로 넘치지 않음
//  - 반말 귀: 말풍선에 "반말" 표시, 맞힌 뒤 줄인 말 = 원래 말. 헤어질 때: 맞힌 뒤 대답 여섯 가지
//  - 출발 전 한 판: 여행 2일 전이면 홈에 카드 → 꼬리표가 붙은 섞인 10문제 → 끝 화면에 연습마다 맞힌 수 · 약한 연습 가기
//  - 놓친 단어가 오늘 복습에 (서버 /words: cas: · bye: · 섞어서는 원래 연습 키)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/drills2.mjs
import { rvTile } from './rv.mjs';
import { casRound } from '../src/lib/casual.js';
import { byeRound } from '../src/lib/bye.js';
import { mixRound, MIX_KINDS } from '../src/lib/mix.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'drl2-' + Date.now();
const today = new Date().toLocaleDateString('sv-SE');
const inTwo = new Date(Date.now() + 2 * 86400000).toLocaleDateString('sv-SE');
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript(([v, trip]) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 }, trip: { date: trip, area: 'osaka' } }));
}, [VIS, inTwo]);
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
    ok(nb <= 568, `${name} ${i + 1}번(${q.kind || q.cut || q.reply}): 다음 버튼이 SE 화면 밖 (${nb})`);
    ok(!(await wide()), `${name} ${i + 1}번: 결과 화면이 320 폭을 넘쳐요`);
    if (each) await each(q, i, 'ok');
    await p.waitForTimeout(450);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(450);
  }
  ok(await p.getByRole('heading', { name: `10개 중 ${10 - missed}개 알아들었어요` }).count(), `${name}: 끝 화면 제목이 이상해요`);
  ok(await p.getByText(/오늘 복습에 넣었어요/).count(), `${name}: 놓친 단어를 복습에 넣었다는 말이 없어요`);
  await p.waitForTimeout(800);
}

// 반말 귀
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
await (await rvTile(p, '반말 귀')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '줄여서 빨리 말해요' }).count(), '반말 귀 첫 화면이 없어요');
ok((await p.locator('.cs-item').count()) === 12, '반말 귀: 줄인 말 열두 가지가 안 보여요');
ok(!(await wide()), '반말 귀 첫 화면이 320 폭을 넘쳐요');
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(700);
await play('반말 귀', casRound(today, 0), async (q, i, at) => {
  if (at === 'q' && i === 0) ok(await p.locator('.tk-b.them .tag-casual', { hasText: '반말' }).count(), '반말 귀: 말풍선에 반말 표시가 없어요');
  if (at === 'ok') {
    const cut = (await p.locator('.cs-cut').innerText()).replace(/\s+/g, ' ');
    ok(cut.includes(q.short.ko) && cut.includes(q.full.ko), `반말 귀 ${i + 1}번: 줄인 말 = 원래 말이 없어요 (${cut})`);
    ok((await p.locator('.cs-mean').innerText()).trim() === q.mean, `반말 귀 ${i + 1}번: 뜻이 크게 안 나와요`);
  }
});
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
ok(await (await rvTile(p, '반말 귀')).getByText('9/10').count(), '연습장 타일에 반말 귀 지난번 결과가 없어요');

// 헤어질 때
await (await rvTile(p, '헤어질 때')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '웃으며 한마디' }).count(), '헤어질 때 첫 화면이 없어요');
ok(!(await wide()), '헤어질 때 첫 화면이 320 폭을 넘쳐요');
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(700);
await play('헤어질 때', byeRound(today, 0), async (q, i, at) => {
  if (at === 'ok') {
    ok((await p.locator('.by-cell').count()) === 6, `헤어질 때 ${i + 1}번: 대답 여섯 가지가 없어요`);
    ok((await p.locator('.by-cell.on').count()) === 1, `헤어질 때 ${i + 1}번: 이번 대답 표시가 없어요`);
  }
});
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
ok(await (await rvTile(p, '헤어질 때')).getByText('9/10').count(), '연습장 목록에 헤어질 때 지난번 결과가 없어요');

// 출발 전 한 판: 홈 카드
await p.goto(BASE + '/'); await p.waitForTimeout(1500);
ok(/출발 전 한 판/.test(await p.locator('.hm-more .hm-mix').innerText().catch(() => '')), '여행 2일 전인데 홈 오늘 더에 출발 전 한 판이 없어요');
ok((await p.locator('.hm-mix').innerText()).includes('숫자 귀 · 길 귀 · 반말 귀 섞어서 10문제'), '출발 전 한 판 줄 설명이 이상해요: ' + (await p.locator('.hm-mix').innerText()));
ok(!(await wide()), '홈이 320 폭을 넘쳐요');
await p.locator('.hm-mix').click(); await p.waitForTimeout(800);
const mq = mixRound(null, today, 0);
await play('섞어서', mq, async (q, i, at) => {
  if (at === 'q') ok((await p.locator('.dr-tag').innerText()).trim() === MIX_KINDS[q.kind].name, `섞어서 ${i + 1}번: 꼬리표가 ${MIX_KINDS[q.kind].name}가 아니에요`);
});
const rows = (await p.locator('.mx-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
ok(rows.length === 5, `섞어서 끝: 연습마다 한 줄이 아니에요 (${rows.join(' | ')})`);
ok(/ 1\/2/.test(rows[0]), `섞어서 끝: 놓친 연습이 맨 위에 없어요 (${rows[0]})`);
const weak = MIX_KINDS[mq[2].kind];
if (weak.to) ok(await p.locator('.mx-row.weak a').count(), '섞어서 끝: 약한 연습으로 가는 길이 없어요');
ok(!(await wide()), '섞어서 끝 화면이 320 폭을 넘쳐요');
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
ok((await p.locator('.hm-mix').innerText()).includes('지난번 9/10'), '홈 줄에 지난번 결과가 없어요');

// 놓친 단어가 오늘 복습에
const words = await p.evaluate(async (v) => (await fetch('/api/v1/words', { headers: { 'X-Visitor-Id': v } })).json(), VIS);
const keys = words.map((w) => w.key);
ok(keys.some((k) => k.startsWith('cas:')), '반말 귀 놓친 단어가 복습에 없어요');
ok(keys.some((k) => k.startsWith('bye:')), '헤어질 때 놓친 단어가 복습에 없어요');
const mixPrefix = { num: 'num:', road: 'road:', cas: 'cas:', aiz: 'aiz:', rep: 'rep:' }[mq[2].kind];
ok(keys.some((k) => k.startsWith(mixPrefix)), `섞어서 놓친 ${mq[2].kind} 단어가 복습에 없어요`);
ok(words.every((w) => w.dueDay <= today), '놓친 단어가 오늘 복습이 아니에요');

// 출발 4일 전에는 홈 카드가 없어요
await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('oracy.v1')); s.trip.date = new Date(Date.now() + 4 * 86400000).toLocaleDateString('sv-SE'); localStorage.setItem('oracy.v1', JSON.stringify(s)); });
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
ok(!(await p.locator('.hm-mix').count()), '출발 4일 전인데 홈에 출발 전 한 판이 있어요');

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('✗ ' + fail.length + '\n' + fail.map((x) => '  ' + x).join('\n')); process.exit(1); }
console.log('반말 귀 · 헤어질 때 · 출발 전 한 판: 문제 없음');
