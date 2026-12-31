// 시안 47 (concept 11-159) 해 보기
//  A 말이 안 떠오를 때 대화 5개: 구름의 "?" → 설명을 알아들으면 단서 둘 → 단어 하나 → 구름에 그림, 끝에 내가 찾아 준 말
//  B 맛 귀: 열 문제, 늘 같은 자리의 다섯 맛, 끝에 맛 표와 헷갈린 두 소리, 놓친 말만 한 번 더
//  C 단어 하나 들여다보기: 대화 끝 · 내 단어 창 · 단어 서랍 · 만난 사람에서 누르면 이 말을 한 사람들, 복습에서 놓쳤을 때 한 줄
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next47.mjs
import { GAME_TALKS, talkById } from '../src/content/build.js';
import { TASTE_KINDS, TASTE_LINES } from '../src/lib/taste.js';
import { wordWho } from '../src/lib/wordwho.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next47-' + Date.now();
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();

/** isNew: 아무것도 없는 새 휴대폰 (소개 화면부터) */
async function open(name, { isNew = false, fresh41 = false, level = 2, settings = {}, app = false, vp = { width: 320, height: 568 } } = {}) {
  const VIS = `${RUN}-${name}`;
  const ctx = await b.newContext({ viewport: vp });
  await ctx.addInitScript(([v, fresh, set, lv, old]) => {
    if (fresh || sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: old ? { learn: true, review: true, tower: true, shop: true } : {}, levelCheckOffer: false, level: lv, settings: { autoNext: false, ...set } }));
  }, [VIS, isNew, settings, level, !fresh41]);
  // WIDE=1: 글자가 조금 넓은 휴대폰 글꼴 흉내
  if (process.env.WIDE) await ctx.addInitScript(() => { const add = () => { const e = document.createElement('style'); e.textContent = 'body * { letter-spacing: 0.045em !important; }'; document.head.append(e); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); });
  // 앱처럼 설치한 휴대폰 흉내: 앱 그림의 숫자를 적어 둬요
  if (app) await ctx.addInitScript(() => {
    const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (q.includes('standalone') ? { matches: true, addEventListener() {}, removeEventListener() {} } : mm(q));
    window.__badge = []; navigator.setAppBadge = async (n) => { window.__badge.push(n); }; navigator.clearAppBadge = async () => { window.__badge.push(0); };
  });
  ctx.setDefaultTimeout(8000);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fail.push(`${name} 오류: ${e.message}`));
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')));
  const api = (path) => p.evaluate((u) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); return fetch('/api/v1' + u, { headers: { 'X-Visitor-Id': s.visitorId } }).then((r) => r.json()); }, path);
  return { ctx, p, wide, bottom, saved, api };
}
const until = async (f, ms = 9000) => { const end = Date.now() + ms; for (;;) { const v = await f().catch(() => null); if (v || Date.now() > end) return v; await new Promise((r) => setTimeout(r, 150)); } };
const SHOT = process.env.SHOT;
const shot = async (p, name, full) => { if (SHOT) await p.screenshot({ path: `${SHOT}/${name}.png`, fullPage: !!full }); };
const optTexts = async (p, sel = '.opt') => (await p.locator(sel).allInnerTexts()).map((x) => x.trim().split('\n')[0]);
/** 다음 문제가 나오거나 끝날 때까지 버튼을 눌러요 (상대가 맞받는 동안은 버튼이 안 먹어요) */
const next = async (p) => {
  const over = async () => (await p.locator('.opt').count()) > 0 || (await p.getByRole('heading', { name: '대화 하나 완성!' }).count()) > 0;
  await p.locator('.result .ob-btn.coral').first().waitFor(); await p.waitForTimeout(350);
  for (let k = 0; k < 25; k++) { await p.locator('.result .ob-btn.coral').first().click({ timeout: 900 }).catch(() => {}); await p.waitForTimeout(400); if (await over()) return; }
};

