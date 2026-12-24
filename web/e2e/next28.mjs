// 시안 28 (concept 11-139) 해 보기
//  B 곤란할 때 대화 5개: 학습 판에 "곤란할 때" 표시, 알아듣기 판 · 대답하기 판을 아이폰 SE(320×568)에서 끝까지 (뜻 보기 · 대답 5개가 화면 안)
//  C 하카타 말 · 홋카이도 말: 여행지가 후쿠오카면 라멘집 첫 줄이 하카타 말 + "하카타 말" 표시 + 맞히면 "도쿄 말로는",
//    홋카이도면 버스 정류장이 홋카이도 말, 복습 탭 카드 · 내 정보 줄(여행 따라 · 늘 · 끄기), 끄면 도쿄 말
//  A 옆 테이블 엿듣기: 두 사람 말 → 무슨 얘기인지 5지선다 → 딸깍 + 들리면 되는 단어 셋 + 끼어들 한마디, 한 판 3장면, 연습 기록
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next28.mjs
import { rvTile } from './rv.mjs';
import { talkById } from '../src/content/build.js';
import { HAKATA_LINES, HOKKAIDO_LINES, HAKATA_WORDS } from '../src/content/dialect.js';
import { ovhRound } from '../src/lib/overhear.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const VIS = 'next28-' + Date.now();
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0, askMode: false } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
const setStore = (patch) => p.evaluate((x) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); localStorage.setItem('oracy.v1', JSON.stringify({ ...s, ...x, settings: { ...s.settings, ...(x.settings || {}) } })); }, patch);
const TAGS = /반말|오사카 말|하카타 말|홋카이도 말/g;
const said = async (sel = '.tk-b.them.guess .tk-main') => (await p.locator(sel).first().innerText()).replace(TAGS, '').trim();
const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
// 들린 한글 발음 → 뜻 (원래 줄 · 다른 말투 · 동네 말)
const meanOf = (talk, ko) => {
  for (const s of talk.steps) if (s.type === 'them') {
    if (s.line.ko === ko || s.kansai?.ko === ko || s.hakata?.ko === ko || s.hokkaido?.ko === ko || s.okinawa?.ko === ko) return s.line.mean;
    const a = s.alts.find((x) => x.ko === ko);
    if (a) return a.mean || s.line.mean;
  }
  return null;
};

