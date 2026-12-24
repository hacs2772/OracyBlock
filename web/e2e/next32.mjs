// 시안 32 (concept 11-143) 해 보기
//  A 만난 사람: 홈 "다시 만날 사람" 아래 · 내 탑 기록 카드 → 목록(같은 사람은 한 줄, 오늘 다시 만날 사람 먼저) → 한 사람(말 셋 · 다시 만나기 · 대화 다시 보기), 시작 창 "지난번에"
//  B 같이 가자고 할 때 대화 5개: 가겠다 · 거절 두 갈래를 SE에서 끝까지, 두 대답이 늘 함께 보이고 상대가 다르게 받아 줘요
//  C 긴 말 잡기: 글자 없이 듣고 단어 둘 고르기, 하나만 맞으면 남은 토막만 다시, 다 고르면 글자 · 뜻, 끝 화면과 서버 기록 · 복습 단어
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next32.mjs
import { talkById } from '../src/content/build.js';
import { longRound } from '../src/lib/longline.js';
import { SAID } from '../src/content/said.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next32-' + Date.now();
const today = new Date().toLocaleDateString('sv-SE');
const ago = (n) => new Date(new Date(today + 'T00:00:00Z').getTime() - n * 864e5).toISOString().slice(0, 10);
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();

async function open(name, settings = {}) {
  const VIS = `${RUN}-${name}`;
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
  await ctx.addInitScript(([v, set]) => {
    if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, levelCheckOffer: false, level: 1, settings: { autoNext: false, preWords: 0, askMode: false, ...set } }));
    window.__spk = [];
    if (window.speechSynthesis) {
      const o = window.speechSynthesis.speak.bind(window.speechSynthesis);
      window.speechSynthesis.speak = (u) => { window.__spk.push(u.text); o(u); };
    }
  }, [VIS, settings]);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fail.push(`${name} 오류: ${e.message}`));
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
  const api = (path) => p.evaluate(([u, v]) => fetch('/api/v1' + u, { headers: { 'X-Visitor-Id': v } }).then((r) => r.json()), [path, VIS]);
  return { ctx, p, wide, bottom, api };
}

// ---------- B 같이 가자고 할 때 ----------
const GO = ['goasa', 'gophoto', 'gonijikai', 'goshuden', 'gomatsuri'];
async function playGo(id, side) {
  const { ctx, p, wide, bottom } = await open(`${id}-${side}`);
  const talk = talkById(id);
  const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
  await p.goto(`${BASE}/talk/${id}?mode=reply`); await p.waitForTimeout(1300);
  let branch = false, last = -1;
  for (let g = 0; g < 50 && !(await done()); g++) {
    if (await p.locator('.opt-row').count()) {
      const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
      const me = talk.steps.find((s) => s.idx > last && s.type === 'me' && (!s.when || s.when === side) && s.options.some((o) => shown.includes(o.natural.ko)));
      if (!me) { fail.push(`${id} ${side}: 내 차례를 못 찾음 (${shown.join(' / ')})`); break; }
      last = me.idx;
      const gate = me.options.some((o) => o.go);
      if (gate) ok(me.options.every((o) => shown.includes(o.natural.ko)), `${id}: 가겠다 · 거절 대답이 같이 안 보여요`);
      ok(shown.length === 5, `${id}:${me.idx} 대답 보기가 ${shown.length}개`);
      await p.waitForTimeout(650);
      const bt = await bottom('.opts > *');
      ok(bt <= 568, `${id}:${me.idx} 다섯째 대답이 SE 화면 밖 (${bt})`);
      const o = (gate && me.options.find((x) => x.go === side)) || me.options.find((x) => shown.includes(x.natural.ko));
      await p.locator('.opt').nth(shown.indexOf(o.natural.ko)).click(); await p.waitForTimeout(1900);
      if (gate) {
        branch = true;
        await p.getByRole('button', { name: /반응 듣기/ }).click(); await p.waitForTimeout(900);
        ok((await p.locator('body').innerText()).includes(o.react.ko), `${id} ${side}: 상대가 받아 주는 말 "${o.react.ko}"가 안 보여요`);
      }
      for (let k = 0; k < 2; k++) { const n = p.locator('.result .ob-btn.coral'); if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); } }
      continue;
    }
    await p.waitForTimeout(300);
  }
  ok(await done(), `${id} ${side}: 끝까지 못 갔어요`);
  ok(branch, `${id} ${side}: 같이 가자는 차례가 없어요`);
  ok(!(await wide()), `${id} ${side}: 320 폭을 넘쳐요`);
  await ctx.close();
}

