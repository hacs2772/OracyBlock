// 시안 48 (concept 11-160) 해 보기
//  A 옛날 얘기를 들려줄 때 대화 5개: 옛날 "?" | 지금 그림 → 알아들으면 옛날 그림 → 들은 단어 되받기, 끝에 내가 들은 옛날
//  B 흉내말 귀: 열 문제, 그림 달린 뜻 다섯, 끝에 네 묶음 스무 마디, 놓친 말만 한 번 더
//  C 소리 따라 발음이 칠해지기: 소리만큼 칠해지고, 조각을 누르면 그 조각만, 맞힌 뒤 노랑 + 뜻, 끄기, 귀로만 판에는 없음
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next48.mjs
import { GAME_TALKS, talkById } from '../src/content/build.js';
import { MIMIC_LINES, mimicWord } from '../src/lib/mimic.js';
import { OLD_PIC } from '../src/content/oldpic.js';
import { pieces } from '../src/lib/karaoke.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next48-' + Date.now();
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

// ---------- A 옛날 얘기 ----------
const OT = GAME_TALKS.filter((t) => t.olds);
const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
async function play(p, o, t, { hear = false, miss = 0 } = {}) {
  for (const s of t.steps) {
    const old = s.type === 'them' ? t.steps[s.idx + 1]?.old : s.old;
    const pic = old && OLD_PIC[t.olds[old - 1]];
    if (s.type === 'them') {
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint'); const lines = [s.line, ...s.alts]; const l = lines.find((x) => shown.includes(x.mean));
      ok(shown.length === 5 && !!l && await o.bottom('.opt.mint') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 뜻 보기가 이상해요 (${await o.bottom('.opt.mint')} ${shown.join(' / ')})`);
      if (old) ok((await p.locator('.odt-q').innerText()).trim() === '?' && await p.locator('.odt-pic').count() === 1 && !(await p.locator('.odt-half.was').innerText()).includes(pic.was[0]) && (await p.locator('.odt-strip').innerText()).includes(pic.now[0]), `${t.id}:${s.idx} 알아듣기 전 두 칸이 이상해요`);
      await shot(p, `a-${t.id}-${s.idx}`);
      await p.locator('.opt.mint').nth(shown.indexOf(l.mean)).click();
      if (old) { await p.waitForTimeout(600); ok(!(await p.locator('.odt-q').count()) && await p.locator('.odt-strip .odt-pic').count() === 2 && (await p.locator('.odt-half.was').innerText()).includes(pic.was[0]) && !(await o.wide()), `${t.id}:${s.idx} 옛날 그림이 안 채워져요`); await shot(p, `a-${t.id}-${s.idx}r`); }
    } else if (s.old || !hear) {
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p); const at = shown.findIndex((x) => s.options.some((q) => q.natural.ko === x));
      ok(at >= 0 && await o.bottom('.opts .opt') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 대답 보기가 이상해요 (${await o.bottom('.opts .opt')} ${shown.join(' / ')})`);
      await shot(p, `a-${t.id}-${s.idx}`);
      if (s.old) {
        ok((await p.locator('body').innerText()).includes('들은 단어를 되받아 볼까요?') && await p.locator('.odt-strip .odt-pic').count() === 2, `${t.id}:${s.idx} 질문이나 그림이 없어요`);
        if (s.old <= miss) {
          await p.locator('.opts .opt').nth((at + 1) % 5).click(); await p.waitForTimeout(1000);
          ok(!(await o.wide()) && await o.bottom('.opts .opt') <= 568, `${t.id}: 튕긴 뒤 SE 밖 (${await o.bottom('.opts .opt')})`); await shot(p, `a-${t.id}-miss`);
          if (s.old === 2) { await p.locator('.opts .opt').nth((at + 2) % 5).click(); await p.locator('.result').first().waitFor(); }
        }
      }
      if (!(s.old === 2 && miss >= 2)) await p.locator('.opts .opt').nth(at).click();
    } else continue;
    await next(p);
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  const txt = await p.locator('.odt-end').innerText(); const words = t.steps.filter((s) => s.old).map((s) => s.options[0].words[0]);
  ok(await p.locator('.odt-rows button').count() === 3 && await p.locator('.odt-rows .odt-pic').count() === 6 && words.every((w) => txt.includes(w.ko) && txt.includes(w.mean)) && ['무까시', '이마', '소-난다'].every((w) => txt.includes(w)) && !(await o.wide()), `${t.id}: 끝 화면이 이상해요 (${txt.replace(/\s+/g, ' ').slice(0, 160)})`);
  await shot(p, `a-${t.id}-end`, true);
}
const oldTalk = (t, n) => async () => {
  const o = await open('od-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.locator('.spot', { hasText: t.place }).first().waitFor(); await p.waitForTimeout(400);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('옛날 얘기 들을 때'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()) && !(await p.locator('.du-row').count()), '시작 창이 이상해요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, miss: n === 2 ? 2 : 0 });
  await ctx.close();
};

