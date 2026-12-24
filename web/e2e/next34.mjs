// 시안 34 (concept 11-145) 해 보기
//  A 둘이 한 휴대폰으로: 시작 창에서 이름 적고 시작 → 색 띠로 누구 차례인지 → 틀리면 옆 사람이 구해 줌 → 건네기 → 두 색 작품 · 나눈 띠 · 내가 놓친 단어만 복습, 이어 하기
//  B 또 만났네요 대화 5개: 첫 만남 사흘 뒤 홈에 열림 · 시작 창 "지난번에" · 만난 사람 한 줄, SE에서 끝까지
//  C 말끝 귀: 보기는 같은 단어에 끝만 다름, 맞힌 뒤 끝소리만 색 브릭 · 다른 끝소리 넷, 놓친 끝소리만 한 판
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next34.mjs
import { talkById } from '../src/content/build.js';
import { endRound, endWords } from '../src/lib/ending.js';
import { SAID } from '../src/content/said.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next34-' + Date.now();
const today = new Date().toLocaleDateString('sv-SE');
const ago = (n) => new Date(Date.now() - n * 864e5).toLocaleDateString('sv-SE');
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();

async function open(name, settings = {}, extra = {}) {
  const VIS = `${RUN}-${name}`;
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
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
const text = (p, sel) => p.locator(sel).first().innerText().catch(() => '');

// ---------- A 둘이 한 휴대폰으로 ----------
async function duo() {
  const { ctx, p, wide, bottom, api, saved } = await open('duo', { askMode: true, autoNext: true });
  await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1300);
  await p.locator('.spot', { hasText: '공원 벤치' }).first().click(); await p.waitForTimeout(700);
  await p.getByRole('button', { name: /둘이 번갈아/ }).click(); await p.waitForTimeout(200);
  await p.locator('#du-name').fill('민지');
  ok(!(await wide()), '시작 창이 320 폭을 넘쳐요');
  await p.getByRole('button', { name: '둘이 시작' }).click(); await p.waitForTimeout(1300);
  ok(p.url().includes('/talk/park') && p.url().includes('duo=1'), '둘이 하기로 안 갔어요 ' + p.url());
  ok((await saved()).duoName === '민지', '이름을 기억하지 않아요');
  const talk = talkById('park');
  const done = () => p.getByRole('heading', { name: '둘이 완성!' }).count();
  let turn = 0; let q = 0; let last = -1; const missed = [];
  for (let g = 0; g < 60 && !(await done()); g++) {
    if (await p.locator('.opts .opt.mint').count()) {
      const shown = (await p.locator('.opt.mint').allInnerTexts()).map((t) => t.trim());
      const st = talk.steps.find((s) => s.idx > last && s.type === 'them' && [s.line.mean, ...(s.alts || []).map((a) => a.mean)].some((m) => shown.includes(m)));
      const mean = [st.line.mean, ...(st.alts || []).map((a) => a.mean)].find((m) => shown.includes(m));
      last = st.idx; // 틀린 보기에 같은 대화의 앞 질문이 섞여요
      const band = await text(p, '.du-band');
      ok(band.includes(turn ? '민지 차례' : '내 차례'), `${q}번째 문제 띠가 이상해요: ${band}`);
      ok(shown.length === 5, `${q}번째 문제 보기가 ${shown.length}개`);
      await p.waitForTimeout(700);
      ok((await bottom('.opts > *')) <= 568, `둘이 하기 ${q}번째 문제: 다섯째 보기가 SE 화면 밖 (${await bottom('.opts > *')})`);
      const wrongs = shown.filter((m) => m !== mean);
      if (q === 1 || q === 2) { // 민지가 틀리고 내가 구해 줌 · 내가 틀리고 민지가 구해 줌
        await p.locator('.opt.mint').nth(shown.indexOf(wrongs[0])).click(); await p.waitForTimeout(500);
        const b2 = await text(p, '.du-band');
        ok(b2.includes(turn ? '내가 구해 줄 차례' : '민지가 구해 줄 차례'), `구해 줄 차례 띠가 이상해요: ${b2}`);
        ok((await bottom('.opts > *')) <= 568, '구해 줄 차례: 다섯째 보기가 SE 화면 밖');
        if (!turn) missed.push(st);
        await p.locator('.opt.mint').nth(shown.indexOf(mean)).click(); await p.waitForTimeout(400);
        ok((await text(p, '.result h3')).includes(turn ? '내가 구해 줬어요' : '민지가 구해 줬어요'), '구해 준 사람이 결과에 안 보여요');
      } else {
        await p.locator('.opt.mint').nth(shown.indexOf(mean)).click(); await p.waitForTimeout(400);
        ok((await text(p, '.result h3')).includes(turn ? '민지가 끼웠어요' : '내가 끼웠어요'), '끼운 사람이 결과에 안 보여요');
      }
      turn = 1 - turn; q++;
      continue;
    }
    const hand = p.locator('.result .ob-btn.coral');
    if (await hand.count()) {
      const t = (await hand.innerText()).trim();
      ok(t === (turn ? '민지에게 건네기' : '나에게 건네기'), `건네기 버튼이 이상해요: ${t}`);
      await p.waitForTimeout(1700);
      ok((await bottom('.result .ob-btn.coral')) <= 568, `건네기 버튼이 SE 화면 밖 (${await bottom('.result .ob-btn.coral')})`);
      if (q === 1) { // 나갔다 와도 둘이 하던 그대로
        await hand.click(); await p.waitForTimeout(1700);
        await p.reload(); await p.waitForTimeout(1300);
        await p.getByRole('button', { name: '이어서 하기' }).click(); await p.waitForTimeout(900);
        continue;
      }
      await hand.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(500);
      continue;
    }
    await p.waitForTimeout(300);
  }
  ok(await done(), '둘이 하기: 끝까지 못 갔어요');
  await p.waitForTimeout(1500);
  const end = await text(p, '.du-end');
  const n = talk.steps.filter((s) => s.type === 'them').length;
  const bar = end.match(/나 (\d+)[\s\S]*민지 (\d+)/);
  ok(bar && Number(bar[1]) + Number(bar[2]) === q && q <= n, `나눈 띠가 이상해요: ${end}`);
  ok(end.includes('서로 두 번 구해 줬어요'), `구해 준 수가 이상해요: ${end}`);
  const fills = await p.evaluate(() => [...new Set([...document.querySelectorAll('.tk-art .art-ok .art-body, .tk-art .art-auto .art-body')].map((e) => e.getAttribute('fill')))].join());
  ok(fills.includes('--coral') && fills.includes('--sky'), `작품에 두 색이 없어요: ${fills}`);
  ok(!(await wide()), '끝 화면이 320 폭을 넘쳐요');
  const words = await api('/words');
  const bad = (words || []).filter((w) => w.missed > 0).map((w) => w.key).sort();
  const want = missed.flatMap((s) => [s.keys, ...(s.alts || []).map((a) => a.keys)]).flat().map((w) => w.key);
  ok(bad.length > 0 && bad.every((k) => want.includes(k)), `내가 놓친 것만 복습에 들어가야 해요: ${bad}`);
  ok((await api('/progress')).finishedToday === 1, '오늘 브릭으로 안 쳐요');
  await p.getByRole('button', { name: '둘이 계속' }).click(); await p.waitForTimeout(1300);
  ok(p.url().includes('duo=1') && !p.url().includes('/talk/park?') && (await text(p, '.du-band')).includes('내 차례'), '다른 대화를 둘이 이어서 안 해요');
  await ctx.close();
}

