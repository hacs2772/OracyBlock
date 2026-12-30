// 짧은 연습 셋 해 보기: 내 소개 (11-96) · 맞장구 (11-97) · 길 귀 (11-98)
//  - 복습 탭 연습장 타일 → 각 연습 (끝나면 타일에 "지난번 n/10", concept 11-101)
//  - 내 소개: 사실을 고르면 내 대답 9줄이 바뀌고 (칭찬 받으면 한 줄은 늘, 11-100), 질문 귀 보기 = 내 대답 중 5개
//  - 문제 화면: 말풍선 + 보기 5개가 아이폰 SE(320×568) 안에, 가로로 넘치지 않음. 맞힌 뒤 "다음" 버튼도 화면 안에
//  - 두 번 튕기면 답을 보여 주고 놓친 것으로. 끝: "10개 중 n개", 놓친 단어가 오늘 복습에 (서버 /words, intro: · aiz: · road: 키)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/drills.mjs
import { rvTile } from './rv.mjs';
import { introRound } from '../src/lib/intro.js';
import { aizRound } from '../src/lib/aizuchi.js';
import { roadRound } from '../src/lib/road.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'drl-' + Date.now();
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
const today = new Date().toLocaleDateString('sv-SE');

/** 한 판 돌기: 3번째 문제는 두 번 틀려요. 보기는 data-k로 찾아요 */
async function play(name, qs, nextLabel) {
  let missed = 0;
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const shown = await p.locator('.dr-opt').evaluateAll((els) => els.map((e) => e.dataset.k));
    ok(shown.length === 5 && shown.includes(q.answer) && shown.every((s) => q.options.includes(s)), `${name} ${i + 1}번: 보기가 이상해요 ${shown.join('/')} (${q.answer})`);
    if (i === 0) {
      ok((await p.locator('.tk-b.them .tk-main').innerText()).trim() === q.ko, `${name}: 말풍선 한글 발음이 문제와 달라요`);
      ok((await bottom('.dr-opt')) <= 568, `${name}: 보기가 SE 화면 밖 (${await bottom('.dr-opt')})`);
      ok(!(await wide()), `${name}: 문제 화면이 320 폭을 넘쳐요`);
    }
    if (i === 2) {
      const bad = shown.filter((t) => t !== q.answer);
      await p.locator(`.dr-opt[data-k="${cssq(bad[0])}"]`).click(); await p.waitForTimeout(500);
      ok(await p.getByText(/퉁! (한 번 더 들어 보세요|그건 이런 뜻이에요|그 말은 이렇게 들려요)\./).count(), `${name}: 틀렸는데 안내가 없어요`);
      await p.locator(`.dr-opt[data-k="${cssq(bad[1])}"]`).click(); await p.waitForTimeout(600);
      ok(await p.getByRole('heading', { name: '퉁. 이번에는 놓쳤어요' }).count(), `${name}: 두 번 틀렸는데 답을 안 보여 줘요`);
      missed++;
    } else {
      await p.locator(`.dr-opt[data-k="${cssq(q.answer)}"]`).click(); await p.waitForTimeout(600);
      ok(await p.getByRole('heading', { name: '딸깍! 알아들었어요' }).count(), `${name} ${i + 1}번: 맞혔는데 결과가 없어요`);
    }
    if (i === 0) {
      const nb = await bottom('.result .ob-btn.coral');
      ok(nb <= 568, `${name}: "${nextLabel}" 버튼이 SE 화면 밖 (${nb})`);
      ok(!(await wide()), `${name}: 결과 화면이 320 폭을 넘쳐요`);
    }
    await p.waitForTimeout(450);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(450);
  }
  ok(await p.getByRole('heading', { name: `10개 중 ${10 - missed}개 알아들었어요` }).count(), `${name}: 끝 화면 제목이 이상해요`);
  ok(await p.getByText(/오늘 복습에 넣었어요/).count(), `${name}: 놓친 단어를 복습에 넣었다는 말이 없어요`);
  await p.waitForTimeout(800);
}

