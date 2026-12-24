// 시안 36 (concept 11-147) 해 보기
//  A 탑 지키기: 브라우저가 기억을 지워도 쿠키로 되찾기 · 여섯 자리 번호로 옮기기 · 가입한 사람은 새 휴대폰에서 로그인하면 그대로 · 남의 기록과 안 섞임 · 홈 화면 앱 첫 화면
//  B 깜짝 놀랐을 때 대화 5개: 학습 판 표시, SE에서 끝까지, 불 꺼진 무대, 끝에 "진짜 이럴 땐" 한 줄
//  C 한 말 두 뜻: 장면 + 5지선다, 두 뜻 나란히, 끝 표, 복습에도 장면
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next36.mjs
import { talkById } from '../src/content/build.js';
import { twoRound, twoWords } from '../src/lib/twomean.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const RUN = 'next36-' + Date.now();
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

// ---------- A 탑 지키기 ----------
/** 처음 온 사람: 소개로 가고, 서버에 빈 줄을 만들지 않아요 */
async function brandNew() {
  const { ctx, p, api, wide } = await open('new', {}, {}, { fresh: true });
  await p.goto(BASE + '/'); await p.waitForTimeout(1800);
  ok(new URL(p.url()).pathname === '/about', `처음 온 사람이 소개로 안 갔어요: ${p.url()}`);
  ok((await api('/keep')).rev === 0, '소개만 본 사람인데 서버에 저장했어요');
  ok(await p.getByRole('link', { name: '쓰던 탑이 있어요' }).count(), '소개에 "쓰던 탑이 있어요"가 없어요');
  ok(!(await wide()), '소개가 320 폭을 넘쳐요');
  await ctx.close();
}
/** 사파리가 저장소를 지운 것처럼: 다시 열면 탑 · 여행 날짜 · 들은 말이 그대로 */
async function wiped() {
  const trip = { date: day(20), area: 'osaka' };
  const heard = [{ ko: '비-루', mean: '맥주', day: today }];
  const { ctx, p, api, saved, play, VIS } = await open('wipe', { theme: 'dark' }, { trip, heard, myName: { name: '김지훈', fko: '키무', gko: '지훈' } });
  await p.goto(BASE + '/'); await p.waitForTimeout(800);
  await play('plane');
  const kept = await until(async () => { const k = await api('/keep'); return k.rev > 0 && k; });
  ok(kept?.data.trip?.area === 'osaka' && kept.data.heard?.length === 1 && kept.data.settings.theme === 'dark', `서버에 안 맞춰졌어요: ${JSON.stringify(kept)}`);
  ok(!JSON.stringify(kept).includes('김지훈'), '내 이름이 서버로 갔어요');
  const c = (await ctx.cookies()).find((x) => x.name === 'ob_v');
  ok(c?.value === VIS && c.httpOnly && c.sameSite === 'Lax' && c.expires > Date.now() / 1000 + 300 * 86400, `쿠키가 이상해요: ${JSON.stringify(c)}`);
  await p.evaluate(() => localStorage.clear());
  await p.goto(BASE + '/'); await p.waitForTimeout(1600);
  const s = await saved();
  ok(new URL(p.url()).pathname === '/' && s.visitorId === VIS, `번호를 못 찾았어요: ${p.url()} ${s.visitorId}`);
  ok(s.trip?.area === 'osaka' && s.heard?.[0]?.ko === '비-루' && s.settings.theme === 'dark' && !s.myName, `지킨 것이 안 돌아왔어요: ${JSON.stringify(s)}`);
  ok((await text(p, '.hm-stat')).includes('여행까지') && !(await p.locator('[role=dialog]').count()), '홈이 쌓던 사람 화면이 아니에요');
  ok((await api('/tower')).bricks.length === 1, '탑이 비었어요');
  ok(await p.evaluate(() => !document.cookie.includes('ob_v')), '화면 코드가 번호 쿠키를 읽을 수 있어요');

  // 서버에 못 물어봤으면 새 번호로 시작하고, 다음에 열 때 합쳐요
  await p.evaluate(() => localStorage.clear());
  await p.route('**/api/v1/keep/who', (r) => r.abort());
  await p.route('**/api/v1/visit', (r) => r.abort());
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  const s2 = await saved();
  ok(s2.visitorId !== VIS && new URL(p.url()).pathname === '/about', '서버에 못 물어봤는데 번호가 같아요');
  await play('cafe');
  await p.unroute('**/api/v1/visit');
  await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('oracy.v1')); x.seenIntro = true; localStorage.setItem('oracy.v1', JSON.stringify(x)); });
  await p.goto(BASE + '/');
  ok(await until(async () => (await saved()).visitorId === VIS), '다음에 열 때 전에 쓰던 번호로 안 돌아가요');
  await p.waitForTimeout(1500);
  ok((await api('/tower')).bricks.length === 2, '새 번호로 한 것이 안 합쳐졌어요');
  ok((await saved()).trip?.area === 'osaka', '합친 다음 여행 날짜가 없어요');
  await ctx.close();
}
/** 두 휴대폰이 같은 번호를 쓸 때: 한쪽이 먼저 고쳤으면 합쳐서 다시 */
async function clash() {
  const { ctx, p, api, saved } = await open('clash', {}, { trip: { date: day(30), area: 'tokyo' } });
  await p.goto(BASE + '/'); await p.waitForTimeout(800);
  const k = await until(async () => { const x = await api('/keep'); return x.rev > 0 && x; });
  await api('/keep', 'PUT', { rev: k.rev, data: { ...k.data, dayDone: { osaka: today }, settings: { ...k.data.settings, sfx: false } } });
  await p.goto(BASE + '/me'); await p.waitForTimeout(700);
  ok((await saved()).dayDone?.osaka === today && (await saved()).settings.sfx === false, '열 때 저쪽에서 고친 것을 안 받았어요');
  const k2 = await api('/keep');
  await api('/keep', 'PUT', { rev: k2.rev, data: { ...k2.data, dayDone: { osaka: today, tokyo: today } } });
  await p.locator('.me-li', { hasText: '화면' }).click();
  await p.getByRole('button', { name: '어둡게' }).click();
  const k3 = await until(async () => { const x = await api('/keep'); return x.data.settings.theme === 'dark' && x; });
  ok(k3?.data.dayDone.tokyo === today && k3.data.trip.area === 'tokyo', `둘 다 고쳤을 때 안 합쳐졌어요: ${JSON.stringify(k3)}`);
  ok((await saved()).dayDone.tokyo === today, '저쪽 것이 이 휴대폰에 안 왔어요');
  await ctx.close();
}
/** 여섯 자리 번호로 새 휴대폰에 */
async function move() {
  const old = await open('old', {}, { trip: { date: day(10), area: 'kansai' } });
  await old.p.goto(BASE + '/'); await old.p.waitForTimeout(600);
  await old.play('plane');
  await old.p.goto(BASE + '/me'); await old.p.waitForTimeout(700);
  await old.p.locator('.me-li', { hasText: '기록 지키기' }).click();
  await until(async () => (await text(old.p, '.kp-head')).includes('1층'));
  ok((await text(old.p, '.kp-head')).includes('1층 모두 저장돼 있어요') && (await text(old.p, '.kp-head')).includes('마지막 저장 · 오늘'), `기록 지키기 머리가 이상해요: ${await text(old.p, '.kp-head')}`);
  ok((await old.p.locator('.kp-row').count()) === 5 && (await text(old.p, '.kp-row:last-child')).includes('이 휴대폰에만'), '기록 지키기 줄이 이상해요');
  ok(!(await old.wide()) && (await old.bottom('.sheet .ob-btn')) <= 568, '기록 지키기 창이 SE 화면을 넘쳐요');
  await old.p.getByRole('button', { name: '다른 휴대폰으로 옮기기' }).click();
  await old.p.locator('.mv-code').waitFor();
  const code = (await old.p.locator('.mv-code b').allInnerTexts()).join('');
  ok(/^\d{6}$/.test(code) && (await text(old.p, '.mv-ctr')).includes('내 탑 1층'), `번호 화면이 이상해요: ${code}`);
  ok(!(await old.wide()) && (await old.bottom('.mv-foot .ob-btn')) <= 568, '번호 화면이 SE를 넘쳐요');

  const nw = await open('nw', {}, {}, { fresh: true });
  await nw.p.goto(BASE + '/'); await nw.p.waitForTimeout(1200);
  await nw.play('cafe'); // 새 휴대폰에서 먼저 한 것도 합쳐져요
  await nw.p.getByRole('link', { name: '쓰던 탑이 있어요' }).click(); await nw.p.waitForTimeout(500);
  ok(await nw.p.getByText('쓰던 탑이 있나요?').count(), '번호 적는 화면이 아니에요');
  ok(!(await nw.wide()) && (await nw.bottom('.mv-form .ob-btn')) <= 568, '번호 적는 화면이 SE를 넘쳐요');
  const wrong = String((Number(code) + 1) % 1000000).padStart(6, '0');
  await nw.p.locator('#mv-in').pressSequentially(wrong); await nw.p.waitForTimeout(800);
  ok((await text(nw.p, '.mv-err')).includes('번호가 다르거나'), `틀린 번호 말이 없어요: ${await text(nw.p, '.mv-err')}`);
  await nw.p.locator('#mv-in').fill('');
  await nw.p.locator('#mv-in').pressSequentially(code);
  await nw.p.getByText('탑이 따라왔어요').waitFor();
  ok(await until(async () => (await text(nw.p, '.mv-ctr')).includes('2층')), `두 휴대폰 것이 안 합쳐졌어요: ${await text(nw.p, '.mv-ctr')}`);
  const s = await nw.saved();
  ok(s.visitorId === old.VIS && s.trip?.area === 'kansai', `번호 · 여행 날짜가 안 왔어요: ${JSON.stringify(s)}`);
  await nw.p.getByRole('button', { name: '이어서 쌓기' }).click(); await nw.p.waitForTimeout(1200);
  ok(new URL(nw.p.url()).pathname === '/' && (await text(nw.p, '.hm-stat')).includes('여행까지'), '옮긴 다음 홈이 아니에요');
  ok(await until(async () => (await text(old.p, '.mv-ctr')).includes('새 휴대폰으로 갔어요')), '쓰던 휴대폰 화면이 안 바뀌어요');
  // 한 번 쓴 번호는 못 써요
  const r = await nw.api('/keep/open', 'POST', { code });
  ok(!r.visitorId, '쓴 번호를 또 쓸 수 있어요');
  // 새 휴대폰에서 바꾼 것이 쓰던 휴대폰에도
  await nw.p.goto(BASE + '/me'); await nw.p.waitForTimeout(500);
  await nw.p.locator('.me-li', { hasText: '화면' }).click(); await nw.p.getByRole('button', { name: '어둡게' }).click();
  await until(async () => (await nw.api('/keep')).data?.settings.theme === 'dark');
  await old.p.goto(BASE + '/me');
  ok(await until(async () => (await old.saved()).settings.theme === 'dark'), '새 휴대폰에서 바꾼 화면이 쓰던 휴대폰에 안 와요');
  // 쓰던 휴대폰에서 가입하면 기록은 계정으로. 새 휴대폰은 여행 날짜가 지워지지 않고, 로그인하라고 알려 줘요
  await old.p.goto(BASE + '/login'); await old.p.waitForTimeout(500);
  await old.p.locator('#au-nick').fill('옮김' + String(Date.now()).slice(-7)); await old.p.locator('.check input').check();
  await old.p.locator('#au-mail').fill(`${RUN}-mv@example.com`); await old.p.locator('#au-pw').fill('keep-test-1234');
  await old.p.locator('form button[type=submit]').click(); await old.p.waitForTimeout(1500);
  ok((await old.saved()).user && (await old.api('/tower')).bricks.length === 2, '가입했는데 두 휴대폰에서 쌓은 탑이 계정에 없어요');
  await nw.p.goto(BASE + '/'); await nw.p.waitForTimeout(1800);
  ok((await nw.saved()).trip?.area === 'kansai', '기록이 계정으로 갔다고 새 휴대폰 여행 날짜까지 지워졌어요');
  ok((await text(nw.p, '.hm-back')).includes('로그인하면'), '새 휴대폰 홈에 로그인 권하는 줄이 없어요');
  await old.ctx.close(); await nw.ctx.close();
}
/** 가입한 사람: 새 휴대폰에서 로그인하면 그대로, 로그아웃하면 비고, 다른 계정에는 안 섞여요 */
async function member() {
  const one = await open('m1', {}, { trip: { date: day(15), area: 'fukuoka' }, heard: [{ ko: '미즈', mean: '물', day: today }] });
  const mail = (n) => `${RUN}-${n}@example.com`;
  const form = async (p, n, join) => {
    await p.goto(BASE + (join ? '/login' : '/login?tab=login')); await p.waitForTimeout(500);
    if (join) { await p.locator('#au-nick').fill('지킴' + String(Date.now()).slice(-6) + n); await p.locator('.check input').check(); }
    await p.locator('#au-mail').fill(mail(n)); await p.locator('#au-pw').fill('keep-test-1234');
    await p.locator('form button[type=submit]').click(); await p.waitForTimeout(1500);
  };
  await one.p.goto(BASE + '/'); await one.p.waitForTimeout(500); await one.play('plane');
  await form(one.p, 'a', true);
  ok((await one.saved()).user, '가입이 안 됐어요');
  ok(await until(async () => (await one.api('/keep')).data?.trip?.area === 'fukuoka'), '가입했는데 여행 날짜가 계정에 없어요');

  const two = await open('m2', {}, {}, { fresh: true });
  await two.p.goto(BASE + '/about'); await two.p.waitForTimeout(500);
  await form(two.p, 'a', false);
  ok(await until(async () => { const s = await two.saved(); return s.trip?.area === 'fukuoka' && s.heard?.[0]?.ko === '미즈'; }), `새 휴대폰에서 로그인했는데 여행 날짜 · 들은 말이 없어요: ${JSON.stringify(await two.saved())}`);
  await two.p.goto(BASE + '/me'); await two.p.waitForTimeout(700);
  ok((await text(two.p, '.me-list')).includes('계정에 저장'), '내 정보에 "계정에 저장"이 없어요');
  await two.p.goto(BASE + '/move/code'); await two.p.waitForTimeout(700);
  ok((await text(two.p, '.mv-ctr')).includes('번호가 없어도 돼요') && !(await two.p.locator('.mv-code').count()), '가입한 사람에게 번호를 만들어요');
  await two.p.goto(BASE + '/me'); await two.p.waitForTimeout(500);
  await two.p.getByRole('button', { name: '로그아웃' }).click();
  ok(await until(async () => { const s = await two.saved(); return !s.token && !s.trip && !s.heard?.length; }), '로그아웃했는데 앞사람 것이 남아요');
  await two.p.goto(BASE + '/'); await two.p.waitForTimeout(1200);
  ok((await text(two.p, '.hm-back')).includes('쌓던 탑이 있어요'), '로그아웃한 휴대폰 홈에 로그인 권하는 줄이 없어요');
  ok(!(await two.wide()), '홈이 320 폭을 넘쳐요');
  await form(two.p, 'b', true); // 같은 휴대폰에서 다른 사람이 가입
  const s = await two.saved();
  ok(s.user && !s.trip && !s.heard?.length && !(await two.api('/keep')).data?.trip, `다른 계정에 앞사람 여행 날짜가 섞였어요: ${JSON.stringify(s.trip)}`);
  await two.p.goto(BASE + '/me'); await two.p.waitForTimeout(500);
  await two.p.getByRole('button', { name: '로그아웃' }).click(); await two.p.waitForTimeout(800);
  await form(two.p, 'a', false);
  ok(await until(async () => (await two.saved()).trip?.area === 'fukuoka'), '다시 로그인했는데 여행 날짜가 없어요');
  await one.ctx.close(); await two.ctx.close();
}
/** 홈 화면에 추가한 앱: 처음 열면 "쓰던 탑이 있나요?"부터, 처음이면 소개로 */
async function homeApp() {
  const { ctx, p, wide } = await open('app', {}, {}, { fresh: true, app: true });
  await p.goto(BASE + '/'); await p.waitForTimeout(1500);
  ok(new URL(p.url()).pathname === '/move' && (await text(p, 'h1')) === '다시 오셨어요?', `홈 화면 앱 첫 화면이 이상해요: ${p.url()}`);
  ok(!(await wide()), '홈 화면 앱 첫 화면이 320 폭을 넘쳐요');
  await p.getByRole('button', { name: '처음이에요, 새로 시작할게요' }).click(); await p.waitForTimeout(700);
  ok(new URL(p.url()).pathname === '/about', '처음이라고 했는데 소개로 안 가요');
  await p.getByRole('button', { name: '베타로 시작하기' }).first().click(); await p.waitForTimeout(700);
  ok(new URL(p.url()).pathname === '/', '시작했는데 홈이 아니에요');
  await ctx.close();
}

