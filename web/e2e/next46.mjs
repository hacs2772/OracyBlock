// 시안 46 (concept 11-158) 해 보기
//  A 골라 달라고 할 때 대화 5개: 두 물건 그림 → 하나 골라 주기(둘 다 맞음) → 고른 쪽에 맞는 "왜?" → 한마디, 끝에 내가 골라 준 것
//  B 어디에 있나 귀: 열 문제, 그림 다섯 중 고르기(글 없음, 자리는 문제마다 바뀜), 끝에 자리 다섯 표, 놓친 말만 한 번 더
//  C 오랜만에 왔을 때: 열이틀 만에 온 홈 카드 → 귀 풀기 다섯 말 → 평소 홈 + 밀린 단어 한 줄 → 복습 탭에서 며칠에 나누기
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next46.mjs
import { GAME_TALKS, talkById } from '../src/content/build.js';
import { POS_KINDS, POS_LINES } from '../src/lib/pos.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next46-' + Date.now();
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

// ---------- A 골라 달라고 할 때 ----------
const PT = GAME_TALKS.filter((t) => t.picks);
const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
/** side: 셋 가운데 무엇을 고를지 [0|1, 0|1, 0|1]. miss: 고르기에서 한 번 튕겨 보기 */
async function play(p, o, t, { hear = false, side = [0, 0, 0], miss = false } = {}) {
  const got = []; const whys = [];
  for (const s of t.steps) {
    if (s.when && !got.includes(s.when)) continue;
    if (s.type === 'them') {
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint'); const right = [s.line.mean, ...s.alts.map((a) => a.mean)].find((m) => shown.includes(m));
      ok(shown.length === 5 && !!right && await o.bottom('.opt.mint') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 뜻 보기가 이상해요 (${await o.bottom('.opt.mint')} ${shown.join(' / ')})`);
      const asks = t.steps[s.idx + 1]?.pick;
      if (asks) ok(await p.locator('.pk-strip .pk-pic').count() === 2 && !(await p.locator('.pk-strip b').count()), `${t.id}:${s.idx} 뜻을 맞히기 전에는 그림만 보여야 해요`);
      await shot(p, `a-${t.id}-${s.idx}`);
      await p.locator('.opt.mint').nth(shown.indexOf(right)).click();
      if (asks) { await p.waitForTimeout(500); ok(await p.locator('.pk-strip b').count() === 2, `${t.id}:${s.idx} 알아들은 뒤에 이름이 안 나와요`); }
    } else if (s.pick || !hear) {
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p); const w = s.pick ? s.options[side[s.pick - 1]] : null;
      const at = w ? shown.indexOf(w.natural.ko) : shown.findIndex((x) => s.options.some((q) => q.natural.ko === x));
      ok(at >= 0 && await o.bottom('.opts .opt') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 대답 보기가 이상해요 (${await o.bottom('.opts .opt')} ${shown.join(' / ')})`);
      await shot(p, `a-${t.id}-${s.idx}`);
      const body = await p.locator('body').innerText();
      if (s.why) { ok(body.includes('왜 골랐어요?'), `${t.id}:${s.idx} 까닭 질문이 없어요`); whys.push(shown[at]); }
      if (s.pick) {
        ok(s.options.every((q) => shown.includes(q.natural.ko)), `${t.id}:${s.idx} 둘 다 보기에 있어야 해요 (${shown.join(' / ')})`);
        ok(body.includes('하나 골라 줄까요?'), `${t.id}:${s.idx} 고르기 질문이 없어요`);
        if (miss && s.pick === 1) {
          const bad = shown.map((x, i) => i).filter((i) => !s.options.some((q) => q.natural.ko === shown[i]));
          await p.locator('.opts .opt').nth(bad[0]).click(); await p.waitForTimeout(900);
          ok(!(await o.wide()) && await o.bottom('.opts .opt') <= 568, `${t.id}: 튕긴 뒤 SE 밖 (${await o.bottom('.opts .opt')})`); await shot(p, `a-${t.id}-miss`);
        }
        got.push(w.go);
      }
      await p.locator('.opts .opt').nth(at).click();
      if (s.pick) {
        await p.locator('.result').first().waitFor(); await p.waitForTimeout(900);
        const nm = t.picks[s.pick - 1][side[s.pick - 1]].name;
        ok(await p.locator('.pk-strip .on').count() === 1 && (await p.locator('.pk-strip .on').innerText()).includes(nm) && !(await o.wide()), `${t.id}:${s.idx} 고른 것이 안 보여요`);
        if (t.id === 'pkhat' && s.pick === 1) ok(await p.locator('.pk-strip .on .pk-wear').count() === 1, '할머니가 모자를 안 써요');
        await shot(p, `a-${t.id}-${s.idx}r`);
      }
    } else { if (s.pick) got.push(s.options[0].go); continue; }
    await next(p);
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  const txt = await p.locator('.pk-end').innerText();
  ok(await p.locator('.pk-rows button').count() === 3 && !(await o.wide()), `${t.id}: 끝 화면이 이상해요`);
  ok(!(await p.locator('.pk-rows .me b, .pk-rows .them b, .pk-rows small').evaluateAll((l) => l.some((x) => x.scrollWidth > x.clientWidth + 1))), `${t.id}: 끝 화면 글자가 칸 밖으로 나가요`);
  side.forEach((k, i) => ok(txt.includes(t.picks[i][k].name) && txt.includes(t.picks[i][1 - k].name + ' 말고'), `${t.id}: 골라 준 ${t.picks[i][k].name}이 안 남아요 (${txt.replace(/\s+/g, ' ').slice(0, 160)})`));
  ok(whys.every((x) => txt.includes(x)) && ['돗찌', '니아우', '코레'].every((w) => txt.includes(w)), `${t.id}: 내가 한 말이 안 남아요 (${whys.join(', ')})`);
  await shot(p, `a-${t.id}-end`, true);
}
const pickTalk = (t, n) => async () => {
  const o = await open('pk-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(800);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('골라 달라고 할 때'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()) && !(await p.locator('.du-row').count()), '시작 창이 이상해요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, side: [[1, 0, 1], [0, 0, 0], [1, 1, 0], [0, 1, 0], [1, 1, 1]][n], miss: n === 2 });
  await ctx.close();
};