// ---------- A 만난 사람 ----------
async function people() {
  const { ctx, p, wide } = await open('people', { askMode: true });
  const mk = (talkId, day) => ({ talkId, day, level: 1, crooked: false, bounces: 0, bricks: JSON.stringify([...talkById(talkId).steps, 0].map(() => ({ t: 'mint', s: 0, k: 0, m: '' }))) });
  const plays = [mk('laundry', today), mk('archaru1', ago(1)), mk('guesthouse', ago(2)), mk('izakaya2', ago(12)), mk('izakaya', ago(20))];
  let fake = false;
  await p.route('**/api/v1/progress', async (route) => {
    const r = await route.fetch();
    if (!fake) return route.fulfill({ response: r });
    return route.fulfill({ response: r, json: { ...(await r.json()), plays, finishedTotal: plays.length } });
  });
  await p.goto(BASE + '/people'); await p.waitForTimeout(1200);
  ok(await p.getByText('그 사람이 여기 남아요').count(), '아무도 안 만났을 때 안내가 없어요');
  fake = true;
  await p.goto(BASE + '/'); await p.waitForTimeout(1800);
  ok(await p.locator('.hm-met').count(), '홈 "오늘 더"에 만난 사람 줄이 없어요');
  await p.locator('.hm-met').click(); await p.waitForTimeout(1200);
  ok(p.url().includes('/people'), '홈에서 만난 사람으로 안 갔어요');
  const rows = await p.locator('.pp-row').allInnerTexts();
  ok(rows.length === 4, `만난 사람이 ${rows.length}줄이에요 (같은 사람은 한 줄이라 4)`);
  ok((await p.locator('.pp-sum').innerText()).includes('4명'), '머리줄 사람 수가 달라요');
  const chips = await p.locator('.pp-row').evaluateAll((a) => a.map((r) => !!r.querySelector('.chip')));
  ok(chips[0] && !chips[chips.length - 1] && chips.every((c, i) => !i || !c || chips[i - 1]), '오늘 다시 만날 사람이 맨 앞이 아니에요');
  ok(rows.some((r) => r.includes('치히로') && r.includes('사흘 이야기') && r.includes('오늘')), '사흘 이야기 사람 줄이 이상해요');
  ok(rows.some((r) => r.includes(SAID.guesthouse)), '들려준 얘기 한 줄이 안 보여요');
  ok(!(await wide()), '만난 사람 목록이 320 폭을 넘쳐요');
  await p.locator('.pp-row', { hasText: '유키' }).click(); await p.waitForTimeout(700);
  ok(await p.getByRole('heading', { name: SAID.guesthouse }).count(), '한 사람 화면에 들려준 얘기가 없어요');
  ok((await p.locator('.pp-line').count()) === 3, '그 사람이 한 말이 셋이 아니에요');
  await p.evaluate(() => { window.__spk = []; });
  await p.locator('.pp-line').first().click(); await p.waitForTimeout(500);
  ok((await p.evaluate(() => window.__spk.length)) > 0, '한 말을 눌러도 소리가 안 나요');
  ok(!(await wide()), '한 사람 화면이 320 폭을 넘쳐요');
  await p.getByRole('button', { name: '다시 만나기' }).click(); await p.waitForTimeout(700);
  const sheet = p.getByRole('dialog', { name: '어떻게 할까요?' });
  ok((await sheet.locator('.msk-last').innerText().catch(() => '')).includes(SAID.guesthouse), '시작 창에 "지난번에"가 없어요');
  ok((await sheet.innerText()).includes('2번째 만남'), '시작 창에 몇 번째 만남인지 없어요');
  ok(!(await wide()), '시작 창이 320 폭을 넘쳐요');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.getByRole('link', { name: '대화 전체 다시 보기' }).click(); await p.waitForTimeout(1000);
  ok(p.url().includes('/log/guesthouse'), '대화 다시 보기로 안 갔어요');
  await p.goBack(); await p.waitForTimeout(700);
  await p.getByRole('button', { name: '뒤로' }).click(); await p.waitForTimeout(700);
  ok((await p.locator('.pp-row').count()) === 4, '뒤로 누르면 목록이 아니에요');
  await p.locator('.pp-row', { hasText: '타나카' }).click(); await p.waitForTimeout(600);
  ok((await p.locator('.seg').count()) === 2, '같은 사람과 두 번 한 이야기를 고르는 줄이 없어요');
  await p.goto(BASE + '/people?who=archaru1'); await p.waitForTimeout(1200);
  ok(await p.getByRole('button', { name: '둘째 날 만나기' }).count(), '사흘 이야기는 둘째 날로 이어져야 해요');
  await p.goto(BASE + '/tower?tab=rec'); await p.waitForTimeout(1500);
  ok((await p.locator('.tw-pp').innerText().catch(() => '')).includes('4명'), '내 탑 기록에 만난 사람 카드가 없어요');
  ok(!(await wide()), '내 탑 기록이 320 폭을 넘쳐요');
  await p.locator('.tw-pp').click(); await p.waitForTimeout(700);
  ok(p.url().includes('/people'), '기록 카드에서 만난 사람으로 안 갔어요');
  // 처음 만나는 사람에게는 "지난번에"가 없어요
  await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1300);
  ok((await p.locator('.spot .lr-arc', { hasText: '같이 가요' }).count()) === 2, 'Lv1 학습 판 "같이 가요" 표시가 2개가 아니에요');
  await ctx.close();
}

