// 시안 49 (concept 11-161) 해 보기
//  A 한국말 가르쳐 줄 때 대화 5개: 따옴표 안의 단어를 알아듣고 한국말 고르기 → 서툴게 따라 하기 → 끝에 내가 가르쳐 준 한국말
//  B 벌써 · 아직 귀: 열 문제, 그림 다섯(벌써 · 아직 · 지금 · 방금 · 이제 안), 끝에 갈라 주는 말, 놓친 말만 한 번 더
//  C 자기 전 5분: 고르고 불 끄기 → 말 → 뜻 → 브릭, 점점 작아지다 저절로 끝, 다음 날 아침 한 문제
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next49.mjs  (ONLY=krkushi,yet,night 처럼 골라서)
import { GAME_TALKS } from '../src/content/build.js';
import { YET_LINES, YET_KINDS } from '../src/lib/yet.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next49-' + Date.now();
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

// ---------- A 한국말 가르쳐 주기 ----------
const KT = GAME_TALKS.filter((t) => t.krs);
const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
async function play(p, o, t, { hear = false, reply = false, miss = 0 } = {}) {
  const told = [];
  for (const s of t.steps) {
    if (s.type === 'them') {
      if (s.kr || reply) continue; // 묻는 줄은 뜻 맞히기 없이 바로 내 차례
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint'); const l = [s.line, ...s.alts].find((x) => shown.includes(x.mean));
      ok(shown.length === 5 && !!l && await o.bottom('.opt.mint') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 뜻 보기가 이상해요 (${await o.bottom('.opt.mint')} ${shown.join(' / ')})`);
      await shot(p, `a-${t.id}-${s.idx}`);
      await p.locator('.opt.mint').nth(shown.indexOf(l.mean)).click();
    } else if (s.kr || !hear) {
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p); const at = shown.findIndex((x) => s.options.some((q) => q.natural.ko === x));
      ok(at >= 0 && await o.bottom('.opts .opt') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 대답 보기가 이상해요 (${await o.bottom('.opts .opt')} ${shown.join(' / ')})`);
      await shot(p, `a-${t.id}-${s.idx}`);
      const strip = (await p.locator('.krt-strip').innerText()).replace(/\s+/g, ' ');
      ok(told.every((x) => strip.includes(x)) && await p.locator('.krt-strip i').count() === 3 - told.length, `${t.id}:${s.idx} 알려 준 말 줄이 달라요 (${strip})`);
      if (s.kr) {
        const lines = [t.steps[s.idx - 1].line, ...t.steps[s.idx - 1].alts]; const bub = await p.locator('.tk-row.them').last().innerText();
        const l = lines.find((x) => flat(bub).includes(flat(x.ko)));
        ok(!!l && !lines.some((x) => bub.includes(x.mean)) && await p.locator('.tk-row.them .sk-p.ask').count() > 0 && (await p.locator('body').innerText()).includes('한국말로 뭐라고 알려 줄까요?') && await p.locator('.tk-tools button').count() === 2, `${t.id}:${s.idx} 묻는 말풍선이 이상해요 (${bub.replace(/\s+/g, ' ')})`);
        const skip = s.kr === 2 && miss >= 2;
        if (s.kr <= miss) {
          const w = s.choose.find((c) => c.ko === shown[(at + 1) % 5]);
          await p.locator('.opts .opt').nth((at + 1) % 5).click(); await p.waitForTimeout(1000);
          const now = await p.locator('.opts .opt').nth((at + 1) % 5).innerText();
          ok(now.includes(w.jko) && !(await o.wide()) && await o.bottom('.opts .opt') <= 568, `${t.id}: 튕긴 뒤가 이상해요 (${await o.bottom('.opts .opt')} ${now})`); await shot(p, `a-${t.id}-miss`);
          if (skip) { await p.locator('.opts .opt').nth((at + 2) % 5).click(); await p.locator('.result').first().waitFor(); await p.waitForTimeout(500); await shot(p, `a-${t.id}-skip`); }
        }
        if (skip) { await next(p); continue; }
        await p.locator('.opts .opt').nth(at).click(); await p.locator('.result').waitFor(); await p.waitForTimeout(500); told.push(s.options[0].natural.ko);
        ok((await p.locator('.tk-row.them').first().innerText()).includes(l?.mean || '없음') && (await p.locator('.result').innerText()).includes(s.options[0].words[0].ko) && !(await o.wide()), `${t.id}:${s.idx} 알려 준 뒤 뜻이나 단어가 없어요`);
        await shot(p, `a-${t.id}-${s.idx}r`);
        await p.waitForTimeout(450); await p.locator('.result .ob-btn.coral').first().click();
        const heard = await until(async () => (await p.locator('.tk-chat').innerText()).includes(s.options[0].react.ko)); ok(heard, `${t.id}:${s.idx} 따라 하지 않아요`); await p.waitForTimeout(300); await shot(p, `a-${t.id}-${s.idx}e`);
      } else await p.locator('.opts .opt').nth(at).click();
    } else continue;
    await next(p);
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  const txt = await p.locator('.krt-end').innerText(); const ks = t.steps.filter((s) => s.kr && s.type === 'me');
  ok(await p.locator('.krt-rows button').count() === 3 && ks.every((s) => txt.includes(s.options[0].natural.ko) && txt.includes(s.options[0].words[0].ko)) && await p.locator('.krt-rows .no').count() === (miss >= 2 ? 1 : 0) && txt.includes('바로 써먹었어요') && !(await o.wide()), `${t.id}: 끝 화면이 이상해요 (${txt.replace(/\s+/g, ' ').slice(0, 160)})`);
  await shot(p, `a-${t.id}-end`, true);
}
const krTalk = (t, n) => async () => {
  const o = await open('kr-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.locator('.spot', { hasText: t.place }).first().waitFor(); await p.waitForTimeout(400);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('한국말 가르쳐 줄 때'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()) && !(await p.locator('.du-row').count()), '시작 창이 이상해요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : n === 3 ? 'reply' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, reply: n === 3, miss: n === 2 ? 2 : 0 });
  if (n === 0) { // 만난 사람에도 남아요
    await p.goto(BASE + '/people?who=' + t.id); await p.locator('.krt-rows').waitFor(); await p.waitForTimeout(400); ok(!(await o.wide()), '만난 사람이 넘쳐요'); await shot(p, 'a-people', true);
  }
  await ctx.close();
};

