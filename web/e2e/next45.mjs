// 시안 45 (concept 11-157) 해 보기
//  A 농담할 때 대화 5개: 뜻 맞히기 → 받아치기(안 믿는 말 · 속아 주는 말 둘 다 맞음) → 실은, 끝에 들은 농담과 내가 한 말
//  B 해도 되나 귀: 열 문제, 보기 다섯은 늘 같은 자리, 끝에 말끝 표, 놓친 말만 한 번 더
//  C 그때와 지금: 홈 한 줄 → 같은 말 다시 듣기 → 두 탑 나란히 → 이 말만 한 번 더 → 내 탑 기록. 더 튕긴 날은 단어만
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next45.mjs
import { GAME_TALKS, talkById } from '../src/content/build.js';
import { MAY_KINDS, MAY_LINES } from '../src/lib/may.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next45-' + Date.now();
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

// ---------- A 농담할 때 ----------
const JT = GAME_TALKS.filter((t) => t.joke);
const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
/** take: 'doubt' 안 믿는 말 | 'believe' 속아 주는 말. miss: 받아치기에서 두 번 튕겨 보기 */
async function play(p, o, t, { hear = false, take = 'doubt', miss = false } = {}) {
  const said = [];
  for (const s of t.steps) {
    if (s.type === 'them') {
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint'); const right = [s.line.mean, ...s.alts.map((a) => a.mean)].find((m) => shown.includes(m));
      ok(shown.length === 5 && !!right && await o.bottom('.opt.mint') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 뜻 보기가 이상해요 (${await o.bottom('.opt.mint')} ${shown.join(' / ')})`);
      await shot(p, `a-${t.id}-${s.idx}`);
      await p.locator('.opt.mint').nth(shown.indexOf(right)).click();
    } else if (s.joke || !hear) {
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p); const w = s.joke ? s.options.find((q) => q.take === take) : null;
      const at = w ? shown.indexOf(w.natural.ko) : shown.findIndex((x) => s.options.some((q) => q.natural.ko === x));
      ok(at >= 0 && await o.bottom('.opts .opt') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 대답 보기가 이상해요 (${await o.bottom('.opts .opt')} ${shown.join(' / ')})`);
      await shot(p, `a-${t.id}-${s.idx}`);
      if (s.joke) {
        ok(s.options.every((q) => shown.includes(q.natural.ko)), `${t.id}:${s.idx} 안 믿는 말 · 속아 주는 말이 둘 다 있어야 해요 (${shown.join(' / ')})`);
        ok((await p.locator('body').innerText()).includes('뭐라고 받아칠까요?'), `${t.id}:${s.idx} 받아치기 질문이 없어요`);
        ok(!/농담|죠-단/.test(await p.locator('.tk-b.them').last().innerText()), `${t.id}:${s.idx} 농담인지 먼저 알려 줘요`);
        said.push(w.natural.ko);
        if (miss && said.length === 1) {
          const bad = shown.map((x, i) => i).filter((i) => !s.options.some((q) => q.natural.ko === shown[i]));
          await p.locator('.opts .opt').nth(bad[0]).click(); await p.waitForTimeout(900);
          ok(!(await o.wide()) && await o.bottom('.opts .opt') <= 568, `${t.id}: 튕긴 뒤 SE 밖`); await shot(p, `a-${t.id}-miss`);
        }
      }
      await p.locator('.opts .opt').nth(at).click();
      if (s.joke) { await p.locator('.result').first().waitFor(); await p.waitForTimeout(900); ok(!(await o.wide()), `${t.id}:${s.idx} 맞힌 화면이 넘쳐요`); await shot(p, `a-${t.id}-${s.idx}r`); }
    } else continue;
    await next(p);
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  const n = t.steps.filter((s) => s.joke).length; const txt = await p.locator('.jk-end').innerText();
  ok(await p.locator('.jk-rows button').count() === n && !(await o.wide()), `${t.id}: 끝 화면이 이상해요 (${await p.locator('.jk-rows button').count()})`);
  ok(said.length === n && said.every((x) => txt.includes(x)) && ['죠-단', '마사까', '바레따'].every((w) => txt.includes(w)), `${t.id}: 내가 한 말이 안 남아요 (${said.join(', ')} | ${txt.replace(/\s+/g, ' ').slice(0, 200)})`);
  ok(t.steps.filter((s) => s.joke).every((s) => txt.includes(s.joke.truth)), `${t.id}: 실은 어땠는지가 없어요`);
  await shot(p, `a-${t.id}-end`, true);
}
const jokeTalk = (t, n) => async () => {
  const o = await open('jk-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(800);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('농담할 때'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()) && !(await p.locator('.du-row').count()), '시작 창이 이상해요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, take: n % 2 ? 'believe' : 'doubt', miss: n === 2 });
  await ctx.close();
};

