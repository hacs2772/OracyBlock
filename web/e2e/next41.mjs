// 시안 41 (concept 11-152) 해 보기
//  A 기쁘거나 속상할 때 대화 5개: 뜻 → "좋은 일이에요 / 속상한 일이에요" → 받아 주는 한마디, 끝 카드 네 마디, 알아듣기 판, 두 번 튕김 → 고치기, 시작 창
//  B 얼마나 귀: 열 문제(브릭 칸 다섯, 늘 같은 차례), 놓친 말만 한 번 더, 섞어서 한 판에도
//  C 조금씩 열기: 처음 온 날 · 대화 3개 · 10개, 모두 열기, 여행 2주 안, 전부터 쓰던 사람, 안내 창은 물음표로만
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next41.mjs
import { GAME_TALKS, talkById } from '../src/content/build.js';
import { AMOUNT_LINES, amountWord } from '../src/lib/amount.js';
import { SAID } from '../src/content/said.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next41-' + Date.now();
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();

/** isNew: 아무것도 없는 새 휴대폰 (소개 화면부터) */
async function open(name, { isNew = false, fresh41 = false, level = 2, settings = {}, vp = { width: 320, height: 568 } } = {}) {
  const VIS = `${RUN}-${name}`;
  const ctx = await b.newContext({ viewport: vp });
  await ctx.addInitScript(([v, fresh, set, lv, old]) => {
    if (fresh || sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: old ? { learn: true, review: true, tower: true, shop: true } : {}, levelCheckOffer: false, level: lv, settings: { autoNext: false, ...set } }));
  }, [VIS, isNew, settings, level, !fresh41]);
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

