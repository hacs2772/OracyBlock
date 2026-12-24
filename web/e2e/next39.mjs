// 시안 39 (concept 11-150) 해 보기
//  A 내가 궁금한 걸 물어보는 대화 5개: 궁금한 것 넷을 아무 차례로 → 질문 고르기 → 대답 뜻 → 또 물어보기, 끝 화면 · 만난 사람 "내가 알아낸 것", 나갔다 이어서
//  B 못 들은 데만 되묻기: 열 문제, 놓친 말만 한 번 더, 섞어서 한 판에도
//  C 학습 판 = 동네 한 장: 건물 여섯, 끝낸 만큼 지어짐, 안 목록 차례, 뒤로 가기, 얘깃거리로 · 모든 장소, PC
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next39.mjs
import { GAME_TALKS, talkById, talksAtLevel } from '../src/content/build.js';
import { ABK_LINES, ABK_Q } from '../src/lib/askback.js';
import { townOf } from '../src/lib/town.js';
import { boardOf } from '../src/lib/place.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next39-' + Date.now();
const today = new Date().toLocaleDateString('sv-SE');
const day = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('sv-SE');
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();

/** seed: 처음 한 번만 넣는 상태 (null이면 아무것도 없는 새 휴대폰). 저장소를 지운 다음에는 다시 넣지 않아요 */
async function open(name, settings = {}, extra = {}, { fresh = false, app = false } = {}) {
  const VIS = `${RUN}-${name}`;
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
  await ctx.addInitScript(([v, set, ex, isNew, isApp]) => {
    if (isApp) { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (q.includes('standalone') ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q)); }
    if (isNew || sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, levelCheckOffer: false, level: 1, settings: { autoNext: false, preWords: 0, askMode: false, ...set }, ...ex }));
  }, [VIS, settings, extra, fresh, app]);
  // WIDE=1: 글자가 조금 넓은 휴대폰 글꼴 흉내 (GitHub 글꼴에서 한 줄이 두 줄이 되어 넘친 적이 있어요)
  if (process.env.WIDE) await ctx.addInitScript(() => { const add = () => { const e = document.createElement('style'); e.textContent = 'body * { letter-spacing: 0.045em !important; }'; document.head.append(e); }; if (document.head) add(); else addEventListener('DOMContentLoaded', add); });
  ctx.setDefaultTimeout(8000);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fail.push(`${name} 오류: ${e.message}`));
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')));
  const api = (path, method = 'GET', body) => p.evaluate(([u, m, d]) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); return fetch('/api/v1' + u, { method: m, headers: { 'X-Visitor-Id': s.visitorId, ...(s.token ? { Authorization: 'Bearer ' + s.token } : {}), 'Content-Type': 'application/json' }, body: d ? JSON.stringify(d) : undefined }).then((r) => r.json()); }, [path, method, body]);
  /** 대화 하나 끝낸 것으로 (탑 한 층) */
  const play = async (talkId) => {
    const t = talkById(talkId);
    const { id } = await api('/plays', 'POST', { talkId, level: t.level, mode: 'both' });
    await api(`/plays/${id}/finish`, 'POST', { bricks: JSON.stringify([...t.steps.map(() => ({ t: 'mint' })), { t: 'yellow' }]), bounces: 0, crooked: false, hints: 0, speakN: 0, writeN: 0, chooseN: 1, okN: 1, nearN: 0, rescueN: 0, fixes: [], words: [], turns: [] });
  };
  return { ctx, p, wide, bottom, api, saved, play, VIS };
}
const text = (p, sel) => p.locator(sel).first().innerText().catch(() => '');
const until = async (f, ms = 9000) => { const end = Date.now() + ms; for (;;) { const v = await f().catch(() => null); if (v || Date.now() > end) return v; await new Promise((r) => setTimeout(r, 200)); } };

const SHOT = process.env.SHOT;
const shot = async (p, name) => { if (SHOT) await p.screenshot({ path: `${SHOT}/${name}.png` }); };



