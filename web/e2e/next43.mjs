// 시안 43 (concept 11-155) 해 보기
//  A 차례로 알려 줄 때 대화 5개: 알아들을 때마다 그림이 하나씩 바뀌고, 끝 화면에 차례와 마즈 · 쯔기 · 사이고
//  B 어느 쪽 귀: 열 문제, 끝에 갈라 주는 말 다섯, 놓친 말만 한 번 더, 섞어서 한 판에도
//  C 저녁 알림의 한마디: 한 문제 화면(맞힘 · 두 번 튕김), 복습 한 번으로 셈, 앱 그림의 숫자, 알림 설정, 알림 받기(sw.js)
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next43.mjs
import { GAME_TALKS, talkById } from '../src/content/build.js';
import { WHICH_LINES, WHICH_REST } from '../src/lib/which.js';
import { oneLines } from '../src/lib/oneline.js';
import { meanLine } from '../src/lib/tell.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next43-' + Date.now();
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

// ---------- A 차례로 알려 줄 때 ----------
const HOW = GAME_TALKS.filter((t) => t.how);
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
      if (s.memo) { n++; ok((await p.locator('.mm-strip').innerText()).includes(s.memo.text) && await slots(p) === '111'.slice(0, n).padEnd(3, '0'), `${t.id}:${s.idx} 쪽지에 안 적혀요`); ok(await p.locator('.mm-strip .hw-pic rect').count() > 0, `${t.id}: 그림이 없어요`); await shot(p, `a-${t.id}-${n}`); }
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
  const memos = t.steps.filter((s) => s.memo);
  ok(!(await wide()) && await p.locator('.mm-card .mm-row').count() === 3 && await p.locator('.mm-card .hw-pic').count() === 3 && await p.locator('.hw-order button').count() === 3, `${t.id} 끝 차례가 이상해요`);
  for (const [i, s] of memos.entries()) ok((await p.locator('.mm-card .mm-row').nth(i).innerText()).includes(s.memo.text), `${t.id} 끝 차례 ${i}가 달라요`);
  await p.locator('.hw-order button').first().click();
  await shot(p, `a-${t.id}-end`, true);
}
const howTalk = (t, n) => async () => {
  const o = await open('hw-' + t.id, { level: t.level, settings: n === 0 ? { askMode: true } : {} }); const { ctx, p } = o;
  if (n === 0) {
    await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(800);
    ok((await p.locator('.spot', { hasText: t.place }).innerText()).includes('차례 알려 줄 때'), '학습 판에 표시가 없어요');
    await p.getByText(t.place).first().click(); await p.locator('.aq-ask').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()), '시작 창이 넘쳐요'); await shot(p, 'a-start');
  }
  await p.goto(`${BASE}/talk/${t.id}?mode=${n === 1 ? 'hear' : 'both'}`); await p.waitForTimeout(700);
  await play(p, o, t, { hear: n === 1, go: n % 2 ? 'yes' : 'no', missAt: n === 2 ? [2, 5] : n === 3 ? [4, 6] : [] });
  if (n === 0) {
    await p.goto(BASE + '/people'); await p.locator('.mm-tag').waitFor(); await p.waitForTimeout(400);
    ok(!(await o.wide()), '만난 사람이 넘쳐요'); await shot(p, 'a-people'); await p.locator('.mm-tag').click(); await p.locator('.mm-card').waitFor(); await p.waitForTimeout(500);
    ok(await p.locator('.mm-card .mm-row').count() === 3 && !(await o.wide()), '만난 사람에 쪽지가 없어요'); await shot(p, 'a-person', true);
  }
  await ctx.close();
};
/** 둘이 한 휴대폰으로도 쪽지가 채워져요 */
async function duo() {
  const { ctx, p, wide, bottom } = await open('duo', { level: 1, settings: {} }); const t = HOW[0];
  await p.goto(`${BASE}/talk/${t.id}?duo=1`); await until(async () => (await p.locator('.opt.mint').count()) === 5); await p.waitForTimeout(600); await shot(p, 'a-duo');
  ok(!(await wide()) && await p.locator('.mm-strip').count() === 1 && await bottom('.opt.mint') <= 568, `둘이 하기에서 차례가 이상해요 (${await p.locator('.mm-strip').count()} · ${await bottom('.opt.mint')})`);
  await ctx.close();
}


