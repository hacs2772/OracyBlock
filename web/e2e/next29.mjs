// 시안 29 (concept 11-140) 해 보기
//  A 오늘 10분: 홈 큰 버튼 "오늘 10분 시작" + 순서 한 줄(대화 › 놓친 단어 n › 숫자 귀) → 대화 끝 "다음은 놓친 단어" 카드
//    → 중간에 홈으로 나가도 "이어서" → 단어 복습 → "다음은 숫자 귀" → 숫자 귀 한 판 → "오늘 10분 끝" 줄 → 끝 화면(세 줄 결과) → 홈은 평소대로
//  B 일본에 내리자마자 대화 5개: 학습 판 "도착 날" 표시, 출발 날 홈 "도착하면 듣는 말", 알아듣기 판을 SE(320×568)에서 끝까지
//  C 오키나와: 여행지가 오키나와면 소바집 첫 줄이 오키나와 말 + 표시 + "도쿄 말로는", 복습 탭 카드 10단어, 내 정보 줄, 대화 5개 끝까지
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next29.mjs
import { rvTile } from './rv.mjs';
import { talkById } from '../src/content/build.js';
import { OKINAWA_LINES, OKINAWA_WORDS } from '../src/content/dialect.js';
import { numRound } from '../src/lib/numbers.js';
import { SHELVES } from '../src/lib/shelf.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const VIS = 'next29-' + Date.now();
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, levelCheckOffer: false, settings: { autoNext: false, preWords: 0, askMode: false } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
const setStore = (patch) => p.evaluate((x) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); localStorage.setItem('oracy.v1', JSON.stringify({ ...s, ...x, settings: { ...s.settings, ...(x.settings || {}) } })); }, patch);
const getStore = () => p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')));
const TAGS = /반말|오사카 말|하카타 말|홋카이도 말|오키나와 말/g;
const said = async (sel = '.tk-b.them.guess .tk-main') => (await p.locator(sel).first().innerText()).replace(TAGS, '').trim();
const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
const meanOf = (talk, ko) => {
  for (const s of talk.steps) if (s.type === 'them') {
    if (s.line.ko === ko || s.kansai?.ko === ko || s.hakata?.ko === ko || s.hokkaido?.ko === ko || s.okinawa?.ko === ko) return s.line.mean;
    const a = s.alts.find((x) => x.ko === ko);
    if (a) return a.mean || s.line.mean;
  }
  return null;
};
/** 알아듣기 판을 끝까지 (뜻 보기 5개가 SE 화면 안인지도) */
async function hearAll(id) {
  const talk = talkById(id);
  let heard = 0;
  for (let g = 0; g < 50 && !(await done()); g++) {
    if (await p.locator('.opt.mint').count()) {
      const ko = await said();
      const m = meanOf(talk, ko);
      if (!m) { fail.push(`${id}: 상대 말을 못 찾음 ${ko}`); break; }
      await p.waitForTimeout(300);
      const bt = await bottom('.opt.mint');
      if (bt > 568) fail.push(`${id}: 뜻 보기가 SE 화면 밖 (${bt}/568)`);
      await p.locator('.opt.mint', { hasText: m }).first().click(); await p.waitForTimeout(450);
      heard++;
      const sy = p.getByRole('button', { name: '내 대답 듣기' });
      if (await sy.count()) { await sy.click(); await p.waitForTimeout(400); }
      continue;
    }
    const n = p.locator('.result .ob-btn.coral');
    if (await n.count()) { await n.first().click(); await p.waitForTimeout(400); continue; }
    await p.waitForTimeout(300);
  }
  ok(await done(), `${id} 알아듣기 판을 끝내지 못했어요`);
  ok(heard >= 4, `${id} 알아듣기 판에서 맞힌 상대 말이 ${heard}개뿐이에요`);
  ok(!(await wide()), `${id} 대화 끝 화면이 320 폭을 넘쳐요`);
}

const today = await p.evaluate(() => new Date().toLocaleDateString('sv-SE'));

