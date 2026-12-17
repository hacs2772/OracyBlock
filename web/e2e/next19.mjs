// 시안 19 (concept 11-130): 연습도 맞히면 저절로 · 대화 끝에서 바로 다음 대화
//  - 맞장구 한 판: 맞힌 문제는 버튼 없이 다음으로, 두 번 튕긴 문제만 버튼
//  - 대화를 끝내면 "다음 대화" 카드(방식 바꾸기 포함) → 버튼 하나로 다른 대화가 새로 시작
//  - 오늘 몫(보통 = 하루 2개)을 다 쌓으면 카드 없이 홈으로만
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next19.mjs
import { talkById } from '../src/content/build.js';
import { aizRound } from '../src/lib/aizuchi.js';

// data-k 선택자 안의 따옴표 (뜻에 "맛있어요"처럼 따옴표가 있어요)
const cssq = (s) => String(s).replace(/["\\]/g, "\\$&");
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript(() => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'n19-' + Date.now(), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true, me: true }, settings: { preWords: 0 } }));
});
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
const today = new Date().toLocaleDateString('sv-SE');

/** 알아듣기 판을 고르는 것만 눌러 끝까지 */
async function hear(id) {
  const talk = talkById(id);
  const meanOf = (said) => {
    for (const s of talk.steps) if (s.type === 'them') {
      if (s.line.ko === said) return s.line.mean;
      const a = s.alts.find((x) => x.ko === said);
      if (a) return a.mean || s.line.mean;
    }
    return null;
  };
  for (let g = 0; g < 160 && !(await done()); g++) {
    if (await p.locator('.opt.mint').count()) {
      const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
      const m = meanOf(said);
      if (!m) { fail.push(`${id}: 상대 말을 못 찾음 ${said}`); return; }
      await p.locator('.opt.mint', { hasText: m }).first().click();
      await p.waitForTimeout(500);
      continue;
    }
    if (await p.locator('.opt-row').count()) { // 내가 먼저 말 거는 대화: 첫마디는 직접
      const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
      const me = talk.steps.find((x) => x.type === 'me' && x.options.some((o) => shown.includes(o.natural.ko)));
      await p.locator('.opt').nth(shown.indexOf(me.options.find((o) => shown.includes(o.natural.ko)).natural.ko)).click();
      await p.waitForTimeout(500);
      continue;
    }
    await p.waitForTimeout(300);
  }
  ok(await done(), `${id}: 대화를 끝내지 못했어요`);
}

// 1. 맞장구: 3번째만 두 번 틀려요
await p.goto(BASE + '/aizuchi'); await p.waitForTimeout(900);
const st = p.getByRole('button', { name: /시작/ });
if (await st.count()) { await st.first().click(); await p.waitForTimeout(800); }
const qs = aizRound(today, 0);
let taps = 0;
for (let i = 0; i < qs.length; i++) {
  const q = qs[i];
  await p.locator('.dr-opt').first().waitFor({ timeout: 12000 }).catch(() => {});
  const shown = await p.locator('.dr-opt').evaluateAll((els) => els.map((e) => e.dataset.k));
  if (!shown.includes(q.answer)) { fail.push(`맞장구 ${i + 1}번: 문제가 달라요 (${shown.join('/')})`); break; }
  if (i === 2) {
    const bad = shown.filter((t) => t !== q.answer);
    await p.locator(`.dr-opt[data-k="${cssq(bad[0])}"]`).click(); await p.waitForTimeout(500);
    await p.locator(`.dr-opt[data-k="${cssq(bad[1])}"]`).click(); await p.waitForTimeout(700); taps += 2;
    ok(await p.locator('.result .ob-btn.coral').count(), '맞장구: 두 번 튕긴 문제에 다음 버튼이 없어요');
    await p.waitForTimeout(400);
    await p.locator('.result .ob-btn.coral').click(); taps++;
  } else {
    await p.locator(`.dr-opt[data-k="${cssq(q.answer)}"]`).click(); taps++;
    await p.waitForTimeout(600);
    ok(!(await p.locator('.result .ob-btn.coral').count()), `맞장구 ${i + 1}번: 맞혔는데 다음 버튼이 보여요`);
  }
  // 다음 문제(또는 결과)가 저절로 나올 때까지
  for (let w = 0; w < 40; w++) {
    if (!(await p.locator('.result.dr-ok').count())) break;
    await p.waitForTimeout(250);
  }
}
await p.waitForTimeout(800);
ok(await p.getByRole('heading', { name: `${qs.length}개 중 ${qs.length - 1}개 알아들었어요` }).count(), '맞장구: 결과 화면이 저절로 안 나왔어요');
ok(taps === qs.length + 2, `맞장구: 누른 수 ${taps} (보기 ${qs.length - 1} + 틀린 보기 2 + 버튼 1 이어야 해요)`);

// 2. 대화 끝 "다음 대화" 카드
await p.goto(BASE + '/talk/busstop'); await p.waitForTimeout(900);
await hear('busstop');
await p.locator('.tk-nx').waitFor({ timeout: 8000 }).catch(() => {});
ok(await p.locator('.tk-nx').count(), '대화 끝에 다음 대화 카드가 없어요');
const modeBtn = p.locator('.tk-nx-mode');
const names = [];
for (let k = 0; k < 4 && (await modeBtn.count()); k++) { names.push((await modeBtn.innerText()).trim()); if (k < 3) await modeBtn.click(); }
ok(names.join('/') === '알아듣기/대답하기/알아듣고 대답하기/알아듣기', '방식 바꾸기 순서가 이상해요: ' + names.join('/'));
const place = (await p.locator('.tk-nx-txt b').innerText()).trim();
const homeBottom = await p.locator('.tk-nx-home').evaluate((e) => { e.scrollIntoView(); return e.getBoundingClientRect().bottom; });
ok(homeBottom <= 568, '홈으로 글자가 화면 밖이에요');
await p.getByRole('button', { name: '다음 대화' }).click(); await p.waitForTimeout(1200);
const url = new URL(p.url());
const nid = url.pathname.split('/').pop();
ok(nid !== 'busstop' && talkById(nid)?.place === place, `다음 대화로 안 갔어요 (${url.pathname})`);
ok(url.searchParams.get('mode') === 'hear', '고른 방식이 주소에 없어요: ' + url.search);
ok(!(await done()), '다음 대화가 끝난 화면 그대로예요 (새로 시작 안 함)');
ok(await p.locator('.tk-b.them').count(), '다음 대화 첫 말이 안 보여요');

// 3. 두 번째 대화를 끝내면 오늘 몫(2개)을 다 채워서 카드 없이 홈으로
await hear(nid);
await p.waitForTimeout(2500);
ok(!(await p.locator('.tk-nx').count()), '오늘 몫을 다 채웠는데 다음 대화 카드가 나와요');
ok(await p.locator('.tk-end-btns .ob-btn.coral', { hasText: '홈으로' }).count(), '오늘 몫을 채운 뒤 홈으로 버튼이 없어요');

if (errs.length) fail.push('화면 오류: ' + errs.join(' | '));
await b.close();
console.log(fail.length ? '[next19] ✗ ' + fail.join('\n✗ ') : `[next19] 맞장구 ${taps}번 누름 · 다음 대화 카드 → ${place} · 오늘 몫 뒤 홈으로`);
if (fail.length) process.exit(1);