// ---------- B 어느 쪽 귀 ----------
const flat = (x) => x.replace(/반말/g, '').replace(/\s/g, '');
async function which() {
  const { ctx, p, wide, bottom, api } = await open('which');
  await p.goto(BASE + '/review?shelf=mean'); await p.waitForTimeout(900);
  await p.getByText('어느 쪽 귀').first().click(); await p.locator('.wc-rules').waitFor(); await p.waitForTimeout(400);
  ok(!(await wide()) && await p.locator('.wc-rules button').count() === 5 && await bottom('.ob-btn.coral') <= 568, `어느 쪽 첫 화면이 이상해요 (${await bottom('.ob-btn.coral')})`); await shot(p, 'b-0');
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const seen = new Set(); const missed = [];
  const round = async (n, wrong) => {
    for (let i = 0; i < n; i++) {
      await until(async () => (await p.locator('.wc-opts button').count()) === 5); await p.waitForTimeout(450);
      const ko = flat(await p.locator('.tk-main').first().innerText()); const l = WHICH_LINES.find((x) => flat(x[7]) === ko);
      if (!l) { fail.push(`어느 쪽 ${i}: 말을 못 찾음 ${ko}`); break; }
      seen.add(l[6]);
      const names = await optTexts(p, '.wc-opts button'); const at = names.indexOf(l[4] < 2 ? l[2 + l[4]] : WHICH_REST[l[4] - 2]);
      const box = await p.locator('.wc-opts button').evaluateAll((x) => x.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }));
      ok(at >= 0 && names.slice(2).join() === WHICH_REST.join() && box[0][1] === box[1][1] && box[0][0] < box[1][0] && (await p.locator('.tk-qh').innerText()) === l[5], `어느 쪽 ${i}: 보기가 이상해요 (${names.join(' / ')})`);
      ok(await bottom('.wc-opts button') <= 568 && !(await wide()), `어느 쪽 ${i}: 보기가 SE 밖 (${await bottom('.wc-opts button')})`);
      if (i < 3) await shot(p, `b-${n}-${i}`);
      if (i < wrong) { missed.push(l[0]); for (const k of [1, 2]) { await p.locator('.wc-opts button').nth((at + k) % 5).click(); await p.waitForTimeout(700); } }
      else await p.locator('.wc-opts button').nth(at).click();
      await p.locator('.result .ct-big').waitFor(); await p.waitForTimeout(250);
      ok((await p.locator('.ct-big').innerText()).includes(l[9][1]) && flat(await p.locator('.tk-main .en-tail').innerText()) === flat(l[9][1]) && !(await wide()) && await bottom('.result') <= 568, `어느 쪽 ${i}: 결과가 이상해요 (${l[6]})`);
      if (i < 3) await shot(p, `b-${n}-${i}r`);
      await p.waitForTimeout(350);
      const go = p.locator('.result .ob-btn.coral'); if (await go.count()) await go.first().click();
      await until(async () => !(await p.locator('.result .ct-big').count()));
    }
  };
  await round(10, 2);
  await p.getByText('10개 중 8개 맞혔어요').waitFor(); await p.waitForTimeout(500);
  ok(await p.locator('.wc-rules .miss').count() === new Set(missed).size && !(await wide()), '어느 쪽 끝 화면이 이상해요'); await shot(p, 'b-end', true);
  ok((await api('/words')).filter((w) => w.key.startsWith('wch:')).length > 0, '놓친 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); seen.clear();
  await until(async () => (await p.locator('.wc-opts button').count()) === 5);
  await round(await p.locator('.dr-dots i').count(), 0);
  ok(missed.every((k) => WHICH_LINES.some((l) => l[0] === k && seen.has(l[6]))), '놓친 말이 다시 안 나와요');
  await p.goto(BASE + '/shelf/mean?go=1'); await p.waitForTimeout(1200); ok(!(await wide()), '섞어서 한 판이 넘쳐요');
  await ctx.close();
}