// ---------- B 곤란할 때 대화 5개 ----------
const TROUBLE = ['koban', 'madoguchi', 'kusuri', 'hotelkey', 'michi'];
await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1200);
// Lv1 판에는 Lv1 대화 셋(약국 · 호텔 프런트 · 골목)
ok((await p.locator('.spot .lr-arc', { hasText: '곤란할 때' }).count()) === 3, `Lv1 학습 판 "곤란할 때" 표시가 3개가 아니에요 (${await p.locator('.spot .lr-arc', { hasText: '곤란할 때' }).count()})`);
ok(!(await wide()), '학습 판이 320 폭을 넘쳐요');
for (const id of TROUBLE) {
  const talk = talkById(id);
  ok(talk && talk.trouble, `${id} 대화가 없어요`);
  // 알아듣기 판
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1200);
  let heard = 0;
  for (let g = 0; g < 50 && !(await done()); g++) {
    if (await p.locator('.opt.mint').count()) {
      const ko = await said();
      const m = meanOf(talk, ko);
      if (!m) { fail.push(`${id} 알아듣기: 상대 말을 못 찾음 ${ko}`); break; }
      await p.waitForTimeout(300);
      const bt = await bottom('.opt.mint');
      if (bt > 568) fail.push(`${id} 알아듣기: 뜻 보기가 SE 화면 밖 (${bt}/568)`);
      await p.locator('.opt.mint', { hasText: m }).first().click(); await p.waitForTimeout(450);
      heard++;
      const say = p.getByRole('button', { name: '내 대답 듣기' });
      if (await say.count()) { await say.click(); await p.waitForTimeout(400); }
      continue;
    }
    const n = p.locator('.result .ob-btn.coral');
    if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); continue; }
    await p.waitForTimeout(300);
  }
  ok(await done(), `${id} 알아듣기 판을 끝내지 못했어요`);
  ok(heard >= 4, `${id} 알아듣기 판에서 맞힌 상대 말이 ${heard}개뿐이에요`);
  // 대답하기 판
  await p.goto(BASE + '/talk/' + id + '?again=1'); await p.waitForTimeout(1200);
  let picked = 0;
  for (let g = 0; g < 50 && !(await done()); g++) {
    if (await p.locator('.opt-row').count()) {
      const ko = (await p.locator('.tk-b.them .tk-main').last().innerText()).replace(TAGS, '').trim();
      const s = talk.steps.find((x, i) => x.type === 'them' && (x.line.ko === ko || x.alts.some((a) => a.ko === ko)) && talk.steps[i + 1]?.type === 'me');
      if (!s) { fail.push(`${id} 대답하기: 상대 말을 못 찾음 ${ko}`); break; }
      await p.waitForTimeout(650);
      const bt = await bottom('.opts > *');
      if (bt > 568) fail.push(`${id} 대답하기: 다섯째 대답이 화면 밖 (${bt}/568)`);
      const me = talk.steps[s.idx + 1];
      const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
      const right = me.options.find((o) => shown.includes(o.natural.ko));
      if (!right) { fail.push(`${id} 대답하기: 맞는 대답이 보기에 없어요`); break; }
      await p.locator('.opt').nth(shown.indexOf(right.natural.ko)).click(); await p.waitForTimeout(550);
      picked++;
      for (let k = 0; k < 2; k++) { const n = p.locator('.result .ob-btn.coral'); if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); } }
      continue;
    }
    const n = p.locator('.result .ob-btn.coral');
    if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); continue; }
    await p.waitForTimeout(300);
  }
  ok(await done(), `${id} 대답하기 판을 끝내지 못했어요`);
  ok(picked >= 4, `${id} 대답하기 판에서 고른 대답이 ${picked}개뿐이에요`);
  ok(!(await wide()), `${id} 대화 끝 화면이 320 폭을 넘쳐요`);
}