// ---------- A 기쁘거나 속상할 때 ----------
const CHEER = GAME_TALKS.filter((t) => t.cheer);
async function play(p, { bottom, wide }, t, { hear = false, skipAt = -1 } = {}) {
  for (const s of t.steps) {
    if (s.type === 'them') {
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint');
      const right = [s.line.mean, ...s.alts.map((a) => a.mean)].find((m) => shown.includes(m));
      ok(shown.length === 5 && !!right, `${t.id}:${s.idx} 보기가 이상해요 (${shown.join(' / ')})`);
      ok(await bottom('.opt.mint') <= 568, `${t.id}:${s.idx} 다섯째 보기가 SE 밖 (${await bottom('.opt.mint')})`);
      await p.locator('.opt.mint').nth(shown.indexOf(right)).click(); await p.locator('.result').waitFor(); await p.waitForTimeout(350);
      ok(!(await wide()), `${t.id}:${s.idx} 넘쳐요`);
      await next(p);
    } else {
      if (hear && !s.mine) continue;
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p);
      const right = s.options.map((o) => o.natural.ko).filter((x) => shown.includes(x));
      ok(shown.length === 5 && right.length === (s.feel || t.level < 3 ? 2 : right.length) && right.length > 0, `${t.id}:${s.idx} 대답 보기가 이상해요 (${shown.join(' / ')})`);
      ok(await bottom('.opts .opt') <= 568, `${t.id}:${s.idx} 다섯째 대답이 SE 밖 (${await bottom('.opts .opt')})`);
      if (s.feel) { ok((await p.locator('.ch-now').innerText()).includes(s.feel === 'good' ? '좋은 일이에요' : '속상한 일이에요'), `${t.id}:${s.idx} 좋은 일인지 줄이 없어요`); await shot(p, `a-${t.id}-${s.idx}`); }
      if (s.idx === skipAt) {
        let first = -1; for (let i = 0; i < 2; i++) { const now = await optTexts(p); const bad = now.findIndex((x, j) => !right.includes(x) && (!i || (!x.startsWith('"') && s.choose.some((o) => o.ko === x) && j > first))); first = bad; await p.locator('.opt').nth(bad).click(); await p.waitForTimeout(900); if (!i) ok((await p.locator('.fb').innerText()).includes('마음에는 안 맞는'), '튕김 말이 달라요'); }
        ok(right.some((x) => true) && (await p.locator('.result').count()) > 0, '두 번 튕겼는데 답을 안 보여 줘요');
      } else await p.locator('.opt').nth(shown.indexOf(right[s.idx % right.length])).click();
      await next(p);
    }
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  ok(!(await wide()), `${t.id} 끝: 넘쳐요`);
  ok(await p.locator('.ch-four button').count() === 4 && (await p.locator('.ch-said').innerText()).includes(SAID[t.id]), `${t.id} 끝 카드가 이상해요`);
  await shot(p, `a-${t.id}-end`, true);
}
const cheerTalk = (t, n) => async () => {
  const o = await open('ch-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(800);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('기쁘거나 속상할 때'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok((await p.locator('.aq-ask').innerText()).includes('받아 줘요') && !(await p.locator('.du-row').count()), '시작 창이 이상해요');
    ok(!(await o.wide()), '시작 창이 넘쳐요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, skipAt: n === 2 ? 3 : -1 });
  if (n === 2) {
    await p.goto(BASE + '/fix?talk=' + t.id); await p.locator('.ch-now').waitFor(); await p.waitForTimeout(500); await shot(p, 'a-fix');
    const shown = await optTexts(p); await p.locator('.opt').nth(shown.findIndex((x) => t.steps[3].options.some((q) => q.natural.ko === x))).click(); await p.waitForTimeout(600);
    ok((await p.locator('.result').innerText()).includes('끼웠어요'), '받아 주는 말이 안 끼워져요');
  }
  await ctx.close();
};

// ---------- B 얼마나 귀 ----------
async function amount() {
  const { ctx, p, wide, bottom, api } = await open('amt');
  await p.goto(BASE + '/review?shelf=num'); await p.waitForTimeout(900);
  await p.getByText('얼마나 귀').first().click(); await p.locator('.am-steps').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.am-steps button').count() === 5, '얼마나 첫 화면이 이상해요'); await shot(p, 'b-0', true);
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
  const byKo = (ko) => AMOUNT_LINES.find((l) => flat(l[3].replace('{}', amountWord(l[0]).ko)) === flat(ko));
  const seen = new Set(); let missed = [];
  const round = async (n, wrong) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.am-opts button').count()) === 5); await p.waitForTimeout(450);
      const l = byKo(await p.locator('.tk-main').first().innerText());
      if (!l) { fail.push(`얼마나 ${i}: 말을 못 찾음`); break; }
      seen.add(l[2]); const at = amountWord(l[0]).n;
      ok(await bottom('.am-opts button') <= 568, `얼마나 ${i}: 다섯째 칸이 SE 밖 (${await bottom('.am-opts button')})`);
      const ns = await p.locator('.am-opts button').evaluateAll((x) => x.map((e) => e.querySelectorAll('.am-bar > i.on').length));
      ok(ns.join('') === '01234', `얼마나 ${i}: 칸 차례가 달라요 (${ns})`);
      if (i < wrong) { missed.push(l[0]); for (const k of [0, 1]) { await p.locator('.am-opts button').nth((at + 1 + k) % 5).click(); await p.waitForTimeout(700); } }
      else await p.locator('.am-opts button').nth(at).click();
      await p.locator('.am-near').waitFor(); await p.waitForTimeout(250);
      ok(await p.locator('.am-near button.on').count() === 1 && !(await wide()), `얼마나 ${i}: 견줘 보기가 이상해요 (${l[2]})`);
      if (i < 3) await shot(p, `b-${n}-${i}r`);
      ok(await bottom('.result') <= 568, `얼마나 ${i}: 결과가 SE 밖 (${await bottom('.result')})`);
      await p.waitForTimeout(350);
      const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click();
      await until(async () => !(await p.locator('.am-near').count()));
    }
  };
  await round(10, 2);
  await p.getByText('10개 중 8개 맞혔어요').waitFor(); await p.waitForTimeout(500);
  ok(await p.locator('.am-steps button').count() === 5 && await p.locator('.am-steps button.slow').count() >= 1 && !(await wide()), '얼마나 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  const words = await api('/words'); ok(new Set(missed).size === words.filter((w) => w.key.startsWith('amt:')).length, '놓친 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.am-opts button').count()) === 5);
  const n2 = await p.locator('.dr-dots i').count(); await round(n2, 0);
  ok(missed.every((id) => AMOUNT_LINES.some((l) => l[0] === id && seen.has(l[2]))), '놓친 말이 다시 안 나와요');
  await p.goto(BASE + '/shelf/num?go=1'); await p.waitForTimeout(1200); ok(!(await wide()), '섞어서 한 판이 넘쳐요');
  await ctx.close();
}

// ---------- C 조금씩 열기 ----------
const has = (p, sel) => p.locator(sel).count();
async function visit(p, path) { await p.goto(BASE + path); await p.locator('.top-row').first().waitFor(); await p.waitForTimeout(900); }
async function finish(p, ids) {
  await p.evaluate(async (list) => {
    const v = JSON.parse(localStorage.getItem('oracy.v1')).visitorId;
    const api = (u, body) => fetch('/api/v1' + u, { method: 'POST', headers: { 'X-Visitor-Id': v, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
    for (const [talkId, level] of list) {
      const { id } = await api('/plays', { talkId, level, mode: 'both' });
      await api(`/plays/${id}/finish`, { bricks: '[{"t":"mint"}]', bounces: 0, crooked: false, hints: 0, speakN: 0, writeN: 0, chooseN: 1, okN: 1, nearN: 0, rescueN: 0, fixes: [], words: [], turns: [] });
    }
  }, ids.map((id) => [id, talkById(id).level]));
}
async function opening() {
  const { ctx, p, wide } = await open('open', { fresh41: true, level: 1 });
  const see = async (path, name) => { await visit(p, path); ok(!(await wide()), `${name}: 넘쳐요`); ok(!(await has(p, '[role=dialog]')), `${name}: 안내 창이 저절로 떠요`); await shot(p, 'c-' + name, true); };
  // 처음 온 날
  await see('/', '0home'); ok(await has(p, '.hm-go-big') === 1 && !(await has(p, '.hm-t10')) && !(await has(p, '.hm-stat')) && !(await has(p, '.hm-more')), '처음 온 날 홈에 할 것이 하나가 아니에요');
  await see('/learn', '0learn'); ok(await has(p, '.tn-row') === 3 && !(await has(p, '.tn-map')) && !(await has(p, '.lr-doors')) && !(await has(p, '.lr-by')) && await has(p, '.op-hint') === 1, '처음 온 날 학습이 이상해요');
  await p.getByRole('button', { name: 'Lv1 바꾸기' }).click(); await p.locator('.lv-row').first().waitFor(); await p.keyboard.press('Escape');
  await see('/review', '0review'); ok(!(await has(p, '.rv-doors')) && !(await has(p, '.rv-today')) && !(await has(p, '.rv-heard')) && await has(p, '.op-hint') === 1, '처음 온 날 복습이 이상해요');
  await see('/tower', '0tower'); ok(!(await has(p, '.tw-seg')) && await has(p, '.op-hint') === 1, '처음 온 날 내 탑이 이상해요');
  await see('/shop', '0shop'); ok(await has(p, '.sp-row') === 1 && await has(p, '.op-hint') === 1, '처음 온 날 미션이 하나가 아니에요');
  await see('/me', '0me'); ok(await p.getByText('화면 모두 열기').count() === 1, '내 정보에 모두 열기가 없어요');
  await visit(p, '/review'); await p.getByRole('button', { name: '복습 방법 보기' }).click(); await p.waitForTimeout(400); ok(await has(p, '[role=dialog]') > 0, '물음표를 눌러도 안내가 안 떠요');
  // 대화 셋
  await finish(p, ['plane', 'park', 'onsen']);
  await see('/', '1home'); ok(await p.locator('.op-news').innerText().then((x) => x.includes('연습이 하나 열렸어요')) && await has(p, '.hm-t10') === 1, '셋을 끝냈는데 홈이 안 열려요');
  await p.locator('.op-news').click(); await p.locator('.rv-today').waitFor(); await p.waitForTimeout(400);
  ok(!(await has(p, '.rv-doors')) && await has(p, '.op-hint') === 1, '셋을 끝낸 복습이 이상해요'); await shot(p, 'c-1review', true);
  await visit(p, '/'); ok(!(await has(p, '.op-news')), '본 뒤에도 "열렸어요"가 남아요');
  await see('/learn', '1learn'); ok(await has(p, '.tn-lot') === 6 && !(await has(p, '.lr-doors')), '셋을 끝낸 학습에 동네가 없어요');
  await see('/tower', '1tower'); ok(await has(p, '.tw-seg-b') === 2, '셋을 끝낸 내 탑은 두 칸이에요');
  await see('/shop', '1shop'); ok(await has(p, '.segs') === 1 && await has(p, '.sp-row') >= 2, '셋을 끝낸 상점이 이상해요');
  // 열
  await finish(p, ['guesthouse', 'izakaya', 'konbini', 'plane', 'park', 'onsen', 'guesthouse']);
  await see('/', '2home'); ok((await p.locator('.op-news').innerText()).includes('다 열렸어요'), '열을 끝냈는데 알림이 없어요');
  await see('/review', '2review'); ok(await has(p, '.rv-door') === 6 && !(await has(p, '.op-hint')), '열을 끝낸 복습이 이상해요');
  await see('/learn', '2learn'); ok(await has(p, '.lr-doors') === 1 && await has(p, '.lr-by') === 1, '열을 끝낸 학습이 이상해요');
  await see('/tower', '2tower'); ok(await has(p, '.tw-seg-b') === 3 && !(await has(p, '.op-hint')), '열을 끝낸 내 탑이 이상해요');
  await see('/me', '2me'); ok(!(await p.getByText('화면 모두 열기').count()), '다 열렸는데 모두 열기가 남아요');
  await ctx.close();
}
async function openAll() {
  const { ctx, p } = await open('all', { fresh41: true, level: 1 });
  await visit(p, '/learn'); await p.locator('.op-hint').click(); await p.getByRole('button', { name: '모두 열기' }).click(); await p.locator('.tn-map').waitFor();
  await visit(p, '/review'); ok(await has(p, '.rv-door') === 6, '모두 열기를 눌러도 연습장이 안 열려요');
  await visit(p, '/'); ok(!(await has(p, '.op-news')) && await has(p, '.hm-t10') === 1, '모두 열기 뒤 홈이 이상해요');
  await ctx.close();
}
const tripOpen = (days, want) => async () => {
  const { ctx, p } = await open('trip' + days, { fresh41: true, level: 1 });
  await p.goto(BASE + '/'); await p.evaluate((n) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); const d = new Date(); d.setDate(d.getDate() + n); s.trip = { date: d.toLocaleDateString('sv-SE'), area: 'tokyo' }; localStorage.setItem('oracy.v1', JSON.stringify(s)); }, days);
  await visit(p, '/review'); ok((await has(p, '.rv-door') === 6) === want, `여행 ${days}일 전인데 열린 칸이 달라요`);
  if (want) { await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('oracy.v1')); s.trip = null; localStorage.setItem('oracy.v1', JSON.stringify(s)); }); await visit(p, '/review'); ok(await has(p, '.rv-door') === 6, '여행을 지웠더니 열린 화면이 다시 닫혀요'); await ctx.close(); return; }
  await visit(p, '/'); ok(await has(p, '.hm-stat') === 1, `여행 ${days}일 전 홈에 여행 줄이 없어요`);
  await ctx.close();
};
async function before() {
  const { ctx, p } = await open('old'); // 전부터 쓰던 사람 (탭 안내를 본 기록)
  await visit(p, '/review'); ok(await has(p, '.rv-door') === 6 && !(await has(p, '.op-hint')), '전부터 쓰던 사람의 복습이 바뀌었어요');
  await visit(p, '/learn'); ok(await has(p, '.tn-lot') === 6 && await has(p, '.lr-doors') === 1, '전부터 쓰던 사람의 학습이 바뀌었어요');
  await ctx.close();
}

const PARTS = Object.fromEntries([...CHEER.map((t, i) => [t.id, cheerTalk(t, i)]), ['amount', amount], ['opening', opening], ['openAll', openAll], ['trip14', tripOpen(14, true)], ['trip20', tripOpen(20, false)], ['before', before]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(CHEER.length === 5, `기쁘거나 속상할 때 대화가 ${CHEER.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 41');
process.exit(fail.length ? 1 : 0);