// ---------- B 흉내말 귀 ----------
async function mimic() {
  const { ctx, p, wide, bottom, api } = await open('mimic');
  await p.goto(BASE + '/review?shelf=sound'); await p.getByText('흉내말 귀').first().waitFor(); await p.waitForTimeout(400);
  await p.getByText('흉내말 귀').first().click(); await p.locator('.tst-rules').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.tst-rules button').count() === 4 && await bottom('.ob-btn.coral') <= 568, `흉내말 귀 첫 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'b-0');
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const seen = new Set(); const missed = [];
  const round = async (n, bad) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.mim-opts .mim-pic').count()) === 5); await p.waitForTimeout(450);
      const ko = flat(await p.locator('.tk-main').first().innerText()); const l = MIMIC_LINES.find((x) => flat(x[3]) === ko);
      if (!l) { fail.push(`흉내말 귀 ${i}: 말을 못 찾음 ${ko}`); break; }
      seen.add(l[0]); const w = mimicWord(l[0]); const btn = p.locator('.mim-opts button'); const texts = (await btn.allInnerTexts()).map((x) => x.trim()); const at = texts.indexOf(w.answer);
      ok(at >= 0 && new Set(texts).size === 5 && !w.near.some((k) => texts.includes(mimicWord(k).answer)), `흉내말 귀 ${i}: 보기가 이상해요 (${texts.join(' / ')})`);
      ok(await bottom('.mim-opts button') <= 568 && !(await wide()), `흉내말 귀 ${i}: 보기가 SE 밖 (${await bottom('.mim-opts button')})`); if (i < 4) await shot(p, `b-${n}-${i}`);
      if (missed.length < bad) { missed.push(l[0]); for (const k of [1, 2]) { await btn.nth((at + k) % 5).click(); await p.waitForTimeout(800); if (k === 1) { ok(await bottom('.mim-opts button') <= 568 && !(await wide()), `흉내말 귀 튕긴 뒤 SE 밖 (${await bottom('.mim-opts button')})`); await shot(p, 'b-told'); } } }
      else await btn.nth(at).click();
      await p.locator('.result').waitFor(); await p.waitForTimeout(250);
      ok(!(await wide()) && await bottom('.result') <= 568, `흉내말 귀 ${i}: 결과가 SE 밖 (${await bottom('.result')})`); if (i < 4) await shot(p, `b-${n}-${i}r`);
      await p.waitForTimeout(350); const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click(); await p.waitForTimeout(300);
    }
  };
  await round(10, 2);
  await p.getByText(/10개 중 8개/).waitFor(); await p.waitForTimeout(500);
  ok(seen.size === 10 && await p.locator('.mim-box').count() === 4 && await p.locator('.mim-box button').count() === 20 && await p.locator('.mim-box .miss').count() === 2 && !(await wide()), '흉내말 귀 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  const words = await api('/words'); ok(missed.every((k) => words.some((w) => w.key === 'mim:' + mimicWord(k).say)), '놓친 흉내말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.mim-opts .mim-pic').count()) === 5); await round(await p.locator('.dr-dots i').count(), 0);
  ok(missed.every((k) => seen.has(k)), '놓친 말이 다시 안 나와요');
  await ctx.close();
}

