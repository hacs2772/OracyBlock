// 시안 40 (concept 11-151) 해 보기
//  A 말이 엇갈렸을 때 대화 5개: 어떻게 아는지 고르기 → "진짜는" 보고 바로잡기, 끝 카드, 알아듣기 판 · 두 번 튕김 → 고치기, 시작 창
//  B 세는 말 귀: 열 문제(그림 다섯), 놓친 말만 한 번 더, 섞어서 한 판에도
//  C 소개 첫 화면에서 두 마디 → 그 탑으로 이어서 대화, 구멍 난 돌기, 하던 이자카야 대화는 그대로, PC
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next40.mjs
import { GAME_TALKS, talkById } from '../src/content/build.js';
import { COUNT_LINES, countWord } from '../src/lib/count.js';
import { FIRST } from '../src/lib/firstbrick.js';
import { boardOf } from '../src/lib/place.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next40-' + Date.now();
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();

/** isNew: 아무것도 없는 새 휴대폰 (소개 화면부터) */
async function open(name, { isNew = false, level = 2, settings = {}, vp = { width: 320, height: 568 } } = {}) {
  const VIS = `${RUN}-${name}`;
  const ctx = await b.newContext({ viewport: vp });
  await ctx.addInitScript(([v, fresh, set, lv]) => {
    if (fresh || sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, levelCheckOffer: false, level: lv, settings: { autoNext: false, ...set } }));
  }, [VIS, isNew, settings, level]);
  // WIDE=1: 글자가 조금 넓은 휴대폰 글꼴 흉내
  if (process.env.WIDE) await ctx.addInitScript(() => { const add = () => { const e = document.createElement('style'); e.textContent = 'body * { letter-spacing: 0.045em !important; }'; document.head.append(e); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); });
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

