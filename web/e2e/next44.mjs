// 시안 44 (concept 11-156) 해 보기
//  A 맞혀 보라고 할 때 대화 5개: 부르고 → 힌트 둘 → 세 번째에 맞음, 힌트와 안 맞게 부르면 튕김, 힌또! · 코-상!, 끝에 부른 것과 돌아온 말
//  B 누가 줬나 귀: 열 문제, 끝에 방향을 정하는 말 여섯, 놓친 말만 한 번 더
//  C 한 달, 한 해 돌아보기: 홈 한 줄(때에 맞게 · 본 다음엔 뒤로), 칸 고르기, 그림 저장, 내 탑 기록
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next44.mjs
import { GAME_TALKS, talkById } from '../src/content/build.js';
import { GAVE_LINES } from '../src/lib/gave.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next44-' + Date.now();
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


// ---------- A 맞혀 보라고 할 때 ----------
const GT = GAME_TALKS.filter((t) => t.guess);
const lines = (G) => (G.lo ? [G.lo, G.hi] : G.hints.map((x) => x.line));
const keepOf = (G, ko, call) => (G.lo ? [0, 1, 2, 3, 4].filter((c) => (ko === G.lo.ko ? c < call : c > call)) : G.hints.find((x) => x.line.ko === ko).keep);
/** plan: 'ok' 그대로 맞히기 | 'miss' 두 번 튕긴 뒤 | 'hint' 힌또! 누르고 | 'give' 코-상! */
async function guessing(p, { bottom, wide }, t, s, plan) {
  const G = s.guess;
  await p.locator('.gs-calls .opt').first().waitFor(); await p.waitForTimeout(500);
  const btn = (i) => p.locator(`.gs-calls .opt[data-i="${i}"]`);
  const fits = async (w) => ok(!(await wide()) && await bottom('.gs-in') <= 568, `${t.id} ${w}: 부르는 판이 SE 밖 (${await bottom('.gs-in')})`);
  ok(await p.locator('.gs-calls .opt').count() === 5 && await p.locator('.gs-pic > div').count() === 5 && !(await p.locator('.gs-help').count()), `${t.id}: 부르는 판이 이상해요`);
  await fits('처음'); await shot(p, `a-${t.id}-0`);
  let cand = [0, 1, 2, 3, 4]; const calls = [];
  for (let k = 0; k < 3; k++) {
    if (k === 1 && plan === 'give') {
      await p.locator('.gs-help button', { hasText: '코-상!' }).click(); await p.locator('.result').waitFor(); await p.waitForTimeout(400);
      ok((await p.locator('.result h3').first().innerText()).includes('답을 들어 볼까요'), `${t.id}: 코-상!이 이상해요`); await shot(p, `a-${t.id}-give`); return calls;
    }
    if (k > 0 && plan === 'miss') {
      const bad = [0, 1, 2, 3, 4].filter((c) => !cand.includes(c) && !calls.includes(c));
      const b0 = bad[0] ?? null;
      if (b0 != null) {
        for (const c of [b0, bad[1] ?? b0]) { await btn(c).click(); await p.waitForTimeout(900); }
        ok((await p.locator('.fb').innerText()).includes('힌트와 안 맞아요') && await p.locator('.tk-b.them .tk-mean').count() === 1, `${t.id}: 안 맞게 불러도 힌트 뜻이 안 나와요`);
        ok(await p.locator('.gs-calls .no').count() === 5 - cand.length, `${t.id}: 두 번 튕겨도 안 되는 것이 안 흐려져요`); await fits('튕긴 뒤'); await shot(p, `a-${t.id}-miss`);
      }
    }
    if (k === 1 && plan === 'hint') {
      ok(!(await p.locator('.tk-b.them .tk-mean').count()), `${t.id}: 힌트 뜻이 처음부터 보여요`);
      await p.locator('.gs-help button', { hasText: '힌또!' }).click(); await p.waitForTimeout(500); ok(await p.locator('.tk-b.them .tk-mean').count() === 1, `${t.id}: 힌또!를 눌러도 뜻이 안 나와요`); await fits('힌또'); await shot(p, `a-${t.id}-hint`);
    }
    const c = cand[Math.floor(Math.random() * cand.length)]; calls.push(c);
    await btn(c).click();
    if (k === 2) break;
    await p.waitForTimeout(700); ok(!(await p.locator('.result').count()), `${t.id}: ${k + 1}번 만에 끝났어요`);
    const ko = (await p.locator('.tk-b.them .tk-main').last().innerText()).trim(); const l = lines(G).find((x) => x.ko === ko);
    if (!l) { fail.push(`${t.id}: 힌트를 못 찾음 (${ko})`); return calls; }
    cand = cand.filter((x) => keepOf(G, ko, c).includes(x) && x !== c);
    ok(cand.length > 0, `${t.id}: 남는 답이 없어요 (${ko})`); await fits(`힌트 ${k + 1}`); await shot(p, `a-${t.id}-${k + 1}`);
  }
  await p.locator('.result').first().waitFor(); await p.waitForTimeout(400);
  ok((await p.locator('.result h3').first().innerText()).includes('3번 만에 맞혔어요') && !(await wide()), `${t.id}: 맞힌 화면이 이상해요`); await shot(p, `a-${t.id}-ok`);
  return calls;
}
async function play(p, o, t, { hear = false, plan = 'ok' } = {}) {
  let calls = [];
  for (const s of t.steps) {
    if (s.type === 'them') {
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint'); const right = [s.line.mean, ...s.alts.map((a) => a.mean)].find((m) => shown.includes(m));
      ok(shown.length === 5 && !!right && await o.bottom('.opt.mint') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 보기가 이상해요 (${await o.bottom('.opt.mint')} ${shown.join(' / ')})`);
      await p.locator('.opt.mint').nth(shown.indexOf(right)).click();
    } else if (s.guess) calls = await guessing(p, o, t, s, plan);
    else if (!hear) {
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint, .gs-calls').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p); const at = shown.findIndex((x) => s.options.some((q) => q.natural.ko === x));
      ok(at >= 0 && await o.bottom('.opts .opt') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 대답 보기가 이상해요 (${await o.bottom('.opts .opt')})`);
      await p.locator('.opts .opt').nth(at).click();
    } else continue;
    if (s.guess) { // 돌아온 말이 상대 말풍선에
      await p.waitForTimeout(450); await p.locator('.result .ob-btn.coral').first().click(); await p.waitForTimeout(700);
      const back = await p.locator('.tk-b.them').last().innerText(); ok(s.options.some((q) => back.includes(q.react.ko) && back.includes(q.react.mean)), `${t.id}: 돌아온 말이 없어요 (${back})`); await shot(p, `a-${t.id}-back`);
    }
    await next(p);
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  const n = plan === 'give' ? 2 : 3;
  ok(await p.locator('.gs-end .gs-row').count() === n && !(await o.wide()), `${t.id}: 끝 화면이 이상해요 (${await p.locator('.gs-row').count()})`);
  const G = t.steps.find((s) => s.guess); const txt = await p.locator('.gs-end').innerText();
  ok(calls.every((c) => txt.includes(G.options[c].natural.ko)) && ['아떼떼', '오시이', '아따리'].every((w) => txt.includes(w)), `${t.id}: 부른 것이 안 남아요`);
  await shot(p, `a-${t.id}-end`, true);
}
const guessTalk = (t, n) => async () => {
  const o = await open('gs-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(800);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('맞혀 볼래요'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()) && !(await p.locator('.du-row').count()), '시작 창이 이상해요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, plan: ['ok', 'miss', 'give', 'hint', 'miss'][n] });
  if (n === 1) ok((await o.api('/fixes')).length === 0, '힌트와 안 맞게 부른 것이 고치기에 들어가요');
  await ctx.close();
};
/** 저절로 넘기기를 켜도 · 대답하기 판에서도 끝까지 */
async function auto() {
  const o = await open('auto', { level: 2, settings: { autoNext: true } }); const { ctx, p } = o; const t = GT[0]; const G = t.steps.find((s) => s.guess);
  await p.goto(`${BASE}/talk/${t.id}?mode=reply`); await p.locator('.gs-calls .opt').first().waitFor(); await p.waitForTimeout(500);
  ok((await p.locator('.tk-b.them').innerText()).includes('맞혀'), '대답하기 판에 상대 말 뜻이 없어요'); await shot(p, 'a-reply');
  let cand = [0, 1, 2, 3, 4];
  for (let k = 0; k < 3; k++) { const c = cand[0]; await p.locator(`.gs-calls .opt[data-i="${c}"]`).click(); if (k < 2) { await p.waitForTimeout(600); const ko = (await p.locator('.tk-b.them .tk-main').last().innerText()).trim(); cand = cand.filter((x) => keepOf(G.guess, ko, c).includes(x)); } }
  ok(await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.gs-calls').count()), 15000), '저절로 다음으로 안 가요');
  await ctx.close();
}

// ---------- B 누가 줬나 귀 ----------
const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
async function gave() {
  const { ctx, p, wide, bottom, api } = await open('gave');
  await p.goto(BASE + '/review?shelf=mean'); await p.waitForTimeout(900);
  await p.getByText('누가 줬나 귀').first().click(); await p.locator('.wc-rules').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.wc-rules button').count() === 6 && await bottom('.ob-btn.coral') <= 568, `누가 줬나 첫 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'b-0');
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const seen = new Set(); const missed = [];
  const round = async (n, wrong) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.gv-opts button').count()) === 5); await p.waitForTimeout(450);
      const ko = flat(await p.locator('.tk-main').first().innerText()); const k0 = GAVE_LINES.findIndex((x) => flat(x[4]) === ko); const l = GAVE_LINES[k0];
      if (!l) { fail.push(`누가 줬나 ${i}: 말을 못 찾음 ${ko}`); break; }
      seen.add(l[3]); const at = Math.floor(k0 / 8);
      ok(await p.locator('.gv-opts .face').count() === 10 && await p.locator('.gv-opts .gv-ar').count() === 5, `누가 줬나 ${i}: 그림이 이상해요`);
      ok(await bottom('.gv-opts button') <= 568 && !(await wide()), `누가 줬나 ${i}: 보기가 SE 밖 (${await bottom('.gv-opts button')})`);
      if (i < 3) await shot(p, `b-${n}-${i}`);
      if (i < wrong) { missed.push(l[0]); for (const k of [1, 2]) { await p.locator('.gv-opts button').nth((at + k) % 5).click(); await p.waitForTimeout(700); } }
      else await p.locator('.gv-opts button').nth(at).click();
      await p.locator('.result .gv-ans').waitFor(); await p.waitForTimeout(250);
      ok((await p.locator('.ct-big').innerText()).includes(l[6][1]) && !(await wide()) && await bottom('.result') <= 568, `누가 줬나 ${i}: 결과가 이상해요 (${l[3]} ${await bottom('.result')})`);
      if (i < 3) await shot(p, `b-${n}-${i}r`);
      await p.waitForTimeout(350);
      const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click();
      await until(async () => !(await p.locator('.result .ct-big').count()));
    }
  };
  await round(10, 2);
  await p.getByText('10개 중 8개 맞혔어요').waitFor(); await p.waitForTimeout(500);
  ok(await p.locator('.wc-rules .miss').count() === new Set(missed).size && !(await wide()), '누가 줬나 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  ok((await api('/words')).filter((w) => w.key.startsWith('gve:')).length > 0, '놓친 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.gv-opts button').count()) === 5);
  await round(await p.locator('.dr-dots i').count(), 0);
  ok(missed.every((k) => GAVE_LINES.some((l) => l[0] === k && seen.has(l[3]))), '놓친 말이 다시 안 나와요');
  await p.goto(BASE + '/shelf/mean?go=1'); await p.waitForTimeout(1200); ok(!(await wide()), '섞어서 한 판이 넘쳐요');
  await ctx.close();
}