// ---------- A 말이 안 떠오를 때 ----------
const LT = GAME_TALKS.filter((t) => t.lost);
const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
async function play(p, o, t, { hear = false, miss = 0 } = {}) {
  for (const s of t.steps) {
    const lost = s.type === 'them' ? t.steps[s.idx + 1]?.lost : s.lost;
    if (s.type === 'them') {
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint'); const lines = [s.line, ...s.alts]; const l = lines.find((x) => shown.includes(x.mean));
      ok(shown.length === 5 && !!l && await o.bottom('.opt.mint') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 뜻 보기가 이상해요 (${await o.bottom('.opt.mint')} ${shown.join(' / ')})`);
      if (lost) ok((await p.locator('.lw-cloud').innerText()).trim() === '?' && !(await p.locator('.lw-clues').count()), `${t.id}:${s.idx} 알아듣기 전에 단서가 보여요`);
      await shot(p, `a-${t.id}-${s.idx}`);
      await p.locator('.opt.mint').nth(shown.indexOf(l.mean)).click();
      if (lost) { await p.waitForTimeout(500); ok((await p.locator('.lw-clues b').allInnerTexts()).join() === l.clues.join() && !(await o.wide()), `${t.id}:${s.idx} 들은 설명의 단서가 안 나와요`); }
    } else if (s.lost || !hear) {
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p); const at = shown.findIndex((x) => s.options.some((q) => q.natural.ko === x));
      ok(at >= 0 && await o.bottom('.opts .opt') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 대답 보기가 이상해요 (${await o.bottom('.opts .opt')} ${shown.join(' / ')})`);
      await shot(p, `a-${t.id}-${s.idx}`);
      if (s.lost) {
        ok((await p.locator('body').innerText()).includes('그게 뭘까요?') && await p.locator('.lw-clues b').count() === 2, `${t.id}:${s.idx} 질문이나 단서가 없어요`);
        if (s.lost <= miss) {
          await p.locator('.opts .opt').nth((at + 1) % 5).click(); await p.waitForTimeout(1000);
          ok(!(await o.wide()) && await o.bottom('.opts .opt') <= 568, `${t.id}: 튕긴 뒤 SE 밖 (${await o.bottom('.opts .opt')})`); await shot(p, `a-${t.id}-miss`);
          if (s.lost === 2) { await p.locator('.opts .opt').nth((at + 2) % 5).click(); await p.locator('.result').first().waitFor(); }
        }
      }
      if (!(s.lost === 2 && miss >= 2)) await p.locator('.opts .opt').nth(at).click();
      if (s.lost) {
        await p.locator('.result').first().waitFor(); await p.waitForTimeout(700); const w = s.options[0].words[0];
        ok(await p.locator('.lw-cloud .lw-pic').count() === 1 && (await p.locator('.lw-name').innerText()).includes(w.ko) && !(await o.wide()), `${t.id}:${s.idx} 구름에 그림이 안 떠요`); await shot(p, `a-${t.id}-${s.idx}r`);
      }
    } else continue;
    await next(p);
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  const txt = await p.locator('.lw-end').innerText(); const words = t.steps.filter((s) => s.lost).map((s) => s.options[0].words[0]);
  ok(await p.locator('.lw-rows button').count() === 3 && words.every((w) => txt.includes(w.ko) && txt.includes(w.mean)) && ['난닷께', '아레', '소-소-'].every((w) => txt.includes(w)) && !(await o.wide()), `${t.id}: 끝 화면이 이상해요 (${txt.replace(/\s+/g, ' ').slice(0, 160)})`);
  await shot(p, `a-${t.id}-end`, true);
}
const lostTalk = (t, n) => async () => {
  const o = await open('lw-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(800);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('말이 안 떠오를 때'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()) && !(await p.locator('.du-row').count()), '시작 창이 이상해요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, miss: n === 2 ? 2 : 0 });
  if (n === 1) { // 대화 끝 "오늘 들은 단어"를 누르면 방금 만난 사람이 나와요
    const chip = p.locator('.tk-end-words .word-chip').first(); await chip.scrollIntoViewIfNeeded(); await chip.click(); await p.locator('.ww-sheet .ww-row').first().waitFor(); await p.waitForTimeout(400);
    ok((await p.locator('.ww-row').first().innerText()).includes(t.place) && !(await o.wide()) && await p.locator('.ww-sheet').evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), '대화 끝에서 단어 창이 이상해요'); await shot(p, 'c-talkend');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(!(await p.locator('.ww-sheet').count()), '단어 창이 안 닫혀요');
  }
  await ctx.close();
};