// ---------- C 하카타 말 · 홋카이도 말 ----------
const d = new Date(Date.now() + 10 * 864e5).toLocaleDateString('sv-SE');
// 여행지 없음: 라멘집은 도쿄 말
await p.goto(BASE + '/talk/ramen'); await p.waitForTimeout(1300);
ok((await said()) !== HAKATA_LINES['ramen:0'].ko, '여행지가 없는데 하카타 말로 들려줘요');
// 후쿠오카
await setStore({ trip: { date: d, area: 'fukuoka' } });
await p.goto(BASE + '/review?shelf=mean'); await p.waitForTimeout(1200);
ok(await (await rvTile(p, '하카타 말')).count(), '여행지가 후쿠오카인데 복습 탭에 하카타 말 줄이 없어요');
ok(!(await (await rvTile(p, '홋카이도 말')).count()), '여행지가 후쿠오카인데 홋카이도 말 줄이 있어요');
if (await (await rvTile(p, '하카타 말')).count()) {
  await (await rvTile(p, '하카타 말')).click(); await p.waitForTimeout(500);
  ok((await p.locator('.ks-word').count()) === HAKATA_WORDS.length, `하카타 말 단어가 ${HAKATA_WORDS.length}개가 아니에요`);
  ok(!(await wide()), '하카타 말 창이 320 폭을 넘쳐요');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
}
await p.goto(BASE + '/talk/ramen'); await p.waitForTimeout(1300);
const rm = talkById('ramen');
ok((await said()) === HAKATA_LINES['ramen:0'].ko, `라멘집 첫 줄이 하카타 말이 아니에요 (${await said()})`);
ok((await p.locator('.ks-tag', { hasText: '하카타 말' }).count()) > 0, '"하카타 말" 표시가 없어요');
ok((await bottom('.opt.mint')) <= 568, `하카타 말 뜻 보기가 SE 화면 밖 (${await bottom('.opt.mint')})`);
await p.locator('.opt.mint', { hasText: meanOf(rm, await said()) }).first().click(); await p.waitForTimeout(600);
ok(await p.locator('.ks-std', { hasText: '도쿄 말로는' }).count(), '하카타 말을 맞혔는데 "도쿄 말로는"이 없어요');
ok((await p.locator('.ks-std').innerText()).includes(rm.steps[0].line.ko), '"도쿄 말로는"에 원래 줄이 없어요');
// 홋카이도
await setStore({ trip: { date: d, area: 'hokkaido' } });
await p.goto(BASE + '/talk/snowbus'); await p.waitForTimeout(1300);
ok((await said()) === HOKKAIDO_LINES['snowbus:0'].ko, `버스 정류장 첫 줄이 홋카이도 말이 아니에요 (${await said()})`);
ok((await p.locator('.ks-tag', { hasText: '홋카이도 말' }).count()) > 0, '"홋카이도 말" 표시가 없어요');
await p.goto(BASE + '/talk/ramen'); await p.waitForTimeout(1300);
ok((await said()) !== HAKATA_LINES['ramen:0'].ko, '여행지가 홋카이도인데 라멘집이 하카타 말이에요');
// 내 정보: 줄 셋, 하카타 말 "늘"
await p.goto(BASE + '/me'); await p.waitForTimeout(1000);
await p.locator('.me-li', { hasText: '대화 방식' }).click(); await p.waitForTimeout(300);
for (const name of ['오사카 말', '하카타 말', '홋카이도 말']) ok(await p.getByRole('group', { name: new RegExp(name) }).count(), `내 정보에 "${name}" 줄이 없어요`);
const hg = p.getByRole('group', { name: /하카타 말/ });
if (await hg.count()) { await hg.getByRole('button', { name: '늘' }).click(); await p.waitForTimeout(200); }
ok((await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).settings.hakata)) === 'on', '하카타 말 "늘"을 기억하지 않았어요');
ok(!(await wide()), '내 정보가 320 폭을 넘쳐요');
await setStore({ settings: { hokkaido: 'off' } });
await p.goto(BASE + '/talk/snowbus'); await p.waitForTimeout(1300);
ok((await said()) !== HOKKAIDO_LINES['snowbus:0'].ko, '홋카이도 말을 껐는데 홋카이도 말로 들려줘요');
await p.goto(BASE + '/talk/ramen'); await p.waitForTimeout(1300);
ok((await said()) === HAKATA_LINES['ramen:0'].ko, '하카타 말을 "늘"로 켰는데 라멘집이 도쿄 말이에요');
await setStore({ trip: null, settings: { hakata: 'trip', hokkaido: 'trip' } });