// ---------- B 벌써 · 아직 귀 ----------
async function yet() {
  const { ctx, p, wide, bottom, api } = await open('yet');
  await p.goto(BASE + '/review?shelf=num'); await p.getByText('벌써 · 아직 귀').first().waitFor(); await p.waitForTimeout(400);
  await p.getByText('벌써 · 아직 귀').first().click(); await p.locator('.yet-rules').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.yet-rules button').count() === 5 && await bottom('.ob-btn.coral') <= 568, `벌써 · 아직 귀 첫 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'b-0');
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const seen = new Set(); const missed = [];
  const round = async (n, bad) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.yet-opts .yet-pic').count()) === 5); await p.waitForTimeout(450);
      const ko = flat(await p.locator('.tk-main').first().innerText()); const l = YET_LINES.find((x) => flat(x[4]) === ko);
      if (!l) { fail.push(`벌써 · 아직 귀 ${i}: 말을 못 찾음 ${ko}`); break; }
      seen.add(l[4]); const btn = p.locator('.yet-opts button'); const at = YET_KINDS.findIndex((k) => k.key === l[1]);
      ok(await btn.count() === 5 && await bottom('.yet-opts button') <= 568 && !(await wide()), `벌써 · 아직 귀 ${i}: 보기가 SE 밖 (${await bottom('.yet-opts button')})`); if (i < 5) await shot(p, `b-${n}-${i}`);
      if (missed.length < bad) { missed.push(l); for (const k of [1, 2]) { await btn.nth((at + k) % 5).click(); await p.waitForTimeout(800); if (k === 1) { ok(await bottom('.yet-opts button') <= 568 && !(await wide()), `벌써 · 아직 귀 튕긴 뒤 SE 밖 (${await bottom('.yet-opts button')})`); await shot(p, 'b-told'); } } }
      else await btn.nth(at).click();
      await p.locator('.result').waitFor(); await p.waitForTimeout(250);
      ok(!(await wide()) && await bottom('.result') <= 568 && (await p.locator('.result').innerText()).includes(l[6][0]), `벌써 · 아직 귀 ${i}: 결과가 이상해요 (${await bottom('.result')})`); if (i < 5) await shot(p, `b-${n}-${i}r`);
      await p.waitForTimeout(350); const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click(); await p.waitForTimeout(300);
    }
  };
  await round(10, 2);
  await p.getByText(/10개 중 8개/).waitFor(); await p.waitForTimeout(500);
  ok(seen.size === 10 && await p.locator('.yet-rules button').count() === 5 && await p.locator('.yet-rules .miss').count() === new Set(missed.map((l) => l[1])).size && !(await wide()), '벌써 · 아직 귀 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  const words = await api('/words'); ok(missed.every((l) => words.some((w) => w.key === 'yet:' + (l[6][1] === '今' ? 'いま' : l[6][1]))), '놓친 말이 복습에 안 들어갔어요 ' + missed.map((l) => l[6][1]));
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.yet-opts .yet-pic').count()) === 5); await round(await p.locator('.dr-dots i').count(), 0);
  ok(missed.every((l) => YET_LINES.some((x) => x[1] === l[1] && seen.has(x[4]))), '놓친 말이 다시 안 나와요');
  await ctx.close();
}

