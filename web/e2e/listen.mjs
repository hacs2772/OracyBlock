// 소리로 듣기 (concept 11-89)
//  - 복습 탭 카드: 끝낸 대화 수 · 고르기(뜻도 들려주기 / 일본어만 / 천천히) · 듣기 시작
//  - 순서: 상대 말(일본어) → 잠깐 쉼 3초 → 뜻(한국어) → 내 대답(일본어). 쉼 동안 뜻은 화면에 없어요
//  - 멈추기 · 다음 줄 · 일본어만이면 한국어를 읽지 않아요
//  - SE(320×568)에서 넘치지 않고 재생 버튼이 화면 안에
// 목소리는 가짜로 바꿔서(0.2초 만에 끝) 무엇을 어떤 말로 읽었는지 적어요. 끝낸 대화는 /progress 응답을 바꿔서 넣어요
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/listen.mjs
import { rvTile } from './rv.mjs';
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (cond, msg) => { if (!cond) fail.push(msg); };
const today = new Date().toLocaleDateString('sv-SE');

const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript(() => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'listen-' + Date.now(), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true } }));
  const said = [];
  window.__said = said;
  let cur = null;
  const fake = {
    speaking: false, paused: false, pending: false, onvoiceschanged: null,
    getVoices: () => [],
    speak(u) { if (u.text) said.push([u.lang, u.text]); cur = setTimeout(() => u.onend && u.onend(), 200); },
    cancel() { clearTimeout(cur); },
    resume() {}, pause() {}, addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
});
await ctx.route('**/api/v1/progress', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ plays: [{ talkId: 'shinmai', day: today }, { talkId: 'plane', day: today }], speed: 'normal', answersToday: 0, floors: 0 }) }));
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const said = () => p.evaluate(() => window.__said.slice());
const over = async (where) => {
  const x = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(x <= 0, `${where}: 옆으로 ${x}px 넘쳐요`);
};

await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
const card = (await rvTile(p, '소리로 듣기'));
ok(await card.count() === 1, '복습 탭에 소리로 듣기 타일이 없어요');
ok((await card.innerText()).includes('끝낸 대화 2개'), '타일에 끝낸 대화 2개가 없어요');
await over('복습 탭');
await card.click(); await p.waitForTimeout(800);
ok(/\/listen$/.test(p.url()), '듣기 시작을 눌렀는데 듣기 화면이 아니에요');
await over('듣기 화면');
const playBox = await p.locator('.lsn-play').boundingBox();
ok(playBox && playBox.y + playBox.height <= 568, `재생 버튼이 화면 밖이에요 (${playBox && Math.round(playBox.y + playBox.height)})`);
ok(await p.locator('.lsn-mean').count() === 0, '듣기 전에 뜻이 보여요');
ok((await p.locator('.lsn-steps').innerText()).includes('심마이데스요'), '첫 줄이 햅쌀 주먹밥이 아니에요');

await p.getByRole('button', { name: '듣기', exact: true }).click(); await p.waitForTimeout(900);
ok((await p.locator('.lsn-steps li.now').innerText()).includes('잠깐 쉼'), '상대 말 뒤에 쉼이 아니에요');
ok(await p.locator('.lsn-mean').count() === 0, '쉼 동안 뜻이 보여요');
await p.waitForTimeout(3300);
ok(await p.locator('.lsn-mean').count() === 1 && (await p.locator('.lsn-mean').innerText()).includes('햅쌀이에요'), '쉼 뒤에 뜻이 안 보여요');
await p.waitForTimeout(900);
const s1 = (await said()).filter(([, t]) => t.trim());
const seq = s1.slice(0, 3).map(([l, t]) => `${l.slice(0, 2)}:${t}`);
ok(seq[0] === 'ja:新米ですよ、おいしいですよ。' && seq[1] === 'ko:햅쌀이에요, 맛있어요' && seq[2] === 'ja:一つください', '읽는 순서가 상대 말 → 뜻 → 내 대답이 아니에요: ' + seq.join(' / '));

await p.getByRole('button', { name: '멈추기' }).click(); await p.waitForTimeout(300);
const n1 = (await said()).length;
await p.waitForTimeout(1500);
ok((await said()).length === n1, '멈췄는데 계속 읽어요');

await p.getByRole('button', { name: '다음 줄' }).click(); await p.waitForTimeout(300);
ok(await p.locator('.lsn-mean').count() === 0, '다음 줄로 넘어갔는데 뜻이 미리 보여요');

// 일본어만
await p.getByRole('button', { name: '일본어만' }).click(); await p.waitForTimeout(200);
ok(await p.locator('.lsn-steps li.lsn-off').count() === 1, '일본어만인데 뜻 줄이 흐리지 않아요');
const n2 = (await said()).length;
await p.getByRole('button', { name: '듣기', exact: true }).click(); await p.waitForTimeout(4300);
const s2 = (await said()).slice(n2).filter(([, t]) => t.trim());
ok(s2.length >= 2 && s2.every(([l]) => l.startsWith('ja')), '일본어만인데 한국어를 읽어요: ' + s2.map((x) => x.join(':')).join(' / '));
await p.getByRole('button', { name: '멈추기' }).click();
await p.getByRole('button', { name: '뜻도 들려주기' }).click();

// 다크 화면도 넘치지 않게
await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(200);
await over('듣기 화면 (어두운 화면)');
await b.close();

if (errs.length) fail.push(...errs);
if (fail.length) { console.log('[listen] 실패\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('[listen] 복습 카드 · 상대 말 → 쉼 → 뜻 → 내 대답 · 쉼 동안 뜻 숨김 · 멈추기 · 다음 줄 · 일본어만 · SE 넘침 없음 · 오류 없음');
