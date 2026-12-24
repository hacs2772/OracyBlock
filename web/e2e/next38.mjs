// 시안 38 (concept 11-149) 해 보기
//  A 얘깃거리로 대화 찾기: 학습 탭 "장소로 / 얘깃거리로" → 얘깃거리 화면(단어 넷 · 대화 목록), 대화 끝 "하나 더", 내 탑 기록 "내가 해 본 얘기"
//  B 미안할 때 대화 5개: 학습 판 표시, SE에서 끝까지, 끝 화면에 사과하는 말 셋
//  C 신칸센 긴 대화: 역 화면 → 세 구간, 처음 대답을 기억, 역에서 쉬었다 이어서, 교토 도착
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next38.mjs
import { talkById } from '../src/content/build.js';
import { TOPICS, topicTalks, topicMore } from '../src/lib/topics.js';
import { FORKS, rideFacts } from '../src/lib/ride.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next38-' + Date.now();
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


/** 지금 열린 대화를 다 맞혀 끝까지. want: 갈림길에서 고를 표시 (신칸센). 나온 차례 번호를 돌려줘요 */
async function through(p, bottom, id, want = [], hear = false) {
  const talk = talkById(id);
  const seen = [];
  let last = -1;
  const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
  for (let g = 0; g < 90 && !(await done()); g++) {
    const them = await p.locator('.opt.mint').count();
    if (them || await p.locator('.opt-row').count()) {
      const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
      const st = talk.steps.find((s) => s.idx > last && (!s.when || !want.length || want.includes(s.when)) && s.type === (them ? 'them' : 'me') && (them ? [s.line.mean, ...(s.alts || []).map((a) => a.mean)] : s.options.map((o) => o.natural.ko)).some((x) => shown.includes(x)));
      if (!st) { fail.push(`${id}: 차례를 못 찾음 (${shown.join(' / ')})`); break; }
      last = st.idx; seen.push(st.idx);
      ok(shown.length === 5, `${id}:${st.idx} 보기가 ${shown.length}개`);
      if (hear && !them) ok(st.mine, `${id}:${st.idx} 알아듣기 판인데 대답을 고르래요`);
      await p.waitForTimeout(650);
      const bt = await bottom('.opts > *');
      ok(bt <= 568, `${id}:${st.idx} 다섯째 보기가 SE 화면 밖 (${bt})`);
      if (SHOT && st.idx < 2) await shot(p, `t-${id}-${st.idx}`);
      let right;
      if (them) right = [st.line.mean, ...(st.alts || []).map((a) => a.mean)].find((x) => shown.includes(x));
      else {
        if (st.options.some((o) => o.go)) ok(st.options.every((o) => shown.includes(o.natural.ko)), `${id}:${st.idx} 갈림길 대답이 다 안 보여요`);
        right = (st.options.find((o) => want.includes(o.go) && shown.includes(o.natural.ko)) || st.options.find((o) => shown.includes(o.natural.ko))).natural.ko;
      }
      await p.locator('.opt').nth(shown.indexOf(right)).click(); await p.waitForTimeout(600);
      continue;
    }
    const n = p.locator('.result .ob-btn.coral');
    if (await n.count()) { await n.first().click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(450); continue; }
    await p.waitForTimeout(250);
  }
  ok(await done(), `${id}: 끝까지 못 갔어요`);
  await p.waitForTimeout(900);
  return seen;
}

