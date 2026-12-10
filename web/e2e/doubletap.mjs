// 휴대폰에서 빠르게 두 번 누르기 (concept 11-76): 뜻 · 대답 · 다음 버튼을 모두 두 번씩 눌러도
//  - 틀린 보기를 두 번 누르면 한 번만 튕기고(넘어가지 않고), 브릭은 차례마다 하나 (끝낸 판의 브릭 = 차례 수 + 꼭대기)
//  - 알아듣기 · 대답하기 · 둘 다 모두
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/doubletap.mjs
import { talkById } from '../src/content/build.js';
const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const B = process.env.BASE || 'http://localhost:4173'; const out = []; const errs = [];
const b = await lib.chromium.launch(); const fail = [];
for (const [id, mode] of (process.env.CASES ? JSON.parse(process.env.CASES) : [['busstop', 'both'], ['plane', 'both'], ['cafe', 'hear'], ['rain', 'reply']])) {
  const t = talkById(id); const vis = 'dbl-' + id + '-' + Date.now();
  const ctx = await b.newContext({ viewport: { width: 375, height: 760 } });
  await ctx.addInitScript(([v, m]) => localStorage.getItem('oracy.v1') || localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: {}, settings: { autoNext: false, preWords: 0, talkMode: m } })), [vis, mode]);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${B}/talk/${id}`); await p.waitForTimeout(1000);
  let wrongDbl = false;
  for (let g = 0; g < 60; g++) {
    if (await p.getByRole('heading', { name: '대화 하나 완성!' }).count()) break;
    if (await p.locator('.opt.mint').count()) {
      const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
      const s = t.steps.find((x) => x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)));
      const m = s.line.ko === said ? s.line.mean : (s.alts.find((a) => a.ko === said).mean || s.line.mean);
      await p.locator('.opt.mint', { hasText: m }).first().dblclick(); await p.waitForTimeout(500);
      await p.locator('.result .ob-btn.coral').first().dblclick(); await p.waitForTimeout(500); continue;
    }
    if (await p.locator('.opt-row').count()) {
      const shown = (await p.locator('.opt').allInnerTexts()).map((x) => x.trim());
      // 내 차례 = 바로 앞 상대 말풍선 다음 차례 (맞는 보기는 판마다 일부만 보여서, 보기로 차례를 찾으면 다른 질문의 대답과 헷갈려요)
      const bub = await p.locator('.tk-b.them').last().innerText();
      const ti = t.steps.findIndex((x) => x.type === 'them' && [x.line, ...x.alts].some((l) => bub.includes(l.ko)));
      const me = t.steps[ti + 1];
      if (!wrongDbl) { // 틀린 보기를 한 번 빠르게 두 번 → 한 번만 튕겨야 해요 (넘어가면 안 돼요)
        wrongDbl = true;
        const okKos = [...me.options.map((o) => o.natural.ko), ...[...(me.choose || []), ...(me.spares || [])].filter((c) => c.kind === 'also').map((c) => c.ko)]; const wi = shown.findIndex((x) => !okKos.includes(x));
        await p.locator('.opt').nth(wi).dblclick(); await p.waitForTimeout(700);
        if (await p.locator('.result h3').count()) fail.push(`${id}: 틀린 보기를 두 번 눌렀더니 넘어가 버렸어요`);
      }
      const ok = me.options.find((o) => shown.includes(o.natural.ko));
      await p.locator('.opt').nth(shown.indexOf(ok.natural.ko)).dblclick(); await p.waitForTimeout(500);
      for (let k = 0; k < 2; k++) { const n = p.locator('.result .ob-btn.coral'); if (await n.count()) { await n.first().dblclick(); await p.waitForTimeout(450); } }
      continue;
    }
    const n = p.locator('.result .ob-btn.coral'); if (await n.count()) { await n.first().dblclick(); await p.waitForTimeout(450); continue; }
    await p.waitForTimeout(300);
  }
  await p.waitForTimeout(2500);
  const r = await (await fetch(B + '/api/v1/progress', { headers: { 'X-Visitor-Id': vis } })).json();
  const plays = r.plays || []; const bricks = plays[0] ? JSON.parse(plays[0].bricks || '[]') : [];
  out.push(`${id}(${mode}) 브릭 ${bricks.length}/${t.steps.length + 1}`);
  if (plays.length !== 1) fail.push(`${id}(${mode}): 끝낸 판이 ${plays.length}개`);
  if (bricks.length !== t.steps.length + 1) fail.push(`${id}(${mode}): 브릭 ${bricks.length}개 (차례 ${t.steps.length} + 꼭대기 1이어야 해요)`);
  await ctx.close();
}
if (errs.length) fail.push('화면 오류: ' + errs.join(' | '));
await b.close();
console.log('[doubletap] ' + (fail.length ? '✗ ' + fail.join('\n✗ ') : out.join(' · ') + ' · 모두 맞아요'));
if (fail.length) process.exit(1);
