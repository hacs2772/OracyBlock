// 점원 말 귀 (11-105) · 메뉴 귀 (11-106) · 이어 묻기 (11-107) 해 보기
//  - 복습 탭 연습장 타일 → 각 연습. 장소 · 묶음 고르기 → 한 판. 끝나면 타일에 "지난번 n/총"
//  - 문제마다: 보기 5개 · 맞힌 뒤 "다음" 버튼이 아이폰 SE(320×568) 안에, 가로로 넘치지 않음
//  - 점원 말: 꼬리표 = 장소, 맞힌 뒤 "이렇게 대답해요". 메뉴: 메뉴 이름 크게. 이어 묻기: 이미 들었어요 / 아직 몰라요
//  - 놓친 단어가 오늘 복습에 (서버 /words: clk: · menu: · fol:)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/drills3.mjs
import { rvTile } from './rv.mjs';
import { clerkRound, CLERK_PLACE_NAME } from '../src/lib/clerk.js';
import { menuRound } from '../src/lib/menu.js';
import { followRound } from '../src/lib/follow.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'drl3-' + Date.now();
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

// 점원 말 귀: 섞어서 10문제
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
await (await rvTile(p, '점원 말 귀')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '어디서 들어 볼까요?' }).count(), '점원 말 귀 첫 화면이 없어요');
ok((await p.locator('.cl-places .ob-btn').count()) === 7, '점원 말 귀: 장소 버튼이 일곱 개가 아니에요');
ok(!(await wide()), '점원 말 귀 첫 화면이 320 폭을 넘쳐요');
await p.locator('.cl-places .ob-btn', { hasText: '섞어서' }).click(); await p.waitForTimeout(700);
await play('점원 말 귀', clerkRound('mix', today, 0), async (q, i, at) => {
  if (at === 'q') ok((await p.locator('.dr-tag').innerText()).trim() === CLERK_PLACE_NAME[q.place], `점원 말 ${i + 1}번: 꼬리표가 장소가 아니에요`);
  if (at === 'ok') {
    ok((await p.locator('.cl-ans button').count()) === q.answers.length, `점원 말 ${i + 1}번: 대답 ${q.answers.length}개가 안 보여요`);
    ok(await p.locator('.dr-piece', { hasText: q.key.ko }).count(), `점원 말 ${i + 1}번: 핵심 단어가 없어요`);
  }
});
// 호텔만 (여섯 마디)
await p.getByRole('button', { name: '장소 바꾸기' }).click(); await p.waitForTimeout(500);
await p.locator('.cl-places .ob-btn', { hasText: '호텔' }).click(); await p.waitForTimeout(700);
await play('점원 말 호텔', clerkRound('hotel', today, 0));
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
ok(await (await rvTile(p, '점원 말 귀')).getByText('5/6').count(), '연습장 타일에 점원 말 귀 지난번 결과가 없어요');

// 메뉴 귀: 섞어서
await (await rvTile(p, '메뉴 귀')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '메뉴 이름만 잘 들어요' }).count(), '메뉴 귀 첫 화면이 없어요');
await p.locator('.cl-places .ob-btn', { hasText: '섞어서' }).click(); await p.waitForTimeout(700);
await play('메뉴 귀', menuRound('mix', today, 0), async (q, i, at) => {
  if (at === 'ok') ok((await p.locator('.mn-word b').innerText()).trim() === q.item.ko, `메뉴 ${i + 1}번: 메뉴 이름이 크게 안 나와요`);
});

// 이어 묻기
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
await (await rvTile(p, '이어 묻기')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '짧게 물어서 길게' }).count(), '이어 묻기 첫 화면이 없어요');
ok((await p.locator('.az-item').count()) === 8, '이어 묻기: 질문 여덟 가지가 안 보여요');
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(700);
await play('이어 묻기', followRound(today, 0), async (q, i, at) => {
  if (at === 'ok') {
    const heard = await p.locator('.fo-heard > div').first().locator('.dr-piece b').allInnerTexts();
    ok(heard.length === q.heard.length, `이어 묻기 ${i + 1}번: 이미 들은 단어가 ${q.heard.length}개가 아니에요`);
    ok((await p.locator('.fo-new .dr-piece b').innerText()).trim() === q.unknown.ko, `이어 묻기 ${i + 1}번: 아직 모르는 단어가 이상해요`);
  }
});

// 놓친 단어가 오늘 복습에
const words = await p.evaluate(async (v) => (await fetch('/api/v1/words', { headers: { 'X-Visitor-Id': v } })).json(), VIS);
const keys = words.map((w) => w.key);
for (const pre of ['clk:', 'menu:', 'fol:']) ok(keys.some((k) => k.startsWith(pre)), `${pre} 놓친 단어가 복습에 없어요`);
ok(words.every((w) => w.dueDay <= today), '놓친 단어가 오늘 복습이 아니에요');

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('✗ ' + fail.length + '\n' + fail.map((x) => '  ' + x).join('\n')); process.exit(1); }
console.log('점원 말 귀 · 메뉴 귀 · 이어 묻기: 문제 없음');