// ---------- B 또 만났네요 ----------
const MEET = ['mtpark', 'mtkissa', 'mttako', 'mthair', 'mtlaundry'];
async function meetTalk(id) {
  const { ctx, p, wide, bottom } = await open(id);
  const talk = talkById(id);
  await p.goto(`${BASE}/talk/${id}?mode=both`); await p.waitForTimeout(1300);
  let last = -1;
  const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
  for (let g = 0; g < 80 && !(await done()); g++) {
    const them = await p.locator('.opt.mint').count();
    if (them || await p.locator('.opt-row').count()) {
      const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
      const st = talk.steps.find((s) => s.idx > last && s.type === (them ? 'them' : 'me') && (them ? [s.line.mean, ...(s.alts || []).map((a) => a.mean)] : s.options.map((o) => o.natural.ko)).some((x) => shown.includes(x)));
      if (!st) { fail.push(`${id}: 차례를 못 찾음 (${shown.join(' / ')})`); break; }
      last = st.idx;
      ok(shown.length === 5, `${id}:${st.idx} 보기가 ${shown.length}개`);
      await p.waitForTimeout(650);
      const bt = await bottom('.opts > *');
      ok(bt <= 568, `${id}:${st.idx} 다섯째 보기가 SE 화면 밖 (${bt})`);
      const right = (them ? [st.line.mean, ...(st.alts || []).map((a) => a.mean)] : st.options.map((o) => o.natural.ko)).find((x) => shown.includes(x));
      await p.locator('.opt').nth(shown.indexOf(right)).click(); await p.waitForTimeout(600);
      continue;
    }
    const n = p.locator('.result .ob-btn.coral');
    if (await n.count()) { await n.first().click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(450); continue; }
    await p.waitForTimeout(250);
  }
  ok(await done(), `${id}: 끝까지 못 갔어요`);
  ok(!(await wide()), `${id}: 320 폭을 넘쳐요`);
  await ctx.close();
}
/** 첫 만남을 끝낸 날을 바꿔 가며 홈 · 만난 사람 · 시작 창 · 학습 판을 봐요 */
async function meetHome() {
  for (const [days, open3] of [[2, false], [3, true]]) {
    const { ctx, p, wide } = await open('meet' + days, { askMode: true });
    await p.route('**/api/v1/progress', async (r) => {
      const res = await r.fetch(); const j = await res.json();
      await r.fulfill({ response: res, json: { ...j, plays: [{ talkId: 'park', day: ago(days), crooked: false, mode: 'hear' }], finishedTotal: 1 } });
    });
    await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1300);
    ok((await p.locator('.spot', { hasText: '공원 벤치, 두 번째' }).count()) === (open3 ? 1 : 0), `학습 판: 첫 만남 ${days}일 뒤 두 번째 만남이 ${open3 ? '안 보여요' : '벌써 보여요'}`);
    await p.goto(BASE + '/'); await p.waitForTimeout(1500);
    ok((await p.locator('.mt2-row').count()) === (open3 ? 1 : 0), `홈: 첫 만남 ${days}일 뒤 "나를 알아봐요" 줄이 이상해요`);
    if (open3) {
      ok(!(await wide()), '홈이 320 폭을 넘쳐요');
      await p.goto(BASE + '/people'); await p.waitForTimeout(1300);
      ok((await p.locator('body').innerText()).includes('할아버지'), '만난 사람에 할아버지가 없어요');
      await p.goto(BASE + '/'); await p.waitForTimeout(1500);
      const row = p.locator('.mt2-row');
      await ((await row.locator('button').count()) ? row.locator('button').first() : row).click(); await p.waitForTimeout(700);
      const sh = await p.locator('.msk').innerText();
      ok(sh.includes('두 번째 만남') && sh.includes(SAID.park) && sh.includes('히사시부리'), `시작 창에 지난번 얘기 · 단어가 없어요: ${sh.slice(0, 120)}`);
      ok(!sh.includes('어제'), '시작 창에 "어제"가 나와요');
    }
    await ctx.close();
  }
}

