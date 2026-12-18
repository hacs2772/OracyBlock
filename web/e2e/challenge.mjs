// 친구에게 도전장 (concept 11-95) 해 보기
//  - 보내는 사람: 이자카야를 끝까지(한 번 튕김) → 끝 화면 "친구에게 같은 대화 보내기" → 별명 + 보내기 → 공유 창에 /c/코드 링크와 "튕김 1번"
//  - 받는 친구(처음 온 사람): /c/코드가 소개로 넘어가지 않고 "하늘 님의 도전장" + 작품 → 도전 시작 → 같은 대화
//  - 친구가 끝내면 두 작품 나란히 · 튕김 1번 / 0번 · "내가 덜 튕겼어요!" · 둘 다 맞힌 단어 · 둘러보기 버튼, 보내기 카드는 없음
//  - 보낸 사람이 자기 링크를 열면 "내가 보낸 도전장", 없는 코드는 "찾지 못했어요"
//  - 320 폭에서 넘치지 않아요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/challenge.mjs
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const talk = talkById('izakaya');
const meanOf = (ko) => {
  for (const s of talk.steps) if (s.type === 'them') {
    if (s.line.ko === ko || s.kansai?.ko === ko || s.hakata?.ko === ko || s.hokkaido?.ko === ko || s.okinawa?.ko === ko) return s.line.mean;
    const a = s.alts.find((x) => x.ko === ko);
    if (a) return a.mean || s.line.mean;
  }
  return null;
};

async function person(vis, seed) {
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
  await ctx.addInitScript(([v, sd]) => {
    if (sd && !localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0, askMode: false }, ...sd }));
    window.__shared = null;
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { window.__shared = d; } });
  }, [vis, seed]);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return p;
}
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
async function playThrough(p, bounceOnce) {
  const said = async () => (await p.locator('.tk-b.them.guess .tk-main').first().innerText()).replace(/반말|오사카 말/g, '').trim();
  const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
  let bounced = !bounceOnce;
  for (let g = 0; g < 60 && !(await done()); g++) {
    if (await p.locator('.opt.mint').count()) {
      const m = meanOf(await said());
      if (!m) { fail.push('상대 말을 못 찾음 ' + (await said())); return; }
      if (!bounced) {
        bounced = true;
        const bad = (await p.locator('.opt.mint').allInnerTexts()).find((t) => t.trim() !== m);
        await p.locator('.opt.mint', { hasText: bad }).first().click(); await p.waitForTimeout(700);
      }
      await p.locator('.opt.mint', { hasText: m }).first().click(); await p.waitForTimeout(450);
      await p.getByRole('button', { name: '내 대답 듣기' }).click(); await p.waitForTimeout(450);
      continue;
    }
    const n = p.locator('.result .ob-btn.coral');
    if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); continue; }
    await p.waitForTimeout(300);
  }
  ok(await done(), '대화를 끝내지 못했어요');
  await p.waitForTimeout(1500);
}

// 1) 보내는 사람
const A = 'chal-a-' + Date.now();
const pa = await person(A, { seenIntro: true });
await pa.goto(BASE + '/talk/izakaya'); await pa.waitForTimeout(1500);
await playThrough(pa, true);
await pa.locator('.tk-end-row', { hasText: '친구에게 같은 대화 보내기' }).click(); await pa.waitForTimeout(300); // 시안 15 A: 한 줄 → 창
const card = pa.locator('.chs-card');
ok(await card.count(), '끝 화면에 "친구에게 같은 대화 보내기"가 없어요');
ok(!(await pa.locator('.chv-card').count()), '보통 대화 끝에 나란히 카드가 있어요');
ok((await card.innerText()).includes('튕김 1번'), '보내는 글에 튕김 1번이 없어요');
await card.locator('input').fill('하늘');
await card.getByRole('button', { name: '친구에게 보내기' }).click(); await pa.waitForTimeout(1200);
const shared = await pa.evaluate(() => window.__shared);
const code = (shared?.url?.match(/\/c\/([a-z2-9]{8})$/) || [])[1];
ok(code, '공유 창에 도전장 링크가 없어요: ' + JSON.stringify(shared));
ok(shared?.text?.includes('튕김 1번'), '공유 글에 튕김 수가 없어요');
ok(await pa.getByText(/보냈어요/).count(), '보낸 뒤 안내가 없어요');
ok(!(await wide(pa)), '대화 끝 화면이 320 폭을 넘쳐요');