// ---------- A 얘깃거리로 ----------
async function topicBoard() {
  const { ctx, p, wide, saved, play } = await open('topic', { askMode: true });
  await p.goto(BASE + '/learn'); await p.waitForTimeout(1400);
  ok((await p.locator('.lr-by .seg.on').innerText()) === '장소로' && (await p.locator('.tn-lot').count()) === 6, '처음은 장소로(동네) 보여야 해요');
  await p.goto(BASE + '/learn?in=all'); await p.locator('.spot').first().waitFor(); await p.waitForTimeout(500);
  ok(!(await p.locator('.lr-plate, .spot').allInnerTexts()).some((t) => t.includes('신칸센 긴')), '신칸센 구간이 장소 판에 있어요');
  await shot(p, 'a-learn');
  await p.locator('.lr-by .seg', { hasText: '얘깃거리로' }).click(); await p.waitForTimeout(300);
  ok((await p.locator('.lr-topics button').count()) === 8 && !(await p.locator('.spot').count()), '얘깃거리 여덟만 보여야 해요');
  ok(!(await wide()), '얘깃거리 목록이 320 폭을 넘쳐요');
  ok((await saved()).settings.learnBy === 'topic', '고른 방법을 기억하지 않아요');
  for (const t of TOPICS) {
    await p.locator('.lr-topics button', { hasText: t.name }).click(); await p.waitForTimeout(700);
    ok((await p.locator('.tp-words button').count()) === 4, `${t.name}: 단어가 넷이 아니에요`);
    ok((await p.locator('.tp-row').count()) === 6 && (await text(p, '.tp-row')).includes(topicTalks(t, 1, [])[0].talk.place), `${t.name}: 대화 목록이 이상해요`);
    ok(!(await wide()), `${t.name}: 320 폭을 넘쳐요`);
    await p.goBack(); await p.waitForTimeout(500);
  }
  ok((await text(p, '.lr-by .seg.on')) === '얘깃거리로', '돌아오면 얘깃거리로 그대로여야 해요');
  // 시작 창이 열려요
  await p.goto(BASE + '/topic/animal'); await p.waitForTimeout(900);
  await p.locator('.tp-all').click(); await p.waitForTimeout(200);
  ok((await p.locator('.tp-row').count()) === TOPICS.find((t) => t.key === 'animal').ids.length, '모두 보기가 안 돼요');
  await p.locator('.tp-row').first().click(); await p.waitForTimeout(600);
  ok(await p.getByRole('heading', { name: '어떻게 할까요?' }).count(), '시작을 누르면 시작 창이 떠야 해요');
  await p.goto(BASE + '/topic/zzz'); await p.waitForTimeout(700);
  ok(p.url().endsWith('/learn'), '없는 얘깃거리는 학습 탭으로');
  // 내 탑 › 기록: 내가 해 본 얘기
  ok(!(await (await p.goto(BASE + '/tower?tab=rec'), p.waitForTimeout(1200), p.locator('.tw-tp').count())), '아무 대화도 안 했으면 안 보여야 해요');
  await play('inu'); await play('nara');
  await p.goto(BASE + '/tower?tab=rec'); await p.waitForTimeout(1400);
  ok(/동물 얘기\s*2명/.test(await text(p, '.tw-tp-g button')), '동물 얘기 2명이 맨 앞이어야 해요 ' + (await text(p, '.tw-tp-g button')));
  ok((await p.locator('.tw-tp-g button.none').count()) >= 5 && (await text(p, '.tw-tp p')).includes('낯설'), '아직 안 해 본 얘기 안내가 없어요');
  ok(!(await wide()), '기록 칸이 320 폭을 넘쳐요');
  await p.locator('.tw-tp').scrollIntoViewIfNeeded(); await shot(p, 'a-tower');
  await p.locator('.tw-tp-g button.none').first().click(); await p.waitForTimeout(700);
  ok(p.url().includes('/topic/'), '누르면 그 얘깃거리로 가야 해요');
  await ctx.close();
}
/** 대화 끝에서 같은 얘깃거리 하나 더 */
async function topicNext() {
  const { ctx, p, wide, bottom } = await open('topicnext');
  await p.goto(`${BASE}/talk/inu?mode=both`); await p.waitForTimeout(1300);
  await through(p, bottom, 'inu');
  const row = p.locator('.tk-end-topic');
  ok(await row.count() && (await row.innerText()).includes('동물 얘기 하나 더'), '끝 화면에 "동물 얘기 하나 더"가 없어요');
  // 끝 화면은 SE에서는 조금 내려야 해요. 보통 휴대폰(높이 844)에서는 한 화면
  ok((await bottom('.tk-end-btns')) <= 844, `끝 화면이 길어요 (${await bottom('.tk-end-btns')})`);
  await shot(p, 'a-end');
  await row.click(); await p.waitForTimeout(400);
  const m = topicMore('inu', 1, [{ talkId: 'inu' }]);
  ok((await p.locator('.tp-row').count()) === 2 && (await text(p, '.tp-row')).includes(m.talks[0].place), '하나 더 창에 대화 둘이 있어야 해요');
  ok(!(await wide()), '하나 더 창이 320 폭을 넘쳐요');
  await shot(p, 'a-more');
  await p.locator('.tp-row').first().click(); await p.waitForTimeout(1500);
  ok(p.url().includes(m.talks[0].id), '해 보기를 누르면 그 대화로 가야 해요 ' + p.url());
  await ctx.close();
}

