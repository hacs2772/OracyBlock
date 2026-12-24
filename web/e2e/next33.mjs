// 시안 33 (concept 11-144) 해 보기
//  A 하루 여행: 학습 탭 맨 위 → 도시 고르기 → 자리 골라 대화 하나 → 대화 끝 카드 · 거리에 작품 · 이어 하기 → 네 자리를 다 채우면 하루 그림 · 사진 · 다른 도시
//  B 부탁받을 때 대화 5개: 도와주기 · 못 한다 두 갈래를 SE에서 끝까지, 두 대답이 늘 함께 보이고 상대가 다르게 받아 줘요
//  C 속뜻 귀: 내 말 뜻은 처음부터 · 상대 말 뜻은 맞힌 다음, 글자 그대로와 속뜻 나란히, 놓친 신호는 복습
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next33.mjs
import { talkById } from '../src/content/build.js';
import { hntRound, hntWords } from '../src/lib/hint.js';
import { SAID } from '../src/content/said.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next33-' + Date.now();
const today = new Date().toLocaleDateString('sv-SE');
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();

async function open(name, settings = {}, extra = {}) {
  const VIS = `${RUN}-${name}`;
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 }, acceptDownloads: true });
  await ctx.addInitScript(([v, set, ex]) => {
    if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, levelCheckOffer: false, level: 1, settings: { autoNext: false, preWords: 0, askMode: false, ...set }, ...ex }));
  }, [VIS, settings, extra]);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fail.push(`${name} 오류: ${e.message}`));
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
  const api = (path) => p.evaluate(([u, v]) => fetch('/api/v1' + u, { headers: { 'X-Visitor-Id': v } }).then((r) => r.json()), [path, VIS]);
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')));
  return { ctx, p, wide, bottom, api, saved };
}
const finished = (p) => p.getByRole('heading', { name: '대화 하나 완성!' }).count();

/** 대답하기 판을 끝까지. side: 갈래에서 고를 쪽, gateCheck: 갈래 차례 확인 */
async function playReply(p, id, side, { bottom, onGate } = {}) {
  const talk = talkById(id);
  let last = -1;
  for (let g = 0; g < 50 && !(await finished(p)); g++) {
    if (await p.locator('.opt-row').count()) {
      const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
      const me = talk.steps.find((s) => s.idx > last && s.type === 'me' && (!s.when || s.when === side) && s.options.some((o) => shown.includes(o.natural.ko)));
      if (!me) { fail.push(`${id} ${side}: 내 차례를 못 찾음 (${shown.join(' / ')})`); return; }
      last = me.idx;
      const gate = me.options.some((o) => o.go);
      ok(shown.length === 5, `${id}:${me.idx} 대답 보기가 ${shown.length}개`);
      await p.waitForTimeout(650);
      if (bottom) { const bt = await bottom('.opts > *'); ok(bt <= 568, `${id}:${me.idx} 다섯째 대답이 SE 화면 밖 (${bt})`); }
      const o = (gate && me.options.find((x) => x.go === side)) || me.options.find((x) => shown.includes(x.natural.ko));
      await p.locator('.opt').nth(shown.indexOf(o.natural.ko)).click(); await p.waitForTimeout(1900);
      if (gate && onGate) await onGate(me, o, shown);
      for (let k = 0; k < 2; k++) { const n = p.locator('.result .ob-btn.coral'); if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); } }
      continue;
    }
    await p.waitForTimeout(300);
  }
  ok(await finished(p), `${id} ${side}: 끝까지 못 갔어요`);
}

// ---------- B 부탁받을 때 ----------
const FAVOR = ['fvseat', 'fvbag', 'fvshelf', 'fvroad', 'fvcar'];
async function favor(id, side) {
  const { ctx, p, wide, bottom } = await open(`${id}-${side}`);
  await p.goto(`${BASE}/talk/${id}?mode=reply`); await p.waitForTimeout(1300);
  let gate = false;
  await playReply(p, id, side, {
    bottom,
    onGate: async (me, o, shown) => {
      gate = true;
      ok(me.options.every((x) => shown.includes(x.natural.ko)), `${id}: 도와주기 · 못 한다 대답이 같이 안 보여요`);
      await p.getByRole('button', { name: /반응 듣기/ }).click(); await p.waitForTimeout(900);
      ok((await p.locator('body').innerText()).includes(o.react.ko), `${id} ${side}: 상대가 받아 주는 말 "${o.react.ko}"가 안 보여요`);
    },
  });
  ok(gate, `${id} ${side}: 부탁받는 차례가 없어요`);
  ok(!(await wide()), `${id} ${side}: 320 폭을 넘쳐요`);
  await ctx.close();
}