// ---------- C 소리 따라 칠하기 ----------
/** 소리가 나는 척: 읽을 말을 적어 두고 SECS초 뒤에 끝나요 */
const fakeVoice = (ctx) => ctx.addInitScript(() => {
  window.__spk = []; let t = null, cur = null;
  const stop = () => { clearTimeout(t); const u = cur; cur = null; if (u) u.onerror?.({ error: 'interrupted' }); };
  window.SpeechSynthesisUtterance = class { constructor(x) { this.text = x; this.rate = 1; this.pitch = 1; } };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    paused: false, getVoices: () => [{ name: 'Kyoko', lang: 'ja-JP', voiceURI: 'Kyoko', localService: true }], addEventListener() {}, removeEventListener() {}, resume() {}, cancel: stop,
    speak(u) { stop(); cur = u; if (u.text.trim()) window.__spk.push({ text: u.text, rate: u.rate }); setTimeout(() => { if (cur === u) u.onstart?.(); }, 30); t = setTimeout(() => { if (cur === u) { cur = null; u.onend?.(); } }, 2200); },
  } });
});
async function sing() {
  const o = await open('sing', { settings: { openAll: true, askMode: false } }); const { ctx, p, wide, bottom } = o; await fakeVoice(ctx);
  const t = talkById('guesthouse'); const f = () => p.locator('.sk-p').evaluateAll((es) => es.map((e) => parseFloat(getComputedStyle(e).getPropertyValue('--f'))));
  await p.goto(`${BASE}/talk/guesthouse?mode=both`); await p.locator('.sk-p').first().waitFor();
  const shown = await optTexts(p, '.opt.mint'); const said = flat(await p.locator('.tk-main').first().innerText()); const l = [t.steps[0].line, ...t.steps[0].alts].find((x) => flat(x.ko) === said); const ps = pieces(l.ja, l.ko);
  ok(await p.locator('.sk-p').count() === ps.length, '조각 수가 달라요');
  ok(!(await p.locator('.sk-p.key').count()) && !(await p.locator('.sk-p[data-m]').count()), '맞히기 전에 뜻이 보여요');
  await p.locator('.tk-play').first().click();
  const half = await until(async () => { const v = await f(); return v.some((x) => x > 0) && v.some((x) => x < 100) && v; }, 3000);
  ok(!!half && half.every((x, i) => !i || x <= half[i - 1]), `앞에서부터 칠해져야 해요 (${half})`); await shot(p, 'c-half');
  ok(await until(async () => (await f()).every((x) => x === 0), 5000), '소리가 끝나면 칠이 지워져야 해요');
  const at = Math.min(1, ps.length - 1); await p.evaluate(() => { window.__spk = []; }); await p.locator('.sk-p').nth(at).click();
  await until(async () => (await f())[at] > 0, 3000); const only = await f(); const spk = await p.evaluate(() => window.__spk);
  ok(spk.length === 1 && spk[0].rate < 0.9 && spk[0].text.length < l.ja.length && only.every((x, i) => i === at || x === 0), `누른 조각만 천천히 나와야 해요 (${JSON.stringify(spk)} ${only})`); await shot(p, 'c-piece');
  ok(!(await p.locator('.result').count()) && await p.locator('.opt.mint').count() === 5, '조각을 눌러도 문제는 그대로여야 해요');
  await p.locator('.opt.mint').nth(shown.indexOf(l.mean)).click(); await p.locator('.sk-p.key').first().waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.sk-p.key').count() >= 1, '맞힌 뒤 노란 조각이 없어요'); await shot(p, 'c-key');
  const rec = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).resume?.stats?.bounces ?? 0); ok(!rec, '조각 듣기가 튕김으로 세어졌어요');
  // 큰 화면에는 조각 아래에 뜻
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
  ok(await p.locator('.sk-p.key').first().evaluate((e) => getComputedStyle(e, '::after').content.length > 2) && !(await wide()), '조각 아래 뜻이 없어요'); await shot(p, 'c-key-big');
  await p.setViewportSize({ width: 320, height: 568 });
  // 끄기
  await p.goto(BASE + '/me'); await p.locator('.me-row, .set-row').first().waitFor().catch(() => {}); await p.getByText('듣기', { exact: true }).first().click(); const sw = p.getByRole('switch', { name: '소리 따라 칠하기' }); await sw.waitFor(); ok(await sw.getAttribute('aria-checked') === 'true' && !(await wide()), '칠하기가 처음부터 켜져 있어야 해요'); await sw.scrollIntoViewIfNeeded(); await shot(p, 'c-me'); await sw.click();
  await p.goto(`${BASE}/talk/cafe?mode=both`); await p.locator('.opt.mint').first().waitFor(); ok(!(await p.locator('.sk-p').count()) && (await p.locator('.tk-main').first().innerText()).length > 3, '껐는데 조각이 나와요');
  await ctx.close();
  // 귀로만 판에는 글자도 칠도 없어요
  const e = await open('sing-ear', { settings: { openAll: true, askMode: false, earOnly: true } }); await fakeVoice(e.ctx);
  await e.p.goto(`${BASE}/talk/guesthouse?mode=both`); await e.p.locator('.tk-eo').waitFor(); ok(!(await e.p.locator('.sk-p').count()), '귀로만 판에 글자가 보여요'); await e.ctx.close();
}

const PARTS = Object.fromEntries([...OT.map((t, i) => [t.id, oldTalk(t, i)]), ['mimic', mimic], ['sing', sing]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(OT.length === 5, `옛날 얘기 대화가 ${OT.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 48');
process.exit(fail.length ? 1 : 0);