// ---------- A 오늘 10분 ----------
await p.goto(BASE + '/'); await p.waitForTimeout(600);
// 오늘 볼 놓친 단어 셋 (엿듣기에서 놓친 것처럼) + 연습장은 오늘 다 해서 숫자 귀로
const SEED = [['ovh:てつだう', '테쯔다우', '돕다', 'てつだう'], ['ovh:まつり', '마쯔리', '축제', 'まつり'], ['ovh:ふうりん', '후-링', '풍경', 'ふうりん']];
await p.evaluate(async ([v, ws]) => fetch('/api/v1/drill', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Visitor-Id': v }, body: JSON.stringify({ game: 'ovh', total: 3, ok: 0, words: ws.map(([key, ko, mean, say]) => ({ key, ko, mean, say })) }) }), [VIS, SEED]);
const keys = SHELVES.flatMap(([, , ks]) => ks);
await setStore({ lastDrill: Object.fromEntries(keys.map((k) => [k, { ok: 10, total: 10, day: today }])) });
await p.goto(BASE + '/'); await p.waitForTimeout(1500);
const line = async () => (await p.locator('.t10-line').first().innerText()).replace(/\s+/g, ' ').trim();
ok(await p.locator('.hm-course').count(), '홈에 오늘 10분 순서 줄이 없어요');
if (await p.locator('.hm-course').count()) ok((await line()) === '대화 › 놓친 단어 3 › 숫자 귀', `순서 줄이 이상해요 (${await line()})`);
ok(await p.getByRole('button', { name: '오늘 10분 시작' }).count(), '홈 큰 버튼이 "오늘 10분 시작"이 아니에요');
ok(await p.getByRole('button', { name: '대화만 하기' }).count(), '"대화만 하기"가 없어요');
ok((await bottom('.hm-t10')) <= 568, `오늘 10분 버튼이 SE 화면 밖 (${await bottom('.hm-t10')})`);
ok(!(await wide()), '홈이 320 폭을 넘쳐요');
const nextPlace = (await p.locator('.hm-place').innerText()).trim();
await p.getByRole('button', { name: '오늘 10분 시작' }).click(); await p.waitForTimeout(1200);
const talkId = p.url().split('/talk/')[1]?.split('?')[0];
ok(talkId && talkById(talkId)?.place === nextPlace, `오늘 10분이 홈의 다음 대화로 가지 않았어요 (${p.url()})`);
await hearAll(talkId);
ok(await p.locator('.t10-next', { hasText: '다음은 놓친 단어 3개' }).count(), '대화 끝에 "다음은 놓친 단어 3개" 카드가 없어요');
ok(await p.locator('.t10-next-w', { hasText: '테쯔다우' }).count(), '다음 칸 카드에 놓친 단어가 안 보여요');
ok(!(await p.locator('.tk-nx').count()), '오늘 10분인데 "다음 대화" 카드도 나와요');
ok((await getStore()).today10?.step === 'words', '대화를 끝냈는데 다음 칸이 단어가 아니에요');
// 중간에 나가면 홈에서 이어서
await p.locator('.tk-nx-home', { hasText: '여기서 그만하기' }).click(); await p.waitForTimeout(1300);
ok(await p.getByRole('button', { name: '이어서 · 놓친 단어 3개' }).count(), '중간에 나갔는데 홈에 "이어서 · 놓친 단어 3개"가 없어요');
ok(await p.locator('.t10-step.done', { hasText: '대화' }).count() && await p.locator('.t10-step.now', { hasText: '놓친 단어 3' }).count(), '홈 순서 줄에 지난 칸 · 지금 칸 표시가 없어요');
await p.getByRole('button', { name: '이어서 · 놓친 단어 3개' }).click(); await p.waitForTimeout(1500);
ok(p.url().includes('/review?course=1'), `놓친 단어로 가지 않았어요 (${p.url()})`);
const MEAN = Object.fromEntries(SEED.map(([, ko, mean]) => [ko, mean]));
for (let k = 0; k < 3; k++) {
  const ko = (await p.locator('.card.strong div[style*="font-size: 32"]').first().innerText()).trim();
  ok(MEAN[ko], `단어 복습에 모르는 단어 ${ko}`);
  await p.locator('.opt', { hasText: MEAN[ko] }).first().click(); await p.waitForTimeout(500);
  await p.locator('.result .ob-btn.coral').first().click(); await p.waitForTimeout(600);
}
ok(await p.locator('.rv-t10 h3', { hasText: '놓친 단어 3개 중 3개' }).count(), '단어 복습 끝 "놓친 단어 3개 중 3개"가 없어요');
ok(await p.locator('.t10-next', { hasText: '다음은 숫자 귀' }).count(), '단어 복습 끝에 "다음은 숫자 귀" 카드가 없어요');
ok(!(await wide()), '단어 복습 끝이 320 폭을 넘쳐요');
await p.getByRole('button', { name: '숫자 귀 하기' }).click(); await p.waitForTimeout(900);
ok(p.url().includes('/numbers?course=1'), `숫자 귀로 가지 않았어요 (${p.url()})`);
await p.getByRole('button', { name: /^가격/ }).click(); await p.waitForTimeout(700);
const qs = numRound('price', today, 0);
for (let i = 0; i < qs.length; i++) {
  const shown = (await p.locator('.nm-opt').allInnerTexts()).map((t) => t.trim());
  await p.locator('.nm-opt').nth(Math.max(0, shown.indexOf(qs[i].answer))).click(); await p.waitForTimeout(500);
  await p.locator('.result .ob-btn.coral').first().click(); await p.waitForTimeout(500);
}
await p.waitForTimeout(500);
ok(await p.locator('.t10-done').count(), '숫자 귀를 끝냈는데 "오늘 10분 끝" 줄이 없어요');
ok((await getStore()).today10?.step === 'done', '숫자 귀를 끝냈는데 오늘 10분이 끝나지 않았어요');
if (await p.locator('.t10-done').count()) {
  await p.locator('.t10-done').click(); await p.waitForTimeout(1300);
  ok(p.url().endsWith('/today'), '결과 보기가 끝 화면으로 가지 않았어요');
  const rows = (await p.locator('.t10-sum div').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
  ok(rows.length === 3, `끝 화면 결과가 세 줄이 아니에요 (${rows.join(' / ')})`);
  ok(rows[0]?.includes('완성') && rows[1]?.includes('3개 중 3개') && rows[2]?.includes('10 / 10'), `끝 화면 결과가 이상해요 (${rows.join(' / ')})`);
  ok(await p.locator('.t10-floor b').count(), '끝 화면에 쌓은 층이 없어요');
  ok(await p.locator('.t10-tmr', { hasText: '내일은' }).count(), '끝 화면에 "내일은 … 대화부터"가 없어요');
  ok((await bottom('.t10-stop')) <= 568, `끝 화면 "대화 하나 더"가 SE 화면 밖 (${await bottom('.t10-stop')})`);
  ok(!(await wide()), '끝 화면이 320 폭을 넘쳐요');
  await p.getByRole('button', { name: '홈으로' }).last().click(); await p.waitForTimeout(1300);
}
ok(!(await p.locator('.hm-course').count()) && await p.getByRole('button', { name: '대화 시작' }).count(), '오늘 10분을 끝냈는데 홈이 평소대로가 아니에요');

// ---------- B 일본에 내리자마자 대화 5개 ----------
const ARRIVE = ['nyukoku', 'baggage', 'zeikan', 'charge', 'airbus'];
await setStore({ level: 1 });
await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1200);
ok((await p.locator('.spot .lr-arc', { hasText: '도착 날' }).count()) === 3, `Lv1 학습 판 "도착 날" 표시가 3개가 아니에요 (${await p.locator('.spot .lr-arc', { hasText: '도착 날' }).count()})`);
await setStore({ trip: { date: today, area: '' } });
await p.goto(BASE + '/'); await p.waitForTimeout(1500);
ok(await p.locator('.hm-arrive').count(), '출발 날 홈에 "도착하면 듣는 말"이 없어요');
ok(!(await p.locator('.hm-warm-chip', { hasText: '공항' }).count()), '장소 칩에 공항이 또 있어요');
if (await p.locator('.hm-arrive').count()) {
  await p.locator('.hm-arrive').click(); await p.waitForTimeout(900);
  ok(p.url().includes('/warm?p=airport'), `도착하면 듣는 말이 공항 1분으로 가지 않았어요 (${p.url()})`);
}
await setStore({ trip: { date: new Date(Date.now() + 30 * 864e5).toLocaleDateString('sv-SE'), area: '' } });
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
ok(!(await p.locator('.hm-arrive').count()), '출발 한 달 전인데 "도착하면 듣는 말"이 보여요');
for (const id of ARRIVE) {
  ok(talkById(id)?.arrive, `${id} 대화가 없어요`);
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1200);
  await hearAll(id);
}

// ---------- C 오키나와 ----------
const OKI = ['okisoba', 'makishi', 'snorkel', 'shisa', 'minyo'];
const d = new Date(Date.now() + 10 * 864e5).toLocaleDateString('sv-SE');
await setStore({ trip: null });
await p.goto(BASE + '/talk/okisoba'); await p.waitForTimeout(1300);
ok((await said()) !== OKINAWA_LINES['okisoba:0'].ko, '여행지가 없는데 오키나와 말로 들려줘요');
await setStore({ trip: { date: d, area: 'okinawa' } });
await p.goto(BASE + '/talk/okisoba'); await p.waitForTimeout(1300);
const os = talkById('okisoba');
ok((await said()) === OKINAWA_LINES['okisoba:0'].ko, `소바집 첫 줄이 오키나와 말이 아니에요 (${await said()})`);
ok((await p.locator('.ks-tag', { hasText: '오키나와 말' }).count()) > 0, '"오키나와 말" 표시가 없어요');
ok((await bottom('.opt.mint')) <= 568, `오키나와 말 뜻 보기가 SE 화면 밖 (${await bottom('.opt.mint')})`);
await p.locator('.opt.mint', { hasText: meanOf(os, await said()) }).first().click(); await p.waitForTimeout(600);
ok(await p.locator('.ks-std', { hasText: '도쿄 말로는' }).count(), '오키나와 말을 맞혔는데 "도쿄 말로는"이 없어요');
await p.goto(BASE + '/review?shelf=style'); await p.waitForTimeout(1200);
ok(await (await rvTile(p, '오키나와 말')).count(), '여행지가 오키나와인데 복습 탭에 오키나와 말 줄이 없어요');
if (await (await rvTile(p, '오키나와 말')).count()) {
  await (await rvTile(p, '오키나와 말')).click(); await p.waitForTimeout(500);
  ok((await p.locator('.ks-word').count()) === OKINAWA_WORDS.length && OKINAWA_WORDS.length === 10, `오키나와 말 단어가 10개가 아니에요 (${await p.locator('.ks-word').count()})`);
  ok(!(await wide()), '오키나와 말 창이 320 폭을 넘쳐요');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
}
await p.goto(BASE + '/me'); await p.waitForTimeout(1000);
await p.locator('.me-li', { hasText: '대화 방식' }).click(); await p.waitForTimeout(300);
ok(await p.getByRole('group', { name: /오키나와 말/ }).count(), '내 정보에 "오키나와 말" 줄이 없어요');
ok(!(await wide()), '내 정보가 320 폭을 넘쳐요');
for (const id of OKI) {
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1200);
  await hearAll(id);
}
await setStore({ trip: null });

if (errs.length) fail.push('화면 오류: ' + errs.join(' | '));
await b.close();
console.log('[next29] ' + (fail.length ? '✗ ' + fail.join('\n✗ ') : '오늘 10분 끝까지 · 도착 날 대화 5개 · 오키나와 말 · 오키나와 대화 5개 문제 없음'));
if (fail.length) process.exit(1);
