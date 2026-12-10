// 숫자 귀 (concept 11-93) 해 보기
//  - 복습 탭 "숫자 귀" 카드 → 종류 고르기 → 문제 10개
//  - 문제: 말풍선(한글 발음 + 가나) + 숫자 보기 5개가 아이폰 SE(320×568) 안에, 가로로 넘치지 않음
//  - 맞히면 큰 숫자 + 숫자 단어 조각 + "다음 숫자" 버튼이 화면 안에
//  - 두 번 튕기면 답을 보여 주고 놓친 것으로
//  - 끝: "10개 중 n개", 놓친 숫자 단어가 오늘 복습에 (서버 /words, num: 키)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/numbers.mjs
import { rvTile } from './rv.mjs';
import { numRound } from '../src/lib/numbers.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'num-' + Date.now();
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);

await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
ok(await (await rvTile(p, '숫자 귀')).count(), '복습 탭에 숫자 귀 타일이 없어요');
await (await rvTile(p, '숫자 귀')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '무슨 숫자를 들어 볼까요?' }).count(), '종류 고르기 화면이 없어요');
ok(!(await wide()), '종류 고르기가 320 폭을 넘쳐요');
await p.getByRole('button', { name: /^가격/ }).click(); await p.waitForTimeout(700);

const today = new Date().toLocaleDateString('sv-SE');
const qs = numRound('price', today, 0);
let missed = 0;
for (let i = 0; i < qs.length; i++) {
  const q = qs[i];
  const shown = (await p.locator('.nm-opt').allInnerTexts()).map((t) => t.trim());
  ok(shown.length === 5 && shown.includes(q.answer), `${i + 1}번: 보기가 이상해요 ${shown.join('/')} (${q.answer})`);
  if (i === 0) {
    ok((await p.locator('.tk-b.them .tk-main').innerText()).trim() === q.ko, '말풍선 한글 발음이 문제와 달라요');
    ok((await bottom('.nm-opt')) <= 568, `숫자 보기가 SE 화면 밖 (${await bottom('.nm-opt')})`);
    ok(!(await wide()), '문제 화면이 320 폭을 넘쳐요');
  }
  if (i === 2) { // 두 번 틀리기
    const bad = shown.filter((t) => t !== q.answer);
    await p.locator('.nm-opt', { hasText: bad[0] }).first().click(); await p.waitForTimeout(500);
    ok(await p.getByText('퉁! 한 번 더 들어 보세요.').count(), '틀렸는데 안내가 없어요');
    await p.locator('.nm-opt', { hasText: bad[1] }).first().click(); await p.waitForTimeout(600);
    ok(await p.getByRole('heading', { name: '퉁. 이번 숫자는 놓쳤어요' }).count(), '두 번 틀렸는데 답을 안 보여 줘요');
    missed++;
  } else {
    await p.locator('.nm-opt').nth(shown.indexOf(q.answer)).click(); await p.waitForTimeout(600);
    ok(await p.locator('.nm-big', { hasText: q.answer }).count(), `${i + 1}번: 맞혔는데 큰 숫자가 없어요`);
  }
  if (i === 0) {
    ok((await p.locator('.nm-piece').count()) === q.num.length, '숫자 단어 조각 수가 달라요');
    const nb = await bottom('.result .ob-btn.coral');
    ok(nb <= 568, `"다음 숫자" 버튼이 SE 화면 밖 (${nb})`);
  }
  await p.waitForTimeout(450);
  await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(500);
}
ok(await p.getByRole('heading', { name: `10개 중 ${10 - missed}개 알아들었어요` }).count(), '끝 화면 제목이 이상해요');
ok(await p.getByText(/오늘 복습에 넣었어요/).count(), '놓친 숫자를 복습에 넣었다는 말이 없어요');
await p.waitForTimeout(800);
const words = await (await fetch(BASE + '/api/v1/words', { headers: { 'X-Visitor-Id': VIS } })).json();
const numKeys = words.filter((w) => w.key.startsWith('num:'));
ok(numKeys.length >= 1 && numKeys.every((w) => w.dueDay === today), `놓친 숫자 단어가 오늘 복습에 없어요 (${numKeys.length})`);
// 같은 판을 다시 해도 다른 문제
await p.getByRole('button', { name: '한 판 더' }).click(); await p.waitForTimeout(600);
const again = (await p.locator('.tk-b.them .tk-main').innerText()).trim();
ok(again === numRound('price', today, 1)[0].ko, '"한 판 더"가 새 문제가 아니에요');

await b.close();
if (errs.length) fail.push('화면 오류: ' + errs.join(' / '));
if (fail.length) {
  console.log('숫자 귀 문제:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log(`숫자 귀 문제 없음 (놓친 숫자 단어 ${numKeys.length}개 복습으로)`);
