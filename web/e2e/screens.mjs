// 화면 정리 (시안 13, concept 11-124) 해 보기
//  - 홈: 상태 한 줄 · 다음 대화(장소 그림) · 오늘 더. 큰 코랄 버튼은 하나, 아래 안내 버튼 셋 · 작은 탑은 없어요. 390×844에서 스크롤 없이 끝
//  - 복습: 연습장 여섯 칸 · 내 단어 한 줄 → 창 안에 닮은 단어 · 복습 탑
//  - 내 탑: 탑 · 작품 · 기록 칸. 탑 칸에는 귀 지도 · 순위가 없고, 기록 칸에 있어요. 쌓이는 방법 창에 요일 색
//  - 월요일에는 탑 칸 맨 위에 지난주 한 줄 → 누르면 기록 칸
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/screens.mjs
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const VIS = 'scr-' + Date.now();
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 } }));
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const tall = () => p.evaluate(() => document.documentElement.scrollHeight - innerHeight);

// 대화 하나를 끝낸 기록 (작품 · 탑 · 단어가 생겨요)
await p.goto(BASE + '/'); await p.waitForTimeout(800);
const onsen = talkById('onsen');
const bricks = JSON.stringify([...onsen.steps.map((s) => ({ t: s.type === 'them' ? 'mint' : 'coral', s: 0, k: 0, m: '' })), { t: 'yellow', s: 1, k: 0, m: '' }]);
const made = await p.evaluate(async ([v, br]) => {
  const h = { 'Content-Type': 'application/json', 'X-Visitor-Id': v };
  const r = await (await fetch('/api/v1/plays', { method: 'POST', headers: h, body: JSON.stringify({ talkId: 'onsen', level: 1, mode: 'both' }) })).json();
  const f = await fetch(`/api/v1/plays/${r.id}/finish`, { method: 'POST', headers: h, body: JSON.stringify({ crooked: false, bounces: 0, hints: 0, speakN: 0, writeN: 0, chooseN: 5, okN: 5, nearN: 0, rescueN: 0, bricks: br, words: [], fixes: [], turns: [] }) });
  return f.status;
}, [VIS, bricks]);
ok(made === 200, '대화 기록을 만들지 못했어요 ' + made);

// 1) 홈
await p.goto(BASE + '/'); await p.waitForTimeout(1800);
ok(await p.locator('.hm-stat').count() === 1, '홈에 상태 한 줄이 없어요');
ok(/오늘 탑 1\/\d+층/.test(await p.locator('.hm-stat b').innerText()), '상태 줄에 오늘 탑 1층이 없어요: ' + (await p.locator('.hm-stat b').innerText()));
ok(await p.locator('.hm-next .hm-art svg').count() === 1, '다음 대화 카드에 장소 그림이 없어요');
ok(await p.locator('.ob-btn.coral:visible').count() === 1, '홈에 큰 코랄 버튼이 하나가 아니에요: ' + (await p.locator('.ob-btn.coral:visible').count()));
ok(!(await p.locator('.hb-row, .hm-tower, .hm-trip-add').count()), '홈에 옛 안내 버튼 · 작은 탑 · 여행 넣기 줄이 남아 있어요');
ok((await tall()) <= 0, `홈이 390×844 한 화면을 넘어요 (${await tall()}px)`);
await p.setViewportSize({ width: 320, height: 568 });
ok(!(await wide()), '홈이 320 폭을 넘쳐요');

// 2) 복습
await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
ok(await p.locator('.rv-door').count() === 6, '복습 탭에 연습장 칸이 여섯이 아니에요');
ok(!(await p.locator('.plate').count()), '복습 탭에 복습 탑이 그대로 나와요 (내 단어 창 안으로)');
ok(!(await wide()), '복습 탭이 320 폭을 넘쳐요');
await p.locator('.rv-words').click(); await p.waitForTimeout(400);
const ws = p.getByRole('dialog', { name: /내 단어/ });
ok(await ws.locator('.rv-cog').count() === 1, '내 단어 창에 닮은 단어가 없어요');
ok(await ws.getByRole('heading', { name: /복습 탑/ }).count() === 1, '내 단어 창에 복습 탑이 없어요');
ok(!(await wide()), '내 단어 창이 320 폭을 넘쳐요');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);

