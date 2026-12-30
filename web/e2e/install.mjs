// 앱처럼 설치하기 (concept 11-154) 해 보기: 아이폰(사파리 18 · 26 · 크롬) · 안드로이드(설치 창 있음 · 없음) · 카톡 안 · 이미 앱 · PC
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/install.mjs
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'inst-' + Date.now();
const fail = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ';
const UA = {
  safari18: IOS + 'Version/18.6 Mobile/15E148 Safari/604.1',
  safari26: IOS + 'Version/26.1 Mobile/15E148 Safari/604.1',
  ioschrome: IOS + 'CriOS/140.0.0.0 Mobile/15E148 Safari/604.1',
  kakao: IOS + 'Mobile/15E148 KAKAOTALK 25.1.0',
  android: 'Mozilla/5.0 (Linux; Android 15; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
};
async function open(name, { ua, app = false, played = true, isNew = false } = {}) {
  const ctx = await b.newContext({ viewport: ua ? { width: 320, height: 568 } : { width: 1280, height: 800 }, ...(ua ? { userAgent: UA[ua], hasTouch: true } : {}) });
  await ctx.addInitScript(([v, isApp, fresh]) => {
    if (isApp) { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (q.includes('standalone') ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q)); }
    if (!fresh && !localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, level: 1, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, seenMove: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true } }));
  }, [`${RUN}-${name}`, app, isNew]);
  if (process.env.WIDE) await ctx.addInitScript(() => { const add = () => { const e = document.createElement('style'); e.textContent = 'body * { letter-spacing: 0.045em !important; }'; document.head.append(e); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); });
  ctx.setDefaultTimeout(8000);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fail.push(`${name} 오류: ${e.message}`));
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  if (played && !isNew) {
    await p.goto(BASE + '/');
    await p.evaluate(async (v) => {
      const api = (u, body) => fetch('/api/v1' + u, { method: 'POST', headers: { 'X-Visitor-Id': v, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
      const { id } = await api('/plays', { talkId: 'plane', level: 1, mode: 'both' });
      await api(`/plays/${id}/finish`, { bricks: '[{"t":"mint"}]', bounces: 0, crooked: false, hints: 0, speakN: 0, writeN: 0, chooseN: 1, okN: 1, nearN: 0, rescueN: 0, fixes: [], words: [], turns: [] });
    }, `${RUN}-${name}`);
  }
  const go = async (path) => { await p.goto(BASE + path); await p.waitForTimeout(1300); };
  return { ctx, p, wide, go };
}
const SHOT = process.env.SHOT;
const shot = async (p, name) => { if (SHOT) await p.screenshot({ path: `${SHOT}/${name}.png` }); };
const fits = (p) => p.evaluate(() => { const r = document.querySelector('.sheet').getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && document.querySelector('.sheet').scrollWidth <= document.querySelector('.sheet').clientWidth + 1; });

const PARTS = {
  /** 사파리 18: 홈 카드 → 방법 창(공유 단추) → 번호 만들기 → 새 아이콘(앱)에서 번호로 탑 가져오기 */
  async safari18() {
    const { ctx, p, wide, go } = await open('s18', { ua: 'safari18' });
    await go('/'); await p.locator('.is-card').waitFor({ timeout: 9000 }).catch(() => {}); ok(await p.locator('.is-card').count() === 1 && !(await wide()), '아이폰 홈에 설치 카드가 없어요'); await p.locator('.is-card').scrollIntoViewIfNeeded(); await shot(p, 'i-home');
    await p.getByRole('button', { name: '방법 보기', exact: true }).click(); await p.locator('.is-steps').waitFor(); await p.waitForTimeout(400); await shot(p, 'i-s18');
    ok(await p.locator('.is-steps li').count() === 3 && (await p.locator('.is-steps').innerText()).includes('홈 화면에 추가') && await fits(p), '사파리 방법 창이 이상해요');
    await p.getByRole('button', { name: '번호 만들기' }).click(); await p.locator('.is-code').waitFor(); await p.waitForTimeout(300); await shot(p, 'i-code'); ok(await fits(p), '번호가 창을 넘쳐요');
    const code = (await p.locator('.is-code b').innerText()).replace(/\D/g, ''); ok(code.length === 6, `번호가 여섯 자리가 아니에요 (${code})`);
    const app = await open('s18app', { ua: 'safari18', app: true, isNew: true });
    await app.go('/'); ok(new URL(app.p.url()).pathname === '/move' && (await app.p.locator('.mv-form').innerText()).includes('사파리'), '새 아이콘 첫 화면이 이상해요'); await shot(app.p, 'i-app');
    await app.p.locator('#mv-in').fill(code); await app.p.getByText('탑이 따라왔어요').waitFor(); await shot(app.p, 'i-app2');
    await app.go('/'); ok(!(await app.p.locator('.is-card').count()), '이미 앱인데 설치 카드가 보여요');
    await app.go('/me'); ok(!(await app.p.locator('.me-li', { hasText: '앱처럼' }).count()), '이미 앱인데 설치 줄이 보여요');
    await p.keyboard.press('Escape'); await p.getByRole('button', { name: '나중에' }).click(); await p.waitForTimeout(300); await go('/'); ok(!(await p.locator('.is-card').count()), '나중에를 눌렀는데 또 보여요');
    await go('/me'); await p.locator('.me-li', { hasText: '앱처럼 설치하기' }).click(); await p.locator('.is-steps').waitFor(); ok(!(await wide()), '내 정보가 넘쳐요');
    await ctx.close(); await app.ctx.close();
  },
  async safari26() {
    const { ctx, p, go } = await open('s26', { ua: 'safari26' });
    await go('/me'); await p.locator('.me-li', { hasText: '앱처럼 설치하기' }).click(); await p.locator('.is-steps').waitFor(); await p.waitForTimeout(400); await shot(p, 'i-s26');
    ok(await p.locator('.is-steps li').count() === 4 && (await p.locator('.is-steps').innerText()).includes('점 세 개') && await fits(p), '사파리 26 방법이 이상해요');
    await ctx.close();
    const c = await open('crios', { ua: 'ioschrome', played: false });
    await c.go('/'); ok(!(await c.p.locator('.is-card').count()), '대화를 안 했는데 설치 카드가 보여요');
    await c.go('/me'); await c.p.locator('.me-li', { hasText: '앱처럼 설치하기' }).click(); ok((await c.p.locator('.is-steps').innerText()).includes('주소창 옆'), '아이폰 크롬 방법이 이상해요');
    await c.ctx.close();
  },
  async android() {
    const { ctx, p, go } = await open('and', { ua: 'android' });
    await go('/'); await p.getByRole('button', { name: '방법 보기', exact: true }).click(); await p.locator('.is-steps').waitFor(); await p.waitForTimeout(300); await shot(p, 'i-and');
    ok((await p.locator('.is-steps').innerText()).includes('점 세 개 메뉴') && !(await p.locator('.is-carry').count()) && await fits(p), '안드로이드 방법이 이상해요');
    await p.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = async () => { window.asked = true; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); });
    await p.getByRole('button', { name: '바로 설치' }).waitFor(); await p.waitForTimeout(300); await shot(p, 'i-and2'); await p.getByRole('button', { name: '바로 설치' }).click(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => window.asked) === true && !(await p.locator('[role=dialog]').count()), '바로 설치가 설치 창을 안 띄워요');
    await p.evaluate(() => window.dispatchEvent(new Event('appinstalled'))); await p.waitForTimeout(300); ok(!(await p.locator('.is-card').count()), '설치했는데 카드가 남아요');
    await ctx.close();
  },
  async others() {
    const k = await open('kakao', { ua: 'kakao' });
    await k.go('/'); ok(!(await k.p.locator('.is-card').count()), '카톡 안에서 설치 카드가 보여요');
    await k.go('/me'); await k.p.locator('.me-li', { hasText: '앱처럼 설치하기' }).click(); await k.p.waitForTimeout(400); await shot(k.p, 'i-kakao'); ok(await k.p.getByRole('dialog').getByRole('button', { name: '주소 복사' }).count() === 1 && await fits(k.p), '카톡 안 방법이 이상해요');
    await k.ctx.close();
    const c = await open('pc', {});
    await c.go('/'); ok(!(await c.p.locator('.is-card').count()), 'PC 홈에 설치 카드가 보여요');
    await c.go('/about'); await c.p.getByRole('button', { name: '설치하는 법' }).click(); await c.p.locator('.is-steps').waitFor(); await c.p.waitForTimeout(300); await shot(c.p, 'i-pc');
    await c.p.getByRole('button', { name: '안드로이드' }).click(); ok((await c.p.locator('.is-steps').innerText()).includes('삼성 인터넷'), 'PC에서 안드로이드 방법이 안 바뀌어요');
    await c.ctx.close();
  },
};
await Promise.all(Object.entries(PARTS).map(async ([n, f]) => { try { await f(); } catch (e) { fail.push(`${n}: ${String(e.message || e).slice(0, 260)}`); } }));
await b.close();
console.log(fail.length ? 'FAIL\n' + fail.join('\n') : 'PASS 앱처럼 설치하기');
process.exit(fail.length ? 1 : 0);