// ---------- A 말이 엇갈렸을 때 ----------
const MIX = GAME_TALKS.filter((t) => t.mixup);
/** 대화 하나를 끝까지. skipAt: 그 바로잡기 차례에서 두 번 튕겨 봐요 */
async function playMix(p, { bottom, wide }, t, { hear = false, skipAt = -1, from = 0 } = {}) {
  const said = [];
  for (const s of t.steps.slice(from)) {
    if (s.type === 'them') {
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint');
      const right = s.mis ? s.mis.a : [s.line.mean, ...s.alts.map((a) => a.mean)].find((m) => shown.includes(m));
      if (!shown.length) await shot(p, `x-${t.id}-${s.idx}`, true);
      ok(shown.length === 5 && shown.includes(right), `${t.id}:${s.idx} 보기가 이상해요 (${shown.join(' / ')})`);
      ok(await bottom('.opt.mint') <= 568, `${t.id}:${s.idx} 다섯째 보기가 SE 밖 (${await bottom('.opt.mint')})`);
      if (s.mis) ok((await p.locator('.tk-qh').innerText()) === s.mis.q, `${t.id}:${s.idx} 묻는 말이 달라요`);
      if (s.mis) await shot(p, `a-${t.id}-${s.idx}`);
      await p.locator('.opt.mint').nth(shown.indexOf(right)).click(); await p.locator('.result').waitFor(); await p.waitForTimeout(400);
      if (s.mis) ok((await p.locator('.result .mx-now').innerText()).includes(s.mis.a), `${t.id}:${s.idx} 맞힌 뒤 "이렇게 알아요"가 없어요`);
      ok(!(await wide()), `${t.id}:${s.idx} 넘쳐요`);
      if (s.mis) await shot(p, `a-${t.id}-${s.idx}r`);
      await next(p);
    } else {
      if (hear && !s.mine) continue; // 저절로 나가는 대답
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p);
      const right = s.options.map((o) => o.natural.ko).filter((x) => shown.includes(x));
      ok(shown.length === 5 && right.length === (s.fixup || t.level < 3 ? 2 : right.length), `${t.id}:${s.idx} 대답 보기가 이상해요 (${shown.join(' / ')})`);
      ok(await bottom('.opts .opt') <= 568, `${t.id}:${s.idx} 다섯째 대답이 SE 밖 (${await bottom('.opts .opt')})`);
      if (s.fixup) { ok((await p.locator('.mx-now').innerText()).includes(s.fixup), `${t.id}:${s.idx} "진짜는" 줄이 없어요`); await shot(p, `a-${t.id}-${s.idx}`); }
      if (s.idx === skipAt) {
        for (let i = 0; i < 2; i++) { const now = await optTexts(p); const bad = now.findIndex((x, j) => !right.includes(x) && j >= i * 2); await p.locator('.opt').nth(bad).click(); await p.waitForTimeout(900); if (!i) ok((await p.locator('.fb').innerText()).includes('잘못 알아요'), '바로잡기에서 튕긴 말이 달라요'); }
        ok((await p.locator('body').innerText()).includes(right[0]) || (await p.locator('body').innerText()).includes(right[1]), '두 번 튕겼는데 답을 안 보여 줘요');
      } else { const pick = right[s.idx % right.length]; if (s.fixup) said.push(pick); await p.locator('.opt').nth(shown.indexOf(pick)).click(); }
      await next(p);
    }
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  ok(!(await wide()), `${t.id} 끝: 넘쳐요`);
  const end = await p.locator('.mx-end').innerText();
  ok(said.every((x) => end.includes(x)) && await p.locator('.mx-end button').count() === 3, `${t.id} 끝 카드에 바로잡은 말이 없어요 (${end})`);
  await shot(p, `a-${t.id}-end`, true);
}
const mixTalk = (t, n) => async () => {
  const o = await open('mx-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=' + boardOf(t.id)); await p.waitForTimeout(700);
    const lv = p.locator('.tn-row', { hasText: t.place }); if (!(await lv.count())) await p.goto(BASE + '/learn?in=all');
    await p.getByText(t.place).first().click(); await p.locator('.msk-both, .aq-ask').first().waitFor(); await p.waitForTimeout(400);
    ok((await p.locator('body').innerText()).includes('잘못 알아들어요'), '시작 창에 엇갈린다는 말이 없어요'); ok(!(await p.locator('.du-row').count()), '엇갈리는 대화에 둘이서가 보여요');
    ok(!(await o.wide()), '시작 창이 넘쳐요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : 'both'}`); await p.waitForTimeout(700);
  await playMix(p, o, t, { hear: n === 1, skipAt: n === 2 ? 5 - 2 : -1 });
  if (n === 2) {
    await p.goto(BASE + '/fix?talk=' + t.id); await p.waitForTimeout(1200);
    ok((await p.locator('.mx-now').innerText()).includes(t.steps[3].fixup), '고치기에 "진짜는" 줄이 없어요'); await shot(p, 'a-fix');
    const shown = await optTexts(p); await p.locator('.opt').nth(shown.findIndex((x) => t.steps[3].options.some((q) => q.natural.ko === x))).click(); await p.waitForTimeout(600);
    ok((await p.locator('.result').innerText()).includes('끼웠어요'), '바로잡는 말이 안 끼워져요');
  }
  await ctx.close();
};

// ---------- B 세는 말 귀 ----------
async function count() {
  const { ctx, p, wide, bottom, api } = await open('cnt');
  await p.goto(BASE + '/review?shelf=num'); await p.waitForTimeout(900);
  await p.getByText('세는 말 귀').first().click(); await p.locator('.ct-fams').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()), '세는 말 첫 화면이 넘쳐요'); await shot(p, 'b-0', true);
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
  const byKo = (ko) => COUNT_LINES.find((l) => flat(l[4].replace('{}', countWord(l[0], l[1]).ko)) === flat(ko));
  const seen = new Set(); let missed = [];
  const round = async (n, wrong) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.ct-opts button').count()) === 5); await p.waitForTimeout(450);
      const l = byKo(await p.locator('.tk-main').first().innerText());
      if (!l) { fail.push(`세는 말 ${i}: 말을 못 찾음 (${await p.locator('.tk-main').first().innerText()})`); break; }
      seen.add(l[3]);
      ok(await bottom('.ct-opts button') <= 568, `세는 말 ${i}: 다섯째 그림이 SE 밖 (${await bottom('.ct-opts button')})`);
      const ns = await p.locator('.ct-opts button').evaluateAll((x) => x.map((e) => e.querySelectorAll('.ct-u > i').length));
      ok([...ns].sort().join('') === '12345', `세는 말 ${i}: 그림이 하나부터 다섯까지가 아니에요 (${ns})`);
      if (i < 5) await shot(p, `b-${n}-${i}q`);
      const bad = wrong.includes(i); if (bad) missed.push(l[0] + l[1]);
      await p.locator('.ct-opts button').nth(bad ? ns.findIndex((x) => x !== l[1]) : ns.indexOf(l[1])).click();
      const again = p.locator('.ct-opts button').nth(ns.indexOf(l[1])); if (bad && !(await p.locator('.ct-near').count())) await again.click().catch(() => {});
      await p.locator('.ct-near').waitFor(); await p.waitForTimeout(400);
      const w = countWord(l[0], l[1]);
      ok((await p.locator('.ct-big').innerText()).includes(w.ko) && (await p.locator('body').innerText()).includes(l[5]), `세는 말 ${i}: 결과에 단어 · 뜻이 없어요`);
      ok((await p.locator('.ct-near .on').innerText()).includes(w.ko), `세는 말 ${i}: 이어서 세면에 이번 말이 안 칠해졌어요`);
      ok(await bottom('.result .ob-btn, .ob-btn.coral') <= 568 && !(await wide()), `세는 말 ${i}: 결과가 SE 밖이거나 넘쳐요`);
      if (i < 5) await shot(p, `b-${n}-${i}r`);
      await p.locator('.ob-btn.coral').last().click(); await p.waitForTimeout(350);
    }
  };
  await round(10, [1, 6]);
  await p.locator('.ct-fams').waitFor(); await p.waitForTimeout(600);
  ok((await p.locator('body').innerText()).includes('10개 중 8개 맞게 셌어요'), '세는 말 끝 제목이 달라요');
  ok(await p.locator('.ct-fams button').count() === 5 && await p.locator('.ct-fams .slow').count() === new Set(missed.map((x) => x.slice(0, -1))).size, '세는 말 끝 표가 이상해요');
  ok(seen.size === 10, `한 판에 ${seen.size}줄`); ok(!(await wide()), '세는 말 끝이 넘쳐요'); await shot(p, 'b-end', true);
  ok(await until(async () => JSON.stringify(await api('/words')).includes('cnt:')), '놓친 세는 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); await round(5, []);
  await p.locator('.ct-fams').waitFor(); ok((await p.locator('body').innerText()).includes('5개 중 5개'), '놓친 말만 한 판이 다섯 문제가 아니에요');
  // 복습에서도 단어로 나와요, 숫자 칸 섞어서 한 판
  await p.goto(BASE + '/shelf/num'); await p.waitForTimeout(1200); ok(await p.locator('.opt, [class*=opts] button').count() > 0, '숫자 칸 섞어서 한 판이 안 열려요');
  await ctx.close();
}

