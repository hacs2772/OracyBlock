// 시안 42 (concept 11-153) 해 보기
//  A 추천해 줄 때 대화 5개: 뜻을 맞힐 때마다 쪽지 한 칸, 가 볼게요 · 시간이 없어요 갈림, 끝 화면 쪽지, 만난 사람에 모임
//  B 누구 귀: 열 문제(가족 그림 다섯 사람), 놓친 말만 한 번 더, 섞어서 한 판에도
//  C 튕긴 말 알려 주기: 대화(뜻 · 대답) · 연습장 · 고치기 · 소개, 내 정보에서 끄기
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next42.mjs
import { GAME_TALKS, talkById } from '../src/content/build.js';
import { WHO_LINES, WHO_PEOPLE, whoWord } from '../src/lib/who.js';
import { meanLine } from '../src/lib/tell.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next42-' + Date.now();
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

// ---------- A 추천해 줄 때 ----------
const RECO = GAME_TALKS.filter((t) => t.reco);
const slots = async (p) => p.locator('.mm-strip > div').evaluateAll((x) => x.map((e) => (e.classList.contains('on') ? 1 : 0)).join(''));
async function play(p, { bottom, wide }, t, { hear = false, go = 'yes', missAt = [] } = {}) {
  let left = null, hearLeft = null, n = 0;
  for (const s of t.steps) {
    if (hear && s.type === 'them' && s.when && !hearLeft) { await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(400); hearLeft = (await optTexts(p, '.opt.mint')).includes(s.line.mean) ? s.when : 'no'; left = hearLeft; } // 알아듣기 판은 갈림을 저절로 골라요
    if (s.when && s.when !== left) continue;
    if (s.type === 'them') {
      await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(450);
      const shown = await optTexts(p, '.opt.mint');
      const right = [s.line.mean, ...s.alts.map((a) => a.mean)].find((m) => shown.includes(m));
      ok(shown.length === 5 && !!right, `${t.id}:${s.idx} 보기가 이상해요 (${shown.join(' / ')})`);
      ok(await bottom('.opt.mint') <= 568, `${t.id}:${s.idx} 다섯째 보기가 SE 밖 (${await bottom('.opt.mint')})`);
      ok(await slots(p) === '111'.slice(0, n).padEnd(3, '0'), `${t.id}:${s.idx} 쪽지 칸이 이상해요 (${await slots(p)})`);
      if (missAt.includes(s.idx)) {
        const bad = shown.findIndex((x) => x !== right); const w = meanLine(shown[bad], t.id);
        await p.locator('.opt.mint').nth(bad).click(); await p.locator('.opt.told').waitFor(); await p.waitForTimeout(350);
        ok((await p.locator('.opt.told').innerText()).includes(w.ko) && (await p.locator('.fb').innerText()).includes('이렇게 들려요'), `${t.id}:${s.idx} 튕긴 말의 소리가 안 나와요`);
        ok(!(await wide()) && await bottom('.opt.mint') <= 568, `${t.id}:${s.idx} 바뀐 보기가 SE 밖 (${await bottom('.opt.mint')})`);
        await shot(p, `c-${t.id}-${s.idx}`);
        await p.locator('.opt.told').click(); await p.waitForTimeout(300); ok(await p.locator('.opt.mint').count() === 5, '바뀐 보기를 또 눌렀더니 넘어가요');
        await p.locator('.opt.mint').nth(shown.indexOf(right)).click(); await p.locator('.td-mix').waitFor();
        ok((await p.locator('.td-mix').innerText()).includes(shown[bad]), '헷갈린 말이 안 남아요'); await p.waitForTimeout(300); await shot(p, `c-${t.id}-${s.idx}r`);
      } else await p.locator('.opt.mint').nth(shown.indexOf(right)).click();
      await p.locator('.result').first().waitFor(); await p.waitForTimeout(300);
      if (s.memo) { n++; ok((await p.locator('.mm-strip').innerText()).includes(s.memo.text) && await slots(p) === '111'.slice(0, n).padEnd(3, '0'), `${t.id}:${s.idx} 쪽지에 안 적혀요`); if (n === 2) await shot(p, `a-${t.id}-memo`); }
      ok(!(await wide()), `${t.id}:${s.idx} 넘쳐요`);
      await next(p);
    } else {
      if (hear) continue;
      await until(async () => (await p.locator('.opts .opt').count()) === 5 && !(await p.locator('.opt.mint').count())); await p.waitForTimeout(450);
      const shown = await optTexts(p);
      const oks = s.options.filter((o) => shown.includes(o.natural.ko));
      ok(shown.length === 5 && oks.length > 0 && (!s.options.some((o) => o.go) || oks.length === 2), `${t.id}:${s.idx} 대답 보기가 이상해요 (${shown.join(' / ')})`);
      ok(await bottom('.opts .opt') <= 568, `${t.id}:${s.idx} 다섯째 대답이 SE 밖 (${await bottom('.opts .opt')})`);
      if (missAt.includes(s.idx)) {
        const bad = shown.findIndex((x) => !oks.some((o) => o.natural.ko === x));
        const mean = s.choose.find((o) => o.ko === shown[bad]).mean;
        await p.locator('.opts .opt').nth(bad).click(); await p.locator('.opt.told').waitFor(); await p.waitForTimeout(350);
        ok((await p.locator('.opt.told').innerText()).includes(mean) && (await p.locator('.fb').innerText()).includes('이런 뜻이에요'), `${t.id}:${s.idx} 튕긴 대답의 뜻이 안 나와요`);
        ok(!(await wide()) && await bottom('.opts .opt') <= 568, `${t.id}:${s.idx} 바뀐 대답이 SE 밖 (${await bottom('.opts .opt')})`); await shot(p, `c-${t.id}-${s.idx}`);
      }
      const o = oks.find((x) => x.go === go) || oks[0]; if (o.go) left = o.go;
      await p.locator('.opts .opt').nth(shown.indexOf(o.natural.ko)).click();
      await next(p);
    }
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  const last = [...t.steps].reverse().find((s) => s.type === 'them' && (!s.when || s.when === left));
  ok(!(await wide()) && await p.locator('.mm-card .mm-row').count() === 4 && (await p.locator('.mm-last').innerText()).includes(last.line.ko), `${t.id} 끝 쪽지가 이상해요`);
  await shot(p, `a-${t.id}-end`, true);
}
const recoTalk = (t, n) => async () => {
  const o = await open('rc-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(800);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('추천해 줄 때'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()), '시작 창이 넘쳐요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, go: n % 2 ? 'yes' : 'no', missAt: n === 2 ? [2, 5] : n === 3 ? [4, 7] : [] });
  if (n === 0) {
    await p.goto(BASE + '/people'); await p.locator('.mm-tag').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()), '만난 사람이 넘쳐요'); await shot(p, 'a-people'); await p.locator('.mm-tag').click(); await p.locator('.mm-card').waitFor(); await p.waitForTimeout(500);
    ok(await p.locator('.mm-card .mm-row').count() === 3 && !(await o.wide()), '만난 사람에 쪽지가 없어요'); await shot(p, 'a-person', true);
  }
  await ctx.close();
};
/** 둘이 한 휴대폰으로도 쪽지가 채워져요 */
async function duo() {
  const { ctx, p, wide, bottom } = await open('duo', { level: 1, settings: {} }); const t = RECO[0];
  await p.goto(`${BASE}/talk/${t.id}?duo=1`); await p.waitForTimeout(1500); await shot(p, 'a-duo');
  ok(!(await wide()) && await p.locator('.mm-strip').count() === 1 && await bottom('.opt.mint') <= 568, '둘이 하기에서 쪽지가 이상해요');
  await ctx.close();
}