// 3) 내 탑
await p.goto(BASE + '/tower'); await p.waitForTimeout(1500);
ok(await p.locator('.tw-seg-b').count() === 3, '내 탑 칸이 셋이 아니에요');
ok((await p.locator('.tw-seg-b.on').innerText()).trim() === '탑', '처음 칸이 탑이 아니에요');
ok(await p.getByRole('heading', { name: '내 탑 1층' }).count() === 1, '탑 칸에 내 탑 1층이 없어요');
ok(await p.locator('.tw-stat').count() === 1, '탑 칸에 상태 한 줄이 없어요');
ok(!(await p.locator('.em-card, .ash, .note.warn').count()), '탑 칸에 귀 지도 · 작품 · 빨간 경고가 섞여 있어요');
ok(!(await wide()), '탑 칸이 320 폭을 넘쳐요');
await p.getByRole('button', { name: '? 쌓이는 방법' }).click(); await p.waitForTimeout(300);
ok(await p.getByRole('dialog').locator('[aria-label="요일마다 브릭 색"] span').count() >= 7, '쌓이는 방법 창에 요일 색이 없어요');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
await p.getByRole('tab', { name: '작품' }).click(); await p.waitForTimeout(500);
ok(p.url().includes('tab=art') && await p.locator('.ash-cell').count() >= 1, '작품 칸에 작품이 없어요');
ok(!(await wide()), '작품 칸이 320 폭을 넘쳐요');
await p.getByRole('tab', { name: '기록' }).click(); await p.waitForTimeout(500);
ok(await p.locator('.em-card').count() === 1 && await p.getByRole('heading', { name: '순위' }).count() === 1, '기록 칸에 귀 지도 · 순위가 없어요');
ok(!(await wide()), '기록 칸이 320 폭을 넘쳐요');
await p.reload(); await p.waitForTimeout(1500);
ok((await p.locator('.tw-seg-b.on').innerText()).trim() === '기록', '새로 고치면 기록 칸이 풀려요');

// 4) 다음 주 월요일: 탑 칸 맨 위 지난주 한 줄
const d = new Date(); const mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() + ((8 - d.getDay()) % 7 || 7), 10);
await p.clock.setFixedTime(mon);
await p.goto(BASE + '/tower'); await p.waitForTimeout(1500);
const peek = p.locator('.tw-week');
ok(await peek.count() === 1 && /지난주 1명 만남/.test(await peek.innerText()), '월요일 탑 칸에 지난주 한 줄이 없어요: ' + (await peek.innerText().catch(() => '')));
if (await peek.count()) {
  await peek.click(); await p.waitForTimeout(500);
  ok(await p.locator('.wk-card').count() === 1, '지난주 한 줄을 눌렀는데 기록 칸 카드가 없어요');
}

// 5) 시안 39: 학습 = 동네 한 장(건물 여섯 · 안 목록 · 모든 장소) · 시안 14: 내 정보 한 장 목록
await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1500);
const all = await p.locator('.spot').count();
ok(!(await p.locator('.spot', { hasText: '아직' }).count()), '학습 장소에 "아직" 글씨가 남아 있어요');
await p.goto(BASE + '/learn'); await p.locator('.tn-map').waitFor(); await p.waitForTimeout(700);
const nOf = (c) => Number((c.match(/(\d+)\D*$/) || [])[1] || 0); // "4/10" · "완성 16곳"
const lots = await p.locator('.tn-lot small').allInnerTexts();
ok(lots.length === 6, '동네 건물이 여섯이 아니에요: ' + lots.join(','));
const sum = lots.reduce((a, c) => a + nOf(c), 0);
ok(sum === all, `건물 수 합(${sum})이 모든 장소(${all})와 달라요`);
ok(!(await wide()), '동네가 320 폭을 넘쳐요');
await p.locator('.tn-lot').nth(1).click(); await p.locator('.tn-in').waitFor(); await p.waitForTimeout(300);
ok((await p.locator('.tn-row').count()) === nOf(lots[1]), '건물 안 목록 수가 달라요');
ok(!(await wide()), '건물 안이 320 폭을 넘쳐요');
await p.goto(BASE + '/me'); await p.waitForTimeout(1200);
ok((await p.locator('.me-li').count()) === 11, '내 정보 목록이 열한 줄이 아니에요');
ok(!(await p.locator('.set-h2').count()), '내 정보에 묶음 제목이 남아 있어요 (창으로 옮김)');
await p.locator('.me-li', { hasText: '화면' }).click(); await p.waitForTimeout(300);
ok(await p.getByRole('dialog', { name: '화면' }).getByRole('group', { name: /화면 밝기/ }).count() === 1, '화면 창에 밝기 고르기가 없어요');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('문제:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('화면 정리 문제 없음 (홈 한 화면 · 복습 여섯 칸 · 내 탑 칸 셋 · 월요일 지난주 한 줄 · 학습 묶음 · 내 정보 목록)');