// ---------- C 소개 첫 화면 ----------
const tryOpt = (p, t) => p.locator('.lp-try .opt', { hasText: t });
const izakaya = talkById('izakaya');
/** 두 마디 하고 이어서. miss: 첫 뜻을 한 번 틀려요 */
async function tryTalk(name, miss, say, vp) {
  const { ctx, p, wide, bottom, saved, api } = await open(name, { isNew: true, vp });
  await p.goto(BASE + '/'); await p.locator('.lp-try').waitFor(); await p.waitForTimeout(700);
  const H = vp ? vp.height : 568 - (await p.evaluate(() => document.querySelector('nav, .tabs')?.getBoundingClientRect().height || 0));
  ok(new URL(p.url()).pathname === '/about', '처음 온 사람이 소개로 안 갔어요');
  ok((await optTexts(p, '.lp-try .opt')).join() === FIRST.means.join(), '소개 뜻 보기가 달라요');
  ok(await bottom('.lp-try .opt') <= H && !(await wide()), `소개 다섯째 보기가 화면 밖 (${await bottom('.lp-try .opt')} > ${H})`); await shot(p, `c-${name}-0`);
  if (miss) { await tryOpt(p, '어디서 왔어').click(); await p.waitForTimeout(300); ok((await p.locator('.lp-try .opt.told').innerText()).includes('도꼬까라 키따노') && (await p.locator('.lp-try-fb').innerText()).includes('이렇게 들려요'), '소개에서 튕긴 게 안 보여요'); }
  await tryOpt(p, '혼자 왔어').click(); await p.waitForTimeout(700);
  ok(await bottom('.lp-try .opt') <= H, `소개 다섯째 대답이 화면 밖 (${await bottom('.lp-try .opt')} > ${H})`);
  await tryOpt(p, '히또쯔데스').click(); await p.waitForTimeout(300); ok((await p.locator('.lp-try-fb').innerText()).includes('물건 한 개'), '히또쯔가 왜 아닌지 안 알려 줘요'); await shot(p, `c-${name}-1`);
  await tryOpt(p, FIRST.says.find((o) => o[3] === say)[1]).click(); await p.waitForTimeout(800); await shot(p, `c-${name}-2`);
  const go = p.getByRole('button', { name: '이 탑 이어서 쌓기' }); ok((await go.boundingBox()).y + 60 < H, '이어서 쌓기 버튼이 화면 밖'); ok(!(await wide()), '소개가 넘쳐요');
  await go.click(); await p.waitForURL('**/talk/izakaya**'); await until(async () => (await p.locator('.opt.mint').count()) === 5);
  ok(!(await p.getByText('이어서 할까요').count()), '이어서 할지 또 물어봐요');
  const third = izakaya.steps[2]; const said = await p.locator('.tk-b.them.guess .tk-main').innerText();
  ok([third.line.ko, ...third.alts.map((a) => a.ko)].some((x) => said.includes(x)), `셋째 마디가 아니에요 (${said})`); await shot(p, `c-${name}-3`);
  if (!vp) {
    let last = 1;
    for (let g = 0; g < 40 && !(await p.getByRole('heading', { name: '대화 하나 완성!' }).count()); g++) {
      const them = await p.locator('.opt.mint').count(); const n = p.locator('.result .ob-btn.coral');
      if (!them && !(await p.locator('.opt').count())) { if (await n.count()) await n.first().click().catch(() => {}); await p.waitForTimeout(500); continue; }
      await p.waitForTimeout(450); const shown = await optTexts(p, them ? '.opt.mint' : '.opt');
      const st = izakaya.steps.find((s) => s.idx > last && s.type === (them ? 'them' : 'me') && (them ? [s.line.mean, ...s.alts.map((a) => a.mean)] : s.options.map((o) => o.natural.ko)).some((x) => shown.includes(x)));
      if (!st) { fail.push(`소개 이어서: 차례를 못 찾음 (${shown.join(' / ')})`); break; }
      last = st.idx; const right = (them ? [st.line.mean, ...st.alts.map((a) => a.mean)] : st.options.map((o) => o.natural.ko)).find((x) => shown.includes(x));
      await p.locator(them ? '.opt.mint' : '.opt').nth(shown.indexOf(right)).click(); await p.waitForTimeout(600);
    }
    await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(800); await shot(p, `c-${name}-end`, true);
    const pl = await until(async () => { const x = await api('/tower'); const rows = x.bricks || []; return rows.length && rows; });
    ok(pl?.length === 1 && JSON.stringify(pl[0]).includes('izakaya'), `서버에 탑이 하나가 아니에요 (${JSON.stringify(pl)?.slice(0, 200)})`);
    const w = JSON.stringify(await api('/words')); ok(w.includes('히또리'), '첫 마디 단어가 기록에 없어요');
    if (miss) { await p.goto(BASE + '/fix'); await p.waitForTimeout(1200); ok((await p.locator('body').innerText()).includes('이자카야'), '소개에서 놓친 말이 고치기에 없어요'); await shot(p, 'c-fix'); }
    await p.goto(BASE + '/'); await p.waitForTimeout(800); ok(new URL(p.url()).pathname === '/', '한 번 했는데 또 소개로 가요');
  }
  ok((await saved()).seenIntro, '소개를 본 것으로 안 남아요');
  await ctx.close();
}
/** 이미 하던 이자카야 대화가 있으면 그 탑은 건드리지 않아요 */
async function tryKeep() {
  const { ctx, p } = await open('keep');
  await p.goto(BASE + '/talk/izakaya?mode=both'); await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(400);
  const shown = await optTexts(p, '.opt.mint'); const s0 = izakaya.steps[0];
  await p.locator('.opt.mint').nth(shown.indexOf([s0.line.mean, ...s0.alts.map((a) => a.mean)].find((m) => shown.includes(m)))).click(); await next(p); await p.waitForTimeout(500);
  await p.goto(BASE + '/about'); await tryOpt(p, '혼자 왔어').click(); await tryOpt(p, '하이, 히또리데스').click(); await p.getByRole('button', { name: '이 탑 이어서 쌓기' }).click();
  await p.waitForURL('**/talk/izakaya'); ok(await until(async () => p.getByRole('button', { name: /이어서/ }).count()), '하던 대화를 이어서 할지 안 물어봐요');
  await ctx.close();
}

const PARTS = { ...Object.fromEntries(MIX.map((t, n) => ['mx-' + t.id, mixTalk(t, n)])), cnt: count, tryA: () => tryTalk('tryA', true, 1), tryB: () => tryTalk('tryB', false, 0), tryPc: () => tryTalk('tryPc', false, 0, { width: 1280, height: 800 }), keep: tryKeep };
const names = Object.keys(PARTS).filter((k) => !process.env.ONLY || k.includes(process.env.ONLY));
ok(MIX.length === 5, `엇갈리는 대화가 ${MIX.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 40');
process.exit(fail.length ? 1 : 0);
