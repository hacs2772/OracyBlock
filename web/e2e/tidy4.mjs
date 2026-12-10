// 화면 정리 4 (시안 16, concept 11-127)
//  - 처음 온 사람: 소개 페이지 위에 "처음 오셨나요" 창이 뜨지 않고, 장소는 여섯 묶음 + "n곳 모두 보기". 시작해서 홈으로 가도 창이 다시 뜨지 않음
//  - 소개를 안 거친 사람(seenIntro만 있음)은 홈에서 창을 한 번 봐요
//  - 두 번 튕긴 뒤 (SE): 대답 하나 + "다른 대답 n개" + 핵심 단어 하나, 다음 버튼이 화면 안. 끝낸 뒤 고치기에 그 대화가 나와요
//  - 단어 복습 (SE): 결과 칸은 뜻 한 줄, 따라 말하기는 한 줄(원어민 · 나 줄은 녹음 뒤에만), "다음 단어"가 화면 안
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const b = await lib.chromium.launch();
const seed = (extra) => ({ visitorId: 'tidy4-' + Date.now() + Math.random().toString(36).slice(2, 6), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0, talkMode: 'both', askMode: false }, ...extra });
const mk = async (vp, st) => {
  const ctx = await b.newContext({ viewport: vp });
  if (st) await ctx.addInitScript((s) => localStorage.getItem('oracy.v1') || localStorage.setItem('oracy.v1', JSON.stringify(s)), st);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fail.push('페이지 오류: ' + e.message));
  return p;
};
const tour = (p) => p.getByText('처음 오셨나요').count();

// 1) 처음 온 사람
{
  const p = await mk({ width: 390, height: 844 });
  await p.goto(BASE + '/');
  await p.waitForTimeout(1800);
  if (!p.url().endsWith('/about')) fail.push('처음 온 사람이 소개 페이지로 가지 않아요: ' + p.url());
  if (await tour(p)) fail.push('소개 페이지 위에 "처음 오셨나요" 창이 떠요');
  await p.locator('.lp-brds').scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  const rows = await p.locator('.lp-brd').count();
  if (rows !== 6) fail.push(`장소 묶음 ${rows}줄 (6줄이어야)`);
  if (await p.locator('.lp-chip').count()) fail.push('장소 칩 벽이 남아 있어요');
  const all = p.locator('a.lp-brd-all');
  const allT = (await all.count()) ? await all.innerText() : '';
  if (!/^\d+곳 모두 보기$/.test(allT) || (await all.getAttribute('href')) !== '/places/') fail.push('"n곳 모두 보기" 링크가 이상해요: ' + allT);
  const sum = await p.$$eval('.lp-brd em', (es) => es.reduce((a, e) => a + parseInt(e.textContent, 10), 0));
  if (String(sum) + '곳 모두 보기' !== allT) fail.push(`묶음 곳 수 합(${sum})과 전체(${allT})가 달라요`);
  const sh = await p.evaluate(() => document.documentElement.scrollHeight / window.innerHeight);
  console.log(`소개 페이지 ${sh.toFixed(1)}화면 · 묶음 ${rows}줄 · ${allT}`);
  await p.getByRole('button', { name: /베타로 시작하기/ }).click();
  await p.waitForTimeout(1500);
  if (await tour(p)) fail.push('소개를 보고 홈으로 와도 "처음 오셨나요" 창이 떠요');
  await p.context().close();
}
// 2) 소개를 거치지 않은 사람은 홈에서 한 번
{
  const p = await mk({ width: 390, height: 844 }, seed({ seenTour: false }));
  await p.goto(BASE + '/');
  await p.waitForTimeout(1500);
  if (!(await tour(p))) fail.push('소개를 거치지 않은 사람에게 홈 안내 창이 안 떠요');
  await p.context().close();
}

const SE = { width: 320, height: 568 };
const btnIn = async (p, where) => {
  await p.waitForTimeout(1900);
  const r = await p.evaluate(() => {
    const el = document.querySelector('.result .ob-btn.coral');
    return el ? { bottom: Math.round(el.getBoundingClientRect().bottom), h: window.innerHeight } : null;
  });
  if (!r) fail.push(`${where}: 다음 버튼이 없어요`);
  else if (r.bottom > r.h) fail.push(`${where}: 다음 버튼이 화면 밖 (${r.bottom} > ${r.h})`);
  return r;
};

