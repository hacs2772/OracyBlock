// 되묻기 (concept 11-99) 해 보기
//  - 상대 차례에 무대 위 "모- 이찌도" · "육꾸리" 브릭 + 오른쪽 "힌트"가 아이폰 SE(320×568) 무대 안에, 서로 겹치지 않음 (주변 소리를 켜도)
//  - 누르면 내 말풍선(되묻는 말) → 상대 말풍선(아, 고멘나사이 …) → 사라짐. 튕김으로 세지 않음
//  - 대화 끝 "써 본 되묻기 n번", 서버 /words 에 rep: 단어
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/repair.mjs
import { talkById, REPAIR } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'rep-' + Date.now();
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0, askMode: false, noise: 1 } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const box = (sel) => p.locator(sel).first().boundingBox();
const overlap = (a, c) => a && c && a.x < c.x + c.width && c.x < a.x + a.width && a.y < c.y + c.height && c.y < a.y + a.height;

const talk = talkById('izakaya');
await p.goto(BASE + '/talk/izakaya'); await p.waitForTimeout(1500);
const stage = await box('.stage');
const again = await box('.tk-rp >> nth=0');
const slow = await box('.tk-rp >> nth=1');
const hint = await box('.tk-rt .pill:has-text("힌트")');
const nz = await box('.tk-nz');
ok(again && slow && hint && nz, '되묻기 · 힌트 · 주변 소리 버튼이 다 있지 않아요');
for (const [n, r] of [['모- 이찌도', again], ['육꾸리', slow], ['힌트', hint], ['주변 소리', nz]]) {
  ok(r && r.y >= stage.y && r.y + r.height <= stage.y + stage.height + 1 && r.x >= stage.x && r.x + r.width <= stage.x + stage.width + 1, `${n} 버튼이 무대 밖이에요`);
}
ok(!overlap(again, slow) && !overlap(again, hint) && !overlap(slow, hint) && !overlap(hint, nz) && !overlap(again, nz) && !overlap(slow, nz), '무대 위 버튼끼리 겹쳐요');
ok((await p.locator('.tk-rp').first().innerText()).includes(REPAIR.again.short), '"모- 이찌도" 글자가 없어요');

// 육꾸리 → 내 말 → 상대 말 → 사라짐
await p.locator('.tk-rp', { hasText: REPAIR.slow.short }).click(); await p.waitForTimeout(150);
ok((await p.locator('.tk-rep.me').count()) && (await p.locator('.tk-rep.me').innerText()).includes(REPAIR.slow.ko), '되묻는 내 말풍선이 없어요');
ok(!(await p.locator('.tk-rp').count()), '되묻는 동안 되묻기 버튼이 그대로예요');
await p.waitForFunction(() => document.querySelector('.tk-rep.them'), null, { timeout: 15000 }).catch(() => fail.push('상대가 다시 말하는 말풍선이 없어요'));
ok(((await p.locator('.tk-rep.them').innerText().catch(() => '')) || '').includes('고멘나사이'), '상대가 "고멘나사이" 하지 않아요');
await p.waitForFunction(() => !document.querySelector('.tk-rep'), null, { timeout: 20000 }).catch(() => fail.push('되묻기 말풍선이 안 사라져요'));
ok(await p.locator('.tk-rp').count() === 2, '되묻기가 끝났는데 버튼이 안 돌아와요');
await p.locator('.tk-rp', { hasText: REPAIR.again.short }).click(); await p.waitForTimeout(150);
await p.waitForFunction(() => !document.querySelector('.tk-rep'), null, { timeout: 25000 }).catch(() => fail.push('두 번째 되묻기가 안 끝나요'));

// 끝까지 (알아듣기)
const meanOf = (ko) => { for (const s of talk.steps) if (s.type === 'them') { if (s.line.ko === ko) return s.line.mean; const a = s.alts.find((x) => x.ko === ko); if (a) return a.mean || s.line.mean; } return null; };
const said = async () => (await p.locator('.tk-b.them.guess .tk-main').first().innerText()).replace(/반말|오사카 말/g, '').trim();
const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
for (let g = 0; g < 60 && !(await done()); g++) {
  if (await p.locator('.opt.mint').count()) {
    await p.locator('.opt.mint', { hasText: meanOf(await said()) }).first().click(); await p.waitForTimeout(450);
    const h = p.getByRole('button', { name: '내 대답 듣기' });
    if (await h.count()) { await h.click(); await p.waitForTimeout(450); }
    continue;
  }
  const n = p.locator('.result .ob-btn.coral');
  if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); continue; }
  await p.waitForTimeout(300);
}
ok(await done(), '대화를 끝까지 못 했어요');
await p.waitForTimeout(1200);
const note = await p.locator('.tk-rp-done').innerText().catch(() => '');
ok(note.includes('써 본 되묻기 2번'), `끝 화면에 "써 본 되묻기 2번"이 없어요 (${note})`);
const words = await (await fetch(BASE + '/api/v1/words', { headers: { 'X-Visitor-Id': VIS } })).json();
ok(words.some((w) => w.key === REPAIR.slow.word.key) && words.some((w) => w.key === REPAIR.again.word.key), '되묻기 단어가 복습에 없어요');

await b.close();
if (errs.length) fail.push('화면 오류: ' + errs.join(' / '));
if (fail.length) {
  console.log('되묻기 문제:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log('되묻기 문제 없음 (SE 무대 버튼 · 내 말 → 상대 말 · 끝 화면 · 복습 단어)');
