// 시안 37 (concept 11-148) 해 보기
//  A 연습장 정리: 여섯 칸 · 놓침 표시 · 칸 목록 한 화면 · 칸마다 섞어서 한 판 (원래 연습 모양 그대로, 놓친 말 먼저, 기록 · 복습)
//  B 휴대폰 사진 보여 줄 때 대화 5개: 학습 판 표시, SE에서 끝까지, 무대가 그 사람 휴대폰
//  C 음성 메시지: 홈 줄 → 듣기 → 무슨 얘기 → 답장 고르기 → 반응, 만난 사람에 남기
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next37.mjs
import { talkById } from '../src/content/build.js';
import { SHELVES } from '../src/lib/shelf.js';
import { shelfMixRound, shelfMixWords } from '../src/lib/shelfmix.js';
import { myCall } from '../src/lib/myname.js';
import { DEFAULT_INTRO } from '../src/lib/intro.js';
import { VOICEMAILS } from '../src/content/voicemail.js';
import { voiceById, voiceQuestion } from '../src/lib/voicemail.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next37-' + Date.now();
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

// ---------- A 연습장 여섯 칸 ----------
async function shelves() {
  const last = { fast: { ok: 5, total: 10, day: day(-3) }, two: { ok: 9, total: 10, day: day(-2) } };
  const { ctx, p, wide, bottom } = await open('shelf', {}, { lastDrill: last, trip: { date: day(20), area: 'osaka' } });
  await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
  ok((await p.locator('.rv-door').count()) === 6, '연습장이 여섯 칸이 아니에요');
  ok((await p.locator('.rv-door-w').count()) === 1 && (await p.locator('.rv-door[data-k="sound"] .rv-door-w').count()) === 1, '놓침 표시가 소리 칸에만 붙어야 해요');
  ok(!(await wide()), '복습 탭이 320 폭을 넘쳐요');
  await shot(p, 'a-doors');
  for (const [k, name, ks] of SHELVES) {
    await p.locator(`.rv-door[data-k="${k}"]`).click(); await p.waitForTimeout(300);
    const n = await p.locator('.rv-li').count();
    ok(n === ks.length + (k === 'mean' ? 1 : 0), `${name}: 연습이 ${n}줄이에요 (여행지가 오사카면 뜻 칸에 오사카 말 한 줄 더)`);
    ok(await p.locator('.rv-mix', { hasText: '섞어서 한 판' }).count(), `${name}: 섞어서 한 판이 없어요`);
    ok(!(await wide()), `${name}: 320 폭을 넘쳐요`);
    const tall = await p.evaluate(() => { const r = [...document.querySelectorAll('.rv-li')].at(-1).getBoundingClientRect().bottom; const t = document.querySelector('.tabs, nav')?.getBoundingClientRect().top || 568; return Math.round(r - t); });
    if (SHOT) console.log(name, '목록 끝 - 탭 위 =', tall);
    if (k === 'reply' || k === 'sound') await shot(p, 'a-list-' + k);
    await p.locator('.rv-back').click(); await p.waitForTimeout(200);
  }
  await ctx.close();
}
/** 칸 하나를 섞어서 끝까지. 첫 문제는 두 번 틀려요 */
async function shelfMix(k) {
  const intro = DEFAULT_INTRO;
  const { ctx, p, wide, bottom, api, saved } = await open('mix-' + k, { intro }, { myName: { name: '김지훈' } });
  await p.goto(BASE + '/review?shelf=' + k); await p.waitForTimeout(1200);
  const me = { done: [], level: 1, call: myCall({ name: '김지훈' }), intro, missed: new Set() };
  const qs = shelfMixRound(k, today, 0, me);
  await p.locator('.rv-mix').click(); await p.waitForTimeout(1300);
  ok(p.url().endsWith('/shelf/' + k), `${k}: 섞어서 한 판으로 안 갔어요`);
  const seen = new Set();
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const n = `${k} 섞어서 ${i + 1}번 (${q.dr})`;
    const shown = await p.locator('.dr-opt').evaluateAll((els) => els.map((e) => e.dataset.k));
    ok(shown.length === 5 && shown.includes(String(q.answer)), `${n}: 보기가 달라요 ${shown} / ${q.answer}`);
    ok((await bottom('.dr-opt')) <= 568, `${n}: 보기가 SE 화면 밖 (${await bottom('.dr-opt')})`);
    ok(!(await wide()), `${n}: 320 폭을 넘쳐요`);
    if (!seen.has(q.dr)) await shot(p, `a-q-${k}-${q.dr}`);
    const pick = async (t) => { await p.locator('.dr-opt').nth(shown.indexOf(String(t))).click(); await p.waitForTimeout(400); };
    if (i === 0) { const w = q.options.filter((o) => o !== q.answer); await pick(w[0]); await pick(w[1]); } else await pick(q.answer);
    ok(await p.locator('.result.dr-ok').count(), `${n}: 결과 카드가 없어요`);
    ok((await bottom('.result .ob-btn.coral')) <= 568, `${n}: 다음 버튼이 SE 화면 밖 (${await bottom('.result .ob-btn.coral')})`);
    ok(!(await wide()), `${n}: 결과가 320 폭을 넘쳐요`);
    if (!seen.has(q.dr)) await shot(p, `a-r-${k}-${q.dr}`);
    seen.add(q.dr);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(350);
  }
  await p.waitForTimeout(900);
  ok(await p.getByRole('heading', { name: '10개 중 9개 알아들었어요' }).count(), `${k}: 섞어서 점수가 이상해요`);
  ok((await p.locator('.mx-row').count()) === seen.size, `${k}: 연습마다 점수 줄이 ${seen.size}개가 아니에요`);
  ok(!(await wide()), `${k}: 끝 화면이 320 폭을 넘쳐요`);
  await shot(p, 'a-end-' + k);
  ok((await saved()).lastDrill?.['sh:' + k]?.ok === 9, `${k}: 섞어서 기록이 없어요`);
  const want = shelfMixWords([qs[0]]).map((w) => w.key);
  const has = ((await api('/words')) || []).map((w) => w.key);
  ok(want.every((x) => has.includes(x)), `${k}: 놓친 말이 복습에 안 들어갔어요 (${want} / ${has})`);
  // 한 판 더: 방금 놓친 말이 "놓쳤던 말"로 다시 (같은 말이 든 문제가 있을 때)
  const q2 = shelfMixRound(k, today, 1, { ...me, missed: new Set(want) });
  await p.getByRole('button', { name: '한 판 더' }).click(); await p.waitForTimeout(1200);
  const s2 = await p.locator('.dr-opt').evaluateAll((els) => els.map((e) => e.dataset.k));
  ok(s2.includes(String(q2[0].answer)), `${k}: 한 판 더의 첫 문제가 달라요`);
  ok((await p.locator('.sm-again').count()) === (q2[0].again ? 1 : 0), `${k}: "놓쳤던 말" 표시가 달라요`);
  await p.goto(BASE + '/review?shelf=' + k); await p.waitForTimeout(900);
  ok((await text(p, '.rv-mix')).includes('지난번 9/10'), `${k}: 칸 버튼에 지난번 점수가 없어요`);
  await ctx.close();
}

