// 대화 방식 두 갈래 (concept 11-72) 해 보기: 설정이 "자동"이면
//  - 처음 만남(/talk/id)은 알아듣기 판: 뜻 보기만 나오고 내 대답은 저절로 (알아들었어요 카드 아래 "내 대답에 쓴 단어"), 대답 보기는 안 나와요
//  - 다시 만남(/talk/id?again=1)은 대답하기 판: 뜻 보기는 안 나오고 상대 말 뜻이 처음부터 보이며 대답만 골라요 (대답 5개가 SE 화면 안에)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/modes.mjs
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
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'modes-' + Date.now(), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 } }));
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
let autoN = 0;
for (let g = 0; g < 40 && !(await done()); g++) {
  if (await p.locator('.opt-row').count()) { fail.push('알아듣기 판에 대답 보기가 나왔어요'); break; }
  if (await p.locator('.opt.mint').count()) {
    const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
    const m = meanOf(said);
    if (!m) { fail.push('알아듣기: 상대 말을 못 찾음 ' + said); break; }
    await p.locator('.opt.mint', { hasText: m }).first().click(); await p.waitForTimeout(500);
    await p.getByRole('button', { name: '내 대답 듣기' }).click(); await p.waitForTimeout(500);
    continue;
  }
  // 저절로 한 대답: 알아들었어요 카드 아래에 이어 붙거나(시안 23 A) 따로 "이렇게 대답해요"
  if ((await p.locator('.tk-hr-more').count()) || (await p.getByRole('heading', { name: '이렇게 대답해요' }).count())) autoN++;
  const n = p.locator('.result .ob-btn.coral');
  if (await n.count()) { await n.first().click(); await p.waitForTimeout(450); continue; }
  await p.waitForTimeout(300);
}
if (!(await done())) fail.push('알아듣기 판을 끝내지 못했어요');
if (!autoN) fail.push('알아듣기 판에 저절로 한 대답이 없어요');
if (!(await p.getByText('알아듣기').first().count())) fail.push('머리줄에 "알아듣기"가 없어요');

// 대답하기 판
await p.goto(BASE + '/talk/' + TALK + '?again=1'); await p.waitForTimeout(900);
let picked = 0;
for (let g = 0; g < 40 && !(await done()); g++) {
  if (await p.locator('.opt.mint').count()) { fail.push('대답하기 판에 뜻 보기가 나왔어요'); break; }
  if (await p.locator('.opt-row').count()) {
    const said = (await p.locator('.tk-b.them .tk-main').first().innerText()).replace(/반말|오사카 말/g, '').trim();
    const s = talk.steps.find((x, i) => x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)) && talk.steps[i + 1]?.type === 'me');
    if (!s) { fail.push('대답하기: 상대 말을 못 찾음 ' + said); break; }
    if (!(await p.locator('.tk-b.them .tk-mean').count())) fail.push('대답하기 판에 상대 말 뜻이 안 보여요');
    // 아이폰 SE(320×568): 뜻까지 보이는 상대 말풍선 + 대답 보기 5개가 한 화면에
    await p.waitForTimeout(650);
    const bottom = await p.evaluate(() => Math.round(Math.max(...[...document.querySelectorAll('.opts > *')].map((o) => o.getBoundingClientRect().bottom))));
    if (bottom > 568) fail.push(`대답하기 판: 다섯째 대답이 화면 밖 (${bottom}/568)`);
    const me = talk.steps[s.idx + 1];
    const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
    const ok = me.options.find((o) => shown.includes(o.natural.ko));
    if (!ok) { fail.push('대답하기: 맞는 대답이 보기에 없어요'); break; }
    await p.locator('.opt').nth(shown.indexOf(ok.natural.ko)).click(); await p.waitForTimeout(550);
    picked++;
    for (let k = 0; k < 2; k++) { const n = p.locator('.result .ob-btn.coral'); if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); } }
    continue;
  }
  await p.waitForTimeout(300);
}
if (!(await done())) fail.push('대답하기 판을 끝내지 못했어요');
if (!picked) fail.push('대답하기 판에서 대답을 하나도 못 골랐어요');
if (errs.length) fail.push('화면 오류: ' + errs.join(' | '));
await b.close();
console.log('[modes] ' + (fail.length ? '✗ ' + fail.join('\n✗ ') : `알아듣기(저절로 대답 ${autoN}번) · 대답하기(대답 ${picked}번) 모두 끝까지`));
if (fail.length) process.exit(1);