// ---------- A 물어보는 대화 ----------
const ASKS = GAME_TALKS.filter((t) => t.asks);
/** 카드 k를 골라 질문 → 뜻까지. slip: 질문을 한 번 틀려 봐요 */
async function askOne(p, bottom, t, k, slip) {
  const q = t.steps[2 * k]; const a = t.steps[2 * k + 1];
  const card = p.locator('button.aq-card', { hasText: t.asks[k].name });
  ok(await bottom('.aq-card') <= 568, `${t.id}: 궁금한 것 카드가 SE 밖 (${await bottom('.aq-card')})`);
  await card.click(); await p.waitForTimeout(700);
  let shown = (await p.locator('.opt').allInnerTexts()).map((x) => x.trim().split('\n')[0]);
  const good = q.options[0].natural.ko;
  ok(shown.length === 5 && shown.includes(good), `${t.id}:${k} 질문 보기가 이상해요 (${shown.join(' / ')})`);
  ok(await bottom('.opts > *') <= 568, `${t.id}:${k} 질문 다섯째 보기가 SE 밖 (${await bottom('.opts > *')})`);
  if (SHOT) await shot(p, `a-${t.id}-${k}q`);
  if (slip) {
    await p.locator('.opt').nth(shown.findIndex((x) => x !== good)).click(); await p.waitForTimeout(900);
    ok(await p.locator('.opt').count() >= 4, `${t.id}: 질문을 틀렸는데 보기가 사라졌어요`);
  }
  shown = (await p.locator('.opt').allInnerTexts()).map((x) => x.trim().split('\n')[0]);
  await p.locator('.opt').nth(shown.indexOf(good)).click();
  const hear = p.getByRole('button', { name: '말 듣기' }); await hear.waitFor(); await p.waitForTimeout(500);
  ok(await bottom('.result .ob-btn.coral') <= 568, `${t.id}:${k} 말 듣기 버튼이 SE 밖`);
  await hear.click(); await until(() => p.locator('.opt.mint').count()); await p.waitForTimeout(700);
  shown = (await p.locator('.opt.mint').allInnerTexts()).map((x) => x.trim());
  const right = [a.line.mean, ...(a.alts || []).map((x) => x.mean)].find((x) => shown.includes(x));
  ok(shown.length === 5 && right, `${t.id}:${k} 뜻 보기가 이상해요 (${shown.join(' / ')})`);
  ok(await bottom('.opts > *') <= 568, `${t.id}:${k} 뜻 다섯째 보기가 SE 밖 (${await bottom('.opts > *')})`);
  if (SHOT) await shot(p, `a-${t.id}-${k}m`);
  await p.locator('.opt.mint').nth(shown.indexOf(right)).click(); await p.waitForTimeout(700);
  if (SHOT) await shot(p, `a-${t.id}-${k}r`);
}
async function asksTalk(t, n) {
  const { ctx, p, wide, bottom } = await open('ask-' + t.id, { askMode: n === 0 });
  if (n === 0) {
    // 시작 창: 방식 카드 대신 버튼 하나, 둘이서 줄 없음
    await p.goto(BASE + '/learn?in=' + boardOf(t.id)); await p.locator('.tn-row', { hasText: t.place }).click();
    const go = p.getByRole('button', { name: '물어보러 가기' });
    await go.waitFor(); ok(!(await p.locator('.msk-both, .du-row').count()), '물어보는 대화 시작 창에 방식 고르기 · 둘이서가 보여요');
    if (SHOT) await shot(p, 'a-start');
    await go.click();
  } else await p.goto(`${BASE}/talk/${t.id}`);
  await p.locator('.aq-cards').waitFor(); await p.waitForTimeout(500);
  ok(await p.locator('button.aq-card').count() === 4, `${t.id}: 궁금한 것이 넷이 아니에요`);
  if (SHOT) await shot(p, `a-${t.id}-pick`);
  const order = [[2, 0, 3, 1], [3, 1, 0, 2], [1, 3, 2, 0], [0, 2, 1, 3], [3, 2, 1, 0]][n % 5];
  for (let i = 0; i < 4; i++) {
    await askOne(p, bottom, t, order[i], n === 0 && i === 1);
    const nx = p.locator('.result .ob-btn.coral').first(); await nx.waitFor();
    const label = (await nx.innerText()).trim();
    ok(i === 3 ? label !== '또 물어보기' : label === '또 물어보기', `${t.id}: ${i + 1}번째 뒤 버튼이 "${label}"`);
    await p.waitForTimeout(500); ok(await bottom('.result .ob-btn.coral') <= 568, `${t.id}: 다음 버튼이 SE 밖`);
    await nx.click(); await p.waitForTimeout(700);
    if (i < 3) {
      ok(await p.locator('.aq-card.got').count() === i + 1, `${t.id}: 알아낸 카드가 ${i + 1}개가 아니에요`);
      ok((await p.locator('.aq-cards').innerText()).includes(t.asks[order[i]].fact), `${t.id}: 알아낸 것이 카드에 안 보여요`);
    }
    if (n === 1 && i === 1) { // 나갔다 와도 물어본 건 그대로
      await p.goto(BASE + '/'); await p.waitForTimeout(500); await p.goto(`${BASE}/talk/${t.id}`); await p.waitForTimeout(900);
      const cont = p.getByRole('button', { name: /이어서/ }); if (await cont.count()) await cont.first().click();
      await p.locator('.aq-cards').waitFor(); await p.waitForTimeout(400);
      ok(await p.locator('.aq-card.got').count() === 2, `${t.id}: 이어서 하는데 물어본 게 ${await p.locator('.aq-card.got').count()}개`);
    }
    ok(!(await wide()), `${t.id}: 가로로 넘쳐요`);
  }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(900);
  const facts = await p.locator('.aq-facts').innerText();
  ok(t.asks.every((x) => facts.includes(x.fact)), `${t.id}: 알아낸 것이 다 안 보여요 (${facts})`);
  ok(!(await wide()), `${t.id} 끝: 가로로 넘쳐요`);
  if (SHOT) await p.screenshot({ path: `${SHOT}/a-${t.id}-end.png`, fullPage: true });
  if (n === 0) {
    await p.goto(BASE + '/people'); await p.waitForTimeout(1000);
    await p.locator('.pp-row, .mt-row').first().click(); await p.locator('.aq-facts').waitFor();
    if (SHOT) await p.screenshot({ path: `${SHOT}/a-people.png`, fullPage: true });
    await p.goto(BASE + '/log/' + t.id); await p.waitForTimeout(900); ok(!(await wide()), '다시 보기가 넘쳐요');
    if (SHOT) await shot(p, 'a-log');
  }
  await ctx.close();
}
/** 질문을 두 번 튕기면 답을 보여 주고 넘어가고, 고치기에서 다시 끼워요 */
async function askFix() {
  const { ctx, p, bottom } = await open('askfix');
  const t = ASKS[1];
  await p.goto(`${BASE}/talk/${t.id}`); await p.locator('button.aq-card').first().click(); await p.waitForTimeout(700);
  const good = t.steps[0].options[0].natural.ko;
  for (let i = 0; i < 2; i++) {
    const shown = (await p.locator('.opt').allInnerTexts()).map((x) => x.trim().split('\n')[0]);
    const off = await p.locator('.opt').evaluateAll((l) => l.map((o) => o.disabled || o.className.includes('gone') || o.className.includes('used')));
    await p.locator('.opt').nth(shown.findIndex((x, j) => x !== good && !off[j] && j >= i)).click(); await p.waitForTimeout(1100);
  }
  if (SHOT) await shot(p, 'a-skip');
  ok((await p.locator('body').innerText()).includes(good), '두 번 튕겼는데 답을 안 보여 줘요');
  await p.locator('.result .ob-btn.coral').first().click(); await until(() => p.locator('.opt.mint').count());
  const a = t.steps[1]; const rest = async () => {
    await p.waitForTimeout(700);
    const shown = (await p.locator('.opt.mint').allInnerTexts()).map((x) => x.trim());
    await p.locator('.opt.mint').nth(shown.indexOf([a.line.mean, ...(a.alts || []).map((x) => x.mean)].find((x) => shown.includes(x)))).click();
    await p.waitForTimeout(700); await p.locator('.result .ob-btn.coral').first().click(); await p.waitForTimeout(700);
  };
  await rest();
  for (const k of [1, 2, 3]) { await askOne(p, bottom, t, k); await p.locator('.result .ob-btn.coral').first().click(); await p.waitForTimeout(700); }
  await p.getByRole('heading', { name: '대화 하나 완성!' }).waitFor(); await p.waitForTimeout(700);
  await p.goto(BASE + '/fix?talk=' + t.id); await p.waitForTimeout(1200);
  ok((await text(p, 'h2')).includes('물어보려면'), `고치기에 물어보는 말이 안 나와요 (${await text(p, 'h2')})`);
  if (SHOT) await shot(p, 'a-fix');
  const shown = (await p.locator('.opt').allInnerTexts()).map((x) => x.trim());
  await p.locator('.opt').nth(shown.indexOf(good)).click(); await p.waitForTimeout(600);
  ok((await p.locator('.result').innerText()).includes('끼웠어요'), '고치기에서 질문이 안 끼워져요');
  await ctx.close();
}