if (code) {
  // 2) 받는 친구 (처음 온 사람)
  const B = 'chal-b-' + Date.now();
  const pb = await person(B, { seenIntro: false });
  await pb.goto(BASE + '/c/' + code); await pb.waitForTimeout(1500);
  ok(pb.url().includes('/c/' + code), '처음 온 친구가 도전장 대신 다른 화면으로 갔어요: ' + pb.url());
  ok(await pb.getByRole('heading', { name: '하늘 님의 도전장' }).count(), '"하늘 님의 도전장" 제목이 없어요');
  ok(await pb.locator('.chi-art svg').count(), '보낸 사람 작품이 없어요');
  ok(!(await wide(pb)), '도전장 화면이 320 폭을 넘쳐요');
  const sb = await pb.getByRole('button', { name: '도전 시작' }).boundingBox();
  ok(sb && sb.y + sb.height <= 568, `"도전 시작"이 SE 화면 밖 (${sb && Math.round(sb.y + sb.height)})`);
  await pb.getByRole('button', { name: '도전 시작' }).click(); await pb.waitForTimeout(1500);
  ok(pb.url().includes('/talk/izakaya?ch=' + code), '도전 시작이 같은 대화로 안 가요: ' + pb.url());
  await playThrough(pb, false);
  await pb.waitForTimeout(800);
  const vs = pb.locator('.chv-card');
  ok(await vs.count(), '친구 끝 화면에 나란히 카드가 없어요');
  ok(await pb.getByRole('heading', { name: '하늘 님의 도전장, 끝!' }).count(), '나란히 카드 제목이 없어요');
  ok((await vs.locator('.chv-one svg').count()) === 2, '작품 두 개가 나란히 없어요');
  const vt = await vs.innerText();
  ok(vt.includes('튕김 1번') && vt.includes('튕김 0번'), '튕긴 수가 이상해요: ' + vt.replace(/\n/g, ' / '));
  ok(vt.includes('내가 덜 튕겼어요'), '"내가 덜 튕겼어요"가 없어요');
  ok(vt.includes('둘 다 맞힌 핵심 단어'), '둘 다 맞힌 단어가 없어요');
  ok(await vs.getByRole('button', { name: 'OracyBlock 둘러보기' }).count(), '처음 온 친구에게 둘러보기 버튼이 없어요');
  ok(!(await pb.locator('.chs-card').count()), '도전장 대화 끝에 보내기 카드가 또 있어요');
  ok(!(await wide(pb)), '나란히 카드가 320 폭을 넘쳐요');
  await pb.screenshot({ path: process.env.SHOT || '/tmp/ch-vs.png' });

  // 3) 보낸 사람이 자기 링크를 열면
  await pa.goto(BASE + '/c/' + code); await pa.waitForTimeout(1200);
  ok(await pa.getByRole('heading', { name: '내가 보낸 도전장' }).count(), '보낸 사람에게 "내가 보낸 도전장"이 안 보여요');
}
// 4) 없는 코드
await pa.goto(BASE + '/c/zzzzzzzz'); await pa.waitForTimeout(1200);
ok(await pa.getByRole('heading', { name: '도전장을 찾지 못했어요' }).count(), '없는 도전장 안내가 없어요');

await b.close();
if (errs.length) fail.push('화면 오류: ' + errs.join(' / '));
if (fail.length) {
  console.log('친구 도전장 문제:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log('친구 도전장 문제 없음');
