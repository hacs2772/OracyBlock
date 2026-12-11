// 시안 21 (concept 11-132): 비행기 모드 준비 · 3월 봄 대화 · 잠금 화면 단어 카드
//  - A: 출발 3일 전이면 홈 "오늘 더" 맨 위에 "비행기 모드 준비" → [받아 두기] → "인터넷 없이도 돼요"
//       받은 뒤엔 홈 줄이 사라지고, 인터넷을 끊어도 한 번도 안 연 화면(/numbers)이 열려요
//       여행 날짜 창의 "비행기 모드 준비"는 창을 바꿔 열어요 (겹치지 않음) · 320px에서 넘치지 않음
//  - B: 3월 봄 대화 5개는 doubletap · se-fit · check-season이 지켜요
//  - C: 복습 › 내 단어 창 [잠금 화면 그림 만들기] → 놓친 단어 먼저 6칸 · 칸을 누르면 바뀜 · 밝게/어둡게
//       [사진에 저장] → 휴대폰 세로 크기 PNG (컴퓨터에선 내려받기) · 320×568에 다 들어옴
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next21.mjs
import { addDays } from '../src/lib/trip.js';
import { localDay } from '../src/lib/day.js';
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const today = localDay();
const seen = { seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true, me: true } };
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const fits = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].every((e) => e.getBoundingClientRect().bottom <= window.innerHeight + 1), sel);

async function page(init) {
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('oracy.v1') && s) localStorage.setItem('oracy.v1', JSON.stringify(s)); }, init);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return [ctx, p];
}

// A-1: 여행이 12일 뒤면 홈에 줄이 없어요
{
  const [ctx, p] = await page({ ...seen, level: 1, trip: { date: addDays(today, 12), area: 'tokyo' } });
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  ok(await p.locator('.hm-off').count() === 0, '출발 12일 전인데 "비행기 모드 준비" 줄이 보여요');
  await ctx.close();
}

// A-2: 출발 2일 전
{
  const [ctx, p] = await page({ ...seen, level: 1, trip: { date: addDays(today, 2), area: 'tokyo' } });
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  await p.reload(); await p.waitForTimeout(1500); // 서비스 워커가 화면을 맡게
  const row = p.locator('.hm-off');
  ok(await row.count() === 1, '출발 2일 전인데 홈에 "비행기 모드 준비" 줄이 없어요');
  ok(await row.getByText('비행기 모드 준비').count() === 1, '홈 줄 제목이 "비행기 모드 준비"가 아니에요');
  await row.click(); await p.waitForTimeout(800);
  const sh = p.getByRole('dialog', { name: '비행기 모드 준비' });
  ok(await sh.count() === 1, '비행기 모드 준비 창이 안 떠요');
  ok(await sh.locator('.off-bricks i').count() === 48, '브릭 48칸이 아니에요');
  ok(await sh.locator('.off-voice').count() === 1, '목소리 확인 칸이 없어요');
  ok(!(await wide(p)), '비행기 모드 준비 창이 320px에서 옆으로 넘쳐요');
  await sh.getByRole('button', { name: '받아 두기' }).click();
  await sh.getByText('인터넷 없이도 돼요').waitFor({ timeout: 60000 }).catch(() => {});
  ok(await sh.getByText('인터넷 없이도 돼요').count() === 1, '다 받은 뒤 "인터넷 없이도 돼요"가 안 보여요');
  ok(await sh.locator('.off-bricks i.on').count() === 48, '다 받았는데 브릭이 48칸 다 안 찼어요');
  const caches = await p.evaluate(async () => {
    const keys = await caches.keys();
    const pk = keys.find((k) => k.startsWith('oracy-pack-'));
    return { pk, n: pk ? (await (await caches.open(pk)).keys()).length : 0 };
  });
  const list = await p.evaluate(async () => (await (await fetch('/offline.json')).json()));
  ok(caches.pk === 'oracy-pack-' + list.id, '받아 둔 상자 이름이 이상해요 ' + caches.pk);
  ok(caches.n >= list.files.length, `받아 둔 파일이 모자라요 ${caches.n}/${list.files.length}`);
  ok(await fits(p, '[role=dialog] .off-voice'), '목소리 칸이 320×568 화면 밖으로 나가요');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  ok(await p.locator('.hm-off').count() === 0, '다 받았는데 홈 줄이 그대로 있어요');

  // 인터넷을 끊고 한 번도 안 연 화면
  await ctx.setOffline(true);
  await p.goto(BASE + '/numbers').catch((e) => fail.push('인터넷 없이 /numbers를 못 열어요 ' + e.message));
  await p.waitForTimeout(2000);
  ok(await p.getByText('무슨 숫자를 들어 볼까요?').count() === 1, '인터넷 없이 숫자 귀가 안 열려요');
  await p.goto(BASE + '/learn').catch((e) => fail.push('인터넷 없이 /learn을 못 열어요 ' + e.message));
  await p.waitForTimeout(1500);
  ok(await p.locator('.tab, nav').count() > 0, '인터넷 없이 학습 탭이 안 열려요');
  await ctx.setOffline(false);
  await ctx.close();
}