// ---------- B 못 들은 데만 되묻기 ----------
async function askBack() {
  const { ctx, p, wide, bottom, api } = await open('abk');
  await p.goto(BASE + '/review?shelf=reply'); await p.waitForTimeout(900);
  await p.getByText('못 들은 데만 되묻기').first().click(); await p.locator('.ak-list').waitFor();
  ok(!(await wide()), '되묻기 첫 화면이 넘쳐요'); if (SHOT) await shot(p, 'b-0');
  await p.getByRole('button', { name: '한 판 시작' }).click();
  const byKo = (ko) => ABK_LINES.find((l) => ko.replace(/\s/g, '').startsWith(l.ko[0].replace(/\s/g, '')) && ko.replace(/\s/g, '').endsWith(l.ko[1].replace(/\s/g, '')));
  let missed = 0;
  const round = async (n, wrong) => {
    for (let i = 0; i < n; i++) {
      await p.locator('.opt').first().waitFor(); await p.waitForTimeout(600);
      const l = byKo((await p.locator('.tk-main', { has: p.locator('.ak-noi') }).first().innerText()).trim());
      if (!l) { fail.push(`되묻기 ${i}: 말을 못 찾음`); break; }
      const shown = (await p.locator('.opt').allInnerTexts()).map((x) => x.trim().split('\n')[0]);
      const good = ABK_Q[l.kind][1];
      ok(shown.length === 5 && new Set(shown).size === 5 && shown.includes(good), `되묻기 ${i}: 보기가 이상해요 (${shown.join(' / ')})`);
      ok(await bottom('.opt') <= 568, `되묻기 ${i}: 다섯째 보기가 SE 밖 (${await bottom('.opt')})`);
      if (SHOT && i < 2) await shot(p, `b-${n}-${i}q`);
      if (wrong.includes(i)) { await p.locator('.opt').nth(shown.findIndex((x) => x !== good)).click(); await p.waitForTimeout(500); missed++; }
      const again = p.locator('.opt', { hasText: good }); if (await again.count()) await again.first().click();
      await p.locator('.ak-word').waitFor(); await p.waitForTimeout(500);
      const r = await p.locator('body').innerText();
      ok(r.includes(l.hid.ko) && r.includes(l.mean) && await p.locator('.ak-mark').count(), `되묻기 ${i}: 결과에 묻힌 말이 안 보여요`);
      ok(!(await wide()), `되묻기 ${i}: 넘쳐요`);
      if (SHOT && i < 2) await shot(p, `b-${n}-${i}r`);
      await p.locator('.ob-btn.coral').last().click(); await p.waitForTimeout(400);
    }
  };
  await round(10, [1, 4]);
  await p.locator('.ak-score').waitFor(); await p.waitForTimeout(600);
  ok((await p.locator('body').innerText()).includes('10개 중 8개 콕 집어 물었어요'), '되묻기 끝 제목이 달라요');
  ok(await p.locator('.ak-score button').count() === 5, '되묻기 끝 표가 다섯 줄이 아니에요');
  ok(await p.locator('.ak-score .slow').count() >= 1, '느린 되묻는 말이 표시 안 돼요');
  if (SHOT) await p.screenshot({ path: `${SHOT}/b-end.png`, fullPage: true });
  const w = await until(async () => { const x = await api('/words'); return JSON.stringify(x).includes('abk:') && x; });
  ok(w, '놓친 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 한 번 더' }).click(); await round(2, []);
  await p.locator('.ak-score').waitFor(); ok((await p.locator('body').innerText()).includes('2개 중 2개'), '놓친 말만 한 판이 두 문제가 아니에요');
  // 섞어서 한 판에도 나와요
  await p.goto(BASE + '/shelf/reply'); await p.waitForTimeout(1200); ok(await p.locator('.opt, [class*=opts] button').count() > 0, '대답 칸 섞어서 한 판이 안 열려요');
  await ctx.close();
}

