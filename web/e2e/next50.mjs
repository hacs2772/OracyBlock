// 시안 50 (concept 11-162) 해 보기
//  A 비밀 얘기를 들을 때 대화 5개: 소곤소곤(작은 소리 · 점선 말풍선) → 들은 비밀 → 다른 사람이 물으면 지키기 → 내가 지킨 비밀
//  B 날씨 귀: 열 문제, 그림 다섯은 늘 같은 자리, 맞히면 받아 주는 말, 여행 가는 달 말부터, 놓친 말만 한 번 더
//  C 만난 사람과 끝말잇기: 끝소리로 시작하는 말 고르기, "응"으로 끝나는 함정, 다섯 번 이으면 상대가 져요
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next50.mjs  (ONLY=hsbar,wea,srt 처럼 골라서)
import { GAME_TALKS } from '../src/content/build.js';
import { talkById } from '../src/content/build.js';
import { WEA_LINES, WEA_KINDS } from '../src/lib/weather.js';
import { SRT_WORDS, endsN, firstOf, headKo, lastOf } from '../src/lib/shiritori.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next50-' + Date.now();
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

// ---------- A 비밀 얘기 ----------
const HT = GAME_TALKS.filter((t) => t.secs);
const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
/** 소리가 나는 척: 읽은 말과 크기를 적어 두고 0.4초 뒤에 끝나요 */
const fakeVoice = (ctx) => ctx.addInitScript(() => {
  window.__said = [];
  class U { constructor(t) { this.text = t; this.volume = 1; } }
  const sy = { speaking: false, pending: false, paused: false, getVoices: () => [{ name: 'ja', lang: 'ja-JP', localService: true, voiceURI: 'ja' }], addEventListener() {}, removeEventListener() {}, resume() {}, cancel() { clearTimeout(this.t); this.speaking = false; },
    speak(u) { window.__said.push([u.text, u.volume]); this.speaking = true; setTimeout(() => u.onstart?.({}), 10); this.t = setTimeout(() => { this.speaking = false; u.onend?.({}); }, 400); } };
  Object.defineProperty(window, 'speechSynthesis', { value: sy, configurable: true }); window.SpeechSynthesisUtterance = U;
});
async function play(p, o, t, { hear = false, reply = false, miss = 0, quiet = false } = {}) {
  const got = []; let kept = null;
  for (const s of t.steps) {
    if (s.type === 'them') {
      if (reply) { if (s.hush) got.push(s.keys[0].ko); continue; }
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint'); const l = [s.line, ...s.alts].find((x) => shown.includes(x.mean));
      ok(shown.length === 5 && !!l && await o.bottom('.opt.mint') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 뜻 보기가 이상해요 (${await o.bottom('.opt.mint')} ${shown.join(' / ')})`);
      const strip = await p.locator('.sct-strip').innerText();
      ok(got.every((x) => strip.includes(x)) && await p.locator('.sct-strip i').count() === 2 - got.length && (!s.hush || !strip.includes(s.keys[0].ko)), `${t.id}:${s.idx} 들은 비밀 줄이 달라요 (${strip})`);
      ok(await p.locator('.tk-b.them.hush').count() === (s.hush ? 1 : 0), `${t.id}:${s.idx} 점선 말풍선이 이상해요`);
      ok((await p.locator('.tk-who').last().innerText()) === (s.who === 2 ? t.partner2 : t.partner), `${t.id}:${s.idx} 말하는 사람이 달라요`);
      if (quiet && s.hush) {
        await until(async () => (await p.evaluate(() => window.__said.at(-1)?.[1])) === 0.5); await p.locator('.tk-play').last().click(); await p.waitForTimeout(500);
        const v = await p.evaluate(() => window.__said.slice(-2).map((x) => x[1])); ok(v.join() === '0.5,0.8', `${t.id}:${s.idx} 작은 소리가 아니에요 (${v})`);
      }
      await shot(p, `a-${t.id}-${s.idx}`);
      await p.locator('.opt.mint').nth(shown.indexOf(l.mean)).click(); if (s.hush) got.push(s.keys[0].ko);
      await p.locator('.result').waitFor(); await p.waitForTimeout(300);
      ok(got.every((x) => (x)) && (await p.locator('.sct-strip').innerText()).includes(got.at(-1) || ''), `${t.id}:${s.idx} 알아들은 비밀이 안 붙어요`);
    } else if (s.keep || !hear) {
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p); const oks = shown.map((x, i) => (s.options.some((q) => q.natural.ko === x) ? i : -1)).filter((i) => i >= 0); let at = oks[0];
      ok(at >= 0 && await o.bottom('.opts .opt') <= 568 && !(await o.wide()), `${t.id}:${s.idx} 대답 보기가 이상해요 (${await o.bottom('.opts .opt')} ${shown.join(' / ')})`);
      await shot(p, `a-${t.id}-${s.idx}`);
      if (s.keep) {
        ok(oks.length === 2 && (await p.locator('body').innerText()).includes('비밀을 지켜 주세요!'), `${t.id} 지키는 말이 둘 다 안 보여요 (${shown.join(' / ')})`);
        const no = shown.map((_, i) => i).filter((i) => !oks.includes(i));
        for (let k = 0; k < miss; k++) {
          const w = s.choose.find((c) => c.ko === shown[no[k]]);
          await p.locator('.opts .opt').nth(no[k]).click(); await p.waitForTimeout(1000);
          if (k === 0) { const txt = await p.locator('.tk-ask-in, .page').last().innerText(); ok(txt.includes('비밀이 새요') && txt.includes(w.mean) && await o.bottom('.opts .opt') <= 568 && !(await o.wide()), `${t.id}: 비밀이 샌 뒤가 이상해요 (${await o.bottom('.opts .opt')})`); await shot(p, `a-${t.id}-leak`); }
        }
        if (miss < 2) { at = oks[miss % 2]; kept = shown[at]; await p.locator('.opts .opt').nth(at).click(); }
        await p.locator('.result').first().waitFor(); await p.waitForTimeout(700); await shot(p, `a-${t.id}-kept`);
        if (kept) { await p.locator('.result .ob-btn.coral').first().click(); const r = s.options.find((q) => q.natural.ko === kept).react.ko; ok(await until(async () => (await p.locator('.tk-chat').innerText()).includes(r)) && (await p.locator('.tk-who').last().innerText()) === t.partner2, `${t.id}: 두 번째 사람이 안 받아 줘요`); }
      } else await p.locator('.opts .opt').nth(at).click();
    } else continue;
    await next(p);
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  const txt = await p.locator('.sct-end').innerText();
  ok(got.every((x) => txt.includes(x)) && txt.includes('모른 척할 때') && txt.includes('나이쇼데스') && await p.locator('.sct-keep .on').count() === (kept ? 1 : 0) && txt.includes(kept ? '내가 지킨 비밀' : '둘만 아는 얘기') && !(await o.wide()), `${t.id} 끝 화면이 이상해요 (${txt.replace(/\s+/g, ' ')})`);
  await shot(p, `a-${t.id}-end`, true);
}
const hsTalk = (t, n) => async () => {
  const o = await open('hs-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 4) await fakeVoice(ctx);
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.locator('.spot', { hasText: t.place }).first().waitFor(); await p.waitForTimeout(400);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('비밀 얘기 들을 때'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()) && !(await p.locator('.du-row').count()), '시작 창이 이상해요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : n === 3 ? 'reply' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, reply: n === 3, miss: n === 2 ? 2 : n === 1 ? 1 : 0, quiet: n === 4 });
  if (n === 0) { // 만난 사람에도 남고, 그 사람과 끝말잇기로 가요
    await p.goto(BASE + '/people?who=' + t.id); await p.locator('.sct-rows').waitFor(); await p.waitForTimeout(400); ok(!(await o.wide()), '만난 사람이 넘쳐요'); await shot(p, 'a-people', true);
    await p.getByText('끝말잇기 한 판').click(); await p.getByText(`${t.place}에서 만났어요`).waitFor(); ok(!(await o.wide()), '끝말잇기 첫 화면이 넘쳐요');
  }
  await ctx.close();
};

// ---------- B 날씨 귀 ----------
async function wea() {
  const { ctx, p, wide, bottom, api } = await open('wea');
  await p.goto(BASE + '/review?shelf=mean'); await p.getByText('날씨 귀').first().waitFor(); await p.waitForTimeout(400);
  // 여행 날짜가 있으면 그 달에 자주 듣는 말부터
  const day = new Date(Date.now() + 10 * 864e5).toLocaleDateString('sv-SE'); const month = Number(day.slice(5, 7));
  await p.evaluate((d) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); s.trip = { date: d, area: '' }; localStorage.setItem('oracy.v1', JSON.stringify(s)); }, day); await p.reload();
  await p.getByText('날씨 귀').first().click(); await p.locator('.wea-five').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && (await p.locator('body').innerText()).includes(`${month}월 여행`) && await bottom('.ob-btn.coral') <= 568, `날씨 귀 첫 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'b-0');
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const seen = new Set(); const missed = [];
  const round = async (n, bad) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.wea-opts .wea-pic').count()) === 5); await p.waitForTimeout(450);
      const ko = flat(await p.locator('.tk-main').first().innerText()); const l = WEA_LINES.find((x) => flat(x[3]) === ko);
      if (!l) { fail.push(`날씨 귀 ${i}: 말을 못 찾음 ${ko}`); break; }
      if (bad) for (const k of WEA_KINDS) if (l[0] === k.key && !l[7].includes(month) && WEA_LINES.filter((x) => x[0] === k.key && x[7].includes(month)).length >= 2) fail.push(`날씨 귀: ${month}월 말이 먼저가 아니에요 (${l[3]})`);
      seen.add(l[3]); const btn = p.locator('.wea-opts button'); const at = WEA_KINDS.findIndex((k) => k.key === l[0]);
      ok(await btn.count() === 5 && await bottom('.wea-opts button') <= 568 && !(await wide()), `날씨 귀 ${i}: 보기가 SE 밖 (${await bottom('.wea-opts button')})`); if (i < 5) await shot(p, `b-${n}-${i}`);
      if (missed.length < bad) { missed.push(l); for (const k of [1, 2]) { await btn.nth((at + k) % 5).click(); await p.waitForTimeout(800); if (k === 1) { ok(await bottom('.wea-opts button') <= 568 && !(await wide()), `날씨 귀 튕긴 뒤 SE 밖 (${await bottom('.wea-opts button')})`); await shot(p, 'b-told'); } } }
      else await btn.nth(at).click();
      await p.locator('.result').waitFor(); await p.waitForTimeout(250);
      const r = await p.locator('.result').innerText();
      ok(!(await wide()) && await bottom('.wea-reply') <= 568 && r.includes(l[5][0]) && r.includes(l[6][1]), `날씨 귀 ${i}: 결과가 이상해요 (${await bottom('.result')})`); if (i < 5) await shot(p, `b-${n}-${i}r`);
      await p.waitForTimeout(350); const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click(); await p.waitForTimeout(300);
    }
  };
  await round(10, 2);
  await p.getByText(/10개 중 8개/).waitFor(); await p.waitForTimeout(500);
  ok(seen.size === 10 && await p.locator('.wea-said .miss').count() === 2 && !(await wide()), '날씨 귀 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  const words = await api('/words'); ok(missed.every((l) => words.some((w) => w.key === 'wea:' + l[5][1])), '놓친 말이 복습에 안 들어갔어요 ' + missed.map((l) => l[5][1]));
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.wea-opts .wea-pic').count()) === 5); await round(await p.locator('.dr-dots i').count(), 0);
  ok(missed.every((l) => WEA_LINES.some((x) => x[0] === l[0] && seen.has(x[3]))), '놓친 말이 다시 안 나와요');
  await ctx.close();
}

// ---------- C 끝말잇기 ----------
async function srt() {
  const { ctx, p, wide, bottom, api, saved } = await open('srt');
  const plays = ['park', 'kidpark', 'izakaya'].map((id, k) => ({ id: k, talkId: id, bounces: 0, day: '2026-12-01', level: 1, bricks: JSON.stringify([...talkById(id).steps.map((s) => ({ t: s.type === 'them' ? 'mint' : 'coral', s: 0, k: 0, m: '' })), { t: 'yellow' }]) }));
  await p.route('**/api/v1/progress', async (r) => { const j = await (await r.fetch()).json(); await r.fulfill({ json: { ...j, plays } }); });
  await p.goto(BASE + '/review'); await p.getByText('만난 사람과 단어를 이어요').click(); await p.locator('.srt-eg').waitFor(); await p.waitForTimeout(500);
  ok(!(await wide()) && await p.locator('.srt-who button').count() === 3 && await bottom('.ob-btn.coral') <= 568, `끝말잇기 첫 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'c-0', true);
  await p.locator('.srt-who button').nth(1).click(); ok(await p.locator('.srt-who .on').count() === 1 && p.url().includes('who='), '사람이 안 바뀌어요');
  const byKo = (x) => SRT_WORDS.find((w) => w.ko === x);
  const game = async (bad) => {
    const chain = []; const missed = [];
    for (let i = 0; i < 5; i++) {
      await until(async () => (await p.locator('.srt-opts .opt').count()) === 5); await p.waitForTimeout(400);
      const them = byKo((await p.locator('.srt-word b').innerText()).replace(/\s/g, '')); const shown = await p.locator('.srt-opts b').allInnerTexts(); const ws = shown.map(byKo);
      const link = ws.map((w, k) => (firstOf(w) === lastOf(them) ? k : -1)).filter((k) => k >= 0); const at = link.find((k) => !endsN(ws[k])), trap = link.find((k) => endsN(ws[k]));
      const body = await p.locator('body').innerText();
      ok(link.length === 2 && at != null && trap != null && body.includes(headKo(lastOf(them))) && !ws.some((w) => w.mean !== w.ko && body.split('\n').includes(w.mean)) && (!chain.length || firstOf(them) === lastOf(chain.at(-1))), `끝말잇기 ${i}: 문제가 이상해요 (${them?.ko} ${shown.join(' / ')})`);
      ok(await bottom('.srt-opts .opt') <= 568 && !(await wide()), `끝말잇기 ${i}: 보기가 SE 밖 (${await bottom('.srt-opts .opt')})`); if (i < 2) await shot(p, `c-${bad}-${i}`);
      const b1 = p.locator('.srt-opts .opt');
      if (bad && i < 2) {
        missed.push(ws[at]); await b1.nth(trap).click(); await p.waitForTimeout(500);
        ok((await p.locator('.fb').innerText()).includes('받침') && await b1.nth(trap).isDisabled() && await bottom('.srt-opts .opt') <= 568, `끝말잇기: 함정을 골랐을 때가 이상해요 (${await bottom('.srt-opts .opt')})`); await shot(p, 'c-trap');
        if (i === 0) await b1.nth(at).click(); else await b1.nth(shown.findIndex((_, k) => !link.includes(k))).click();
      } else await b1.nth(at).click();
      await p.locator('.srt-ok').waitFor(); await p.waitForTimeout(300); const r = await p.locator('.srt-ok').innerText();
      ok(r.includes(them.mean) && r.includes(ws[at].mean) && await p.locator('.srt-rail i').count() === (i + 1) * 2 && !(await wide()), `끝말잇기 ${i}: 이은 뒤가 이상해요 (${r.replace(/\s+/g, ' ')})`); if (i < 2) await shot(p, `c-${bad}-${i}r`);
      chain.push(them, ws[at]); await p.waitForTimeout(250); await p.locator('.srt-ok .ob-btn.coral').click();
    }
    await p.getByRole('heading', { name: '내가 이겼어요!' }).waitFor(); await p.waitForTimeout(500);
    const last = byKo((await p.locator('.srt-word b').innerText()).replace(/\s/g, ''));
    ok(endsN(last) && firstOf(last) === lastOf(chain.at(-1)) && await p.locator('.srt-list button').count() === 10 && await p.locator('.srt-list .miss').count() === missed.length && !(await wide()), '끝말잇기 끝 화면이 이상해요'); await shot(p, `c-${bad}-end`, true);
    return missed;
  };
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const missed = await game(2);
  const words = await api('/words'); ok(missed.every((w) => words.some((x) => x.key === 'srt:' + w.key)), '놓친 말이 복습에 안 들어갔어요 ' + missed.map((w) => w.key));
  ok((await saved()).lastDrill?.srt?.ok === 3, '끝말잇기 기록이 안 남아요');
  await p.getByRole('button', { name: '한 판 더' }).click(); await game(0);
  await p.getByRole('button', { name: '다른 사람과' }).click(); await p.locator('.srt-who').waitFor();
  await ctx.close();
}

const PARTS = Object.fromEntries([...HT.map((t, i) => [t.id, hsTalk(t, i)]), ['wea', wea], ['srt', srt]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(HT.length === 5, `비밀 얘기 대화가 ${HT.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 50');
process.exit(fail.length ? 1 : 0);
