// 맞히면 저절로 다음으로 (시안 18 A, concept 11-129): 기본 설정이면 고르는 것만 눌러서 대화를 끝까지
//  - 알아듣기 판: 뜻만 맞히면 내 대답이 저절로 나오고 상대 다음 말로 (다음 버튼 없음)
//  - 대답하기 판: 대답만 고르면 다음 상대 말로
//  - 내 정보에서 끄면 다음 버튼이 다시 보여요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/auto.mjs
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const TALK = 'busstop';
const fail = [];
const errs = [];
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript(() => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'auto-' + Date.now(), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { preWords: 0 } }));
});
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const talk = talkById(TALK);
const meanOf = (said) => {
  for (const s of talk.steps) if (s.type === 'them') {
    if (s.line.ko === said) return s.line.mean;
    const a = s.alts.find((x) => x.ko === said);
    if (a) return a.mean || s.line.mean;
  }
  return null;
};
const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();

// 알아듣기 판
await p.goto(BASE + '/talk/' + TALK); await p.waitForTimeout(900);
let taps = 0, autoN = 0;
for (let g = 0; g < 120 && !(await done()); g++) {
  if (await p.locator('.opt-row').count()) { fail.push('알아듣기 판에 대답 보기가 나왔어요'); break; }
  if (await p.locator('.result .ob-btn.coral').count()) { fail.push('알아듣기: 맞혔는데 다음 버튼이 나왔어요'); break; }
  if (await p.locator('.tk-b.me .tk-mean').count()) autoN++;
  if (await p.locator('.opt.mint').count()) {
    const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
    const m = meanOf(said);
    if (!m) { fail.push('알아듣기: 상대 말을 못 찾음 ' + said); break; }
    await p.locator('.opt.mint', { hasText: m }).first().click(); taps++;
    await p.waitForTimeout(500);
    continue;
  }
  await p.waitForTimeout(300);
}
if (!(await done())) fail.push('알아듣기 판을 끝내지 못했어요');
if (!autoN) fail.push('알아듣기 판에 내 대답 말풍선(뜻까지)이 안 보였어요');
const hearTaps = taps;

// 대답하기 판
await p.goto(BASE + '/talk/' + TALK + '?again=1'); await p.waitForTimeout(900);
taps = 0;
let picked = 0;
for (let g = 0; g < 120 && !(await done()); g++) {
  if (await p.locator('.opt.mint').count()) { fail.push('대답하기 판에 뜻 보기가 나왔어요'); break; }
  if (await p.locator('.result .ob-btn.coral').count()) { fail.push('대답하기: 맞혔는데 다음 버튼이 나왔어요'); break; }
  if (await p.locator('.opt-row').count() && !(await p.locator('.result').count())) {
    const said = (await p.locator('.tk-b.them .tk-main').first().innerText()).replace(/반말|오사카 말/g, '').trim();
    const s = talk.steps.find((x, i) => x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)) && talk.steps[i + 1]?.type === 'me');
    if (!s) { fail.push('대답하기: 상대 말을 못 찾음 ' + said); break; }
    const me = talk.steps[s.idx + 1];
    const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
    const ok = me.options.find((o) => shown.includes(o.natural.ko));
    if (!ok) { fail.push('대답하기: 맞는 대답이 보기에 없어요'); break; }
    await p.locator('.opt').nth(shown.indexOf(ok.natural.ko)).click(); taps++; picked++;
    await p.waitForTimeout(500);
    continue;
  }
  await p.waitForTimeout(300);
}
if (!(await done())) fail.push('대답하기 판을 끝내지 못했어요');
if (!picked) fail.push('대답하기 판에서 대답을 하나도 못 골랐어요');

// 이것도 통해요 (concept 11-129): plane 첫 대답의 "하이, 캉꼬-데스"(네, 관광이에요)는 튕기지 않고 브릭이 서요
await p.goto(BASE + '/talk/plane?again=1'); await p.waitForTimeout(1200);
{
  const also = p.locator('.opt', { hasText: '하이, 캉꼬-데스' });
  if (!(await also.count())) fail.push('plane 첫 대답에 "하이, 캉꼬-데스" 보기가 없어요');
  else {
    await also.first().click(); await p.waitForTimeout(500);
    if (!(await p.getByRole('heading', { name: '딸깍! 이것도 통해요' }).count())) fail.push('"이것도 통해요"가 안 나왔어요');
    if (!(await p.locator('.tk-also-ko').count())) fail.push('더 자연스러운 대답 줄이 없어요');
    if (await p.locator('.fb').count()) fail.push('통하는 말인데 튕겼어요');
  }
  // 맞는 대답은 Lv1 판에서 둘까지만
  await p.goto(BASE + '/talk/plane?again=1'); await p.waitForTimeout(1200);
  const plane = talkById('plane');
  const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
  const okN = plane.steps[1].options.filter((o) => shown.includes(o.natural.ko)).length;
  if (okN > 2 || okN < 1) fail.push(`Lv1 맞는 대답 보기가 ${okN}개 (1~2개여야)`);
  if (shown.length !== 5) fail.push(`보기가 ${shown.length}개 (5개여야)`);
}

// 끄면 버튼이 다시
await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('oracy.v1')); s.settings.autoNext = false; localStorage.setItem('oracy.v1', JSON.stringify(s)); });
await p.goto(BASE + '/talk/' + TALK); await p.waitForTimeout(900);
{
  const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
  await p.locator('.opt.mint', { hasText: meanOf(said) }).first().click(); await p.waitForTimeout(2200);
  if (!(await p.getByRole('button', { name: '내 대답 듣기' }).count())) fail.push('끄면 "내 대답 듣기" 버튼이 있어야 해요');
}
// 상점 · 미션 (concept 11-129): 내 얼굴 꾸미기 · 작품 액자 · 연습장 도전
{
  const shop = await p.evaluate(async () => {
    const v = JSON.parse(localStorage.getItem('oracy.v1')).visitorId;
    const r = await fetch('/api/v1/shop', { headers: { 'X-Visitor-Id': v } });
    return r.ok ? r.json() : null;
  });
  const ids = new Set((shop?.items || []).map((x) => x.id));
  for (const id of ['hat', 'band', 'roundglass', 'scarf', 'woodframe', 'sakuraframe', 'goldframe']) if (!ids.has(id)) fail.push('상점에 ' + id + '가 없어요');
  const ms = new Set((shop?.missions || []).map((x) => x.id));
  for (const id of ['c-drill', 'c-art']) if (!ms.has(id)) fail.push('도전에 ' + id + '가 없어요');
  await p.goto(BASE + '/shop'); await p.waitForTimeout(900);
  await p.locator('.seg', { hasText: '상점' }).click(); await p.waitForTimeout(400);
  await p.screenshot({ path: process.env.SHOT || '/tmp/auto-shop.png', fullPage: true });
  for (const h of ['내 얼굴 꾸미기', '작품 액자']) if (!(await p.getByRole('heading', { name: h }).count())) fail.push('상점에 "' + h + '" 칸이 없어요');
}
if (errs.length) fail.push('화면 오류: ' + errs.join(' | '));
await b.close();
console.log('[auto] ' + (fail.length ? '✗ ' + fail.join('\n✗ ') : `알아듣기 ${hearTaps}번 · 대답하기 ${taps}번 눌러서 끝까지 (고르는 것만), 끄면 버튼`));
if (fail.length) process.exit(1);