// ---------- A 하루 여행 ----------
async function dayTrip() {
  const { ctx, p, wide, bottom, saved } = await open('day');
  await p.goto(BASE + '/learn?in=all'); await p.locator('.spot').first().waitFor(); await p.waitForTimeout(900);
  ok((await p.locator('.spot .lr-arc', { hasText: '부탁' }).count()) === 3, 'Lv1 학습 판 "부탁" 표시가 3개가 아니에요');
  await p.locator('.dt-door:not(.rd-door)').click(); await p.waitForTimeout(1300);
  ok(p.url().endsWith('/day'), '학습 탭에서 하루 여행으로 안 갔어요');
  ok((await p.locator('.dt-cities button').count()) === 6, '도시가 여섯이 아니에요');
  const before = await p.locator('.dt-list').innerText();
  await p.getByRole('button', { name: '교토', exact: true }).click(); await p.waitForTimeout(200);
  ok((await p.locator('.dt-list').innerText()) !== before, '도시를 바꿔도 만날 사람이 그대로예요');
  ok((await p.locator('.dt-list li').count()) === 4, '만날 사람이 넷이 아니에요');
  ok((await bottom('.dt-page > .ob-btn')) <= 568, '시작 버튼이 SE 화면 밖');
  ok(!(await wide()), '도시 고르기가 320 폭을 넘쳐요');
  await p.getByRole('button', { name: '교토 하루 시작' }).click(); await p.waitForTimeout(500);
  const d = (await saved()).dayTrip;
  ok(d?.area === 'kansai' && d.ids.length === 4 && !d.done.length, '하루가 저장되지 않았어요');
  ok((await p.locator('.dt-sky.yet').count()) === 4, '시작하면 네 자리가 모두 흐려야 해요');
  await p.locator('button.dt-sky').nth(1).click(); await p.waitForTimeout(200);
  ok(await p.getByRole('button', { name: '낮으로 가기' }).count(), '거리에서 낮을 골라도 낮으로 안 가요');
  await p.getByRole('button', { name: '낮으로 가기' }).click(); await p.waitForTimeout(1300);
  ok(p.url().includes('/talk/' + d.ids[1]), '낮 대화로 안 갔어요');
  await p.goto(`${BASE}/talk/${d.ids[1]}?mode=reply`); await p.waitForTimeout(1300);
  if (await p.getByRole('button', { name: '처음부터' }).count()) await p.getByRole('button', { name: '처음부터' }).click();
  await playReply(p, d.ids[1], 'yes');
  await p.waitForTimeout(1200);
  ok((await p.locator('.dt-tk').innerText().catch(() => '')).includes('1/4'), '대화 끝에 하루 여행 카드가 없어요');
  ok(!(await wide()), '대화 끝 화면이 320 폭을 넘쳐요');
  await p.getByRole('button', { name: '아침으로 가기' }).click(); await p.waitForTimeout(1200);
  ok(p.url().endsWith('/day') && (await p.locator('.dt-sky:not(.yet)').count()) === 1, '끝낸 자리에 작품이 하나 서야 해요');
  ok((await p.locator('.dt-list').innerText()).includes(SAID[d.ids[1]]), '들려준 얘기가 안 보여요');
  await p.goto(BASE + '/learn'); await p.waitForTimeout(1000);
  ok((await p.locator('.dt-door:not(.rd-door)').innerText()).includes('1/4'), '학습 탭에 하던 하루가 안 보여요');
  // 나머지 셋은 채운 것으로 두고 마지막 하나를 끝내요
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('oracy.v1')); s.dayTrip.done = [0, 1, 2]; localStorage.setItem('oracy.v1', JSON.stringify(s)); });
  await p.goto(`${BASE}/talk/${d.ids[3]}?mode=reply`); await p.waitForTimeout(1300);
  await playReply(p, d.ids[3], 'yes');
  await p.waitForTimeout(1200);
  await p.getByRole('button', { name: '하루 그림 보기' }).click(); await p.waitForTimeout(1200);
  const post = await p.locator('.dt-post').innerText();
  ok(post.includes('교토에서 하루') && d.ids.every((id) => post.includes(SAID[id])), '하루 그림에 네 사람 얘기가 다 없어요');
  ok(!(await wide()), '하루 그림이 320 폭을 넘쳐요');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }).catch(() => null), p.getByRole('button', { name: '사진으로 저장' }).click()]);
  ok(dl?.suggestedFilename() === 'oracyblock-day-kansai.png', '사진으로 저장이 안 돼요');
  await p.getByRole('button', { name: '다른 도시 가기' }).click(); await p.waitForTimeout(400);
  ok((await p.getByRole('button', { name: /교토/ }).first().innerText()).includes('다녀옴'), '다녀온 도시 표시가 없어요');
  await ctx.close();
}
/** 여행 날짜를 넣은 사람은 가는 도시가 먼저 */
async function tripCity() {
  const soon = new Date(Date.now() + 10 * 864e5).toLocaleDateString('sv-SE');
  const { ctx, p } = await open('trip', {}, { trip: { date: soon, area: 'fukuoka' } });
  await p.goto(BASE + '/day'); await p.waitForTimeout(1300);
  ok(await p.getByRole('button', { name: '후쿠오카 하루 시작' }).count(), '여행 갈 도시가 먼저 골라져 있어야 해요');
  await ctx.close();
}