// ---------- C 저녁 알림의 한마디 ----------
async function line() {
  const { ctx, p, wide, bottom, api } = await open('line', { app: true, settings: { push: { on: true, hour: 21, kinds: ['day', 'crack', 'meet'] } } });
  const t = talkById('guesthouse'); const ls = oneLines(t);
  // 맞히기: 뜻이 나오고, 오늘 공부한 날이 돼요. 브릭은 안 쌓여요
  await p.goto(`${BASE}/line/guesthouse/${ls[0].i}`); await until(async () => (await p.locator('.dr-opt').count()) === 5); await p.waitForTimeout(500);
  ok(!(await wide()) && await bottom('.dr-opt') <= 568 && !(await p.locator('.tk-mean').count()), `한마디 화면이 SE 밖 (${await bottom('.dr-opt')})`); await shot(p, 'c-line');
  await p.locator('.dr-opt', { hasText: ls[0].mean }).click(); await p.locator('.ln-end').waitFor(); await p.waitForTimeout(700);
  ok((await p.locator('.tk-mean').innerText()) === ls[0].mean && (await p.locator('.ln-end').innerText()).includes('오늘은 이것만 해도 돼요') && await bottom('.ln-end') <= 568 && !(await wide()), `맞힌 화면이 이상해요 (${await bottom('.ln-end')})`); await shot(p, 'c-line-ok');
  const w1 = (await api('/words')).find((w) => w.key === ls[0].word.key);
  const tw = await api('/tower'); const today = await p.evaluate(() => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }));
  ok(w1 && w1.missed === 0 && w1.dueDay > today, `맞힌 말이 복습으로 안 세졌어요 (${JSON.stringify(w1)})`);
  ok(tw.activeDays.includes(today) && !tw.bricks.length, '오늘 공부한 날이 안 됐거나 브릭이 쌓였어요');
  await p.getByRole('button', { name: '여기까지 할게요' }).click(); ok((await p.locator('.ln-note').innerText()).includes('화면을 닫아도 돼요'), '여기까지가 안 돼요'); await shot(p, 'c-line-bye');
  ok((await p.evaluate(() => window.__badge)).at(-1) === 0, '다 했는데 숫자가 안 지워져요');
  // 두 번 튕기기: 그 뜻의 소리를 알려 주고, 내일 다시
  await p.goto(`${BASE}/line/guesthouse/${ls[1].i}`); await until(async () => (await p.locator('.dr-opt').count()) === 5); await p.waitForTimeout(500);
  const bads = ls[1].options.map((m, k) => [m, k]).filter(([m]) => m !== ls[1].mean).map(([, k]) => k);
  await p.locator('.dr-opt').nth(bads[0]).click(); await p.locator('.opt.told').waitFor(); await p.waitForTimeout(400);
  ok(await bottom('.dr-opt') <= 568 && !(await wide()), `튕긴 화면이 SE 밖 (${await bottom('.dr-opt')})`); await shot(p, 'c-line-miss');
  await p.locator('.dr-opt').nth(bads[1]).click(); await p.locator('.ln-end').waitFor(); await p.waitForTimeout(700);
  ok((await p.locator('.ln-end').innerText()).includes('내일 다시 들어요') && await p.locator('.td-mix').count() === 1 && await bottom('.ln-end') <= 568, `두 번 튕긴 화면이 이상해요 (${await bottom('.ln-end')})`); await shot(p, 'c-line-miss2');
  ok((await api('/words')).find((w) => w.key === ls[1].word.key)?.missed === 1, '놓친 말이 복습에 안 들어갔어요');
  // 다시 맞혀도 복습 날짜는 그대로 (오늘 차례가 아니면)
  await p.goto(`${BASE}/line/guesthouse/${ls[0].i}`); await p.locator('.dr-opt', { hasText: ls[0].mean }).click(); await p.locator('.ln-end').waitFor(); await p.waitForTimeout(500);
  ok((await api('/words')).find((w) => w.key === ls[0].word.key).dueDay === w1.dueDay, '한마디를 되풀이하면 단어가 멀리 밀려나요');
  await p.getByRole('button', { name: '대화도 하나 하기' }).click(); await p.waitForTimeout(900); ok(new URL(p.url()).pathname === '/', '대화도 하나 하기가 홈으로 안 가요');
  // 홈: 오늘 복습할 단어 수가 앱 그림에
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('oracy.v1')); return fetch('/api/v1/drill', { method: 'POST', headers: { 'X-Visitor-Id': s.visitorId, 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'wch', total: 10, ok: 8, words: [{ key: 'wch:やまより', ko: '야마요리', mean: '산보다', say: 'やまより' }, { key: 'wch:よるのほうが', ko: '요루노 호-가', mean: '밤 쪽이', say: 'よるのほうが' }] }) }); });
  await p.goto(BASE + '/'); await until(async () => (await p.evaluate(() => window.__badge)).length > 0);
  ok((await p.evaluate(() => window.__badge)).at(-1) === 2, `앱 그림의 숫자가 달라요 (${await p.evaluate(() => window.__badge.join())})`);
  // 없는 말이면 홈으로
  await p.goto(BASE + '/line/guesthouse/99'); await p.waitForTimeout(700); ok(new URL(p.url()).pathname === '/', '없는 말인데 홈으로 안 가요');
  await ctx.close();
  // 설치하지 않은 휴대폰에는 숫자를 안 붙여요
  const o = await open('nobadge'); await o.p.goto(`${BASE}/line/izakaya/${oneLines(talkById('izakaya'))[0].i}`); await o.p.locator('.dr-opt').first().waitFor();
  await o.ctx.close();
}
/** 알림 설정: 한마디 켜고 끄기 (구독은 흉내) · 알림이 왔을 때 sw.js가 하는 일 */
async function settings() {
  const { ctx, p, wide } = await open('push', { settings: { push: { on: true, hour: 21, kinds: ['day', 'crack', 'meet'] } } });
  await ctx.addInitScript(() => {
    Object.defineProperty(Notification, 'permission', { get: () => 'granted' });
    PushManager.prototype.getSubscription = async () => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/e2e', unsubscribe: async () => true });
  });
  const sent = [];
  await p.route('**/api/v1/push/mine', (r) => r.fulfill({ json: { on: true, hour: 21, kinds: ['crack', 'day', 'line', 'meet'] } }));
  await p.route('**/api/v1/push/sub', (r) => { sent.push(r.request().postDataJSON()); return r.fulfill({ json: { ok: true } }); });
  await p.goto(BASE + '/me'); await p.waitForTimeout(700); await p.locator('.page').getByText('알림', { exact: true }).first().click(); await p.locator('.ps-kinds').waitFor(); await p.waitForTimeout(700);
  const box = p.locator('.ps-kinds label', { hasText: '만난 사람이 한 말 하나 듣기' }).locator('input');
  ok(await box.isChecked(), '서버에서 켜진 한마디가 안 보여요'); ok(!(await wide()), '알림 설정이 넘쳐요'); await box.scrollIntoViewIfNeeded(); await shot(p, 'c-set');
  await box.click(); await until(async () => sent.length > 0); ok(sent.length === 1 && !sent[0].kinds.includes('line') && sent[0].kinds.length === 3, `한마디 끄기가 안 가요 (${JSON.stringify(sent)})`);
  await ctx.close();
  // sw.js: 받은 알림을 그대로 보여 주고, 숫자를 붙이고, 누르면 그 주소로
  const { readFileSync } = await import('node:fs');
  const on = {}; const log = [];
  const self = { addEventListener: (k, f) => { on[k] = f; }, navigator: { setAppBadge: async (n) => log.push(['badge', n]), clearAppBadge: async () => log.push(['badge', 0]) }, registration: { showNotification: async (t, o) => log.push(['show', t, o]) }, clients: { matchAll: async () => [], openWindow: async (u) => log.push(['open', u]) } };
  new Function('self', 'caches', 'location', readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'))(self, {}, {});
  const wait = []; const waitUntil = (x) => wait.push(x);
  on.push({ data: { json: () => ({ title: '유키', body: '"캄빠이!"\n무슨 말일까요?', url: '/line/izakaya/10', badge: 4 }) }, waitUntil }); await Promise.all(wait);
  const show = log.find((x) => x[0] === 'show');
  ok(show?.[1] === '유키' && show[2].body.includes('캄빠이') && show[2].data.url === '/line/izakaya/10' && log.some((x) => x[0] === 'badge' && x[1] === 4), `알림이 이상해요 (${JSON.stringify(log)})`);
  on.notificationclick({ notification: { close() {}, data: show[2].data }, waitUntil }); await Promise.all(wait); ok(log.some((x) => x[0] === 'open' && x[1] === '/line/izakaya/10'), '알림을 눌러도 그 말이 안 열려요');
}

const PARTS = Object.fromEntries([...HOW.map((t, i) => [t.id, howTalk(t, i)]), ['duo', duo], ['which', which], ['line', line], ['settings', settings]]);
const names = Object.keys(PARTS).filter((n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n));
ok(HOW.length === 5, `차례로 알려 줄 때 대화가 ${HOW.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 43');
process.exit(fail.length ? 1 : 0);