// ---------- C 말끝 귀 ----------
async function ending() {
  const { ctx, p, wide, bottom, api, saved } = await open('end');
  await p.goto(BASE + '/review?shelf=mean'); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: /말끝 귀/ }).first().click(); await p.waitForTimeout(1200);
  ok(p.url().includes('/ending'), '연습장에서 말끝 귀로 안 갔어요');
  ok((await p.locator('.en-list button').count()) === 5, '끝소리 다섯이 안 보여요');
  ok((await bottom('.by-page > .ob-btn')) <= 568, '시작 버튼이 SE 화면 밖');
  await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(600);
  const qs = endRound(today, 0);
  const opt = (t) => p.locator(`.opt[data-k="${t}"]`);
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const body = await p.locator('.dr-page').innerText();
    ok(body.includes(q.ko) && !(await p.locator('.en-tail').count()), `${i + 1}번: 한글 발음이 없거나 끝소리가 먼저 칠해졌어요`);
    ok((await p.locator('.opt').count()) === 5, `${i + 1}번: 보기가 다섯이 아니에요`);
    ok((await bottom('.opt')) <= 568, `${i + 1}번: 다섯째 보기가 SE 화면 밖`);
    if (i === 0) { const w = q.options.filter((o) => o !== q.answer); await opt(w[0]).click(); await p.waitForTimeout(400); await opt(w[1]).click(); } else await opt(q.answer).click();
    await p.waitForTimeout(450);
    ok((await text(p, '.en-word')).includes(q.tail) && (await text(p, '.en-word .en-ko b')) === q.tail, `${i + 1}번: 끝소리 브릭이 달라요`);
    ok((await p.locator('.en-others button').count()) === 4, `${i + 1}번: 다른 끝소리가 넷이 아니에요`);
    ok((await bottom('.result .ob-btn.coral')) <= 568, `${i + 1}번: 다음 버튼이 SE 화면 밖 (${await bottom('.result .ob-btn.coral')})`);
    ok(!(await wide()), `${i + 1}번: 320 폭을 넘쳐요`);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(300);
  }
  await p.waitForTimeout(900);
  ok(await p.getByRole('heading', { name: '10개 중 9개 알아들었어요' }).count(), '끝 화면 점수가 이상해요');
  ok((await p.locator('.en-kind').count()) === 1, '놓친 끝소리가 하나가 아니에요');
  const s = await saved();
  ok(s.endEar?.[qs[0].kind]?.join() === '1,2' && s.lastDrill?.end?.ok === 9, `끝소리 기록이 이상해요: ${JSON.stringify(s.endEar)}`);
  ok(((await api('/words')) || []).some((w) => w.key === endWords([qs[0]])[0].key), '놓친 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 끝소리만' }).click(); await p.waitForTimeout(700);
  const next = endRound(today, 1, [qs[0].kind]);
  ok((await text(p, '.dr-page')).includes(next[0].ko), '놓친 끝소리만 한 판이 안 열려요');
  await ctx.close();
}

// 따로따로인 것끼리 넷씩 동시에
const jobs = [duo, ending, meetHome, ...MEET.map((id) => () => meetTalk(id))];
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { fail.push(String(e.message).split('\n')[0]); } } }));
await b.close();
console.log(fail.length ? '✗ ' + fail.join('\n✗ ') : '시안 34: 둘이 한 휴대폰으로 · 또 만났네요 · 말끝 귀 문제 없음');
if (fail.length) process.exit(1);