// ---------- A 옆 테이블 엿듣기 ----------
await p.goto(BASE + '/review'); await p.waitForTimeout(1000);
const ovTile = await rvTile(p, '옆 테이블 엿듣기');
ok(await ovTile.count(), '복습 탭 길게 듣기 칸에 "옆 테이블 엿듣기"가 없어요');
await ovTile.click(); await p.waitForTimeout(800);
ok(p.url().endsWith('/overhear'), '옆 테이블 엿듣기로 가지 않았어요');
const today = await p.evaluate(() => new Date().toLocaleDateString('sv-SE'));
const oq = ovhRound(today, 0);
const waitOpts = async () => { for (let k = 0; k < 80 && !(await p.locator('.oh-opt').count()); k++) await p.waitForTimeout(250); };
for (let k = 0; k < oq.length; k++) {
  const sc = oq[k];
  await waitOpts();
  ok((await p.locator('.oh-b').count()) === sc.lines.length, `엿듣기 ${sc.id}: 말풍선이 ${sc.lines.length}개가 아니에요`);
  ok((await p.locator('.oh-b.w1').count()) > 0 && (await p.locator('.oh-b.w2').count()) > 0, `엿듣기 ${sc.id}: 두 사람 말풍선이 아니에요`);
  ok(!(await p.locator('.oh-mean').count()), `엿듣기 ${sc.id}: 맞히기 전에 뜻이 보여요`);
  const bt = await bottom('.oh-opt');
  ok(bt <= 568, `엿듣기 ${sc.id}: 다섯째 보기가 SE 화면 밖 (${bt}/568)`);
  ok((await p.locator('.oh-opt').count()) === 5, `엿듣기 ${sc.id}: 보기가 5개가 아니에요`);
  if (k === 1) {
    // 두 번 튕기면 답을 보여 주고 넘어가요
    const wrong = sc.options.filter((o) => o !== sc.answer);
    await p.locator('.oh-opt', { hasText: wrong[0] }).click(); await p.waitForTimeout(500);
    ok(await p.locator('.oh-fb').count(), '엿듣기: 한 번 튕겼는데 "퉁!"이 없어요');
    await waitOpts();
    await p.locator('.oh-opt', { hasText: wrong[1] }).click(); await p.waitForTimeout(600);
    ok((await p.locator('.oh-res h3').innerText()).startsWith('퉁.'), '엿듣기: 두 번 튕겼는데 답을 안 보여 줘요');
  } else {
    await p.locator('.oh-opt', { hasText: sc.answer }).click(); await p.waitForTimeout(600);
    ok((await p.locator('.oh-res h3').innerText()).includes('딸깍! ' + sc.gist), `엿듣기 ${sc.id}: 딸깍이 없어요`);
  }
  ok((await p.locator('.oh-mean').count()) === sc.lines.length, `엿듣기 ${sc.id}: 맞힌 뒤 줄마다 뜻이 없어요`);
  ok((await p.locator('.oh-res .oh-kw button').count()) === 3, `엿듣기 ${sc.id}: 들리면 되는 단어가 셋이 아니에요`);
  ok((await p.locator('.oh-join b').innerText()) === sc.join.ko, `엿듣기 ${sc.id}: 끼어들 한마디가 이상해요`);
  ok(!(await wide()), `엿듣기 ${sc.id}: 320 폭을 넘쳐요`);
  await p.locator('.oh-res .ob-btn.coral').click(); await p.waitForTimeout(500);
}
ok((await p.locator('.result h3').innerText()).includes('3장면 중 2장면'), `엿듣기 결과가 "3장면 중 2장면"이 아니에요 (${await p.locator('.result h3').innerText()})`);
ok((await p.locator('.oh-sum-row.miss').count()) === 1, '엿듣기 결과에 놓친 장면 표시가 없어요');
const ld = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).lastDrill?.ovh);
ok(ld && ld.ok === 2 && ld.total === 3, '엿듣기 지난번 점수(2/3)를 기억하지 않았어요');
await p.waitForTimeout(600);
const rv = await p.evaluate(async (v) => (await fetch('/api/v1/words', { headers: { 'X-Visitor-Id': v } })).json(), VIS);
const ovKeys = rv.filter((w) => w.key.startsWith('ovh:'));
ok(ovKeys.length >= 3, `놓친 장면 단어가 복습에 안 들어갔어요 (${ovKeys.length})`);
await p.locator('.ob-btn.coral', { hasText: '놓친 장면 넣어 한 판 더' }).click(); await p.waitForTimeout(600);
const oq2 = ovhRound(today, 1, { prefer: [oq[1].id] });
ok(oq2[0].id === oq[1].id, '다시 한 판에 놓친 장면이 먼저 오지 않아요');
await waitOpts();
ok((await p.locator('.oh-b').first().innerText()).includes(oq2[0].lines[0].ko), '다시 한 판 첫 장면이 놓친 장면이 아니에요');

if (errs.length) fail.push('화면 오류: ' + errs.join(' | '));
await b.close();
console.log('[next28] ' + (fail.length ? '✗ ' + fail.join('\n✗ ') : '곤란할 때 대화 5개 두 판 · 하카타 말 · 홋카이도 말 · 옆 테이블 엿듣기 문제 없음'));
if (fail.length) process.exit(1);
