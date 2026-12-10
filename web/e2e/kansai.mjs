// 오사카 말 (concept 11-94) 해 보기
//  - 기본(여행 따라) + 여행지 없음: 이자카야는 도쿄 말, "오사카 말" 표시 없음, 복습 탭 카드 없음
//  - 여행지를 오사카로: 복습 탭 "오사카 말" 카드, 이자카야 첫 줄이 오사카 말 + 표시, 맞히면 "도쿄 말로는"이 SE 화면 안에
//    끝까지 하면 오사카 말 핵심 단어가 내 단어로
//  - 끄기여도 원래 오사카 말 대화(오사카 시장)는 표시 + "도쿄 말로는"
//  - 내 정보에 "오사카 말" 줄 (여행 따라 · 늘 · 끄기), 320 폭에서 넘치지 않아요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/kansai.mjs
import { rvTile } from './rv.mjs';
import { talkById } from '../src/content/build.js';
import { KANSAI_LINES, KANSAI_WORDS } from '../src/content/kansai.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const VIS = 'kansai-' + Date.now();
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0, askMode: false } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
const setStore = (patch) => p.evaluate((x) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); localStorage.setItem('oracy.v1', JSON.stringify({ ...s, ...x, settings: { ...s.settings, ...(x.settings || {}) } })); }, patch);
const said = async () => (await p.locator('.tk-b.them.guess .tk-main').first().innerText()).replace(/반말|오사카 말/g, '').trim();

// 들린 한글 발음 → 뜻 (원래 줄 · 다른 말투 · 오사카 말)
const meanOf = (talk, ko) => {
  for (const s of talk.steps) if (s.type === 'them') {
    if (s.line.ko === ko || s.kansai?.ko === ko) return s.line.mean;
    const a = s.alts.find((x) => x.ko === ko);
    if (a) return a.mean || s.line.mean;
  }
  return null;
};

// 1) 여행지 없음: 도쿄 말
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
ok(!(await (await rvTile(p, '오사카 말')).count()), '여행지가 없는데 복습 탭에 오사카 말 타일이 있어요');
await p.goto(BASE + '/talk/izakaya'); await p.waitForTimeout(1500);
ok(!(await p.locator('.ks-tag').count()), '여행지가 없는데 이자카야에 "오사카 말" 표시가 있어요');
ok((await said()) !== KANSAI_LINES['izakaya:0'].ko, '여행지가 없는데 오사카 말로 들려줘요');

// 2) 여행지 오사카
const d = new Date(Date.now() + 10 * 864e5).toLocaleDateString('sv-SE');
await setStore({ trip: { date: d, area: 'osaka' } });
await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
ok(await (await rvTile(p, '오사카 말')).count(), '여행지가 오사카인데 복습 탭에 오사카 말 타일이 없어요');
await (await rvTile(p, '오사카 말')).click(); await p.waitForTimeout(500);
ok((await p.locator('.ks-word').count()) === KANSAI_WORDS.length, `오사카 말 단어가 ${KANSAI_WORDS.length}개가 아니에요`);
ok(!(await wide()), '오사카 말 창이 320 폭을 넘쳐요');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
ok(!(await wide()), '복습 탭이 320 폭을 넘쳐요');
await p.goto(BASE + '/talk/izakaya'); await p.waitForTimeout(1500);
const iz = talkById('izakaya');
ok(await p.locator('.ks-tag').count(), '여행지가 오사카인데 "오사카 말" 표시가 없어요');
ok((await said()) === KANSAI_LINES['izakaya:0'].ko, `첫 줄이 오사카 말이 아니에요 (${await said()})`);
ok((await bottom('.opt.mint')) <= 568, `뜻 보기가 SE 화면 밖 (${await bottom('.opt.mint')})`);
let first = true;
const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
for (let g = 0; g < 50 && !(await done()); g++) {
  if (await p.locator('.opt.mint').count()) {
    const m = meanOf(iz, await said());
    if (!m) { fail.push('상대 말을 못 찾음 ' + (await said())); break; }
    await p.locator('.opt.mint', { hasText: m }).first().click(); await p.waitForTimeout(450);
    if (first) {
      first = false;
      ok(await p.locator('.ks-std', { hasText: '도쿄 말로는' }).count(), '맞혔는데 "도쿄 말로는"이 없어요');
      ok((await p.locator('.ks-std-t').innerText()).trim() === iz.steps[0].line.ko, '"도쿄 말로는"이 원래 줄이 아니에요');
      await p.waitForTimeout(1900); // 낮은 화면은 다음 버튼이 보이게 저절로 내려가요
      const nb = await bottom('.result .ob-btn.coral');
      ok(nb <= 568, `"내 대답 듣기" 버튼이 SE 화면 밖 (${nb})`);
      const tb = await p.evaluate(() => document.querySelector('.ks-std').getBoundingClientRect().top);
      ok(tb >= 0, `"도쿄 말로는"이 화면 위로 밀려 안 보여요 (${tb})`);
      ok(!(await wide()), '대화 화면이 320 폭을 넘쳐요');
    }
    await p.getByRole('button', { name: '내 대답 듣기' }).click(); await p.waitForTimeout(450);
    continue;
  }
  const n = p.locator('.result .ob-btn.coral');
  if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); continue; }
  await p.waitForTimeout(300);
}
ok(await done(), '이자카야 대화를 끝내지 못했어요');
await p.waitForTimeout(1200);
const words = await (await fetch(BASE + '/api/v1/words', { headers: { 'X-Visitor-Id': VIS } })).json();
ok(words.some((w) => w.key === 'きたん'), '오사카 말 핵심 단어(키땅)가 내 단어에 없어요');

// 3) 끄기여도 오사카 시장은 오사카 말
await setStore({ settings: { kansai: 'off' } });
await p.goto(BASE + '/talk/osaka'); await p.waitForTimeout(1500);
ok(await p.locator('.ks-tag').count(), '끄기인데 오사카 시장에 "오사카 말" 표시가 없어요');
const os = talkById('osaka');
await p.locator('.opt.mint', { hasText: meanOf(os, await said()) }).first().click(); await p.waitForTimeout(450);
ok(await p.locator('.ks-std', { hasText: '도쿄 말로는' }).count(), '오사카 시장에서 "도쿄 말로는"이 없어요');
await p.goto(BASE + '/review'); await p.waitForTimeout(1000);
ok(!(await p.getByRole('heading', { name: '오사카 말' }).count()), '끄기인데 복습 탭에 오사카 말 카드가 있어요');

// 4) 내 정보
await p.goto(BASE + '/me'); await p.waitForTimeout(1200);
await p.locator('.me-li', { hasText: '대화 방식' }).click(); await p.waitForTimeout(300);
const g = p.getByRole('group', { name: /오사카 말/ });
ok(await g.count(), '내 정보에 오사카 말 줄이 없어요');
ok(await g.getByRole('button', { name: '끄기', pressed: true }).count(), '내 정보 오사카 말이 끄기로 안 보여요');
await g.getByRole('button', { name: '늘' }).click(); await p.waitForTimeout(200);
ok((await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).settings.kansai)) === 'on', '"늘"을 기억하지 않았어요');
ok(!(await wide()), '내 정보가 320 폭을 넘쳐요');

await b.close();
if (errs.length) fail.push('화면 오류: ' + errs.join(' / '));
if (fail.length) {
  console.log('오사카 말 문제:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log('오사카 말 문제 없음');