// ---------- B 어디에 있나 귀 ----------
async function pos() {
  const { ctx, p, wide, bottom, api } = await open('pos');
  await p.goto(BASE + '/review?shelf=place'); await p.waitForTimeout(900);
  await p.getByText('어디에 있나 귀').first().click(); await p.locator('.pb-rules').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.pb-rules button').count() === 5 && await bottom('.ob-btn.coral') <= 568, `어디에 있나 첫 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'b-0');
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const seen = new Set(); const missed = []; const spots = [];
  const round = async (n, wrong) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.pb-opts .pb-pic').count()) === 5); await p.waitForTimeout(450);
      const ko = flat(await p.locator('.tk-main').first().innerText()); const l = POS_LINES.find((x) => flat(x[5]) === ko);
      if (!l) { fail.push(`어디에 있나 ${i}: 말을 못 찾음 ${ko}`); break; }
      seen.add(l[0]); const btn = p.locator('.pb-opts button');
      const order = await btn.evaluateAll((a) => a.map((x) => x.dataset.k)); const at = order.indexOf(POS_KINDS.find((k) => k.key === l[0]).answer); spots.push(at);
      ok(at >= 0 && (await btn.allInnerTexts()).every((x) => !x.trim()), `어디에 있나 ${i}: 그림에 글이 있어요`);
      ok(await bottom('.pb-opts button') <= 568 && !(await wide()), `어디에 있나 ${i}: 그림이 SE 밖 (${await bottom('.pb-opts button')})`);
      await shot(p, `b-${n}-${i}`);
      if (i < wrong) { missed.push(l[0]); for (const k of [1, 2]) { await btn.nth((at + k) % 5).click(); await p.waitForTimeout(800); if (i === 0 && k === 1) { ok(await bottom('.pb-opts button') <= 568, '튕긴 뒤 SE 밖'); await shot(p, 'b-told'); } } }
      else await btn.nth(at).click();
      await p.locator('.result').waitFor(); await p.waitForTimeout(250);
      ok(!(await wide()) && await bottom('.result') <= 568, `어디에 있나 ${i}: 결과가 SE 밖 (${await bottom('.result')})`);
      if (i < 3) await shot(p, `b-${n}-${i}r`);
      await p.waitForTimeout(350);
      const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click();
      await p.waitForTimeout(300);
    }
  };
  await round(10, 2);
  await p.getByText(/10개 중 8개/).waitFor(); await p.waitForTimeout(500);
  ok(spots.every((x, i) => !i || x !== spots[i - 1]), `맞는 그림이 같은 자리에 잇달아 나와요 (${spots})`);
  ok(await p.locator('.pb-rules .miss').count() === new Set(missed).size && !(await wide()), '어디에 있나 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  ok((await api('/words')).some((w) => w.key.startsWith('pos:')), '놓친 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.pb-opts .pb-pic').count()) === 5);
  await round(await p.locator('.dr-dots i').count(), 0);
  ok(missed.every((k) => seen.has(k)), '놓친 자리가 다시 안 나와요');
  await ctx.close();
}