// 내 소개
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
ok(await p.getByRole('heading', { name: '연습장' }).count(), '복습 탭에 연습장이 없어요');
await (await rvTile(p, '내 소개')).click(); await p.waitForTimeout(600);
ok(await p.getByRole('heading', { name: '나를 골라요' }).count(), '내 소개 고르기 화면이 없어요');
ok(!(await wide()), '내 소개 고르기가 320 폭을 넘쳐요');
for (const [g, v] of [['어디서', '부산'], ['일본은', '두 번째'], ['하는 일', '학생'], ['누구랑', '친구']]) {
  await p.getByRole('group', { name: g }).getByRole('button', { name: v, exact: true }).click(); await p.waitForTimeout(100);
}
await p.getByRole('group', { name: '일본 음식' }).getByRole('button', { name: '스시', exact: true }).click(); await p.waitForTimeout(100);
const lines = (await p.locator('.in-line b').allInnerTexts()).map((t) => t.trim());
ok(lines.join('/') === '푸상까라 키마시따/니까이메데스/밋까 이마스/각세-데스/토모다찌또데스/스시가 스끼데스/온셍가 요깟따데스/치킹가 오스스메데스/이에이에, 마다마다데스', `내 대답이 고른 것과 달라요: ${lines.join('/')}`);
await p.getByRole('button', { name: '질문 들어 보기' }).click(); await p.waitForTimeout(700);
const saved = { from: 'busan', times: 'second', days: '3', job: 'student', with: 'friend', food: 'sushi' };
const iq = introRound(saved, today, 0);
ok(iq.every((q) => q.options.every((o) => lines.includes(o))), '질문 귀 보기가 내 대답이 아니에요');
ok(iq.some((q) => q.fact === 'praise'), '칭찬 질문이 한 판에 없어요');
await play('내 소개', iq, '다음 질문');

// 맞장구
await p.goto(BASE + '/aizuchi'); await p.waitForTimeout(900);
ok((await p.locator('.az-item').count()) === 7, '맞장구 7개 목록이 없어요');
ok(!(await wide()), '맞장구 첫 화면이 320 폭을 넘쳐요');
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(700);
await play('맞장구', aizRound(today, 0), '다음 이야기');

// 길 귀
await p.goto(BASE + '/road'); await p.waitForTimeout(900);
ok(!(await wide()), '길 귀 첫 화면이 320 폭을 넘쳐요');
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(700);
ok((await p.locator('.dr-opt svg.rd-map').count()) === 5, '길 귀 보기가 지도 5개가 아니에요');
await play('길 귀', roadRound(today, 0), '다음 길');
// 한 판 더 = 새 문제
await p.getByRole('button', { name: '한 판 더' }).click(); await p.waitForTimeout(600);
ok((await p.locator('.tk-b.them .tk-main').innerText()).trim() === roadRound(today, 1)[0].ko, '"한 판 더"가 새 문제가 아니에요');

const words = await (await fetch(BASE + '/api/v1/words', { headers: { 'X-Visitor-Id': VIS } })).json();
const got = Object.fromEntries(['intro', 'aiz', 'road'].map((g) => [g, words.filter((w) => w.key.startsWith(g + ':'))]));
for (const [g, list] of Object.entries(got)) ok(list.length >= 1 && list.every((w) => w.dueDay === today), `${g}: 놓친 단어가 오늘 복습에 없어요 (${list.length})`);

// 복습 탭 타일에 지난번 결과
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
for (const name of ['내 소개', '맞장구', '길 귀']) ok((await (await rvTile(p, name)).innerText()).includes('9/10'), `${name} 타일에 지난번 9/10이 없어요`);
ok(!(await wide()), '복습 탭이 320 폭을 넘쳐요');

// 바로 쓰기에 내 소개
await p.goto(BASE + '/phrases'); await p.waitForTimeout(900);
ok(await p.locator('.ph-intro .dr-piece', { hasText: '푸상까라 키마시따' }).count(), '바로 쓰기에 내 소개가 없어요');

await b.close();
if (errs.length) fail.push('화면 오류: ' + errs.join(' / '));
if (fail.length) {
  console.log('짧은 연습 문제:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log(`짧은 연습 문제 없음 (복습 단어 내 소개 ${got.intro.length} · 맞장구 ${got.aiz.length} · 길 ${got.road.length})`);
