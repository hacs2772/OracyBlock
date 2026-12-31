// 아이폰 SE(320×568)에서 상대 말 + 뜻 보기 5개가 한 화면에 들어오는지 (CLAUDE.md "휴대폰 먼저")
// 대사가 긴 차례까지 대화를 해 나가서, 마지막 뜻 보기 · 내 차례 다섯째 대답 · 맞힌 뒤 다음 버튼이 화면 아래를 넘지 않는지 봐요. BROWSER=webkit 이면 아이폰 SE 사파리 엔진
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const ENGINE = process.env.BROWSER || 'chromium';
const BASE = process.env.BASE || 'http://localhost:4173';
// 대사·뜻 보기가 가장 긴 차례들 (대화 id, 차례 번호)
// SHARD=1/3 이면 셋으로 나눠 그 몫만 (동시에 여럿 돌려 빨리 끝내기)
const [SH_I, SH_N] = (process.env.SHARD || '1/1').split('/').map(Number);
const ALL_CASES = [['hsryokan', 2], ['hsryokan', 6], ['hsryokan', 7], ['hsbar', 2], ['hsbar', 6], ['hsbar', 7], ['hsfish', 2], ['hsfish', 6], ['hsfish', 7], ['hstrain', 2], ['hstrain', 6], ['hstrain', 7], ['hsroof', 2], ['hsroof', 6], ['hsroof', 7], ['krkushi', 3], ['krkushi', 5], ['krkushi', 7], ['krsake', 3], ['krsake', 5], ['krsake', 7], ['krbus', 3], ['krbus', 5], ['krbus', 7], ['krryokan', 3], ['krryokan', 5], ['krryokan', 7], ['krpan', 3], ['krpan', 5], ['krpan', 7], ['odkissa', 2], ['odkissa', 4], ['odkissa', 6], ['odryokan', 2], ['odryokan', 4], ['odryokan', 6], ['oddensha', 2], ['oddensha', 4], ['oddensha', 6], ['odsento', 2], ['odsento', 4], ['odsento', 6], ['odkome', 2], ['odkome', 4], ['odkome', 6], ['lwpark', 0], ['lwpark', 2], ['lwyatai', 0], ['lwyatai', 6], ['lwbus', 2], ['lwbus', 6], ['lwguest', 0], ['lwguest', 2], ['lwgift', 0], ['lwgift', 4], ['pkhat', 0], ['pkhat', 6], ['pktoy', 0], ['pktoy', 12], ['pkcard', 0], ['pkcard', 12], ['pkdog', 0], ['pkdog', 12], ['pktie', 0], ['pktie', 6], ['pktie', 12], ['jktako', 2], ['jktako', 6], ['jksento', 4], ['jktaxi', 2], ['jktaxi', 6], ['jkbar', 4], ['jkcamp', 2], ['gsage', 6], ['gstrain', 2], ['gstrain', 6], ['gsclock', 6], ['gsfish', 6], ['gskid', 6], ['hwunagi', 4], ['hwmonja', 4], ['hwmonja', 8], ['hwtsuru', 0], ['hwtsuru', 4], ['rckawa', 4], ['rcjinja', 6], ['rcsoba', 8], ['chbar', 7], ['chbus', 6], ['chlake', 3], ['chcat', 5], ['chpark', 8], ['mxbar', 6], ['mxtrain', 8], ['mxpan', 8], ['mxtaxi', 8], ['mxguest', 8], ['qskimono', 7], ['qsmise', 3], ['sofoot', 8], ['sokasa', 0], ['longride1', 6], ['longride2', 4], ['longride2', 8], ['longride3', 8], ['longride3', 10], ['phshinkon', 8], ['phyuki', 2], ['phsakana', 6], ['phmago', 6], ['phinu', 0], ['onsen2', 6], ['shrine', 2], ['bar2', 4], ['sado', 4], ['nomikai', 0], ['yatai', 2], ['sakagura', 0], ['nomikai', 2], ['sado', 6], ['hatsumode', 0], ['shukubo', 0], ['kodo', 2], ['yozakura', 0], ['shincha', 4], ['taue', 10], ['hotaru', 0], ['budou', 2], ['umeshu', 2], ['umeshu', 8], ['shichigosan', 2], ['kissa', 4], ['tonari', 8], ['bento', 4], ['arckiyo2', 6], ['arcsato1', 6], ['arckiyo3', 4], ['arckiyo1', 4], ['xmasmarket', 6], ['xmascake', 2], ['toshikoshi', 6], ['joya', 4], ['yoiotoshi', 6], ['osechi', 6], ['yukimatsuri', 8], ['setsubun', 4], ['valentine', 8], ['umemi', 2], ['hinamatsuri', 4], ['kafun', 1], ['whiteday', 6], ['sotsugyo', 7], ['bashotori', 4], ['kashiwamochi', 4], ['hahanohi', 8], ['gwjiyuseki', 4], ['sanja', 5], ['shiohigari', 2], ['lavender', 4], ['otaru', 4], ['jingisukan', 0], ['dazaifu', 3], ['motsunabe', 0], ['kasa', 2], ['sakuranbo', 0], ['taifu', 6], ['nashi', 0], ['hiyaoroshi', 2], ['planework', 0], ['yuushoku', 0], ['sento', 2], ['kakueki', 4], ['minato', 4], ['izakayaduo', 4], ['takoline', 6], ['shinkansenfufu', 0], ['ramenfufu', 8], ['ryokanfufu', 8], ['yakiniku', 0], ['yakiniku', 4], ['yakiniku', 8], ['kankoku', 2], ['kankoku', 8], ['kdrama', 4], ['hanguru', 4], ['koban', 6], ['madoguchi', 4], ['kusuri', 4], ['hotelkey', 8], ['michi', 8], ['nyukoku', 5], ['airbus', 3], ['shisa', 5], ['minyo', 9], ['minyo', 2], ['teltaxi', 0], ['telyoyaku', 8], ['telyoyaku', 2], ['record', 10], ['bijutsu', 10], ['kidpark', 8], ['kidaqua', 8], ['kidinn', 8], ['kidfish', 8], ['goasa', 2], ['gophoto', 2], ['goshuden', 2], ['gomatsuri', 0], ['gomatsuri', 4], ['fvseat', 2], ['fvshelf', 2], ['fvroad', 8], ['fvcar', 2], ['fvcar', 10], ['mtkissa', 0], ['mttako', 0], ['mthair', 4], ['mtlaundry', 6], ['rltatami', 2], ['rltemple', 8], ['rltrash', 8], ['rlsento', 4], ['rltrain', 6], ['rltrain', 8], ['rltrain', 10], ['sqcafe', 10], ['sqcafe', 12], ['sqlift', 4], ['sqlift', 8], ['sqtrain', 4], ['sqtrain', 12], ['sqpub', 2], ['sqpub', 8], ['sqryokan', 8], ['sqryokan', 12]]; // 상대 말 · 내 대답이 긴 차례 (새 대화를 넣으면 가장 긴 곳을 더해요)
const CASES = ALL_CASES.filter((c, i) => (process.env.ONLY ? process.env.ONLY.split(',').includes(c[0]) : i % SH_N === SH_I - 1));
const TEXT = process.env.TEXT || 'normal'; // TEXT=big: 글자 크게로도 한 화면에 (concept 11-131)
const SCREEN = ENGINE === 'webkit' ? { ...lib.devices['iPhone SE'] } : { viewport: { width: 320, height: 568 }, deviceScaleFactor: 2 };
const fail = [];
let p;
const bottomOf = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
/** 맞힌 뒤: 브릭이 떨어지고 화면이 내려간 다음, 다음 버튼이 화면 안에 있는지 */
async function btnShows(where) {
  await p.waitForTimeout(1900);
  const bb = await bottomOf('.result .ob-btn.coral');
  if (bb > (await p.evaluate(() => window.innerHeight))) fail.push(`${where} 다음 버튼이 화면 밖 (${bb})`);
}
const b = await lib[ENGINE].launch();
for (const [id, stop] of CASES) {
  const talk = talkById(id);
  const ctx = await b.newContext(SCREEN);
  await ctx.addInitScript((ts) => localStorage.getItem('oracy.v1') || localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'sefit-' + Date.now(), ride: { done: [1, 2], mem: ['seoul', 'spicy', 'again'], day: '', trips: 0 }, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0, talkMode: 'both', textSize: ts } })), TEXT);
  p = await ctx.newPage();
  await p.goto(BASE + '/talk/' + id);
  await p.waitForTimeout(1500);
  let last = -1;
  let measured = false;
  for (let guard = 0; guard < 40 && !measured; guard++) {
    // 내가 물어보는 대화 (concept 11-150): 궁금한 것 카드를 차례대로
    if (await p.locator('button.aq-card').count()) {
      const cb = await bottomOf('.aq-card');
      if (cb > (await p.evaluate(() => window.innerHeight))) fail.push(`${id}: 궁금한 것 카드가 화면 밖 (${cb})`);
      await p.locator('button.aq-card').first().click(); await p.waitForTimeout(600);
    }
    if (await p.locator('.opt.mint').count()) {
      const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
      const s = talk.steps.find((x) => x.idx > last && x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)));
      if (!s) { fail.push(`${id}: 상대 말을 못 찾음`); break; }
      last = s.idx;
      if (s.idx >= stop) {
        await p.waitForTimeout(500);
        const r = await p.evaluate(() => {
          const opts = [...document.querySelectorAll('.opt.mint')];
          const bottom = Math.max(...opts.map((o) => o.getBoundingClientRect().bottom));
          return { n: opts.length, bottom: Math.round(bottom), h: window.innerHeight, wide: document.documentElement.scrollWidth > window.innerWidth + 1 };
        });
        if (r.n !== 5) fail.push(`${id}:${s.idx} 뜻 보기 ${r.n}개`);
        if (r.bottom > r.h) fail.push(`${id}:${s.idx} 마지막 뜻 보기가 화면 밖 (${r.bottom} > ${r.h})`);
        if (r.wide) fail.push(`${id}:${s.idx} 가로로 넘침`);
        console.log(`${id}:${s.idx} 보기 ${r.n}개 · 아래 ${r.bottom}/${r.h}`);
        // 튕긴 말 알려 주기 (concept 11-153): 가장 긴 틀린 보기가 두 줄로 바뀌어도 다섯이 다 보여야 해요
        const goods = s.mis ? [s.mis.a] : [s.line.mean, ...s.alts.map((a) => a.mean)];
        const now = (await p.locator('.opt.mint').allInnerTexts()).map((t) => t.trim());
        const bad = now.map((t, i) => [t, i]).filter(([t]) => !goods.includes(t)).sort((a, c) => c[0].length - a[0].length)[0][1];
        await p.locator('.opt.mint').nth(bad).click(); await p.waitForTimeout(500);
        const tb = await bottomOf('.opt.mint');
        if (tb > r.h) fail.push(`${id}:${s.idx} 튕긴 보기가 바뀌면 화면 밖 (${tb} > ${r.h})`);
        measured = true;
        break;
      }
      const M = s.mis ? s.mis.a : ((s.line.ko === said ? null : s.alts.find((a) => a.ko === said)) || s.line).mean;
      const texts = (await p.locator('.opt.mint').allInnerTexts()).map((t) => t.trim());
      await p.locator('.opt.mint').nth(texts.indexOf(M)).click();
      await btnShows(`${id}:${s.idx} 뜻 맞힌 뒤`);
      await p.getByRole('button', { name: talk.asks ? '또 물어보기' : '대답하러 가기' }).click();
      await p.waitForTimeout(350);
      continue;
    }
    const me = talk.steps[last + 1];
    if (!me) break;
    if (me.kr && me.type === 'them') { last = me.idx; continue; } // 한국말을 물어보는 줄은 뜻 맞히기 없이 바로 내 차례 (concept 11-161)
    if (me.type !== 'me') { // 상대가 맞받는 말이 길면 버튼이 아직 안 먹어요. 조금 있다 다시
      const n = p.locator('.result .ob-btn.coral'); if (await n.count()) await n.first().click();
      await p.waitForTimeout(500); continue;
    }
    last = me.idx;
    await p.waitForTimeout(400);
    // 맞혀 보라고 할 때 (concept 11-156): 힌트에 맞는 것으로 세 번 불러요
    if (me.guess) {
      const G = me.guess; let cand = [0, 1, 2, 3, 4];
      for (let k = 0; k < 3; k++) {
        const gb = await bottomOf('.gs-in');
        if (gb > (await p.evaluate(() => window.innerHeight))) fail.push(`${id}: 부르는 판이 화면 밖 (${gb})`);
        const c = cand[0]; await p.locator(`.gs-calls .opt[data-i="${c}"]`).click(); await p.waitForTimeout(700);
        if (k === 2) break;
        const ko = (await p.locator('.tk-b.them .tk-main').last().innerText()).trim();
        const keep = G.lo ? [0, 1, 2, 3, 4].filter((x) => (ko === G.lo.ko ? x < c : x > c)) : G.hints.find((x) => x.line.ko === ko).keep;
        cand = cand.filter((x) => x !== c && keep.includes(x));
      }
      await btnShows(`${id}:${me.idx} 부른 뒤`);
      for (let k = 0; k < 2; k++) { const n = p.locator('.result .ob-btn.coral'); if (await n.count()) { await n.first().click(); await p.waitForTimeout(700); } }
      continue;
    }
    const mb = await bottomOf('.opt');
    if (mb > (await p.evaluate(() => window.innerHeight))) fail.push(`${id}:${me.idx} 내 차례 다섯째 대답이 화면 밖 (${mb})`);
    const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim().split('\n')[0]);
    const ok = me.options.find((o) => shown.includes(o.natural.ko));
    if (!ok) { fail.push(`${id}: 맞는 대답이 보기에 없음`); break; }
    if (me.kr && me.idx >= stop) { // 한국말 고르기: 다섯 보기 + 튕긴 보기가 일본어 소리로 바뀐 뒤도
      const bad = shown.map((x, i) => [x, i]).filter(([x]) => x !== ok.natural.ko).sort((x, y) => y[0].length - x[0].length)[0][1];
      await p.locator('.opt').nth(bad).click(); await p.waitForTimeout(500);
      const tb = await bottomOf('.opt'); const h = await p.evaluate(() => window.innerHeight);
      if (shown.length !== 5 || tb > h || await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) fail.push(`${id}:${me.idx} 한국말 보기가 화면 밖 (${mb} · ${tb} > ${h})`);
      console.log(`${id}:${me.idx} 한국말 보기 ${shown.length}개 · 아래 ${mb} · 튕긴 뒤 ${tb}/${h}`);
      await p.locator('.opt').nth(shown.indexOf(ok.natural.ko)).click(); await btnShows(`${id}:${me.idx} 알려 준 뒤`);
      measured = true; break;
    }
    await p.locator('.opt').nth(shown.indexOf(ok.natural.ko)).click();
    await btnShows(`${id}:${me.idx} 대답한 뒤`);
    for (let k = 0; k < 2; k++) {
      const n = p.locator('.result .ob-btn.coral');
      if (await n.count()) { await n.first().click(); await p.waitForTimeout(350); }
    }
  }
  if (!measured && !fail.some((f) => f.startsWith(id))) fail.push(`${id}: ${stop}번 차례까지 못 감 (가지가 다른 길로 갔을 수 있어요)`);
  await ctx.close();
}
await b.close();
console.log(`[${ENGINE} SE${TEXT === 'big' ? ' 글자 크게' : ''}] ` + (fail.length ? '✗ ' + fail.join('\n✗ ') : `긴 차례 ${CASES.length}곳 모두 한 화면에 들어와요`));
process.exit(fail.length ? 1 : 0);