// ---------- B 깜짝 놀랐을 때 ----------
const STARTLE = ['sqcafe', 'sqlift', 'sqtrain', 'sqpub', 'sqryokan'];
/** 불 꺼진 이자카야: 정해진 차례에만 어둡고, 촛불을 켜면 덜 어두워요 */
async function darkCheck(p, talk, i) {
  const o = await p.evaluate(() => { const e = document.querySelector('.tk-out'); return e ? { a: Number(getComputedStyle(e).opacity), c: e.classList.contains('candle') } : null; });
  const dark = i >= talk.dark[0] && i < talk.dark[1];
  ok(!!o === dark, `${talk.id}:${i} 무대가 ${dark ? '안 어두워요' : '아직 어두워요'} (${JSON.stringify(o)})`);
  if (o) ok(o.c === (i > talk.candle), `${talk.id}:${i} 촛불이 이상해요`);
}
async function startleTalk(id) {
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
      if (talk.dark && st.idx <= talk.steps.length) await darkCheck(p, talk, st.idx);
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
  ok((await text(p, '.tk-tip')).includes(talk.tip), `${id}: 끝 화면에 "진짜 이럴 땐" 한 줄이 없어요`);
  await ctx.close();
}
async function startleBoard() {
  const { ctx, p, wide } = await open('board');
  await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1400);
  let seen = 0;
  for (const c of await p.locator('.spot').all()) if ((await c.innerText()).includes('깜짝 놀랐을 때')) seen++;
  ok(seen > 0, '학습 판에 "깜짝 놀랐을 때" 표시가 없어요');
  ok(!(await wide()), '학습 판이 320 폭을 넘쳐요');
  await ctx.close();
}