// 3) 두 번 튕긴 뒤 + 고치기
{
  const p = await mk(SE, seed());
  const talk = talkById('konbini');
  await p.goto(BASE + '/talk/konbini');
  await p.waitForTimeout(1500);
  let last = -1;
  let skipped = false;
  for (let g = 0; g < 60; g++) {
    if (await p.getByRole('heading', { name: '대화 하나 완성!' }).count()) break;
    if (await p.locator('.opt.mint').count()) {
      const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
      const s = talk.steps.find((x) => x.idx > last && x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)));
      if (!s) { fail.push('상대 말을 못 찾음: ' + said); break; }
      last = s.idx;
      const M = ((s.line.ko === said ? null : s.alts.find((a) => a.ko === said)) || s.line).mean;
      const texts = (await p.locator('.opt.mint').allInnerTexts()).map((t) => t.trim());
      await p.locator('.opt.mint').nth(texts.indexOf(M)).click();
      await p.waitForTimeout(600);
      await p.locator('.result .ob-btn.coral').click();
      await p.waitForTimeout(400);
      continue;
    }
    if (!(await p.locator('.opt').count())) {
      const x = p.locator('.result .ob-btn.coral');
      if (await x.count()) { await x.first().click(); await p.waitForTimeout(400); continue; }
      await p.waitForTimeout(400);
      continue;
    }
    const me = talk.steps[last + 1];
    last = me.idx;
    const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
    if (!skipped) {
      const bad = shown.filter((t) => !me.options.some((o) => o.natural.ko === t));
      for (let k = 0; k < 2; k++) {
        await p.locator('.opt').nth(shown.indexOf(bad[k])).click();
        await p.waitForTimeout(900);
      }
      const head = await p.locator('.result h3').innerText().catch(() => '');
      if (!/못 쌓았어요/.test(head)) fail.push('두 번 튕겨도 넘어가지 않아요: ' + head);
      const ans = await p.locator('.result .skip-ans').count();
      if (ans !== 1) fail.push(`두 번 튕긴 뒤 대답이 ${ans}개 (처음엔 하나)`);
      const words = await p.locator('.result .word-big').count();
      if (words !== 1) fail.push(`두 번 튕긴 뒤 큰 단어가 ${words}개 (하나여야)`);
      if (!(await p.locator('.result').getByText('빠진 자리는 고치기에서 다시 끼워요').count())) fail.push('두 번 튕긴 뒤 한 줄 설명이 없어요');
      const r = await btnIn(p, '두 번 튕긴 뒤 (SE)');
      console.log(`두 번 튕긴 뒤: 대답 ${ans}개 · 단어 ${words}개 · 다음 버튼 아래 ${r?.bottom}/${r?.h}`);
      if (me.options.length > 1) {
        const more = p.locator('.tk-skip-more');
        if ((await more.innerText()) !== `다른 대답 ${me.options.length - 1}개`) fail.push('"다른 대답 n개" 글자가 달라요');
        await more.click();
        await p.waitForTimeout(200);
        if ((await p.locator('.result .skip-ans').count()) !== me.options.length) fail.push('"다른 대답"을 눌러도 나머지 대답이 안 나와요');
      }
      skipped = true;
    } else {
      const ok = me.options.find((o) => shown.includes(o.natural.ko));
      await p.locator('.opt').nth(shown.indexOf(ok.natural.ko)).click();
      await p.waitForTimeout(800);
    }
    for (let k = 0; k < 3; k++) {
      const x = p.locator('.result .ob-btn.coral');
      if (await x.count()) { await x.first().click(); await p.waitForTimeout(400); }
    }
  }
  if (!skipped) fail.push('내 차례까지 못 갔어요');
  await p.waitForTimeout(2500);
  if (!(await p.getByRole('heading', { name: '대화 하나 완성!' }).count())) fail.push('대화를 끝내지 못했어요');
  await p.goto(BASE + '/fix');
  await p.waitForTimeout(1800);
  if (!(await p.getByText(talk.place).count())) fail.push(`고치기에 "${talk.place}"가 안 나와요`);
  else console.log(`고치기: ${talk.place} 있음`);
  await p.context().close();
}

// 4) 단어 복습 (복습할 단어 하나를 서버 대신 넣어요)
{
  const p = await mk(SE, seed());
  const W = [{ key: 'ばんごはん', ko: '방고항', mean: '저녁밥', say: 'ばんごはん', stage: 0, dueDay: '2000-01-01' }, { key: 'まいとし', ko: '마이토시', mean: '매년', say: 'まいとし', stage: 0, dueDay: '2000-01-01' }];
  await p.route('**/api/v1/words', (r) => r.fulfill({ json: W }));
  await p.route('**/api/v1/words/result', (r) => r.fulfill({ json: { stage: 1, dueDay: '2099-01-01' } }));
  await p.goto(BASE + '/review');
  await p.waitForTimeout(1500);
  await p.locator('.card.strong .ob-btn.coral').click();
  await p.waitForTimeout(1200);
  const texts = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
  const wrong = texts.findIndex((t) => t !== W[0].mean);
  await p.locator('.opt').nth(wrong).click();
  const r = await btnIn(p, '단어 복습 결과 (SE)');
  const mean = await p.locator('.result .wq-mean').innerText().catch(() => '');
  if (mean.replace(/\s+/g, ' ') !== `${W[0].ko} = ${W[0].mean}`) fail.push('단어 복습 결과 뜻 한 줄이 이상해요: ' + mean);
  if (await p.locator('.result .word-big').count()) fail.push('단어 복습 결과에 큰 단어 칸이 또 있어요');
  const shRow = await p.locator('.result .sh-row').count();
  if (shRow) {
    if (!(await p.locator('.result .sh-row').getByText('따라 말해 보기').count())) fail.push('따라 말하기 한 줄 글자가 없어요');
    if (await p.locator('.result .sh-lane').count()) fail.push('녹음 전인데 원어민 · 나 줄이 보여요');
  }
  console.log(`단어 복습 결과: "${mean}" · 따라 말하기 ${shRow ? '한 줄' : '없음(녹음 못 하는 브라우저)'} · 다음 단어 아래 ${r?.bottom}/${r?.h}`);
  await p.context().close();
}

await b.close();
console.log(fail.length ? '✗ ' + fail.join('\n✗ ') : '화면 정리 4: 소개 페이지 · 두 번 튕긴 뒤 · 고치기 · 단어 복습 모두 괜찮아요');
process.exit(fail.length ? 1 : 0);
