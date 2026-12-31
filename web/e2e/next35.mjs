// 시안 35 (concept 11-146) 해 보기
//  A 방금 들은 말 찾기: 여행 중 홈 줄 → 들린 대로 적기 → 결과 → "이 말이었어요" → 복습에 넣기(끊겨 있으면 기다렸다가) · 못 찾은 말 적어 두기 · 들은 말 모음으로 한 판
//  B 살짝 알려 줄 때 대화 5개: 학습 판 표시, SE에서 끝까지
//  C 언제 귀: 시간 줄에서 고르기(보기는 늘 옛날 → 앞으로 순서) · 헷갈리는 짝 · 내 시간 줄 · 놓친 말만
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next35.mjs
import { talkById } from '../src/content/build.js';
import { heardRound, rowOf } from '../src/lib/heard.js';
import { whenRound, whenWords, WHEN_WORDS } from '../src/lib/when.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next35-' + Date.now();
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
  ctx.setDefaultTimeout(8000);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fail.push(`${name} 오류: ${e.message}`));
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
  const api = (path) => p.evaluate(([u, v]) => fetch('/api/v1' + u, { headers: { 'X-Visitor-Id': v } }).then((r) => r.json()), [path, VIS]);
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')));
  return { ctx, p, wide, bottom, api, saved };
}
const text = (p, sel) => p.locator(sel).first().innerText().catch(() => '');