// ---------- B 맛 귀 ----------
async function taste() {
  const { ctx, p, wide, bottom, api } = await open('taste');
  await p.goto(BASE + '/review?shelf=mean'); await p.waitForTimeout(900);
  await p.getByText('맛 귀').first().click(); await p.locator('.tst-rules').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.tst-rules button').count() === 5 && await p.locator('.tst-near button').count() === 2 && await bottom('.ob-btn.coral') <= 568, `맛 귀 첫 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'b-0');
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const seen = new Set(); const missed = [];
  const round = async (n, bad) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.tst-opts .tst-pic').count()) === 5); await p.waitForTimeout(450);
      const ko = flat(await p.locator('.tk-main').first().innerText()); const l = TASTE_LINES.find((x) => flat(x[3]) === ko);
      if (!l) { fail.push(`맛 귀 ${i}: 말을 못 찾음 ${ko}`); break; }
      seen.add(l[0]); const btn = p.locator('.tst-opts button'); const at = TASTE_KINDS.findIndex((k) => k.key === l[0]);
      ok((await btn.allInnerTexts()).map((x) => x.trim()).join() === '달아요,매워요,짜요,셔요,써요', `맛 귀 ${i}: 자리가 바뀌었어요`);
      ok(await bottom('.tst-opts button') <= 568 && !(await wide()), `맛 귀 ${i}: 보기가 SE 밖 (${await bottom('.tst-opts button')})`); if (i < 3) await shot(p, `b-${n}-${i}`);
      if (bad.includes(l[0]) && !missed.includes(l[0])) { missed.push(l[0]); for (const k of [1, 2]) { await btn.nth((at + k) % 5).click(); await p.waitForTimeout(800); if (k === 1) { ok(await bottom('.tst-opts button') <= 568 && !(await wide()), '맛 귀 튕긴 뒤 SE 밖'); await shot(p, 'b-told'); } } }
      else await btn.nth(at).click();
      await p.locator('.result').waitFor(); await p.waitForTimeout(250);
      ok(!(await wide()) && await bottom('.result') <= 568, `맛 귀 ${i}: 결과가 SE 밖 (${await bottom('.result')})`); if (i < 3) await shot(p, `b-${n}-${i}r`);
      await p.waitForTimeout(350); const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click(); await p.waitForTimeout(300);
    }
  };
  await round(10, ['salty', 'bitter']);
  await p.getByText(/10개 중 8개/).waitFor(); await p.waitForTimeout(500);
  ok(await p.locator('.tst-rules .miss').count() === 2 && (await p.locator('.tst-near-h').innerText()) === '헷갈린 두 소리' && !(await wide()), '맛 귀 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  ok((await api('/words')).some((w) => w.key === 'tst:しょっぱい'), '놓친 맛이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.tst-opts .tst-pic').count()) === 5); await round(await p.locator('.dr-dots i').count(), []);
  ok(['salty', 'bitter'].every((k) => seen.has(k)), '놓친 맛이 다시 안 나와요'); ok(!(await p.locator('.tst-near').count()), '다 맞혔는데 헷갈린 소리가 나와요');
  await ctx.close();
}