// ---------- C 돌아보기 ----------
const ids = GAME_TALKS.filter((t) => !t.ride && !t.arc).map((t) => t.id);
/** 다섯 달치 기록 (10월은 쉬었어요) */
const past = [['2026-07', 4], ['2026-08', 9], ['2026-09', 21], ['2026-11', 14], ['2026-12', 11]].flatMap(([m, n], a) => Array.from({ length: n }, (_, i) => ({ talkId: ids[a * 9 + (i % 12)], day: `${m}-${String(1 + ((i * 3) % 28)).padStart(2, '0')}` })).sort((x, y) => (x.day < y.day ? -1 : 1)));
const clock = async (o, day) => { await o.p.clock.setFixedTime(new Date(day + 'T12:00:00+09:00')); };
async function mock(p, rows) {
  await p.route('**/api/v1/recap', (r) => r.fulfill({ json: rows }));
  await p.route('**/api/v1/tower*', async (r) => { const res = await r.fetch(); const j = await res.json(); await r.fulfill({ json: { ...j, bricks: rows.map((x) => ({ day: x.day, level: 2, talkId: x.talkId })) } }); });
}
async function recap() {
  const o = await open('recap'); const { ctx, p, wide, bottom, saved } = o;
  await mock(p, past); await clock(o, '2026-12-30');
  await p.goto(BASE + '/recap?of=2026'); await p.locator('.rc-cols button').first().waitFor(); await p.waitForTimeout(500);
  ok(await p.locator('.rc-cols button').count() === 6 && !(await wide()), `한 해 칸이 이상해요 (${await p.locator('.rc-cols button').count()})`);
  ok((await p.locator('.ttl').innerText()).includes('올해 돌아보기') && (await p.locator('.ttl').innerText()).includes('59층'), '한 해 제목이 이상해요');
  ok((await p.locator('.rc-fact h2').innerText()) === '9월에는 21층 쌓았어요' && await bottom('.rc-fact h2') <= 568, `가장 많이 쌓은 달이 먼저 안 보여요 (${await p.locator('.rc-fact h2').innerText()})`); await shot(p, 'c-year'); await shot(p, 'c-year-full', true);
  const hs = await p.locator('.rc-cols button').evaluateAll((x) => x.map((e) => e.querySelectorAll('i').length - 1)); ok(Math.max(...hs) <= 8 && hs[3] === 0 && hs[2] === Math.max(...hs), `막대 높이가 이상해요 (${hs})`);
  await p.locator('.rc-cols button').nth(3).click(); await p.waitForTimeout(250); ok((await p.locator('.rc-fact h2').innerText()) === '10월에는 쉬어 갔어요' && !(await p.locator('.rc-who').count()), '쉰 달이 이상해요'); await shot(p, 'c-rest');
  await p.locator('.rc-cols button').nth(4).click(); await p.getByText('11월만 자세히 보기').click(); await p.waitForTimeout(400);
  ok((await p.locator('.ttl').innerText()).includes('11월 돌아보기') && await p.locator('.rc-cols button').count() === 5 && !(await wide()), '한 달이 이상해요'); await shot(p, 'c-month');
  await p.goto(BASE + '/recap?of=2026'); await p.locator('.rc-cols button').first().waitFor(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: '그림으로 저장' }).click(); await p.locator('.rc-post').waitFor(); await p.waitForTimeout(600);
  ok(!(await wide()) && (await p.locator('.rc-post').innerText()).includes('59층') && (await p.locator('.rc-post').innerText()).includes('2026년 7월부터 12월'), '그림이 이상해요'); ok(await bottom('.rc-two .ob-btn') <= 568, `저장 버튼이 SE 밖 (${await bottom('.rc-two .ob-btn')})`); await shot(p, 'c-post');
  const dl = p.waitForEvent('download', { timeout: 15000 }); await p.getByRole('button', { name: '사진 저장' }).click(); const f = await dl;
  ok(f.suggestedFilename() === 'oracyblock-2026.png', `그림 이름이 이상해요 (${f.suggestedFilename()})`); if (SHOT) await f.saveAs(`${SHOT}/c-saved.png`);
  ok((await saved()).settings.recapSeen === '2026', '본 것을 기억 안 해요');
  // 아무것도 없는 해
  await p.goto(BASE + '/recap?of=2025'); await p.locator('.rc-none').waitFor(); ok(!(await wide()), '빈 돌아보기가 넘쳐요');
  await ctx.close();
}
/** 홈 한 줄: 때가 되면 나오고, 보면 뒤로 가고, 때가 지나면 없어요 · 내 탑 기록에서는 언제든 */
async function home() {
  const o = await open('home', { settings: { openAll: true } }); const { ctx, p, wide } = o;
  await mock(p, past); await clock(o, '2026-12-30');
  await p.goto(BASE + '/'); await p.locator('.hm-recap').waitFor(); await p.waitForTimeout(500);
  ok((await p.locator('.hm-recap').innerText()).includes('올해 돌아보기') && !(await wide()), '홈에 올해 돌아보기가 없어요'); await p.locator('.hm-recap').scrollIntoViewIfNeeded(); await shot(p, 'c-home');
  await p.locator('.hm-recap').click(); await p.locator('.rc-chart').waitFor(); ok(p.url().includes('/recap?of=2026'), '줄을 눌러도 안 열려요');
  await clock(o, '2027-01-03'); await p.goto(BASE + '/'); await p.locator('.hm-recap').waitFor(); ok((await p.locator('.hm-recap').innerText()).includes('2026년 돌아보기'), '새해에는 2026년이어야 해요');
  await clock(o, '2027-01-15'); await p.goto(BASE + '/'); await p.waitForTimeout(1500); ok(!(await p.locator('.hm-recap').count()), '때가 지났는데 홈에 남아요');
  await clock(o, '2026-12-02'); await p.goto(BASE + '/'); await p.locator('.hm-recap').waitFor(); ok((await p.locator('.hm-recap').innerText()).includes('11월 돌아보기'), '달이 바뀌면 지난달이어야 해요');
  await p.goto(BASE + '/tower?tab=rec'); await p.locator('.rc-card').waitFor(); await p.waitForTimeout(400);
  ok(await p.locator('.rc-pills a').count() === 6 && !(await wide()), `기록에 돌아보기가 이상해요 (${await p.locator('.rc-pills a').count()})`); await p.locator('.rc-card').scrollIntoViewIfNeeded(); await shot(p, 'c-rec');
  await p.locator('.rc-pills a', { hasText: '9월' }).click(); await p.locator('.rc-chart').waitFor(); ok(p.url().includes('of=2026-09'), '지난달을 눌러도 안 열려요');
  await ctx.close();
}
/** 진짜 서버 기록으로도 (오늘 끝낸 대화 셋) */
async function real() {
  const o = await open('real'); const { ctx, p, api } = o;
  await p.goto(BASE + '/'); await p.waitForTimeout(600);
  const post = (path, body) => p.evaluate(([u, x]) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); return fetch('/api/v1' + u, { method: 'POST', headers: { 'X-Visitor-Id': s.visitorId, 'Content-Type': 'application/json' }, body: JSON.stringify(x) }).then((r) => r.json()).catch(() => null); }, [path, body]);
  for (const id of ['plane', 'izakaya', 'park']) { const t = talkById(id); const r = await post('/plays', { talkId: id, level: 1, mode: 'both' }); await post(`/plays/${r.id}/finish`, { crooked: false, bounces: 0, hints: 0, speakN: 0, writeN: 0, chooseN: 1, okN: 1, nearN: 0, rescueN: 0, bricks: JSON.stringify([...t.steps, 0].map(() => ({ t: 'mint' }))), words: [], fixes: [], turns: [] }); }
  const rows = await api('/recap');
  ok(rows.length === 3 && rows[0].talkId === 'plane' && /^\d{4}-\d\d-\d\d$/.test(rows[0].day) && !!rows[0].bricks && !!rows[1].bricks && !rows[2].bricks, `서버 기록이 이상해요 (${JSON.stringify(rows).slice(0, 200)})`);
  await p.goto(BASE + '/recap'); await p.locator('.rc-fact').waitFor(); await p.waitForTimeout(400); ok(!(await o.wide()) && (await p.locator('.rc-fact').innerText()).includes('새로 만난 사람'), '진짜 기록으로 안 그려져요'); await shot(p, 'c-real', true);
  await p.getByRole('button', { name: '그림으로 저장' }).click(); await p.locator('.rc-post').waitFor(); ok((await p.locator('.rc-post').innerText()).includes('처음 알아들은 말은'), '처음 알아들은 말이 없어요');
  await ctx.close();
}

const PARTS = Object.fromEntries([...GT.map((t, i) => [t.id, guessTalk(t, i)]), ['auto', auto], ['gave', gave], ['recap', recap], ['home', home], ['real', real]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(GT.length === 5, `맞혀 보라고 할 때 대화가 ${GT.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 44');
process.exit(fail.length ? 1 : 0);