// ---------- C 한 말 두 뜻 ----------
async function twomean() {
  const { ctx, p, wide, bottom, api, saved } = await open('two');
  await p.goto(BASE + '/review?shelf=mean'); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: /한 말 두 뜻/ }).first().click(); await p.waitForTimeout(1200);
  ok(p.url().includes('/twomean'), '연습장에서 한 말 두 뜻으로 안 갔어요');
  ok((await bottom('.by-page > .ob-btn')) <= 568, '시작 버튼이 SE 화면 밖');
  await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(600);
  const qs = twoRound(today, 0);
  const pick = async (t) => { const all = (await p.locator('.dr-opt').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim()); await p.locator('.dr-opt').nth(all.indexOf(t)).click(); await p.waitForTimeout(400); };
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const n = `한 말 두 뜻 ${i + 1}번`;
    const shown = (await p.locator('.dr-opt').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    ok(shown.length === 5 && shown.includes(q.answer) && q.options.every((o) => shown.includes(o)), `${n}: 보기가 이상해요 ${shown}`);
    ok((await text(p, '.dr-page')).includes(q.ko) && !(await p.locator('.tm-two').count()), `${n}: 한글 발음이 없거나 두 뜻이 먼저 보여요`);
    ok((await bottom('.dr-opt')) <= 568, `${n}: 보기가 SE 화면 밖 (${await bottom('.dr-opt')})`);
    ok(!(await wide()), `${n}: 320 폭을 넘쳐요`);
    if (i === 0) { const w = q.options.filter((o) => o !== q.answer); await pick(w[0]); await pick(w[1]); } else await pick(q.answer);
    ok((await text(p, '.tm-two .on b')) === q.sense[0] && (await text(p, '.tm-both b')) === q.word.ko, `${n}: 결과의 두 뜻이 달라요`);
    ok((await bottom('.result .ob-btn.coral')) <= 568, `${n}: 다음 버튼이 SE 화면 밖 (${await bottom('.result .ob-btn.coral')})`);
    await p.locator('.result .ob-btn.coral').click(); await p.waitForTimeout(300);
  }
  await p.waitForTimeout(900);
  ok(await p.getByRole('heading', { name: '10개 중 9개 알아들었어요' }).count(), '한 말 두 뜻 점수가 이상해요');
  ok((await p.locator('.tm-end button').count()) === 5 && (await p.locator('.tm-end .miss').count()) === 1, '끝 표가 이상해요');
  ok(!(await wide()), '끝 화면이 320 폭을 넘쳐요');
  ok((await saved()).lastDrill?.two?.ok === 9, '지난번 기록이 없어요');
  const key = twoWords([qs[0]])[0].key;
  ok(((await api('/words')) || []).some((w) => w.key === key), `놓친 뜻이 복습에 안 들어갔어요 (${key})`);
  await p.goto(BASE + '/review'); await p.waitForTimeout(1200);
  await p.getByRole('button', { name: /복습 시작|단어 복습|시작/ }).first().click(); await p.waitForTimeout(900);
  ok((await text(p, 'body')).includes('이 장면에서는 무슨 뜻일까요?') && (await p.locator('.ow-scene').count()) === 1, '복습에 장면이 없어요');
  await ctx.close();
}

// 따로따로인 것끼리 넷씩 동시에
const jobs = [member, move, wiped, clash, brandNew, homeApp, twomean, startleBoard, ...STARTLE.map((id) => () => startleTalk(id))].filter((f) => !process.env.ONLY || process.env.ONLY.split(',').includes(f.name));
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { fail.push(`${j.name || '대화'}: ${String(e.message).split('\n').slice(0, 3).join(' ')}`); } } }));
await b.close();
console.log(fail.length ? '✗ ' + fail.join('\n✗ ') : '시안 36: 탑 지키기 · 깜짝 놀랐을 때 · 한 말 두 뜻 문제 없음');
if (fail.length) process.exit(1);