// ---------- C 단어 하나 들여다보기 ----------
const MET = ['guesthouse', 'shinkansen', 'sushi', 'rain', 'cafe'];
const playOf = (id, k) => ({ id: 100 - k, talkId: id, bounces: 0, day: new Date().toLocaleDateString('sv-SE'), level: 1, bricks: JSON.stringify([...talkById(id).steps.map((s) => ({ t: s.type === 'them' ? 'mint' : 'coral', s: 0, k: 0, m: '' })), { t: 'yellow', s: 0, k: 0, m: '' }]) });
const W = (key, ko, mean) => ({ key, ko, mean, say: key, stage: 0, missed: 1, dueDay: '2026-01-01' });
async function word() {
  const o = await open('word', { settings: { openAll: true, askMode: true } }); const { ctx, p, wide, bottom } = o; const plays = MET.map(playOf);
  await p.route('**/api/v1/progress', async (r) => { const j = await (await r.fetch()).json(); await r.fulfill({ json: { ...j, plays, wordsDue: 2, wordsTotal: 4 } }); });
  await p.route('**/api/v1/words', (r) => r.fulfill({ json: [W('おすすめ', '오스스메', '추천'), W('あめ', '아메', '비'), W('pos:うえ', '우에', '위')] }));
  await p.goto(BASE + '/review'); await p.locator('.rv-words').waitFor(); await p.locator('.rv-words').click(); await p.locator('.sheet .word-chip').first().waitFor(); await p.waitForTimeout(400);
  await p.locator('.sheet .word-chip', { hasText: '오스스메' }).click(); await p.locator('.ww-row').first().waitFor(); await p.waitForTimeout(500);
  const want = wordWho({ key: 'おすすめ', mean: '추천' }, plays, { level: 2, month: new Date().getMonth() + 1 });
  const rows = await p.locator('.ww-row').allInnerTexts(); const sheet = await p.locator('.ww-sheet').innerText();
  ok(want.met.length >= 3 && rows.length === Math.min(4, want.met.length) && sheet.includes(`${want.met.length}명이 말했어요`) && sheet.includes(`못 만난 사람 ${want.more}명`), `오스스메를 말한 사람이 이상해요 (${sheet.replace(/\s+/g, ' ')})`);
  ok(await p.locator('.ww-row mark').count() === rows.length && !(await wide()) && await bottom('.ww-sheet') <= 568, `단어 창이 SE 밖이거나 단어 표시가 없어요 (${await bottom('.ww-sheet')})`); await shot(p, 'c-sheet');
  await p.locator('.ww-row').nth(1).click(); ok(await p.locator('.ww-row.on').count() === 1, '누른 사람 표시가 없어요');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(!(await p.locator('.ww-sheet').count()) && await p.locator('.sheet .word-chip').count() > 0, '단어 창만 닫혀야 해요');
  // 비 "아메"에는 사탕 이야기가 안 섞여요
  await p.locator('.sheet .word-chip', { hasText: '아메' }).click(); await p.locator('.ww-row').first().waitFor(); await p.waitForTimeout(300);
  ok(!(await p.locator('.ww-list').innerText()).includes('사탕') && (await p.locator('.ww-list').innerText()).includes(talkById('rain').place), '비 아메가 이상해요'); await shot(p, 'c-ame');
  const go = p.locator('button.ww-more'); if (await go.count()) { await go.click(); await p.locator('.msk-card').first().waitFor(); ok(!(await p.locator('.ww-sheet').count()) && !(await wide()), '만나기를 누르면 시작 창이 떠야 해요'); await shot(p, 'c-go'); } else fail.push('아메: 만나기가 없어요');
  // 복습에서 놓쳤을 때 한 줄
  await p.goto(BASE + '/review'); await p.waitForTimeout(900); await p.getByRole('button', { name: /복습 시작|단어 .*복습|시작/ }).first().click(); await p.locator('.opts .opt').first().waitFor(); await p.waitForTimeout(600);
  const shown = await optTexts(p); const first = (await p.locator('.card.strong').innerText()).includes('오스스메') ? '추천' : (await p.locator('.card.strong').innerText()).includes('우에') ? '위' : '비';
  await p.locator('.opts .opt').nth((shown.indexOf(first) + 1) % shown.length).click(); await p.locator('.result').waitFor(); await p.locator('.ww-miss .ww-row').waitFor(); await p.waitForTimeout(1300);
  ok(await p.locator('.ww-miss .ww-row').count() === 1 && !(await wide()) && await bottom('.result .ob-btn.coral') <= 568, `놓친 단어 아래 한 사람이 이상해요 (${await bottom('.result .ob-btn.coral')})`); await shot(p, 'c-miss');
  // 단어 서랍 · 만난 사람
  await p.goto(BASE + '/drawer'); await p.locator('.dw-row').first().waitFor();
  for (let k = 0; k < 6; k++) { await p.locator('.dw-row').nth(k).click(); await p.waitForTimeout(400); if (await p.locator('.dw-w:not(.empty)').count()) break; await p.locator('button[aria-label="서랍 목록으로"]').click(); await p.waitForTimeout(300); }
  await p.locator('.dw-w:not(.empty)').first().click(); await p.locator('.ww-sheet').waitFor(); await p.waitForTimeout(400); ok(!(await wide()), '서랍의 단어 창이 넘쳐요'); await shot(p, 'c-drawer');
  await p.goto(BASE + '/people?who=sushi'); await p.locator('.pp-words .word-chip').first().waitFor(); ok(await p.locator('.pp-words .word-chip').count() === 4 && !(await wide()), '만난 사람에게 들은 단어가 넷이어야 해요'); await p.waitForTimeout(300); await shot(p, 'c-person', true);
  await p.locator('.pp-words .word-chip').first().click(); await p.locator('.ww-row').first().waitFor(); await p.waitForTimeout(300); ok((await p.locator('.ww-list').innerText()).includes(talkById('sushi').partner), '그 사람이 단어 창에 없어요');
  await p.locator('.ww-sheet button[aria-label="닫기"]').click(); await p.waitForTimeout(200); ok(!(await p.locator('.ww-sheet').count()), '닫기가 안 돼요');
  await ctx.close();
}

const PARTS = Object.fromEntries([...LT.map((t, i) => [t.id, lostTalk(t, i)]), ['taste', taste], ['word', word]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(LT.length === 5, `말이 안 떠오를 때 대화가 ${LT.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 47');
process.exit(fail.length ? 1 : 0);
