// 주변 소리 (concept 11-90) 해 보기
//  - 홈 큰 버튼 → "어떻게 할까요?" 창에 "주변 소리" 줄 (끄기 · 조금 · 많이 + 이 장소 소리 이름). 기본은 끄기
//  - "조금"을 고르면 기억하고, 대화 화면에 주변 소리 표시가 뜨고 소리(잡음 줄기)가 만들어져요
//  - 알아듣기 판을 끝까지 → 끝 화면 "시끄러운 곳에서도 알아들었어요" · 서버 기록 noise 1 · 내 탑 작품에 표시
//  - 대화 중 표시를 누르면 꺼지고(소리 멈춤) 그 판은 표시가 붙지 않아요 (noise 0)
//  - 320 폭에서 넘치지 않아요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/noise.mjs
import { talkById } from '../src/content/build.js';
import { NOISE_KIND, noiseKind } from '../src/lib/noise.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const VIS = 'noise-' + Date.now();
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 } }));
  // 만들어진 잡음 줄기 · 멈춘 줄기 세기
  window.__nz = { made: 0, stopped: 0 };
  const C = window.AudioContext || window.webkitAudioContext;
  if (C) {
    const mk = C.prototype.createBufferSource;
    C.prototype.createBufferSource = function () {
      const s = mk.call(this);
      window.__nz.made++;
      const st = s.stop.bind(s);
      s.stop = (...a) => { window.__nz.stopped++; return st(...a); };
      return s;
    };
  }
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const settings = () => p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).settings || {});
const nz = () => p.evaluate(() => window.__nz);
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

// 1) 시작 창
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
await p.locator('.ob-btn.coral.wide').first().click(); await p.waitForTimeout(700);
const sheet = p.getByRole('dialog', { name: '어떻게 할까요?' });
ok(await sheet.count(), '시작 창이 안 떠요');
// 소리는 한 줄로 접혀 있어요 (시안 15 C). 고르기 칸이 먼저
ok(!(await sheet.getByRole('group', { name: /주변 소리|목소리/ }).count()), '시작 창 소리 줄이 처음부터 펼쳐져 있어요');
await sheet.locator('.msk-snd').click(); await p.waitForTimeout(200);
ok(await sheet.getByRole('group', { name: '주변 소리' }).count(), '시작 창에 "주변 소리" 줄이 없어요');
ok(await sheet.getByRole('button', { name: '끄기', pressed: true }).count(), '주변 소리 기본이 끄기가 아니에요');
ok(!(await wide()), '시작 창이 320 폭을 넘쳐요');
await sheet.getByRole('button', { name: '조금' }).click(); await p.waitForTimeout(200);
ok((await settings()).noise === 1, '"조금"을 기억하지 않았어요');
await sheet.locator('.msk-card', { hasText: '알아듣기' }).click(); await p.waitForTimeout(1500);
const id = (p.url().match(/\/talk\/([a-z0-9-]+)/) || [])[1];
ok(id, '대화 화면으로 안 갔어요');
const talk = talkById(id);
// 창에 보인 소리 이름이 이 장소 것
// (창은 닫혔으니 대화 화면 표시의 읽어 주는 이름으로 확인)
const chip = p.locator('.tk-nz');
ok(await chip.count(), '대화 화면에 주변 소리 표시가 없어요');
ok((await chip.getAttribute('aria-label') || '').includes(NOISE_KIND[noiseKind(id)].sounds), '표시에 이 장소 소리 이름이 없어요');
ok((await nz()).made >= 2, '주변 소리를 만들지 않았어요');
const cb = await chip.boundingBox();
ok(cb && cb.x + cb.width <= 320 && cb.y >= 0, '주변 소리 표시가 화면 밖이에요');
ok(!(await wide()), '대화 화면이 320 폭을 넘쳐요');

// 2) 끝까지 (알아듣기)
const meanOf = (said) => {
  for (const s of talk.steps) if (s.type === 'them') {
    if (s.line.ko === said) return s.line.mean;
    const a = s.alts.find((x) => x.ko === said);
    if (a) return a.mean || s.line.mean;
  }
  return null;
};
const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
for (let g = 0; g < 50 && !(await done()); g++) {
  if (await p.locator('.opt.mint').count()) {
    const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
    const m = meanOf(said);
    if (!m) { fail.push('상대 말을 못 찾음 ' + said); break; }
    await p.locator('.opt.mint', { hasText: m }).first().click(); await p.waitForTimeout(450);
    await p.getByRole('button', { name: '내 대답 듣기' }).click(); await p.waitForTimeout(450);
    continue;
  }
  const n = p.locator('.result .ob-btn.coral');
  if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); continue; }
  await p.waitForTimeout(300);
}
ok(await done(), '대화를 끝내지 못했어요');
await p.waitForTimeout(1200);
ok(!(await chip.count()), '끝났는데 주변 소리 표시가 남아 있어요');
const z1 = await nz();
ok(z1.stopped >= z1.made, `끝났는데 소리가 멈추지 않았어요 (${z1.stopped}/${z1.made})`);
ok(await p.locator('.tk-nz-done').count(), '끝 화면에 "시끄러운 곳에서도 알아들었어요"가 없어요');
const prog = await (await fetch(BASE + '/api/v1/progress', { headers: { 'X-Visitor-Id': VIS } })).json();
ok(prog.plays?.[0]?.noise === 1, '서버 기록에 주변 소리(1)가 없어요: ' + prog.plays?.[0]?.noise);

// 3) 내 탑 작품 표시
await p.goto(BASE + '/tower?tab=art'); await p.waitForTimeout(1500);
ok(await p.locator('.ash-cell .ash-nz').count() === 1, '내 탑 작품에 시끄러운 곳 표시가 없어요');
ok(!(await wide()), '내 탑이 320 폭을 넘쳐요');

// 4) 중간에 끄기
await p.goto(BASE + '/talk/izakaya'); await p.waitForTimeout(1500);
ok(await p.locator('.tk-nz').count(), '설정이 "조금"인데 두 번째 대화에 표시가 없어요');
await p.locator('.tk-nz').click(); await p.waitForTimeout(700);
ok(!(await p.locator('.tk-nz').count()), '눌렀는데 주변 소리 표시가 안 사라져요');
const z2 = await nz();
ok(z2.stopped >= z2.made, '껐는데 소리가 멈추지 않았어요');
ok((await settings()).noise === 1, '대화 중 끄기가 설정까지 바꿨어요 (그 판만 꺼야 해요)');

await b.close();
if (errs.length) fail.push('화면 오류: ' + errs.join(' / '));
if (fail.length) {
  console.log('주변 소리 문제:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log(`주변 소리 문제 없음 (${id}: ${NOISE_KIND[noiseKind(id)].name})`);