// ---------- A 방금 들은 말 찾기 ----------
const trip = { date: ago(1), area: 'tokyo', spots: [] };
async function heard() {
  const { ctx, p, wide, bottom, api, saved } = await open('heard', {}, { trip });
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  ok(!(await wide()), '홈이 320 폭을 넘쳐요');
  const row = p.locator('.hm-heard');
  ok((await row.count()) === 1, '여행 중 홈에 "방금 뭐라고 했지?" 줄이 없어요');
  ok(await row.evaluate((e) => [...e.querySelectorAll('*')].every((x) => x.scrollWidth <= x.clientWidth + 1 || getComputedStyle(x).display === 'inline')), '홈 줄 글이 잘려요');
  await row.click(); await p.waitForTimeout(1000);
  ok(p.url().includes('/heard'), '말 찾기로 안 갔어요');
  await p.getByRole('button', { name: '아타타메마스카' }).click(); await p.waitForTimeout(500);
  ok((await text(p, '.hr-hit mark')) === '아따따메마스까', `"아타타메마스카" 첫 결과가 이상해요: ${await text(p, '.hr-hit')}`);
  ok(!(await wide()), '찾기 화면이 320 폭을 넘쳐요');
  await p.locator('#heard-text').fill('후쿠로'); await p.waitForTimeout(400);
  const n = await p.locator('.hr-hit').count();
  ok(n >= 3 && n <= 6, `"후쿠로" 결과가 ${n}개`);
  ok((await p.locator('.hr-hit mark').allInnerTexts()).every((t) => t === '후꾸로'), '닮은 자리 칠이 달라요');
  await p.locator('.hr-hit', { hasText: '후꾸로, 고리요-데스까?' }).click(); await p.waitForTimeout(500);
  const r = rowOf('후꾸로, 고리요-데스까?');
  const body = await text(p, '.hr-page');
  ok(body.includes('이 말이었어요') && body.includes(r.mean) && body.includes(r.answers[0].ko) && (await text(p, '.hr-big')).includes('후꾸로'), `찾은 말 화면이 이상해요: ${body}`);
  ok((await bottom('.hr-page > .ob-btn')) <= 568, '복습에 넣기 버튼이 SE 화면 밖');
  ok(((await api('/words')) || []).every((w) => w.key !== r.word.key), '누르지 않았는데 복습에 들어갔어요');
  await p.getByRole('button', { name: '복습에 넣기' }).click(); await p.waitForTimeout(700);
  ok((await text(p, '[role=status]')).includes('오늘 복습에 넣었어요'), '복습에 넣었다는 말이 없어요');
  const w = ((await api('/words')) || []).find((x) => x.key === r.word.key);
  ok(w?.mean === r.word.mean, `복습에 단어가 없어요: ${JSON.stringify(w)}`);
  await p.goBack(); await p.waitForTimeout(500);
  ok((await p.locator('#heard-text').count()) === 1, '뒤로 가면 찾기 화면이어야 해요');

  // 끊겼을 때: 기다렸다가 이어지면 보내요
  await p.route('**/api/v1/drill/word', (x) => x.abort());
  await p.locator('#heard-text').fill('마모나쿠 리리쿠'); await p.waitForTimeout(400);
  await p.locator('.hr-hit').first().click(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: '복습에 넣기' }).click(); await p.waitForTimeout(700);
  ok((await text(p, '[role=status]')).includes('이어지면'), '끊겼을 때 말이 달라요');
  ok((await saved()).heard[0].rv === 'wait', '끊긴 단어를 기억하지 않아요');
  await p.unroute('**/api/v1/drill/word');
  await p.evaluate(() => window.dispatchEvent(new Event('online'))); await p.waitForTimeout(1500);
  ok((await saved()).heard[0].rv === 'ok', '다시 이어졌는데 안 보냈어요');
  ok(((await api('/words')) || []).some((x) => x.key === rowOf('마모나꾸 리리꾸 이따시마스').word.key), '끊겼던 단어가 복습에 없어요');

  // 흔히 듣는 말 · 통째로는 없을 때 낱말 하나로
  await p.goto(BASE + '/heard'); await p.waitForTimeout(900);
  await p.locator('#heard-text').fill('쇼쇼 오마치쿠다사이'); await p.waitForTimeout(400);
  ok((await text(p, '.hr-hit')).includes('잠시만 기다려 주세요'), '흔히 듣는 말이 안 나와요');
  await p.locator('#heard-text').fill('고치라데 메시아가리마스카'); await p.waitForTimeout(400);
  ok((await text(p, '.hr-hit mark')) === '메시아가리마스까', `낱말 하나로 못 찾아요: ${await text(p, '.hr-hit')}`);

  // 못 찾은 말 적어 두기
  await p.locator('#heard-text').fill('사'); await p.waitForTimeout(300);
  ok((await text(p, '.hr-none')).includes('조금만 더') && !(await p.locator('.hr-keep').count()), '너무 짧을 때 안내가 이상해요');
  await p.locator('#heard-text').fill('비빔밥 주세요'); await p.waitForTimeout(300);
  ok(!(await p.locator('.hr-hit').count()), '엉뚱한 말이 나와요');
  await p.getByRole('button', { name: '들린 그대로 적어 두기' }).click(); await p.waitForTimeout(300);
  ok((await text(p, '.hr-none')).includes('적어 뒀어요'), '적어 뒀다는 말이 없어요');
  await p.getByRole('button', { name: '지우기' }).click(); await p.waitForTimeout(300);
  ok((await p.locator('.hr-li').count()) === 3 && (await text(p, '.hr-li')).includes('아직 못 찾았어요') && (await text(p, '.hr-li')).includes('오늘 · 도쿄'), `들은 말 모음이 이상해요: ${await text(p, '.hr-list')}`);
  ok(!(await p.getByRole('button', { name: '이 말들로 한 판' }).count()), '두 마디로는 한 판을 못 해요');
  await p.getByRole('button', { name: '비빔밥 주세요 지우기' }).click(); await p.waitForTimeout(300);
  ok((await p.locator('.hr-li').count()) === 2, '적어 둔 말이 안 지워져요');
  await ctx.close();
}
async function heardGame() {
  const list = ['후꾸로, 고리요-데스까?', '마모나꾸 리리꾸 이따시마스', '타오루와, 오유니 쯔께나이데네', '도꼬까라 키따노?'].map((ko) => ({ ko, mean: rowOf(ko).mean, day: ago(1), area: 'osaka' }));
  const { ctx, p, wide, bottom, api, saved } = await open('hgame', {}, { heard: list });
  await p.goto(BASE + '/'); await p.waitForTimeout(1300);
  ok(!(await p.locator('.hm-heard').count()), '여행 중이 아닌데 홈에 찾기 줄이 있어요');
  await p.goto(BASE + '/review'); await p.waitForTimeout(1300);
  ok((await text(p, '.rv-heard')).includes('모은 말 4개'), `복습 탭 줄이 이상해요: ${await text(p, '.rv-heard')}`);
  ok(!(await wide()), '복습 탭이 320 폭을 넘쳐요');
  await p.locator('.rv-heard:not(.rv-srt)').click(); await p.waitForTimeout(900);
  ok(!(await wide()), '들은 말 모음이 320 폭을 넘쳐요');
  await p.getByRole('button', { name: '이 말들로 한 판' }).click(); await p.waitForTimeout(700);
  const qs = heardRound(list, today, 0);
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const opt = (t) => p.locator('.dr-opt', { hasText: t }).first();
    ok((await p.locator('.dr-opt').count()) === 5, `들은 말 ${i + 1}번: 보기가 다섯이 아니에요`);
    ok((await bottom('.dr-opt')) <= 568, `들은 말 ${i + 1}번: 다섯째 보기가 SE 화면 밖`);
    ok((await p.locator('.dr-ann').count() > 0) === q.ann, `들은 말 ${i + 1}번: 방송은 스피커, 사람은 얼굴이어야 해요`);
    if (i === 1) for (const o of q.options.filter((x) => x !== q.answer).slice(0, 2)) { await opt(o).click(); await p.waitForTimeout(400); } else await opt(q.answer).click();
    await p.waitForTimeout(450);
    ok((await text(p, '.result .dr-piece b')) === q.big.ko, `들은 말 ${i + 1}번: 핵심 단어가 달라요`);
    ok((await bottom('.result .ob-btn.coral')) <= 568, `들은 말 ${i + 1}번: 다음 버튼이 SE 화면 밖`);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(300);
  }
  await p.waitForTimeout(900);
  ok(await p.getByRole('heading', { name: '4개 중 3개 알아들었어요' }).count(), '들은 말 한 판 점수가 이상해요');
  ok((await saved()).lastDrill?.hrd?.ok === 3, '들은 말 한 판 기록이 없어요');
  ok(((await api('/words')) || []).some((w) => w.key === qs[1].word.key), '놓친 말이 복습에 안 들어갔어요');
  // 서버: 이 연습 단어가 아니면 받지 않아요
  const bad = await p.evaluate(() => Promise.all([{ key: 'cat:ねこ', ko: '네꼬', mean: '고양이', say: 'ねこ' }, { key: 'hrd:<b>', ko: 'x', mean: 'x', say: 'x' }, { key: 'hrd:ねこ', ko: '', mean: '고양이', say: 'ねこ' }].map((b) => fetch('/api/v1/drill/word', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Visitor-Id': 'next35-bad' }, body: JSON.stringify(b) }).then((r) => r.status))));
  ok(bad.join() === '400,400,400', `서버가 이상한 단어를 받아요: ${bad}`);
  await ctx.close();
}

// ---------- B 살짝 알려 줄 때 ----------
const RULE = ['rltatami', 'rltemple', 'rltrash', 'rlsento', 'rltrain'];
async function ruleTalk(id) {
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
async function ruleBoard() {
  const { ctx, p, wide } = await open('rboard');
  await p.goto(BASE + '/learn?in=all'); await p.locator('.spot').first().waitFor(); await p.waitForTimeout(1400);
  let seen = 0;
  for (const c of await p.locator('.spot').all()) if ((await c.innerText()).includes('살짝 알려 줌')) seen++;
  ok(seen > 0, '학습 판에 "살짝 알려 줌" 표시가 없어요');
  ok(!(await wide()), '학습 판이 320 폭을 넘쳐요');
  await ctx.close();
}

// ---------- C 언제 귀 ----------
async function when() {
  const { ctx, p, wide, bottom, api, saved } = await open('when');
  await p.goto(BASE + '/review?shelf=num'); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: /언제 귀/ }).first().click(); await p.waitForTimeout(1200);
  ok(p.url().includes('/when'), '연습장에서 언제 귀로 안 갔어요');
  ok((await bottom('.by-page > .ob-btn')) <= 568, '시작 버튼이 SE 화면 밖');
  await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(600);
  const qs = whenRound(today, 0);
  const order = WHEN_WORDS.map((w) => w.mean);
  const pick = async (t) => { const all = (await p.locator('.dr-opt').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim()); await p.locator('.dr-opt').nth(all.indexOf(t)).click(); await p.waitForTimeout(400); };
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const at = (await p.locator('.dr-opt').allInnerTexts()).map((t) => order.indexOf(t.replace(/\s+/g, ' ').trim()));
    ok(at.length === 5 && at.every((x, k) => x >= 0 && (!k || x > at[k - 1])), `언제 귀 ${i + 1}번: 시간 줄 순서가 아니에요 ${at}`);
    ok((await text(p, '.dr-page')).includes(q.ko) && !(await p.locator('.en-tail').count()), `언제 귀 ${i + 1}번: 한글 발음이 없거나 먼저 칠해졌어요`);
    ok((await bottom('.dr-opt')) <= 568, `언제 귀 ${i + 1}번: 보기가 SE 화면 밖`);
    ok(await p.locator('.dr-opt').evaluateAll((e) => e.every((x) => x.scrollWidth <= x.clientWidth + 1)), `언제 귀 ${i + 1}번: 보기 글이 칸을 넘쳐요 ${q.options}`);
    ok(!(await wide()), `언제 귀 ${i + 1}번: 320 폭을 넘쳐요`);
    if (i === 0) { const w = q.options.filter((o) => o !== q.answer); await pick(w[0]); await pick(w[1]); } else await pick(q.answer);
    ok((await text(p, '.wn-big b')) === q.word.ko && (await text(p, '.wn-pair b')) === q.pair.ko && (await text(p, '.en-tail')) === q.word.ko, `언제 귀 ${i + 1}번: 결과 단어가 달라요`);
    ok((await bottom('.result .ob-btn.coral')) <= 568, `언제 귀 ${i + 1}번: 다음 버튼이 SE 화면 밖 (${await bottom('.result .ob-btn.coral')})`);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(300);
  }
  await p.waitForTimeout(900);
  ok(await p.getByRole('heading', { name: '10개 중 9개 알아들었어요' }).count(), '언제 귀 점수가 이상해요');
  ok((await p.locator('.wn-row button').count()) === 10 && (await p.locator('.wn-row .miss').count()) === 1, '내 시간 줄이 이상해요');
  const s = await saved();
  ok(s.whenEar?.[qs[0].id] === 0 && s.whenEar?.[qs[1].id] === 1 && s.lastDrill?.whn?.ok === 9, `언제 귀 기록이 이상해요: ${JSON.stringify(s.whenEar)}`);
  ok(((await api('/words')) || []).some((w) => w.key === whenWords([qs[0]])[0].key), '놓친 말이 복습에 안 들어갔어요');
  await p.getByRole('button', { name: '놓친 말만 다시' }).click(); await p.waitForTimeout(700);
  ok((await text(p, '.dr-page')).includes(whenRound(today, 1, [qs[0].id])[0].ko), '놓친 말만 한 판이 안 열려요');
  await ctx.close();
}

// 따로따로인 것끼리 넷씩 동시에
const jobs = [heard, when, heardGame, ruleBoard, ...RULE.map((id) => () => ruleTalk(id))];
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { fail.push(`${j.name || '대화'}: ${String(e.message).split('\n').slice(0, 3).join(' ')}`); } } }));
await b.close();
console.log(fail.length ? '✗ ' + fail.join('\n✗ ') : '시안 35: 방금 들은 말 찾기 · 살짝 알려 줄 때 · 언제 귀 문제 없음');
if (fail.length) process.exit(1);
