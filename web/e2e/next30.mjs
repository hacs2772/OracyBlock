// 시안 30 (concept 11-141) 해 보기
//  A 여행지 두 곳 이상: 내 정보 › 여행 날짜에서 "+ 한 곳 더"로 오사카 3일 → 교토 · 나라 2일, 꼭 만날 곳 6칸(지역 칸 둘이 맨 뒤 가는 순서대로),
//    여행 넷째 날 홈 "4일째 · 오늘은 교토" + 다음 대화는 교토 칸부터, 홋카이도 2일 → 도쿄 2일이면 셋째 날부터 홋카이도 말이 꺼져요
//  B 좋아하는 것 이야기 대화 5개: 학습 판 "좋아하는 것" 표시, 대화 5개를 SE(320×568)에서 끝까지
//  C 전화로 듣기 대화 5개: 학습 판 "전화" 표시, 무대에 통화 줄("통화 중 0:0x") + 말풍선 옆 전화기, 내 이름을 불러요, 대화 5개 끝까지
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next30.mjs
import { talkById } from '../src/content/build.js';
import { HOKKAIDO_LINES } from '../src/content/dialect.js';
import { noiseKind } from '../src/lib/noise.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const VIS = 'next30-' + Date.now();
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, levelCheckOffer: false, level: 1, settings: { autoNext: false, preWords: 0, askMode: false } }));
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
    if (ko.endsWith(s.line.ko) || s.hokkaido?.ko === ko) return s.line.mean; // 내 이름이 앞에 붙어도
    const a = s.alts.find((x) => ko.endsWith(x.ko));
    if (a) return a.mean || s.line.mean;
  }
  return null;
};
/** 알아듣기 판을 끝까지 (뜻 보기 5개가 SE 화면 안인지도) */
async function hearAll(id, each) {
  const talk = talkById(id);
  let heard = 0;
  for (let g = 0; g < 50 && !(await done()); g++) {
    if (await p.locator('.opt.mint').count()) {
      const ko = await said();
      const m = meanOf(talk, ko);
      if (!m) { fail.push(`${id}: 상대 말을 못 찾음 ${ko}`); break; }
      await p.waitForTimeout(300);
      if (each) await each(heard, ko);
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
const day = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('sv-SE');

// ---------- A 여행지 두 곳 이상 ----------
await p.goto(BASE + '/me'); await p.waitForTimeout(1000);
await p.locator('.me-li', { hasText: '여행 날짜' }).click(); await p.waitForTimeout(400);
await p.locator('#trip-date').fill(day(10));
await p.locator('.trp-areas .seg', { hasText: '오사카' }).click();
await p.locator('.trp-leg-add').click(); await p.waitForTimeout(200);
ok((await p.locator('.trp-leg').count()) === 2, '"+ 한 곳 더"를 눌렀는데 가는 곳이 두 줄이 아니에요');
ok(!(await p.locator('.ob-btn.coral', { hasText: '저장' }).isEnabled()), '둘째 곳을 안 골랐는데 저장이 눌려요');
await p.locator('.trp-leg-a').nth(1).selectOption('kansai');
ok((await p.locator('.trp-leg-d b').nth(0).innerText()).trim() === '3일' && (await p.locator('.trp-leg-d b').nth(1).innerText()).trim() === '2일', '처음 날 수가 3일 · 2일이 아니에요');
ok(!(await wide()), '여행 날짜 창(두 곳)이 320 폭을 넘쳐요');
await p.locator('.trp-leg-add').click(); await p.waitForTimeout(200);
ok((await p.locator('.trp-leg').count()) === 3 && !(await p.locator('.trp-leg-add').count()), '세 곳까지 넣으면 "+ 한 곳 더"가 사라져야 해요');
await p.locator('.trp-leg-x').nth(2).click(); await p.waitForTimeout(200);
await p.locator('.ob-btn.coral', { hasText: '저장' }).click(); await p.waitForTimeout(600);
const tr = (await getStore()).trip;
ok(JSON.stringify(tr?.legs) === JSON.stringify([{ area: 'osaka', days: 3 }, { area: 'kansai', days: 2 }]) && tr.area === 'osaka', `저장한 여행지가 이상해요 (${JSON.stringify(tr)})`);
ok(await p.locator('.me-li', { hasText: '오사카 → 교토 · 나라' }).count(), '내 정보 여행 날짜 줄에 "오사카 → 교토 · 나라"가 없어요');

await p.goto(BASE + '/'); await p.waitForTimeout(1500);
ok(await p.locator('.hm-stat', { hasText: '꼭 만날 곳 0/6' }).count() || await p.getByText('꼭 만날 곳 0/6').count(), '홈 상태 줄에 "꼭 만날 곳 0/6"이 없어요');
await p.getByText('꼭 만날 곳 0/6').first().click(); await p.waitForTimeout(500);
const cells = (await p.locator('.hm-must-s').allInnerTexts()).map((t) => t.trim());
ok(cells.length === 6, `꼭 만날 곳이 6칸이 아니에요 (${cells.length})`);
ok(cells[4]?.startsWith('오사카 · ') && cells[5]?.startsWith('교토 · 나라 · '), `지역 칸 둘이 맨 뒤에 가는 순서대로가 아니에요 (${cells.join(' / ')})`);
ok(await p.getByText('오사카 3일 → 교토 · 나라 2일').count(), '꼭 만날 곳 창에 "오사카 3일 → 교토 · 나라 2일"이 없어요');
ok(!(await wide()), '꼭 만날 곳 창이 320 폭을 넘쳐요');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);

// 여행 넷째 날 = 교토
await setStore({ trip: { date: day(-3), area: 'osaka', legs: [{ area: 'osaka', days: 3 }, { area: 'kansai', days: 2 }] } });
await p.goto(BASE + '/'); await p.waitForTimeout(1500);
ok(await p.getByText('4일째 · 오늘은 교토').count(), '여행 넷째 날 홈에 "4일째 · 오늘은 교토"가 없어요');
ok(!(await wide()), '여행 중 홈이 320 폭을 넘쳐요');
const st = p.locator('.hm-stat').first();
if (await st.count()) ok((await st.boundingBox()).height < 44, `여행 중 홈 상태 줄이 너무 높아요 (${(await st.boundingBox()).height})`);
const kyoto = ['nara', 'photo', 'sado', 'shukubo'].map((id) => talkById(id).place);
const place = (await p.locator('.hm-place').innerText()).trim();
ok(kyoto.includes(place), `여행 넷째 날 다음 대화가 교토 칸이 아니에요 (${place})`);
await p.getByText('꼭 만날 곳 0/6').first().click(); await p.waitForTimeout(500);
ok((await p.locator('.hm-must-c').count()) === 6, '여행 중 꼭 만날 곳이 6칸이 아니에요');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
// 여행이 끝나고 7일까지는 보이고, 그 뒤에는 사라져요 (5일 + 7일)
await setStore({ trip: { date: day(-11), area: 'osaka', legs: [{ area: 'osaka', days: 3 }, { area: 'kansai', days: 2 }] } });
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
ok(await p.getByText(/여행 12일째/).count(), '두 곳 여행이 끝나고 일주일 안인데 여행 줄이 없어요');
await setStore({ trip: { date: day(-13), area: 'osaka', legs: [{ area: 'osaka', days: 3 }, { area: 'kansai', days: 2 }] } });
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
ok(!(await p.getByText(/여행 \d+일째/).count()), '두 곳 여행이 끝나고 일주일이 지났는데 여행 줄이 남아 있어요');

// 말투도 그날 도시 따라: 홋카이도 2일 → 도쿄 2일
const hk = Object.keys(HOKKAIDO_LINES).find((k) => k.endsWith(':0')).split(':')[0];
const hkLeg = { area: 'hokkaido', legs: [{ area: 'hokkaido', days: 2 }, { area: 'tokyo', days: 2 }] };
await setStore({ trip: { date: day(-1), ...hkLeg } });
await p.goto(BASE + '/talk/' + hk); await p.waitForTimeout(1300);
ok((await p.locator('.ks-tag', { hasText: '홋카이도 말' }).count()) > 0, `홋카이도에 있는 둘째 날인데 ${hk} 첫 줄이 홋카이도 말이 아니에요`);
await setStore({ trip: { date: day(-2), ...hkLeg } });
await p.goto(BASE + '/talk/' + hk); await p.waitForTimeout(1300);
if (await p.getByRole('button', { name: '처음부터' }).count()) { await p.getByRole('button', { name: '처음부터' }).click(); await p.waitForTimeout(600); }
ok(!(await p.locator('.ks-tag', { hasText: '홋카이도 말' }).count()), '도쿄로 옮긴 셋째 날인데 홋카이도 말이 나와요');
await setStore({ trip: null });

// ---------- B 좋아하는 것 이야기 ----------
const HOBBY = ['karaoke2', 'panda', 'seichi', 'bijutsu', 'record'];
await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1200);
ok((await p.locator('.spot .lr-arc', { hasText: '좋아하는 것' }).count()) === 2, `Lv1 학습 판 "좋아하는 것" 표시가 2개가 아니에요 (${await p.locator('.spot .lr-arc', { hasText: '좋아하는 것' }).count()})`);
for (const id of HOBBY) {
  ok(talkById(id)?.hobby, `${id} 대화가 없어요`);
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1200);
  await hearAll(id);
}