// ---------- C 오랜만에 왔을 때 ----------
const TODAY = '2026-12-30';
const AWAY = ['izakaya', 'guesthouse', 'ramen', 'park', 'taxi', 'cafe'];
const playOf = (id, day, k) => ({ id: 100 - k, talkId: id, bounces: 0, day, level: 1, bricks: JSON.stringify([...talkById(id).steps.map((s) => ({ t: s.type === 'them' ? 'mint' : 'coral', s: 0, k: 0, m: '' })), { t: 'yellow', s: 0, k: 0, m: '' }]) });
const lateWords = (n) => Array.from({ length: n }, (_, k) => ({ key: `w${k}`, ko: '도꼬' + (k % 2 ? '까라' : ''), mean: '어디' + k, say: 'どこ', stage: 0, missed: k % 5, dueDay: '2026-12-1' + (k % 9) }));
async function mock(o, { day = '2026-12-18', words = 37, done = 0, activity = null } = {}) {
  const plays = AWAY.map((id, k) => playOf(id, day, k));
  await o.p.route('**/api/v1/progress', async (r) => { const j = await (await r.fetch()).json(); await r.fulfill({ json: { ...j, plays, wordsDue: words, wordsTotal: 60, answersToday: done, speed: 'normal' } }); });
  await o.p.route('**/api/v1/words', (r) => r.fulfill({ json: lateWords(words) }));
  await o.p.route('**/api/v1/tower', async (r) => { const j = await (await r.fetch()).json(); await r.fulfill({ json: { ...j, activeDays: activity || [day] } }); });
}
async function back() {
  const o = await open('back', { settings: { openAll: true } }); const { ctx, p, wide, bottom, saved, api } = o;
  await p.clock.install({ time: new Date(TODAY + 'T12:00:00+09:00') });
  await mock(o); await p.goto(BASE + '/'); await p.locator('.bk-card').waitFor(); await p.waitForTimeout(500);
  const card = await p.locator('.bk-card').innerText();
  ok(card.includes('12일 만이에요') && card.includes('말 다섯 개로') && !(await p.locator('.hm-next').count()) && !(await wide()) && await bottom('.bk-card .link-btn') <= 568, `오랜만 카드가 이상해요 (${card} ${await bottom('.bk-card .link-btn')})`); await shot(p, 'c-home');
  ok(!(await p.locator('.hm-late').count()), '귀 풀기 전부터 밀린 단어 줄이 나와요');
  await p.getByRole('button', { name: '귀 풀기 1분' }).click();
  const heard = new Set();
  for (let i = 0; i < 5; i++) {
    await until(async () => (await p.locator('.dr-opts .opt').count()) === 5 && !(await p.locator('.result').count())); await p.waitForTimeout(500);
    const ko = flat(await p.locator('.tk-main').first().innerText());
    const s = AWAY.flatMap((id) => talkById(id).steps.map((x) => [id, x])).find(([, x]) => x.type === 'them' && flat(x.line.ko) === ko);
    if (!s) { fail.push('귀 풀기: 대화에 없는 말 ' + ko); break; }
    heard.add(s[0]); const shown = await optTexts(p, '.dr-opts .opt'); const at = shown.indexOf(s[1].line.mean);
    ok(at >= 0 && await bottom('.dr-opts .opt') <= 568 && !(await wide()), `귀 풀기 ${i}: 보기가 이상해요 (${await bottom('.dr-opts .opt')})`); if (!i) await shot(p, 'c-q');
    if (i === 2) { await p.locator('.dr-opts .opt').nth((at + 1) % 5).click(); await p.waitForTimeout(800); }
    await p.locator('.dr-opts .opt').nth(at).click(); await p.locator('.result').waitFor(); await p.waitForTimeout(600);
    const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click(); await p.waitForTimeout(300);
  }
  ok(heard.size === 5, `다섯 사람의 말이어야 해요 (${[...heard]})`);
  await p.locator('.bk-rows').waitFor(); await p.waitForTimeout(500);
  ok((await p.locator('.thn-h').innerText()) === '5개 중 4개가 바로 들렸어요' && await p.locator('.bk-rows .miss').count() === 1 && !(await wide()), '귀 풀기 끝 화면이 이상해요'); await shot(p, 'c-end', true);
  ok((await saved()).comeback?.day === TODAY && (await saved()).lastDrill?.bck?.ok === 4, '귀 푼 날이 안 남아요');
  await p.unroute('**/api/v1/words'); ok((await api('/words')).some((w) => !w.key.includes(':')), '놓친 말의 단어가 복습에 안 들어갔어요'); await mock(o);
  await p.getByRole('button', { name: '홈으로' }).last().click(); await p.locator('.hm-next').waitFor(); await p.locator('.hm-late').waitFor(); await p.waitForTimeout(400);
  const late = await p.locator('.hm-late').innerText(); ok(late.includes('밀린 단어 37개') && late.includes('오늘은 10개만 하면 돼요') && !(await p.locator('.bk-card').count()) && !(await wide()), `귀 푼 뒤 홈이 이상해요 (${late})`);
  await p.locator('.hm-late').scrollIntoViewIfNeeded(); await shot(p, 'c-home2');
  await p.locator('.hm-late').click(); await p.locator('.bk-late').waitFor(); await p.waitForTimeout(500);
  const li = (await p.locator('.bk-days li').allInnerTexts()).map((x) => x.replace(/\s+/g, ''));
  ok(li.join() === '오늘10개,내일9개,모레9개,글피9개' && !(await wide()) && await bottom('.bk-late') <= 568, `밀린 단어가 나흘로 안 나뉘어요 (${li} ${await bottom('.bk-late')})`); await shot(p, 'c-late');
  await p.getByRole('button', { name: '오늘 10개 하기' }).click(); await p.waitForTimeout(700); ok(/1\s*\/\s*10/.test(await p.locator('body').innerText()), '오늘 10개가 안 시작돼요'); await shot(p, 'c-quiz');
  await p.locator('button[aria-label="복습 그만하기"]').click(); await p.locator('.bk-late').waitFor();
  await p.getByRole('button', { name: '한꺼번에 다 하기' }).click(); await p.waitForTimeout(700); ok(/1\s*\/\s*37/.test(await p.locator('body').innerText()), '한꺼번에 다 하기가 안 돼요');
  await ctx.close();
}
/** 바로 대화하기 · 오늘 몫을 다 한 날 · 며칠 안 쉬었을 때 · 조금만 밀렸을 때 */
async function skip() {
  const o = await open('skip', { settings: { openAll: true } }); const { ctx, p, wide, saved } = o;
  await p.clock.install({ time: new Date(TODAY + 'T12:00:00+09:00') });
  await mock(o); await p.goto(BASE + '/'); await p.locator('.bk-card').waitFor(); await p.getByRole('button', { name: '바로 대화하기' }).click(); await p.waitForTimeout(1200);
  ok((await saved()).comeback?.skip === true, '바로 대화하기가 안 남아요');
  await p.goto(BASE + '/'); await p.locator('.hm-next').waitFor(); ok(!(await p.locator('.bk-card').count()), '바로 대화하기를 눌렀는데 또 권해요');
  await p.goto(BASE + '/back'); await p.waitForTimeout(1200); ok(new URL(p.url()).pathname === '/', '권할 것이 없으면 홈으로 가야 해요');
  await p.unrouteAll(); await mock(o, { done: 10, words: 27 }); await p.goto(BASE + '/review'); await p.locator('.bk-late').waitFor(); await p.waitForTimeout(400);
  const t = await p.locator('.bk-late').innerText(); ok(t.includes('오늘 몫은 다 했어요') && t.includes('당겨 하기') && !(await p.locator('.bk-days li').first().innerText()).includes('오늘') && !(await wide()), `오늘 몫을 다 한 화면이 이상해요 (${t})`); await shot(p, 'c-late-done');
  await p.unrouteAll(); await mock(o, { words: 8 }); await p.goto(BASE + '/review'); await p.waitForTimeout(1200); ok(!(await p.locator('.bk-late').count()) && (await p.locator('body').innerText()).includes('오늘 복습할 단어 8개'), '하루 몫 안이면 나누지 않아요');
  await ctx.close();
  const e = await open('soon', { settings: { openAll: true } }); await e.p.clock.install({ time: new Date(TODAY + 'T12:00:00+09:00') });
  await mock(e, { activity: ['2026-12-18', '2026-12-25'] }); await e.p.goto(BASE + '/'); await e.p.locator('.hm-next').waitFor(); await e.p.waitForTimeout(500);
  ok(!(await e.p.locator('.bk-card').count()) && !(await e.p.locator('.hm-late').count()), '닷새 쉬었는데 오랜만 카드가 나와요');
  ok((await e.p.locator('.hm-stat').first().innerText()).includes('복습할 단어 10개') || !(await e.p.locator('.hm-stat').first().innerText()).includes('복습할'), '상태 줄에 밀린 단어가 한꺼번에 나와요');
  await e.ctx.close();
}

const PARTS = Object.fromEntries([...PT.map((t, i) => [t.id, pickTalk(t, i)]), ['pos', pos], ['back', back], ['skip', skip]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(PT.length === 5, `골라 달라고 할 때 대화가 ${PT.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 46');
process.exit(fail.length ? 1 : 0);