// ---------- C 속뜻 귀 ----------
async function hint() {
  const { ctx, p, wide, bottom, api, saved } = await open('hint');
  await p.goto(BASE + '/review?shelf=mean'); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: /속뜻 귀/ }).first().click(); await p.waitForTimeout(1200);
  ok(p.url().includes('/hint'), '연습장에서 속뜻 귀로 안 갔어요');
  await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(600);
  const qs = hntRound(today, 0);
  const opt = (t) => p.locator(`.opt[data-k="${t}"]`);
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const body = await p.locator('.dr-page').innerText();
    ok(body.includes(q.me.mean) && body.includes(q.ko), `${i + 1}번: 내 말 뜻이나 상대 말이 안 보여요`);
    ok(!body.includes('글자 그대로') && !body.includes(q.note), `${i + 1}번: 고르기 전에 뜻이 보여요`);
    ok((await p.locator('.opt').count()) === 5, `${i + 1}번: 보기가 다섯이 아니에요`);
    ok((await bottom('.opt')) <= 568, `${i + 1}번: 다섯째 보기가 SE 화면 밖 (${await bottom('.opt')})`);
    if (i === 0) { const w = q.options.filter((o) => o !== q.answer); await opt(w[0]).click(); await p.waitForTimeout(400); await opt(w[1]).click(); } else await opt(q.answer).click();
    await p.waitForTimeout(500);
    const two = await p.locator('.hn-two').innerText();
    ok(two.includes(q.mean) && two.includes(q.answer), `${i + 1}번: 글자 그대로와 속뜻이 나란히 안 보여요`);
    ok((await bottom('.result .ob-btn.coral')) <= 568, `${i + 1}번: 다음 버튼이 SE 화면 밖 (${await bottom('.result .ob-btn.coral')})`);
    ok(!(await wide()), `${i + 1}번: 320 폭을 넘쳐요`);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(300);
  }
  await p.waitForTimeout(900);
  ok(await p.getByRole('heading', { name: '10개 중 9개 알아들었어요' }).count(), '끝 화면 점수가 이상해요');
  ok((await p.locator('.hn-sign').count()) === 3, '자주 나오는 신호가 셋이 아니에요');
  const words = await api('/words');
  ok((words || []).some((w) => w.key === hntWords([qs[0]])[0].key), '놓친 신호가 복습에 안 들어갔어요');
  ok((await saved()).lastDrill?.hnt?.ok === 9, '지난번 점수를 기억하지 않아요');
  await ctx.close();
}

// 따로따로인 것끼리 넷씩 동시에
const jobs = [dayTrip, hint, tripCity, ...FAVOR.flatMap((id) => [() => favor(id, 'yes'), () => favor(id, 'no')])];
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { fail.push(String(e.message).split('\n')[0]); } } }));
await b.close();
console.log(fail.length ? '✗ ' + fail.join('\n✗ ') : '시안 33: 하루 여행 · 부탁받을 때 · 속뜻 귀 문제 없음');
if (fail.length) process.exit(1);
