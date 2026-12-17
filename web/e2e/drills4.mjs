// 안내 방송 귀 (11-109) · 받아넘기기 (11-110) · 장소 한 판 (11-111) 해 보기
//  - 복습 탭 연습장 타일 → 각 연습. 고르기 → 한 판. 끝나면 타일에 "지난번 n/총"
//  - 문제마다: 보기 5개 · 맞힌 뒤 "다음" 버튼이 아이폰 SE(320×568) 안에, 가로로 넘치지 않음
//  - 안내 방송: 얼굴 대신 스피커, 맞힌 뒤 "그럼 이렇게 해요". 받아넘기기: 상대 단어 · 내 한마디 짝. 장소 한 판: 꼬리표 = 장소
//  - 놓친 단어가 오늘 복습에 (서버 /words: ann: · prs: · plc:)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/drills4.mjs
import { rvTile } from './rv.mjs';
import { annRound, ANN_PLACE_NAME } from '../src/lib/announce.js';
import { prsRound, PRS_REPLY } from '../src/lib/praise.js';
import { placeRound, boardTalks } from '../src/lib/place.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'drl4-' + Date.now();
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

// 안내 방송 귀: 섞어서 10문제
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
await (await rvTile(p, '안내 방송 귀')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '어디 방송을 들어 볼까요?' }).count(), '안내 방송 귀 첫 화면이 없어요');
ok((await p.locator('.cl-places .ob-btn').count()) === 6, '안내 방송 귀: 버튼이 여섯 개가 아니에요');
ok(!(await wide()), '안내 방송 귀 첫 화면이 320 폭을 넘쳐요');
await p.locator('.cl-places .ob-btn', { hasText: '섞어서' }).click(); await p.waitForTimeout(700);
await play('안내 방송 귀', annRound('mix', today, 0), async (q, i, at) => {
  if (at === 'q') {
    ok((await p.locator('.dr-tag').innerText()).trim() === ANN_PLACE_NAME[q.place], `안내 방송 ${i + 1}번: 꼬리표가 탈 것이 아니에요`);
    ok(await p.locator('.dr-spk').count(), `안내 방송 ${i + 1}번: 스피커가 없어요`);
  }
  if (at === 'ok') {
    ok((await p.locator('.an-do span').innerText()).trim() === q.todo, `안내 방송 ${i + 1}번: 할 일이 이상해요`);
    ok((await p.locator('.dr-ok .dr-piece').count()) === q.keys.length, `안내 방송 ${i + 1}번: 핵심 단어 ${q.keys.length}개가 안 보여요`);
  }
});
// 비행기만
await p.getByRole('button', { name: '탈 것 바꾸기' }).click(); await p.waitForTimeout(500);
await p.locator('.cl-places .ob-btn', { hasText: '비행기' }).click(); await p.waitForTimeout(700);
const plane = annRound('plane', today, 0);
await play('안내 방송 비행기', plane);
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
ok(await (await rvTile(p, '안내 방송 귀')).getByText(`${plane.length - 1}/${plane.length}`).count(), '연습장 타일에 안내 방송 귀 지난번 결과가 없어요');

// 받아넘기기
await (await rvTile(p, '받아넘기기')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '정해진 한마디로 받아요' }).count(), '받아넘기기 첫 화면이 없어요');
ok(!(await wide()), '받아넘기기 첫 화면이 320 폭을 넘쳐요');
ok((await bottom('.ob-btn.coral')) <= 568, '받아넘기기: 시작 버튼이 SE 화면 밖');
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(700);
await play('받아넘기기', prsRound(today, 0), async (q, i, at) => {
  if (at === 'ok') {
    ok(await p.locator('.dr-pair').getByText(PRS_REPLY[q.reply].ko).count(), `받아넘기기 ${i + 1}번: 내 한마디가 안 보여요`);
    ok((await p.locator('.pr-rules .on').count()) === 1, `받아넘기기 ${i + 1}번: 한마디 표에 이번 것이 표시 안 돼요`);
  }
});

// 장소 한 판: 숙소 · 온천 (말이 길어요)
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
await (await rvTile(p, '장소 한 판')).click(); await p.waitForTimeout(1000);
ok(await p.getByRole('heading', { name: '어디서 들어 볼까요?' }).count(), '장소 한 판 첫 화면이 없어요');
ok((await p.locator('.pl-board').count()) === 6, '장소 한 판: 판이 여섯 개가 아니에요');
ok(!(await wide()), '장소 한 판 첫 화면이 320 폭을 넘쳐요');
ok((await bottom('.pl-board')) <= 568, '장소 한 판: 판 버튼이 SE 화면 밖');
ok(await p.locator('.pl-board', { hasText: '숙소' }).getByText(`대화 ${boardTalks('stay').length}개`).count(), '장소 한 판: 대화 수가 안 보여요');
for (const [bd, label] of [['stay', '숙소'], ['food', '먹고 마시는 곳']]) {
  await p.locator('.pl-board', { hasText: label }).click(); await p.waitForTimeout(800);
  await play('장소 한 판 ' + bd, placeRound(bd, today, 0, { done: [], maxLevel: 1 }), async (q, i, at) => {
    if (at === 'q') ok((await p.locator('.dr-tag').innerText()).trim() === q.place, `장소 한 판 ${i + 1}번: 꼬리표가 장소가 아니에요`);
    if (at === 'ok') ok((await p.locator('.dr-ok .dr-piece').count()) === q.keys.length, `장소 한 판 ${i + 1}번: 핵심 단어가 안 보여요`);
  });
  await p.getByRole('button', { name: '장소 바꾸기' }).click(); await p.waitForTimeout(800);
}
ok(await p.locator('.pl-board.on', { hasText: '먹고 마시는 곳' }).count(), '장소 한 판: 마지막 판이 표시 안 돼요');

// 놓친 단어가 오늘 복습에
const words = await p.evaluate(async (v) => (await fetch('/api/v1/words', { headers: { 'X-Visitor-Id': v } })).json(), VIS);
const keys = words.map((w) => w.key);
for (const pre of ['ann:', 'prs:', 'plc:']) ok(keys.some((k) => k.startsWith(pre)), `${pre} 놓친 단어가 복습에 없어요`);
ok(words.every((w) => w.dueDay <= today), '놓친 단어가 오늘 복습이 아니에요');

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('✗ ' + fail.length + '\n' + fail.map((x) => '  ' + x).join('\n')); process.exit(1); }
console.log('안내 방송 귀 · 받아넘기기 · 장소 한 판: 문제 없음');