// ---------- B 미안할 때 ----------
const SORRY = ['socoffee', 'soseat', 'sokasa', 'sofoot', 'sopurin'];
async function sorryTalk(id) {
  const { ctx, p, wide, bottom } = await open(id);
  await p.goto(`${BASE}/talk/${id}?mode=both`); await p.waitForTimeout(1300);
  await through(p, bottom, id);
  ok((await p.locator('.so-words button').count()) === 3 && (await text(p, '.so-words')).includes('스미마셍 하나로'), `${id}: 사과하는 말 셋이 없어요`);
  ok((await bottom('.tk-end-btns')) <= 844, `${id}: 끝 화면이 길어요 (${await bottom('.tk-end-btns')})`);
  ok(!(await wide()), `${id}: 320 폭을 넘쳐요`);
  await shot(p, `b-${id}-end`);
  await ctx.close();
}
async function sorryBoard() {
  const { ctx, p, wide } = await open('sboard', {}, { level: 2 });
  await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1400);
  const seen = (await p.locator('.spot').allInnerTexts()).filter((t) => t.includes('미안할 때')).length;
  ok(seen >= 3, `학습 판에 "미안할 때" 표시가 ${seen}개`);
  ok(!(await wide()), '학습 판이 320 폭을 넘쳐요');
  await ctx.close();
}