// ---------- C 동네 ----------
async function townBoard() {
  const { ctx, p, wide, play, saved } = await open('town', { askMode: true });
  await p.goto(BASE + '/learn'); await p.locator('.tn-map').waitFor(); await p.waitForTimeout(900);
  const lv1 = talksAtLevel(1).filter((t) => !t.ride);
  ok(await p.locator('.tn-lot').count() === 6, '건물이 여섯이 아니에요');
  ok(await p.locator('.tn-lot em').count() === 1, '"다음" 깃발이 하나가 아니에요');
  ok(!(await wide()), '동네가 가로로 넘쳐요');
  ok(await p.locator('.tn-map .art-ok').count() === 0, '아무것도 안 했는데 건물이 서 있어요');
  if (SHOT) await p.screenshot({ path: `${SHOT}/c-0.png`, fullPage: true });
  const food = lv1.filter((t) => boardOf(t.id) === 'food');
  for (const t of food.slice(0, 4)) await play(t.id);
  for (const t of lv1.filter((x) => boardOf(x.id) === 'stay')) await play(t.id);
  await p.goto(BASE + '/learn'); await until(async () => (await text(p, '.tn-food small')).startsWith('4/'));
  ok((await text(p, '.tn-food small')) === `4/${food.length}`, `먹는 곳 수가 달라요 (${await text(p, '.tn-food small')})`);
  ok(await p.locator('.tn-food .art-ok').count() > 0 && await p.locator('.tn-food .art-todo').count() > 0, '네 곳 끝낸 건물이 짓다 만 모습이 아니에요');
  ok(/^완성/.test(await text(p, '.tn-stay small')) && await p.locator('.tn-stay .art-todo').count() === 0, '다 끝낸 숙소가 완성이 아니에요');
  if (SHOT) await p.screenshot({ path: `${SHOT}/c-1.png`, fullPage: true });
  await p.locator('.tn-food').click(); await p.locator('.tn-in').waitFor(); await p.waitForTimeout(500);
  const rows = await p.locator('.tn-row').allInnerTexts();
  ok(rows.length === food.length, `안 목록이 ${rows.length}줄`);
  ok(rows.slice(-4).every((x) => /올바른 탑|완성/.test(x)) && rows.slice(0, -4).every((x) => !/올바른 탑|완성/.test(x)), '끝낸 곳이 아래에 모여 있지 않아요');
  ok((await text(p, '.tn-ht')).includes('4곳 끝냈어요'), '건물 안 머리줄이 달라요'); ok(!(await wide()), '건물 안이 넘쳐요');
  if (SHOT) await p.screenshot({ path: `${SHOT}/c-in.png`, fullPage: true });
  await p.goBack(); await p.locator('.tn-map').waitFor();
  await p.locator('.tn-ride').click(); await p.locator('.tn-in .icon-btn').click(); await p.locator('.tn-map').waitFor();
  await p.getByRole('button', { name: '모든 장소 한 번에 보기' }).click(); await p.locator('.spot').first().waitFor();
  ok(await p.locator('.spot').count() === lv1.filter((t) => !(t.day > 1)).length || await p.locator('.spot').count() > 60, '모든 장소가 다 안 보여요');
  await p.goBack(); await p.locator('.tn-map').waitFor();
  await p.locator('.lr-by .seg', { hasText: '얘깃거리로' }).click(); await p.locator('.lr-topics').waitFor(); ok(!(await p.locator('.tn-map').count()), '얘깃거리로인데 동네가 보여요');
  await p.locator('.lr-by .seg', { hasText: '장소로' }).click();
  // 레벨을 바꾸면 그 레벨의 동네
  await p.getByRole('button', { name: 'Lv 변경' }).click(); await p.locator('.lv-row').nth(4).click(); await p.waitForTimeout(500);
  const want = townOf(talksAtLevel(4).filter((t) => !t.ride && !(t.day > 1)), []);
  ok((await text(p, '.tn-food small')) === `0/${want.find((x) => x.key === 'food').total}`, `Lv4 동네 수가 달라요 (${await text(p, '.tn-food small')})`);
  ok((await saved()).level === 4, '레벨이 안 바뀌었어요');
  await ctx.close();
}
/** PC: 왼쪽 동네 · 안 목록, 오른쪽 큰 판 그대로 */
async function townPc() {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript((v) => localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, seenHelp: { learn: true }, levelCheckOffer: false, level: 1, settings: { askMode: false } })), RUN + '-pc');
  const p = await ctx.newPage(); p.on('pageerror', (e) => fail.push('pc 오류: ' + e.message)); p.setDefaultTimeout(8000);
  await p.goto(BASE + '/learn'); await p.locator('.tn-map').waitFor(); await p.waitForTimeout(700);
  ok(await p.locator('.pcb-spot').count() === 1, 'PC 오른쪽 큰 판이 없어요'); if (SHOT) await shot(p, 'c-pc');
  await p.locator('.tn-sights').click(); await p.locator('.tn-row').nth(2).click(); await p.waitForTimeout(400);
  const name = await text(p, '.tn-row.picked b'); ok(name && (await text(p, '.pcb-place')) === name, `PC에서 고른 곳(${name})이 오른쪽에 안 나와요`);
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), 'PC가 넘쳐요'); if (SHOT) await shot(p, 'c-pc-in');
  await ctx.close();
}

const PARTS = { ...Object.fromEntries(ASKS.map((t, n) => ['ask-' + t.id, () => asksTalk(t, n)])), askfix: askFix, abk: askBack, town: townBoard, pc: townPc };
const names = Object.keys(PARTS).filter((k) => !process.env.ONLY || k.includes(process.env.ONLY));
ok(ASKS.length === 5, `물어보는 대화가 ${ASKS.length}개`);
await Promise.all([0, 1, 2].map(async (lane) => { for (let i = lane; i < names.length; i += 3) { try { await PARTS[names[i]](); } catch (e) { fail.push(`${names[i]}: ${String(e.message || e).slice(0, 260)}`); } } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 시안 39');
process.exit(fail.length ? 1 : 0);