// ---------- B 휴대폰 사진 보여 줄 때 ----------
const PHOTO = ['phinu', 'phmago', 'phsakana', 'phyuki', 'phshinkon'];
async function photoTalk(id, busy = false) {
  const { ctx, p, wide, bottom, api } = await open(id + (busy ? '-busy' : ''));
  const talk = talkById(id);
  if (busy) await ctx.route('**/finish', (r) => r.fulfill({ status: 429, contentType: 'application/json', body: '{"message":"요청이 너무 많아요."}' }));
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
      ok(await p.locator('.tk-ph').count(), `${id}:${st.idx} 무대가 휴대폰이 아니에요`);
      if (SHOT && [0, 5, 10].includes(st.idx)) await shot(p, `b-${id}-${st.idx}`);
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
  ok(await p.locator('.tk-ph').count(), `${id}: 끝 화면에 사진이 없어요`);
  await shot(p, `b-${id}-end`);
  if (busy) { // 서버가 "요청이 너무 많아요"(429)라고 해도 끝낸 대화를 버리지 않고, 다음에 열 때 보내요
    await p.waitForTimeout(800);
    ok((await api('/progress')).finishedToday === 0, '막았는데 저장됐어요 (시험이 이상해요)');
    ok((await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.outbox') || '[]').length)) === 1, '서버가 바쁠 때 끝낸 대화를 버렸어요');
    await ctx.unroute('**/finish');
    await p.goto(BASE + '/'); await p.waitForTimeout(1500);
    ok((await api('/progress')).finishedToday === 1, '서버가 바빴던 대화를 다시 안 보내요');
    ok(!(await p.evaluate(() => localStorage.getItem('oracy.outbox'))), '보낸 대화가 휴대폰에 남아 있어요');
  }
  await ctx.close();
}
async function photoBoard() {
  const { ctx, p, wide } = await open('board');
  await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1400);
  let seen = 0;
  for (const c of await p.locator('.spot').all()) if ((await c.innerText()).includes('사진 보여 줄 때')) seen++;
  ok(seen > 0, '학습 판에 "사진 보여 줄 때" 표시가 없어요');
  ok(!(await wide()), '학습 판이 320 폭을 넘쳐요');
  await ctx.close();
}

// ---------- C 음성 메시지 ----------
/** 끝낸 대화를 정해 둔 날로 바꿔 넣기 */
const metBefore = (p, rows) => p.route('**/api/v1/progress', async (route) => {
  const r = await route.fetch(); const j = await r.json();
  await route.fulfill({ json: { ...j, plays: rows.map(([talkId, d], i) => ({ id: 9000 + i, talkId, day: d, level: talkById(talkId).level, crooked: false, bricks: '[]', bounces: 0 })) } });
});
/** 메시지 하나: 두 번 놓치거나(miss) 바로 맞히고, 대답까지 */
async function hearIt(p, bottom, m, miss) {
  const q = voiceQuestion(m);
  const shown = (await p.locator('.vm-opts .opt').allInnerTexts()).map((t) => t.trim());
  ok(shown.length === 5 && shown.includes(m.about), `${m.id}: 무슨 얘기 보기가 이상해요 (${shown.join(' / ')})`);
  ok((await p.locator('.vm-lines b').count()) === 3 && !(await text(p, '.vm-lines')).includes(m.lines[0][2]), `${m.id}: 맞히기 전에 뜻이 보이거나 발음이 없어요`);
  let bt = await bottom('.vm-opts > *'); ok(bt <= 568, `${m.id}: 무슨 얘기 다섯째 보기가 SE 화면 밖 (${bt})`);
  await shot(p, `c-${m.id}-1`);
  if (miss) for (const o of shown.filter((x) => x !== m.about).slice(0, 2)) { await p.locator('.vm-opts .opt', { hasText: o }).first().click(); await p.waitForTimeout(500); }
  else await p.locator('.vm-opts .opt', { hasText: m.about }).first().click();
  await p.waitForTimeout(400);
  ok((await text(p, '.vm-lines')).includes(m.lines[2][2]) && (await text(p, '.vm-keys')).includes(m.keys[0][3]), `${m.id}: 맞힌 뒤 뜻이나 핵심 단어가 안 보여요`);
  const ko = (await p.locator('.vm-opts .opt').allInnerTexts()).map((t) => t.trim());
  ok(ko.length === 5 && ko.every((x) => q.reply.options.some((o) => o.ko === x)) && !(await text(p, '.vm-opts')).includes(q.reply.options[0].mean), `${m.id}: 대답 보기가 이상해요 (${ko.join(' / ')})`);
  bt = await bottom('.vm-opts > *'); ok(bt <= 568, `${m.id}: 대답 다섯째 보기가 SE 화면 밖 (${bt})`);
  await shot(p, `c-${m.id}-2`);
  const right = q.reply.options.find((o) => o.ok);
  await p.locator('.vm-opts .opt').nth(ko.indexOf(right.ko)).click();
  ok(await until(async () => (await text(p, '.vm-back')).includes(m.react[2])), `${m.id}: 돌아오는 말이 안 와요`);
  ok((await p.locator('.vm-page .tk-b.me').innerText()).includes(right.mean), `${m.id}: 내 대답 뜻이 안 보여요`);
  return right;
}
async function voiceHome() {
  const { ctx, p, wide, bottom, saved, api } = await open('voice');
  await metBefore(p, [['cafe', day(-1)], ['archaru3', day(-3)], ['taxi', day(-4)]]);
  await p.goto(BASE + '/'); await p.waitForTimeout(1600);
  const m = voiceById('chihiro1');
  ok((await p.locator('.hm-voice').count()) === 1 && (await text(p, '.hm-voice')).includes('치히로의 음성 메시지'), `홈에 치히로 음성 줄이 하나 있어야 해요 (${await text(p, '.hm-voice')})`);
  ok(!(await wide()), '홈이 320 폭을 넘쳐요');
  await p.locator('.hm-voice').scrollIntoViewIfNeeded(); await shot(p, 'c-home');
  // 안 듣고 나가도 그대로
  await p.locator('.hm-voice').click(); await p.waitForTimeout(900);
  await p.locator('.talk-top .icon-btn').first().click(); await p.waitForTimeout(900);
  ok((await p.locator('.hm-voice').count()) === 1, '듣다 나가면 메시지가 사라져요');
  await p.locator('.hm-voice').click(); await p.waitForTimeout(900);
  const right = await hearIt(p, bottom, m, true);
  ok(!(await wide()), '음성 끝 화면이 320 폭을 넘쳐요');
  await shot(p, 'c-end');
  ok((await saved()).voices.chihiro1?.day === today && (await saved()).voices.chihiro1.miss === 1, '들은 기록이 안 남았어요');
  const words = JSON.stringify(await api('/words'));
  ok(words.includes('vce:らーめん') && words.includes('vce:さんかい'), '놓친 단어가 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '다 들었어요' }).click(); await p.waitForTimeout(1000);
  ok((await p.locator('.hm-voice').count()) === 0, '들은 날 바로 또 메시지가 와요');
  await p.goto(BASE + '/people?who=archaru3'); await p.waitForTimeout(1200);
  ok((await text(p, '.vm-hads')).includes(m.about) && (await text(p, '.vm-hads')).includes(right.mean), '만난 사람에 주고받은 음성이 없어요');
  ok(!(await wide()), '만난 사람 화면이 320 폭을 넘쳐요');
  await p.locator('.vm-hads').scrollIntoViewIfNeeded(); await shot(p, 'c-person');
  await p.goto(BASE + '/voice'); await p.waitForTimeout(900);
  ok((await text(p, '.pp-none')).includes('지금은 온 메시지가 없어요'), '없을 때 안내가 없어요');
  // 이틀 뒤: 다음 사람(하나) 것이 하나만
  await p.evaluate((d) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); s.voices.chihiro1.day = d; localStorage.setItem('oracy.v1', JSON.stringify(s)); }, day(-2));
  await p.goto(BASE + '/'); await p.waitForTimeout(1600);
  ok((await text(p, '.hm-voice')).includes('하나 씨의 음성 메시지'), `이틀 뒤 다음 메시지가 안 와요 (${await text(p, '.hm-voice')})`);
  await p.goto(BASE + '/people'); await p.waitForTimeout(1000);
  ok((await p.locator('.pp-row', { hasText: '하나 씨' }).innerText()).includes('음성'), '만난 사람 목록에 음성 표시가 없어요');
  await ctx.close();
}
/** 30개 모두 SE에서 끝까지. k: 네 줄로 나눈 몫 */
async function voiceAll(k) {
  const { ctx, p, wide, bottom } = await open('voices' + k);
  // 여기서는 들은 기록을 메시지마다 지우고 새로 넣어요. 앞 메시지를 저장하는 답이 늦으면 지운 기록이 합쳐져 되살아나서, 서버와 맞추기는 막아 둬요
  await p.route('**/api/v1/keep', (r) => r.abort());
  let rows = [];
  await p.route('**/api/v1/progress', async (route) => { await route.fulfill({ json: { plays: rows, speed: 'normal' } }); });
  const month = Number(today.slice(5, 7));
  for (const m of VOICEMAILS.filter((x, i) => i % 3 === k && (!x.months || x.months.includes(month)))) {
    rows = [{ id: 1, talkId: m.talk, day: day(-5), level: 1, bricks: '[]' }];
    await p.goto(BASE + '/voice'); await p.waitForTimeout(150);
    await p.evaluate(([ids, d]) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); s.voices = Object.fromEntries(ids.map((x) => [x, { day: d, r: 0 }])); localStorage.setItem('oracy.v1', JSON.stringify(s)); }, [VOICEMAILS.filter((x) => x.talk === m.talk && x.id !== m.id).map((x) => x.id), day(-4)]);
    await p.goto(BASE + '/voice'); await p.locator('.vm-opts').waitFor().catch(() => fail.push(m.id + ': 안 열려요')); await p.waitForTimeout(300);
    await hearIt(p, bottom, m, false);
    ok(!(await wide()), `${m.id}: 320 폭을 넘쳐요`);
  }
  await ctx.close();
}

const jobs = [shelves, voiceHome, ...[0, 1, 2].map((k) => Object.defineProperty(() => voiceAll(k), 'name', { value: 'voices' })), photoBoard, Object.defineProperty(() => photoTalk('phinu', true), 'name', { value: 'busy' }), ...PHOTO.map((id) => Object.defineProperty(() => photoTalk(id), 'name', { value: 'photo' })), ...SHELVES.map(([k]) => Object.defineProperty(() => shelfMix(k), 'name', { value: 'mix' }))].filter((f) => !process.env.ONLY || process.env.ONLY.split(',').includes(f.name || 'x'));
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { fail.push(`${j.name || '섞어서'}: ${String(e.message).split('\n').slice(0, 3).join(' ')}`); } } }));
await b.close();
console.log(fail.length ? '✗ ' + fail.join('\n✗ ') : '시안 37: 연습장 여섯 칸 · 사진 보여 줄 때 · 음성 메시지 문제 없음');
if (fail.length) process.exit(1);