// ---------- B 누구 귀 ----------
async function who() {
  const { ctx, p, wide, bottom, api } = await open('who');
  await p.goto(BASE + '/review?shelf=num'); await p.waitForTimeout(900);
  await p.getByText('누구 귀').first().click(); await p.locator('.wh-pairs').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.wh-pairs button').count() === 10 && await bottom('.ob-btn.coral') <= 568, '누구 귀 첫 화면이 이상해요'); await shot(p, 'b-0', true);
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
  const byKo = (ko) => WHO_LINES.find((l) => flat(l[3].replace('{}', whoWord(l[0]).ko)) === flat(ko));
  const seen = new Set(); const missed = [];
  const round = async (n, wrong) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.wh-tree button').count()) === 5); await p.waitForTimeout(450);
      const l = byKo(await p.locator('.tk-main').first().innerText());
      if (!l) { fail.push(`누구 ${i}: 말을 못 찾음`); break; }
      seen.add(l[2]); const w = whoWord(l[0]);
      ok(await bottom('.wh-tree button') <= 568 && !(await wide()), `누구 ${i}: 그림이 SE 밖 (${await bottom('.wh-tree button')})`);
      // 그림에서 겹치는 칸이 없어야 해요
      const hit = await p.locator('.wh-tree > *').evaluateAll((x) => { const r = x.map((e) => e.getBoundingClientRect()); return r.some((a, i) => r.some((b, j) => i < j && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)); });
      ok(!hit, `누구 ${i}: 그림 칸이 겹쳐요`);
      ok((await p.locator('.wh-me').innerText()).trim() === (l[5].includes('y') ? '나' : '말하는 사람'), `누구 ${i}: 가운데가 이상해요`);
      const names = (await p.locator('.wh-tree button').allInnerTexts()).map((x) => x.trim()); const at = names.indexOf(WHO_PEOPLE[w.person].name);
      if (i < 4) await shot(p, `b-${n}-${i}`);
      if (i < wrong) { missed.push(l[0]); for (const k of [1, 2]) { await p.locator('.wh-tree button').nth((at + k) % 5).click(); await p.waitForTimeout(700); } }
      else await p.locator('.wh-tree button').nth(at).click();
      await p.locator('.result .ct-big').waitFor(); await p.waitForTimeout(250);
      ok(await p.locator('.wh-duo button').count() === (w.pair ? 2 : 0) && !(await wide()) && (await p.locator('.ct-big').innerText()).includes(w.ko), `누구 ${i}: 결과가 이상해요 (${l[2]})`);
      if (i < 3) await shot(p, `b-${n}-${i}r`);
      ok(await bottom('.result') <= 568, `누구 ${i}: 결과가 SE 밖 (${await bottom('.result')})`);
      await p.waitForTimeout(350);
      const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click();
      await until(async () => !(await p.locator('.result .ct-big').count()));
    }
  };
  await round(10, 2);
  await p.getByText('10개 중 8개 맞혔어요').waitFor(); await p.waitForTimeout(500);
  ok(await p.locator('.wh-pairs .miss, .wh-out .miss').count() === new Set(missed.map((id) => whoWord(id).person)).size && !(await wide()), '누구 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  const words = await api('/words'); ok(new Set(missed).size === words.filter((w) => w.key.startsWith('who:')).length, '놓친 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.wh-tree button').count()) === 5);
  const n2 = await p.locator('.dr-dots i').count(); await round(n2, 0);
  ok(missed.every((id) => WHO_LINES.some((l) => l[0] === id && seen.has(l[2]))), '놓친 말이 다시 안 나와요');
  await p.goto(BASE + '/shelf/num?go=1'); await p.waitForTimeout(1200); ok(!(await wide()), '섞어서 한 판이 넘쳐요');
  await ctx.close();
}