// ---------- C 신칸센 긴 대화 ----------
/** 역 화면에서 떠나 교토까지. want: 처음에 고르는 대답 셋 */
async function ride(name, want, hear) {
  const { ctx, p, wide, bottom, saved } = await open(name, { askMode: true, talkMode: hear ? 'hear' : 'both' });
  await p.goto(BASE + '/learn'); await p.waitForTimeout(1400);
  await p.locator('.rd-door').click(); await p.waitForTimeout(800);
  ok((await p.locator('.rd-leg').count()) === 3 && (await p.locator('button.rd-leg').count()) === 1, '처음은 첫 구간만 열려야 해요');
  ok(!(await wide()) && (await bottom('.rd-page .ob-btn.coral')) <= 568, '역 화면이 SE에 안 들어와요');
  await p.locator('.rd-page .ob-btn.coral').click(); await p.waitForTimeout(600);
  ok(!(await p.locator('.du-row').count()), '신칸센은 둘이 번갈아가 없어야 해요');
  await shot(p, `c-${name}-ask`);
  await p.locator('.msk button', { hasText: hear ? '알아듣기' : '둘 다 하기' }).first().click(); await p.waitForTimeout(1500);
  const seen = await through(p, bottom, 'longride1', want, hear);
  ok(p.url().includes('longride1') && (!hear || seen.filter((i) => talkById('longride1').steps[i].type === 'me').length === 3), `${name}: 첫 구간에서 내가 고르는 대답은 셋이어야 해요`);
  ok((await saved()).ride?.done?.join() === '1' && (await saved()).ride.mem.join() === want.join(), `${name}: 고른 대답을 기억하지 않아요 ${JSON.stringify((await saved()).ride)}`);
  ok((await text(p, '.rd-nx')).includes('신요코하마역에 도착') && (await bottom('.tk-end-btns')) <= 844, `${name}: 역 도착 카드가 없거나 끝 화면이 길어요 (${await bottom('.tk-end-btns')})`);
  ok(!(await wide()), `${name}: 끝 화면이 320 폭을 넘쳐요`);
  await shot(p, `c-${name}-end1`);
  // 역에서 쉬기 → 홈에 "신칸센 긴 대화", 셋째 구간은 아직 못 열어요
  await p.locator('.tk-end-btns .ob-btn', { hasText: '역에서 쉬기' }).click(); await p.waitForTimeout(1500);
  ok((await text(p, '.hm-ride')).includes('신요코하마역부터'), `${name}: 홈에 이어서 탈 역이 없어요`);
  await p.goto(BASE + '/talk/longride3'); await p.waitForTimeout(1000);
  ok(p.url().endsWith('/ride'), `${name}: 아직 안 연 구간이 열려요`);
  ok((await text(p, '.rd-leg .now')) === '여기부터', `${name}: 여기부터가 없어요`);
  await p.goto(`${BASE}/talk/longride2?mode=${hear ? 'hear' : 'both'}`); await p.waitForTimeout(1500);
  for (const n of [2, 3]) {
    const t = talkById('longride' + n);
    const got = await through(p, bottom, t.id, want, hear);
    const whens = got.map((i) => t.steps[i].when).filter(Boolean);
    ok(whens.length && whens.every((w) => want.includes(w)), `${name}: ${n}구간이 처음 대답과 다른 말을 해요 (${whens})`);
    ok((await bottom('.tk-end-btns')) <= 844, `${name}: ${n}구간 끝 화면이 길어요 (${await bottom('.tk-end-btns')})`);
    await shot(p, `c-${name}-end${n}`);
    await p.locator('.tk-end-btns .ob-btn.coral').click(); await p.waitForTimeout(1600);
  }
  ok(p.url().endsWith('/ride') && (await text(p, '.ttl')).includes('교토 도착!'), `${name}: 교토 도착 화면이 아니에요`);
  const r = (await saved()).ride;
  ok(r.trips === 1 && (await p.locator('.rd-facts li b').allInnerTexts()).join() === rideFacts(r).join(), `${name}: 기억한 나가 달라요`);
  ok(!(await wide()) && (await bottom('.rd-again')) <= 568, `${name}: 도착 화면이 SE에 안 들어와요 (${await bottom('.rd-again')})`);
  await shot(p, `c-${name}-kyoto`);
  // 만난 사람은 한 줄 · 다시 타기
  await p.goto(BASE + '/people'); await p.waitForTimeout(1300);
  const rows = (await p.locator('.pp-row, .mt-row').allInnerTexts()).filter((t) => t.includes('나카무라'));
  ok(rows.length === 1, `${name}: 만난 사람이 ${rows.length}줄이에요`);
  await p.goto(BASE + '/ride'); await p.waitForTimeout(900);
  await p.locator('.rd-again').click(); await p.waitForTimeout(400);
  ok((await p.locator('button.rd-leg').count()) === 1 && (await saved()).ride.trips === 1, `${name}: 다시 타기가 이상해요`);
  await ctx.close();
}

const nm = (f, value) => Object.defineProperty(f, 'name', { value });
const jobs = [nm(() => ride('ride-a', FORKS.map((f) => f[1][0]), true), 'ride'), nm(() => ride('ride-b', FORKS.map((f) => f[0][0]), false), 'ride'), topicBoard, topicNext, sorryBoard, ...SORRY.map((id) => nm(() => sorryTalk(id), 'sorry'))].filter((f) => !process.env.ONLY || process.env.ONLY.split(',').includes(f.name));
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { fail.push(`${j.name}: ${String(e.message).split('\n').slice(0, 3).join(' ')}`); } } }));
await b.close();
console.log(fail.length ? '✗ ' + fail.join('\n✗ ') : '시안 38: 얘깃거리로 찾기 · 미안할 때 · 신칸센 긴 대화 문제 없음');
if (fail.length) process.exit(1);