// ---------- B 해도 되나 귀 ----------
async function may() {
  const { ctx, p, wide, bottom, api } = await open('may');
  await p.goto(BASE + '/review?shelf=place'); await p.waitForTimeout(900);
  await p.getByText('해도 되나 귀').first().click(); await p.locator('.my-rules').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.my-rules button').count() === 5 && await bottom('.ob-btn.coral') <= 568, `해도 되나 첫 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'b-0');
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const seen = new Set(); const missed = [];
  const round = async (n, wrong) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.my-row').count()) === 5); await p.waitForTimeout(450);
      const ko = flat(await p.locator('.tk-main').first().innerText()); const l = MAY_LINES.find((x) => x.some((v) => typeof v === 'string' && flat(v) === ko));
      if (!l) { fail.push(`해도 되나 ${i}: 말을 못 찾음 ${ko}`); break; }
      const at = MAY_KINDS.findIndex((k) => l[0] === k.key); seen.add(l[0]);
      const opts = await p.locator('.my-row b').allInnerTexts();
      ok(opts.join() === MAY_KINDS.map((k) => k.answer).join(), `해도 되나 ${i}: 보기 자리가 달라요 ${opts}`);
      ok(await p.locator('.my-row .my-sg').count() === 5 && await bottom('.my-row') <= 568 && !(await wide()), `해도 되나 ${i}: 보기가 SE 밖 (${await bottom('.my-row')})`);
      if (i < 3) await shot(p, `b-${n}-${i}`);
      const btn = p.locator('.my-opts button');
      if (i < wrong) { missed.push(l[0]); for (const k of [1, 2]) { await btn.nth((at + k) % 5).click(); await p.waitForTimeout(800); if (i === 0 && k === 1) await shot(p, 'b-told'); } }
      else await btn.nth(at).click();
      await p.locator('.result').waitFor(); await p.waitForTimeout(250);
      ok(!(await wide()) && await bottom('.result') <= 568, `해도 되나 ${i}: 결과가 SE 밖 (${await bottom('.result')})`);
      if (i < 3) await shot(p, `b-${n}-${i}r`);
      await p.waitForTimeout(350);
      const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click();
      await p.waitForTimeout(300);
    }
  };
  await round(10, 2);
  await p.getByText(/10개 중 8개/).waitFor(); await p.waitForTimeout(500);
  ok(await p.locator('.my-rules').count() === 1 && !(await wide()), '해도 되나 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  ok((await api('/words')).filter((w) => w.key.startsWith('may:')).length > 0, '놓친 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.my-row').count()) === 5);
  await round(await p.locator('.dr-dots i').count(), 0);
  ok(missed.every((k) => seen.has(k)), '놓친 말끝이 다시 안 나와요');
  await ctx.close();
}