// A-3: 여행 날짜 창에서
{
  const [ctx, p] = await page({ ...seen, level: 1, trip: { date: addDays(today, 20), area: 'tokyo' } });
  await p.goto(BASE + '/me'); await p.waitForTimeout(1200);
  await p.locator('.me-li', { hasText: '여행 날짜' }).first().click(); await p.waitForTimeout(500);
  const btn = p.locator('.trp-off');
  ok(await btn.count() === 1, '여행 날짜 창에 "비행기 모드 준비"가 없어요');
  await btn.click(); await p.waitForTimeout(600);
  ok(await p.getByRole('dialog', { name: '비행기 모드 준비' }).count() === 1, '여행 날짜 창에서 비행기 모드 준비 창이 안 떠요');
  ok(await p.getByRole('dialog').count() === 1, '창이 두 개 겹쳐 떠요');
  await ctx.close();
}

// C: 잠금 화면 단어 카드
{
  const V = 'wall-' + Date.now();
  const [ctx, p] = await page({ visitorId: V, ...seen, level: 1, trip: { date: addDays(today, 20), area: 'tokyo' } });
  await p.goto(BASE + '/'); await p.waitForTimeout(800);
  const talk = talkById('hinamatsuri');
  const made = await p.evaluate(async ([v, id, n]) => {
    const h = { 'Content-Type': 'application/json', 'X-Visitor-Id': v };
    const r = await (await fetch('/api/v1/plays', { method: 'POST', headers: h, body: JSON.stringify({ talkId: id, level: 1, mode: 'both' }) })).json();
    const bricks = JSON.stringify(Array.from({ length: n }, (_, i) => ({ t: i % 2 ? 'coral' : 'mint', s: 0, k: 0, m: '' })));
    const words = [
      { key: 'ひなにんぎょう|雛人形', ko: '히나닝교-', mean: '히나 인형', say: '雛人形', missed: true },
      { key: 'おまつり|お祭り', ko: '오마쯔리', mean: '축제', say: 'お祭り', missed: true },
      { key: 'しゃしん|写真', ko: '샤싱', mean: '사진', say: '写真', missed: false },
    ];
    const f = await fetch(`/api/v1/plays/${r.id}/finish`, { method: 'POST', headers: h, body: JSON.stringify({ crooked: false, bounces: 0, hints: 0, speakN: 0, writeN: 0, chooseN: 5, okN: 5, nearN: 0, rescueN: 0, bricks, words, fixes: [], turns: [] }) });
    return f.status;
  }, [V, talk.id, talk.steps.length + 1]);
  ok(made === 200, '단어 기록을 만들지 못했어요 ' + made);
  await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
  await p.locator('.rv-words').click(); await p.waitForTimeout(500);
  const wbtn = p.getByRole('button', { name: /잠금 화면 그림 만들기/ });
  ok(await wbtn.count() === 1, '내 단어 창에 "잠금 화면 그림 만들기"가 없어요');
  await wbtn.click(); await p.waitForTimeout(1500);
  ok(new URL(p.url()).pathname === '/wallpaper', '잠금 화면 그림 화면으로 안 가요 ' + p.url());
  const cells = p.locator('.wp-cell:not(.empty)');
  ok(await cells.count() === 6, '칸이 6개가 아니에요 ' + await cells.count());
  const first = await cells.locator('b').allTextContents();
  ok(first[0] === '히나닝교-' || first[0] === '오마쯔리', '놓친 단어가 맨 앞이 아니에요 ' + first.join(','));
  ok(first.slice(0, 2).sort().join() === ['오마쯔리', '히나닝교-'].sort().join(), '놓친 단어 둘이 앞 두 칸에 없어요 ' + first.join(','));
  ok(new Set(first).size === 6, '같은 단어가 두 칸에 있어요 ' + first.join(','));
  ok(await p.getByText(/놓친 단어 2/).count() === 1, '"놓친 단어 2" 설명이 없어요');
  await cells.nth(5).click(); await p.waitForTimeout(300);
  const after = await cells.locator('b').allTextContents();
  ok(after[5] !== first[5] && new Set(after).size === 6, '칸을 눌러도 단어가 안 바뀌어요 ' + after.join(','));
  ok(!(await wide(p)), '잠금 화면 그림 화면이 320px에서 옆으로 넘쳐요');
  ok(await fits(p, '.wp-msg'), '잠금 화면 그림 화면이 320×568 한 화면에 안 들어와요');
  ok(await p.locator('.wp-frame.dark').count() === 1, '처음 바탕이 어둡게가 아니에요');
  await p.getByRole('button', { name: '밝게' }).click(); await p.waitForTimeout(200);
  ok(await p.locator('.wp-frame.light').count() === 1, '밝게를 눌러도 바뀌지 않아요');
  const [dl] = await Promise.all([
    p.waitForEvent('download', { timeout: 15000 }).catch(() => null),
    p.getByRole('button', { name: '사진에 저장' }).click(),
  ]);
  ok(!!dl, '사진에 저장을 눌러도 그림이 안 내려와요');
  if (dl) {
    const path = await dl.path();
    const fs = await import('node:fs');
    const buf = fs.readFileSync(path);
    const w = buf.readUInt32BE(16); const h = buf.readUInt32BE(20);
    ok(buf.slice(1, 4).toString() === 'PNG', '내려받은 그림이 PNG가 아니에요');
    ok(h > w * 1.6 && w >= 1080, `그림이 휴대폰 세로 크기가 아니에요 ${w}×${h}`);
    if (process.env.WALL) fs.copyFileSync(path, process.env.WALL);
  }
  await p.waitForTimeout(300);
  ok(await p.getByText('내려받았어요').count() === 1, '저장한 뒤 안내가 없어요');
  await ctx.close();
}

await b.close();
if (errs.length) fail.push('페이지 오류: ' + [...new Set(errs)].join(' | '));
if (fail.length) { console.log('FAIL\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('next21 OK: 비행기 모드 준비 · 잠금 화면 그림');