// ---------- C 자기 전 5분 ----------
/** 소리가 나는 척: 읽을 말 · 크기 · 빠르기를 적어 두고 2초 뒤에 끝나요. 화면 켜 두기도 적어 둬요 */
const fakeNight = (ctx) => ctx.addInitScript(() => {
  window.__spk = []; window.__awake = 0; let t = null, cur = null;
  const stop = () => { clearTimeout(t); const u = cur; cur = null; if (u) u.onerror?.({ error: 'interrupted' }); };
  window.SpeechSynthesisUtterance = class { constructor(x) { this.text = x; this.rate = 1; this.pitch = 1; this.volume = 1; } };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    paused: false, getVoices: () => [{ name: 'Kyoko', lang: 'ja-JP', voiceURI: 'Kyoko', localService: true }], addEventListener() {}, removeEventListener() {}, resume() {}, cancel: stop,
    speak(u) { stop(); cur = u; if (u.text.trim()) window.__spk.push({ text: u.text, rate: u.rate, vol: u.volume, lang: u.lang }); t = setTimeout(() => { if (cur === u) { cur = null; u.onend?.(); } }, 2000); },
  } });
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__awake++; return { release: async () => { window.__awake--; } }; } } });
});
const at = (day, hm) => new Date(`${day}T${hm}:00+09:00`);
async function night() {
  const o = await open('night', { settings: { openAll: true, askMode: false } }); const { ctx, p, wide, bottom, saved } = o;
  const day = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }); const nextDay = new Date(new Date(day + 'T00:00:00Z').getTime() + 864e5).toISOString().slice(0, 10);
  await fakeNight(ctx); await ctx.clock.install({ time: at(day, '22:10') });
  /** 화면 시계를 sec초 돌려요 (한 번에 5초씩, 사이사이 화면이 따라오게) */
  const run = async (sec) => { for (let k = 0; k < sec; k += 5) { await p.clock.runFor(Math.min(5, sec - k) * 1000); await new Promise((r) => setTimeout(r, 15)); } };
  await p.goto(BASE + '/night'); await p.getByText('대화를 하나 끝내면').waitFor();
  ok(await p.getByRole('button', { name: '불 끄고 시작' }).count() === 0, '끝낸 대화가 없는데 시작 버튼이 있어요');
  // 끝낸 대화를 서버에 넣어 둬요
  const posted = await p.evaluate(async () => {
    const h = { 'Content-Type': 'application/json', 'X-Visitor-Id': JSON.parse(localStorage.getItem('oracy.v1')).visitorId };
    const send = (u, d) => fetch('/api/v1' + u, { method: 'POST', headers: h, body: JSON.stringify(d) });
    const { id } = await (await send('/plays', { talkId: 'krsake', level: 2, mode: 'both' })).json();
    return (await send(`/plays/${id}/finish`, { crooked: false, bounces: 0, hints: 0, speakN: 0, writeN: 0, chooseN: 5, okN: 5, nearN: 0, rescueN: 0, bricks: 'mcmcmcmcmct', words: [], fixes: [], turns: [] })).status;
  });
  await p.goto(BASE + '/'); const row = p.locator('.hm-night'); await until(async () => { await p.clock.runFor(500); return (await row.count()) > 0; });
  ok(await row.count() === 1 && !(await wide()), `밤 홈에 줄이 없어요 (${posted})`); await shot(p, 'c-home');
  await row.click(); await p.clock.runFor(1000); await p.getByRole('button', { name: '불 끄고 시작' }).waitFor(); await p.clock.runFor(1000);
  ok(!(await wide()) && await bottom('.ob-btn.coral') <= 568 && await p.locator('.nt-pick .seg').count() === 8, `고르는 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'c-pick');
  await p.getByRole('button', { name: '빗소리' }).click(); await p.getByRole('button', { name: '불 끄고 시작' }).click(); await run(2);
  await p.locator('.nt-say b').waitFor();
  ok((await p.locator('.nt-top').innerText()).includes('5분') && !(await p.locator('.nt-say span.on').count()) && await p.evaluate(() => window.__awake) === 1, '시작이 이상해요'); await p.waitForTimeout(1300); await shot(p, 'c-1');
  await run(5); ok(await p.locator('.nt-say span.on').count() === 1, '뜻이 안 나와요'); await p.waitForTimeout(1100); await shot(p, 'c-2');
  await run(30); const n1 = await p.locator('.nt-stack i').count(); ok(n1 >= 2, `브릭이 안 쌓여요 (${n1})`);
  // 멈춤
  await p.getByRole('button', { name: '잠깐 멈춤' }).click(); await p.clock.runFor(500); const n2 = await p.locator('.nt-stack i').count(); await shot(p, 'c-rest'); await run(60);
  ok(await p.locator('.nt-stack i').count() === n2 && await p.evaluate(() => window.__awake) === 0 && await p.locator('.nt-ctrl button').count() === 3 && !(await wide()), '멈춰도 계속 나와요');
  await p.getByRole('button', { name: '이어서 듣기' }).click(); await run(150); await p.waitForTimeout(1300); await shot(p, 'c-mid');
  ok((await p.locator('.nt-top').innerText()).match(/[12]분/), '남은 시간이 안 줄어요 ' + await p.locator('.nt-top').innerText());
  await run(140); await p.getByText('잘 자요').waitFor(); await shot(p, 'c-end');
  const spk = (await p.evaluate(() => window.__spk)); const ja = spk.filter((x) => x.lang === 'ja-JP');
  ok(ja.length > 12 && ja[0].vol > 0.95 && ja[ja.length - 1].vol < 0.4 && ja[ja.length - 1].rate < ja[0].rate && spk.filter((x) => x.lang === 'ko-KR').length >= ja.length - 2, `점점 작아지지 않아요 (${ja.length} ${ja[0]?.vol} ${ja[ja.length - 1]?.vol})`);
  ok(await p.evaluate(() => window.__awake) === 0 && !!(await saved()).night?.pick && (await saved()).settings.nightSet, '끝난 뒤가 이상해요'); const total = spk.length; await run(30); ok((await p.evaluate(() => window.__spk)).length === total, '끝났는데 소리가 나요');
  await p.waitForTimeout(9200); await shot(p, 'c-black'); await p.mouse.click(160, 200); await p.clock.runFor(300); await p.getByRole('button', { name: '홈으로' }).click(); await p.clock.runFor(1500);
  // 다음부터는 바로 시작
  await p.locator('.hm-night').waitFor(); await p.locator('.hm-night').click(); await until(async () => { await p.clock.runFor(200); return (await p.locator('.nt-say b').count()) === 1; }); ok(await p.locator('.nt-say b').count() === 1, '두 번째는 바로 시작해야 해요'); await p.getByRole('button', { name: '잠깐 멈춤' }).click(); await p.getByRole('button', { name: '그만 듣기' }).click();
  // 다음 날 아침
  await p.clock.setSystemTime(at(nextDay, '08:00')); await p.goto(BASE + '/'); await p.clock.runFor(1000); await p.locator('.nt-mor').waitFor(); await p.clock.runFor(1000);
  ok(!(await p.locator('.hm-night').count()) && await p.locator('.nt-mor-o button').count() === 5 && !(await wide()) && await bottom('.nt-mor') <= 568, `아침 문제가 이상해요 (${await bottom('.nt-mor')})`); await shot(p, 'c-morning');
  await p.locator('.nt-mor-o button').nth(1).click(); await p.clock.runFor(500); ok(await p.locator('.nt-mor-o .ok').count() === 1 && (await saved()).night.done === true, '아침 문제에 답이 안 돼요'); await shot(p, 'c-morning2');
  await p.reload(); await p.clock.runFor(1500); await p.waitForTimeout(500); ok(!(await p.locator('.nt-mor').count()), '한 번 한 아침 문제가 또 나와요');
  await ctx.close();
}

const PARTS = Object.fromEntries([...KT.map((t, i) => [t.id, krTalk(t, i)]), ['yet', yet], ['night', night]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(KT.length === 5, `한국말 가르쳐 주는 대화가 ${KT.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 49');
process.exit(fail.length ? 1 : 0);