// ---------- C 그때와 지금 ----------
const TODAY = '2026-12-30';
const TT = talkById('izakaya');
const HEAR = TT.steps.map((s, i) => [s, i]).filter(([s]) => s.type === 'them');
const turnsText = (w) => TT.steps.map((s, i) => `${i}:${s.type === 'them' ? w[HEAR.findIndex((x) => x[1] === i)] || 0 : 1}:0`).join(',');
async function mock(o, rows, plays) {
  await o.p.route('**/api/v1/then', (r) => r.fulfill({ json: rows }));
  await o.p.route('**/api/v1/progress', async (r) => { const j = await (await r.fetch()).json(); await r.fulfill({ json: { ...j, plays } }); });
}
/** 문제마다 plan[i]번 튕기고 맞혀요. 다 들으면 돌아와요 */
async function rehear(p, o, list, plan, name) {
  for (let i = 0; i < list.length; i++) {
    const s = list[i][0];
    await until(async () => (await p.locator('.dr-opts .opt').count()) === 5 && !(await p.locator('.result').count())); await p.waitForTimeout(500);
    const shown = await optTexts(p, '.dr-opts .opt'); const at = shown.indexOf(s.line.mean);
    ok(at >= 0 && shown.join() !== s.meanings.join() && await o.bottom('.dr-opts .opt') <= 568 && !(await o.wide()), `그때와 지금 ${i}: 보기가 이상해요 (${await o.bottom('.dr-opts .opt')} ${shown.join(' / ')})`);
    if (!i) await shot(p, `c-${name}-q`);
    for (let k = 0; k < plan[i]; k++) { await p.locator('.dr-opts .opt').nth((at + 1 + k) % 5).click(); await p.waitForTimeout(900); }
    if (plan[i] < 2) await p.locator('.dr-opts .opt').nth(at).click();
    await p.locator('.result').first().waitFor(); await p.waitForTimeout(600);
    if (!i) await shot(p, `c-${name}-r`);
    const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click();
    await p.waitForTimeout(300);
  }
}
const OLD = [2, 0, 1, 2, 1, 1, 2, 1].slice(0, HEAR.length);
const oldN = OLD.reduce((a, x) => a + x, 0);
async function then() {
  const o = await open('then', { settings: { openAll: true } }); const { ctx, p, wide, bottom, saved, api } = o;
  await p.clock.install({ time: new Date(TODAY + 'T12:00:00+09:00') });
  const row = { talkId: 'izakaya', day: '2026-11-22', turns: turnsText(OLD) };
  await mock(o, [row], [{ id: 1, talkId: 'izakaya', bounces: oldN + 3, bricks: '[]', day: row.day, level: 1 }]);
  await p.goto(BASE + '/'); await p.locator('.hm-then').waitFor(); await p.waitForTimeout(400);
  const line = await p.locator('.hm-then').innerText(); ok(line.includes(TT.partner) && line.includes('한 달 전에') && line.includes('번 튕겼어요') && !(await wide()), `홈 줄이 이상해요 (${line})`);
  await p.locator('.hm-then').scrollIntoViewIfNeeded(); await shot(p, 'c-home');
  await p.locator('.hm-then').click(); await p.locator('.thn-start').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await bottom('.ob-btn.coral') <= 568, '시작 화면이 이상해요'); await shot(p, 'c-start');
  await p.getByRole('button', { name: '다시 듣기' }).click();
  const plan = HEAR.map((_, i) => (i === 3 ? 1 : 0));
  await rehear(p, o, HEAR, plan, 'one');
  await p.waitForTimeout(500); await p.locator('.thn-two').waitFor(); await p.waitForTimeout(400);
  ok((await p.locator('.thn-h').innerText()) === `튕김이 ${oldN}번에서 1번으로 줄었어요` && !(await wide()), `견주는 제목이 이상해요 (${await p.locator('.thn-h').innerText()})`);
  ok(await p.locator('.thn-br').count() === HEAR.length * 2 && await p.locator('.thn-br.on').count() === 2, '두 탑이 이상해요');
  ok(await bottom('.thn-line') <= 568, `누른 말이 SE 밖 (${await bottom('.thn-line')})`); await shot(p, 'c-end', true);
  await p.locator('.thn-tower').first().locator('.thn-br').nth(3).click(); await p.waitForTimeout(300);
  const l = (await p.locator('.thn-line').innerText()).replace(/\s+/g, ' '); ok(l.includes(HEAR[3][0].line.ko) && l.includes(HEAR[3][0].line.mean) && l.includes('그때 2번 튕김') && l.includes('오늘 1번 튕김'), `브릭을 눌러도 그 말이 안 나와요 (${l})`);
  const s = await saved(); ok(s.thenNow.length === 1 && s.thenNow[0].id === 'izakaya' && !s.thenNow[0].low, '견준 것이 안 남아요');
  ok((await api('/words')).some((w) => !w.key.includes(':')), '놓친 단어가 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '이 말만 한 번 더' }).click(); await rehear(p, o, [HEAR[3]], [0], 'more');
  await p.waitForTimeout(500); await p.locator('.thn-more').waitFor(); ok((await p.locator('.thn-more').innerText()).includes('1개 중 1개') && !(await wide()), '한 번 더가 이상해요'); await shot(p, 'c-more', true);
  // 일주일에 한 사람: 홈 줄이 사라지고, 기록 칸에 남아요
  await p.getByRole('button', { name: '홈으로' }).click(); await p.waitForTimeout(1200); ok(!(await p.locator('.hm-then').count()), '다시 만난 뒤에도 홈에 남아요');
  await p.goto(BASE + '/tower?tab=rec'); await p.locator('.thn-card').waitFor(); await p.locator('.thn-card').scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  ok((await p.locator('.thn-row').innerText()).includes(`11월 튕김 ${oldN}번, 12월 튕김 1번`) && !(await wide()), `기록 줄이 이상해요 (${await p.locator('.thn-row').innerText()})`); await shot(p, 'c-rec');
  await p.locator('.thn-row').click(); await p.locator('.thn-two').waitFor(); ok(!(await wide()), '지난 기록이 넘쳐요');
  await ctx.close();
}
/** 더 튕긴 날: 견주는 화면 대신 단어만 · 견줄 것이 없으면 줄도 없어요 */
async function low() {
  const o = await open('low', { settings: { openAll: true } }); const { ctx, p, wide } = o;
  await p.clock.install({ time: new Date(TODAY + 'T12:00:00+09:00') });
  const few = HEAR.map((_, i) => (i < 4 ? 1 : 0));
  await mock(o, [{ talkId: 'izakaya', day: '2026-10-22', turns: turnsText(few) }], [{ id: 1, talkId: 'izakaya', bounces: 5, bricks: '[]', day: '2026-10-22', level: 1 }]);
  await p.goto(BASE + '/then/izakaya'); await p.getByRole('button', { name: '다시 듣기' }).click();
  await rehear(p, o, HEAR, HEAR.map((_, i) => (i < 3 ? 2 : 0)), 'low');
  await p.waitForTimeout(500); await p.locator('.thn-low').waitFor(); await p.waitForTimeout(300);
  ok(!(await p.locator('.thn-two').count()) && await p.locator('.thn-low .dr-parts > *').count() >= 2 && !(await wide()), '더 튕긴 날 화면이 이상해요'); await shot(p, 'c-low', true);
  await p.goto(BASE + '/tower?tab=rec'); await p.waitForTimeout(1000); ok(!(await p.locator('.thn-card').count()), '더 튕긴 날이 기록에 나와요');
  await ctx.close();
  const e = await open('none', { settings: { openAll: true } });
  await e.p.goto(BASE + '/'); await e.p.waitForTimeout(1500); ok(!(await e.p.locator('.hm-then').count()), '견줄 것이 없는데 줄이 나와요');
  await e.p.goto(BASE + '/then/izakaya'); await e.p.getByText('지금은 견줄 기록이 없어요').waitFor(); ok(!(await e.wide()), '빈 화면이 넘쳐요');
  ok(Array.isArray(await e.api('/then')), '서버 /then 이 안 돼요');
  await e.ctx.close();
}

const PARTS = Object.fromEntries([...JT.map((t, i) => [t.id, jokeTalk(t, i)]), ['may', may], ['then', then], ['low', low]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(JT.length === 5, `농담할 때 대화가 ${JT.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 45');
process.exit(fail.length ? 1 : 0);