// ---------- C 전화로 듣기 ----------
const PHONE = ['telgh', 'telfront', 'telyoyaku', 'telwasure', 'teltaxi'];
await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1200);
ok((await p.locator('.spot .lr-arc', { hasText: '전화' }).count()) === 2, `Lv1 학습 판 "전화" 표시가 2개가 아니에요 (${await p.locator('.spot .lr-arc', { hasText: '전화' }).count()})`);
ok(PHONE.every((id) => noiseKind(id) === 'phone'), '전화 대화의 주변 소리가 전화 잡음이 아니에요');
await setStore({ myName: { name: '김지훈' } });
for (const id of PHONE) {
  ok(talkById(id)?.phone, `${id} 대화가 없어요`);
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1500);
  ok(await p.locator('.tk-call', { hasText: '통화 중 0:0' }).count(), `${id} 무대에 "통화 중" 줄이 없어요`);
  ok(await p.locator('.tk-row.them .ph-face').count(), `${id} 말풍선 옆이 전화기가 아니에요`);
  ok(!(await p.locator('.tk-row.them svg.face:not(.ph-face)').count()), `${id} 말풍선 옆에 얼굴이 있어요`);
  let named = !['telgh', 'telyoyaku', 'telwasure'].includes(id);
  await hearAll(id, async (n, ko) => { if (ko.startsWith('키무 사마, ')) named = true; });
  ok(named, `${id} 셋째 줄에서 내 이름(키무 사마)을 안 불러요`);
}
await p.goto(BASE + '/talk/telgh'); await p.waitForTimeout(1200);
if (await p.getByRole('button', { name: '처음부터' }).count()) { await p.getByRole('button', { name: '처음부터' }).click(); await p.waitForTimeout(600); }
ok(await p.locator('.tk-rp', { hasText: '모- 이찌도' }).count(), '전화 대화에 "모- 이찌도" 되묻기가 없어요');
ok((await bottom('.tk-call')) <= 568 && !(await wide()), '통화 줄이 화면 밖이거나 320 폭을 넘쳐요');

if (errs.length) fail.push('화면 오류: ' + errs.join(' | '));
await b.close();
console.log('[next30] ' + (fail.length ? '✗ ' + fail.join('\n✗ ') : '여행지 두 곳 · 꼭 만날 곳 · 그날 도시 · 말투 · 좋아하는 것 대화 5개 · 전화 대화 5개 문제 없음'));
if (fail.length) process.exit(1);