// ---------- C 긴 말 잡기 ----------
async function longGame() {
  const { ctx, p, wide, bottom, api } = await open('long');
  await p.goto(BASE + '/review?shelf=sound'); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: /긴 말 잡기/ }).first().click(); await p.waitForTimeout(1500);
  ok(p.url().includes('/long'), '연습장에서 긴 말 잡기로 안 갔어요');
  const qs = longRound(today, 0, { level: 1 });
  const btn = (k) => p.locator(`.ll-w[data-k="${k}"]`);
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const body = await p.locator('.ll-page').innerText();
    ok(!body.includes(q.ko) && !body.includes(q.mean), `${i + 1}번: 고르기 전에 글자나 뜻이 보여요`);
    ok((await p.locator('.ll-w').count()) === 5, `${i + 1}번: 단어 브릭이 다섯이 아니에요`);
    ok((await bottom('.ll-w')) <= 568, `${i + 1}번: 단어 브릭이 SE 화면 밖`);
    const [a, c] = q.answer.map((w) => w.kana);
    const bad = q.options.filter((w) => ![a, c].includes(w.kana)).map((w) => w.kana);
    await p.waitForTimeout(300);
    if (i === 0) { // 하나만 맞음 → 남은 단어가 나오는 토막 → 맞힘
      await btn(a).click(); await btn(bad[0]).click(); await p.waitForTimeout(300);
      ok(await p.getByRole('heading', { name: '하나 건졌어요. 하나 더!' }).count(), '하나만 맞았을 때 말이 없어요');
      ok(!(await p.locator('.ll-page').innerText()).includes(q.mean), '하나만 맞았는데 뜻이 보여요');
      await p.waitForTimeout(700);
      await btn(c).click();
    } else if (i === 1) { // 두 번 다 놓침
      await btn(bad[0]).click(); await btn(bad[1]).click(); await p.waitForTimeout(600);
      await btn(bad[2]).click(); await btn(a).click();
    } else { await btn(a).click(); await btn(c).click(); }
    await p.waitForTimeout(450);
    const after = await p.locator('.ll-page').innerText();
    ok(after.includes(q.mean) && (await p.locator('.ll-ko mark').count()) === 2, `${i + 1}번: 고른 다음 뜻과 노란 단어 둘이 안 보여요`);
    ok(!(await wide()), `${i + 1}번: 320 폭을 넘쳐요`);
    const nx = p.locator('.ob-btn.coral.wide');
    ok((await bottom('.ob-btn.coral.wide')) <= 568, `${i + 1}번: 다음 버튼이 SE 화면 밖 (${await bottom('.ob-btn.coral.wide')})`);
    await nx.click(); await p.waitForTimeout(300);
  }
  await p.waitForTimeout(900);
  ok(await p.getByRole('heading', { name: '긴 말 10개에서 단어 17개를 건졌어요' }).count(), `끝 화면 점수가 이상해요 (${(await p.locator('h3').first().innerText().catch(() => ''))})`);
  ok(await p.locator('.ll-best').count(), '가장 긴 말이 없어요');
  ok(!(await wide()), '끝 화면이 320 폭을 넘쳐요');
  const words = await api('/words');
  ok((words || []).filter((w) => w.key.startsWith('lng:')).length === new Set([qs[0].answer[1], ...qs[1].answer].map((w) => w.kana)).size, '놓친 단어가 복습에 안 들어갔어요');
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).lastDrill?.lng))?.ok === 17, '지난번 점수를 기억하지 않아요');
  await p.getByRole('button', { name: '놓친 말 넣어 한 판 더' }).click(); await p.waitForTimeout(800);
  const q2 = longRound(today, 1, { level: 1, prefer: [qs[0].ja, qs[1].ja] })[0];
  ok(await p.locator(`.ll-w[data-k="${q2.answer[0].kana}"]`).count(), '한 판 더에 놓친 말이 먼저 안 나와요');
  await ctx.close();
}

// 따로따로인 것끼리 넷씩 동시에
const jobs = [people, longGame, ...GO.flatMap((id) => [() => playGo(id, 'yes'), () => playGo(id, 'no')])];
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { fail.push(String(e.message).split('\n')[0]); } } }));
await b.close();
console.log(fail.length ? '✗ ' + fail.join('\n✗ ') : '시안 32: 만난 사람 · 같이 가자고 할 때 · 긴 말 잡기 문제 없음');
if (fail.length) process.exit(1);