// ---------- C 튕긴 말 알려 주기 ----------
async function tell() {
  const { ctx, p, wide, bottom } = await open('tell', { level: 1 });
  // 연습장: 뜻을 고르는 연습은 소리를, 대답을 고르는 연습은 뜻을
  for (const [path, name] of [['/fast?go=1', '이렇게 들려요'], ['/clerk?go=1', '이렇게 들려요'], ['/casual?go=1', '이렇게 들려요'], ['/aizuchi?go=1', '이런 뜻이에요'], ['/bye?go=1', '이런 뜻이에요'], ['/ending?go=1', '이렇게 들려요']]) {
    await p.goto(BASE + path); await p.waitForTimeout(900);
    const start = p.getByRole('button', { name: /시작/ }); if (!(await p.locator('.dr-opt').count()) && await start.count()) await start.first().click();
    await until(async () => (await p.locator('.dr-opt').count()) === 5); await p.waitForTimeout(500);
    let hit = false;
    for (let k = 0; k < 8 && !hit; k++) { // 문제는 날마다 달라서 누른 보기가 연달아 정답일 수도 있어요
      await p.locator('.dr-opt').nth(k % 5).click(); await p.waitForTimeout(500);
      if (await p.locator('.opt.told').count()) {
        hit = true;
        ok((await p.locator('.fb').innerText()).includes(name), `${path}: 튕김 한 줄이 이상해요`);
        ok(!(await wide()) && await bottom('.dr-opt') <= 568, `${path}: 바뀐 보기가 SE 밖 (${await bottom('.dr-opt')})`); await shot(p, 'c-' + path.replace(/\W/g, ''));
        await p.locator('.opt.told').click(); await p.waitForTimeout(300); ok(await p.locator('.opt.told').count() === 1, `${path}: 바뀐 보기를 또 눌렀더니 넘어가요`);
      } else { const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click(); await until(async () => (await p.locator('.dr-opt').count()) === 5 && !(await p.locator('.result').count())); await p.waitForTimeout(500); }
    }
    ok(hit, `${path}: 튕긴 말을 안 알려 줘요`);
  }
  // 끄기
  await p.goto(BASE + '/me'); await p.waitForTimeout(700); await p.getByText('대화 방식').first().click(); await p.waitForTimeout(400);
  const sw = p.getByRole('switch', { name: /튕긴 말 알려 주기/ }).or(p.locator('label,button', { hasText: '튕긴 말 알려 주기' })).first(); await sw.scrollIntoViewIfNeeded(); await shot(p, 'c-me'); await sw.click(); await p.waitForTimeout(300);
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).settings.tellMiss)) === false, '내 정보에서 안 꺼져요');
  const t = talkById('plane'); await p.goto(BASE + '/talk/plane?mode=both'); await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(500);
  const shown = await optTexts(p, '.opt.mint'); const rights = [t.steps[0].line.mean, ...t.steps[0].alts.map((a) => a.mean)];
  await p.locator('.opt.mint').nth(shown.findIndex((x) => !rights.includes(x))).click(); await p.waitForTimeout(500);
  ok(!(await p.locator('.opt.told').count()) && (await p.locator('.fb').innerText()).includes('튕겨 나갔어요'), '껐는데도 알려 줘요');
  await ctx.close();
}
async function intro() {
  const { ctx, p, wide } = await open('intro', { isNew: true });
  await p.goto(BASE + '/about'); await p.locator('.opt').first().waitFor(); await p.waitForTimeout(600);
  const shown = await optTexts(p); await p.locator('.opt').nth(shown.findIndex((x) => x !== '혼자 왔어?')).click(); await p.locator('.opt.told').waitFor(); await p.waitForTimeout(300);
  ok(!(await wide()), '소개가 넘쳐요'); await p.locator('.opt.told').scrollIntoViewIfNeeded(); await shot(p, 'c-intro');
  await p.locator('.opt').nth(shown.indexOf('혼자 왔어?')).click(); await until(async () => (await optTexts(p)).includes('하이, 히또리데스')); await p.waitForTimeout(400);
  await p.locator('.opt', { hasText: '야끼또리데스' }).click(); await p.locator('.opt.told').waitFor(); ok((await p.locator('.opt.told').innerText()).includes('닭꼬치예요'), '소개 대답이 뜻으로 안 바뀌어요');
  await ctx.close();
}

const PARTS = Object.fromEntries([...RECO.map((t, i) => [t.id, recoTalk(t, i)]), ['duo', duo], ['who', who], ['tell', tell], ['intro', intro]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(RECO.length === 5, `추천해 줄 때 대화가 ${RECO.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 42');
process.exit(fail.length ? 1 : 0);
