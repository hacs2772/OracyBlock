// 시안 27 (concept 11-138)
//  A: 그림으로 듣기. 복습 › 귀 열기 선반 → /pictures. 단어(한글 발음)를 듣고 브릭 그림 다섯 중 하나, 맞히면 뜻 · 일본어 · 대화 한 줄
//  B: 닮은 소리 귀. 귀 열기 선반 → /soundalike. 한 박 차이 짝(비루 · 비-루) 뜻 고르기, 맞히면 짝 카드 둘, 끝에 종류마다 막대
//  C: 내 대화 다시 보기. 내 탑 › 작품을 누르면 /log/대화id 메신저 기록, 놓친 차례 표시 · 길게 눌러 바로 쓰기 · 놓친 차례만 다시. 대화 끝 화면 "n번 주고받았어요"를 눌러도
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next27.mjs
// SHOT=폴더 를 주면 화면을 찍어 둬요
import { PICS, picRound, picByKana } from '../src/lib/picword.js';
import { sndRound, SND } from '../src/lib/soundalike.js';
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const SHOT = process.env.SHOT || '';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const today = new Date().toLocaleDateString('sv-SE');
const seen = { seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: today, seenHelp: { learn: true, review: true, tower: true, shop: true, me: true } };
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const shot = async (p, name) => { if (SHOT) { await p.waitForTimeout(450); await p.screenshot({ path: `${SHOT}/${name}.png` }); } };
const bottomOf = (loc) => loc.evaluate((e) => e.getBoundingClientRect().bottom).catch(() => -1);

async function page(extra, w = 375, h = 700) {
  const vis = 'n27-' + Date.now() + Math.random().toString(36).slice(2);
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify(s)); }, { visitorId: vis, level: 1, ...seen, ...extra });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  return [ctx, p, vis];
}

// A: 그림으로 듣기
{
  const [ctx, p] = await page({ settings: { autoNext: false } }, 320, 568);
  await p.goto(BASE + '/review?shelf=ear'); await p.waitForTimeout(1200);
  await p.getByText('그림으로 듣기').first().click({ timeout: 5000 }).catch(() => fail.push('A: 귀 열기 선반에 "그림으로 듣기"가 없어요'));
  await p.waitForURL(/\/pictures/, { timeout: 5000 }).catch(() => fail.push('A: /pictures로 안 가요'));
  await p.locator('.pw-pic').first().waitFor({ timeout: 5000 });
  const qs = picRound(today, 0);
  for (let k = 0; k < qs.length; k++) {
    const q = qs[k];
    ok((await p.locator('.pw-hear b').innerText()) === q.ko, `A ${k + 1}: 위에 ${q.ko}가 안 보여요`);
    ok((await p.locator('.pw-pic').count()) === 5, `A ${k + 1}: 그림이 다섯 개가 아니에요`);
    ok((await p.locator('.pw-pic .pw-name').count()) === 0, `A ${k + 1}: 고르기 전에 그림 이름이 보여요`);
    ok(await bottomOf(p.locator('.pw-pic').last()) <= 568, `A ${k + 1}: 그림이 SE 화면 밖으로 나가요`);
    if (k === 0) await shot(p, 'a-q');
    if (k === 1) {
      const w = q.options.filter((o) => o !== q.answer);
      await p.locator(`.pw-pic[data-k="${w[0]}"]`).click(); await p.waitForTimeout(400);
      ok(await p.getByText('퉁! 한 번 더 들어 보세요.').count(), 'A: 한 번 틀려도 다시 들어 보라는 말이 없어요');
      await p.locator(`.pw-pic[data-k="${w[1]}"]`).click();
    } else {
      await p.locator(`.pw-pic[data-k="${q.answer}"]`).click();
    }
    await p.waitForTimeout(450);
    const h3 = await p.locator('.pw-res h3').innerText();
    ok(h3.includes(`${q.ko} = ${q.mean}`) && (k === 1 ? h3.startsWith('퉁') : h3.startsWith('딸깍')), `A ${k + 1}: 결과가 이상해요 (${h3})`);
    ok((await p.locator('.pw-pic .pw-name').count()) === 5, `A ${k + 1}: 고른 뒤 그림마다 이름이 안 붙어요`);
    ok(await p.locator(`.pw-pic.right[data-k="${q.answer}"]`).count(), `A ${k + 1}: 맞는 그림 표시가 없어요`);
    if (q.line) ok((await p.locator('.pw-line b').innerText()) === q.line.ko, `A ${k + 1}: 대화 한 줄이 안 보여요`);
    ok(await bottomOf(p.locator('.pw-res .ob-btn')) <= 568, `A ${k + 1}: 다음 버튼이 SE 화면 밖이에요`);
    if (k === 0) await shot(p, 'a-ok');
    await p.locator('.pw-res .ob-btn').click(); await p.waitForTimeout(300);
  }
  await p.getByText('10개 중 9개 그림으로 알아들었어요').waitFor({ timeout: 4000 }).catch(() => fail.push('A: 끝 카드 셈이 이상해요'));
  ok((await p.locator('.pw-mw').count()) === 1 && (await p.locator('.pw-mw b').innerText()) === qs[1].ko, 'A: 놓친 단어 카드가 이상해요');
  ok(await p.locator('.pw-group').count() >= 3, 'A: 묶음마다 막대가 없어요');
  ok(!(await wide(p)), 'A: 끝 카드가 옆으로 넘쳐요');
  await shot(p, 'a-end');
  const s = await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')));
  ok(s.lastDrill?.pic?.ok === 9 && s.lastDrill?.pic?.total === 10, 'A: 지난번 기록(lastDrill.pic)이 없어요');
  await p.getByRole('button', { name: '놓친 단어 넣어 한 판 더' }).click();
  await p.locator('.pw-pic').first().waitFor({ timeout: 4000 });
  const next = picRound(today, 1, { prefer: [qs[1].kana] });
  ok(next.some((x) => x.kana === qs[1].kana), 'A: 다음 판에 놓친 단어가 없어요 (규칙)');
  ok((await p.locator('.pw-hear b').innerText()) === next[0].ko, 'A: 한 판 더가 놓친 단어를 넣은 판이 아니에요');
  ok(!!picByKana(qs[1].kana), 'A: 단어 찾기');
  await ctx.close();
}
// A: 날마다 단어가 달라서, 단어와 대화 줄이 가장 긴 여섯 개는 그 단어가 첫 문제인 날로 바꿔 두 번 틀려 봐요
{
  const long = [...PICS].sort((x, y) => y.ko.length * 3 + (y.line?.ko.length || 0) - x.ko.length * 3 - (x.line?.ko.length || 0)).slice(0, 6);
  const dayOf = (w) => { for (let k = 0; k < 9000; k++) { const d = new Date(Date.UTC(2027, 0, 1 + k)).toISOString().slice(0, 10); if (picRound(d, 0)[0].kana === w.kana) return d; } return ''; };
  await Promise.all(long.map(async (w) => {
    const d = dayOf(w);
    if (!d) return ok(false, `A 긴 단어 ${w.ko}: 첫 문제인 날이 없어요`);
    const q = picRound(d, 0)[0];
    const [ctx, p] = await page({ settings: { autoNext: false } }, 320, 568);
    await p.clock.setFixedTime(new Date(d + 'T12:00:00'));
    await p.goto(BASE + '/pictures');
    for (const o of q.options.filter((x) => x !== q.answer).slice(0, 2)) { await p.locator(`.pw-pic[data-k="${o}"]`).click({ timeout: 8000 }); await p.waitForTimeout(400); }
    await p.waitForTimeout(300);
    const bt = await bottomOf(p.locator('.pw-res .ob-btn'));
    ok(bt > 0 && bt <= 568, `A 긴 단어 ${w.ko}: 다음 버튼이 SE 화면 밖이에요 (${Math.round(bt)})`);
    await ctx.close();
  }));
}

// B: 닮은 소리 귀
{
  const [ctx, p] = await page({ settings: { autoNext: false } }, 320, 568);
  await p.goto(BASE + '/review?shelf=ear'); await p.waitForTimeout(1200);
  await p.getByText('닮은 소리 귀').first().click({ timeout: 5000 }).catch(() => fail.push('B: 귀 열기 선반에 "닮은 소리 귀"가 없어요'));
  await p.waitForURL(/\/soundalike/, { timeout: 5000 }).catch(() => fail.push('B: /soundalike로 안 가요'));
  await p.locator('.dr-opt').first().waitFor({ timeout: 5000 });
  const qs = sndRound(today, 0);
  for (let k = 0; k < qs.length; k++) {
    const q = qs[k];
    ok((await p.locator('.dr-opt').count()) === 5, `B ${k + 1}: 보기가 다섯 개가 아니에요`);
    ok(await bottomOf(p.locator('.dr-opt').last()) <= 568, `B ${k + 1}: 보기가 SE 화면 밖이에요`);
    if (k === 0) await shot(p, 'b-q');
    await p.locator(`.dr-opt[data-k="${q.answer}"]`).click(); await p.waitForTimeout(400);
    ok((await p.locator('.sn-pc').count()) === 2, `B ${k + 1}: 짝 카드 둘이 없어요`);
    const pair = SND[q.pairNo];
    ok((await p.locator('.sn-pair').innerText()).includes(pair.a.mean) && (await p.locator('.sn-pair').innerText()).includes(pair.b.mean), `B ${k + 1}: 짝 카드 뜻이 이상해요`);
    ok(await bottomOf(p.locator('.sn-res .ob-btn')) <= 568, `B ${k + 1}: 다음 버튼이 SE 화면 밖이에요`);
    if (k === 0) await shot(p, 'b-ok');
    await p.locator('.sn-res .ob-btn').click(); await p.waitForTimeout(300);
  }
  await p.getByText('10개 중 10개 가려 들었어요').waitFor({ timeout: 4000 }).catch(() => fail.push('B: 끝 카드 셈이 이상해요'));
  ok(await p.locator('.sn-kind').count() === 3, 'B: 종류 막대가 셋이 아니에요');
  ok(!(await wide(p)), 'B: 끝 카드가 옆으로 넘쳐요');
  await shot(p, 'b-end');
  await p.goto(BASE + '/soundalike?kind=tsu'); await p.locator('.dr-sub').waitFor({ timeout: 5000 });
  ok((await p.locator('.dr-sub').innerText()).includes('작은 쯔'), 'B: 작은 쯔만 한 판이 아니에요');
  await ctx.close();
}

// C: 내 대화 다시 보기
{
  const [ctx, p, vis] = await page({ settings: { autoNext: false } }, 320, 568);
  await p.goto(BASE + '/'); await p.waitForTimeout(800);
  const plane = talkById('plane');
  const go = plane.steps.find((s) => s.type === 'me').options[0].go;
  const missAt = plane.steps.findIndex((s, i) => i > 2 && s.type === 'them' && !s.when);
  const br = plane.steps.map((s, i) => (s.when && s.when !== go ? { t: 'mint', s: 0, k: 0, m: '', g: 1, p: 1 } : i === missAt ? { t: 'mint', s: 0, k: 0, m: '', g: 1 } : { t: s.type === 'them' ? 'mint' : 'coral', s: 0, k: 0, m: '' }));
  br.push({ t: 'yellow', s: 1, k: 0, m: '' });
  const st = await p.evaluate(async ([v, bricks]) => {
    const h = { 'Content-Type': 'application/json', 'X-Visitor-Id': v };
    const r = await (await fetch('/api/v1/plays', { method: 'POST', headers: h, body: JSON.stringify({ talkId: 'plane', level: 1, mode: 'both' }) })).json();
    return (await fetch(`/api/v1/plays/${r.id}/finish`, { method: 'POST', headers: h, body: JSON.stringify({ crooked: true, bounces: 2, hints: 0, speakN: 0, writeN: 0, chooseN: 5, okN: 5, nearN: 0, rescueN: 0, bricks: JSON.stringify(bricks), words: [], fixes: [], turns: [] }) })).status;
  }, [vis, br]);
  ok(st === 200, 'C: 대화 기록을 만들지 못했어요 ' + st);
  await p.goto(BASE + '/tower?tab=art'); await p.waitForTimeout(1500);
  await p.locator('.ash-cell', { hasText: plane.place }).first().click({ timeout: 5000 }).catch(() => fail.push('C: 작품 칸에 비행기 작품이 없어요'));
  await p.waitForURL(/\/log\/plane/, { timeout: 5000 }).catch(() => fail.push('C: 작품을 눌러도 /log/plane으로 안 가요'));
  await p.locator('.tlog-b').first().waitFor({ timeout: 5000 });
  const shown = plane.steps.filter((s) => !s.when || s.when === go);
  const main = await p.locator('.tlog-b').count();
  ok(main >= shown.length, `C: 말풍선이 모자라요 (${main}/${shown.length})`);
  ok((await p.locator('.tlog-b.miss').count()) === 1, 'C: 놓친 차례 표시가 하나가 아니에요');
  ok((await p.locator('.tlog-b.miss b').innerText()) === plane.steps[missAt].line.ko, 'C: 놓친 차례가 엉뚱한 말이에요');
  ok((await p.locator('.tlog-b.miss .tlog-tag').innerText()) === '놓침', 'C: "놓침" 표시가 없어요');
  ok((await p.locator('.tlog-b.them').first().innerText()).includes(plane.steps[0].line.mean), 'C: 상대 말 뜻이 안 보여요');
  ok(!(await wide(p)), 'C: 기록이 옆으로 넘쳐요');
  await shot(p, 'c-top');
  // 내 대답을 길게 누르면 바로 쓰기에 남겨요
  const me = p.locator('.tlog-b.me').first();
  const bb = await me.boundingBox();
  await p.mouse.move(bb.x + 20, bb.y + 10); await p.mouse.down(); await p.waitForTimeout(800); await p.mouse.up(); await p.waitForTimeout(900);
  ok(await p.locator('.tlog-star').count() === 1, 'C: 길게 눌러도 별 표시가 없어요');
  const keys = await p.evaluate(async (v) => (await (await fetch('/api/v1/phrases', { headers: { 'X-Visitor-Id': v } })).json()).keys || [], vis);
  ok(keys.some((k) => k.startsWith('plane:')), 'C: 바로 쓰기에 안 남았어요');
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300);
  ok(await p.locator('.tlog-miss').count(), 'C: 맨 아래 놓친 차례 카드가 없어요');
  await shot(p, 'c-bottom');
  await p.getByRole('link', { name: '놓친 차례만 다시' }).click();
  await p.waitForURL(/\/fix\?talk=plane/, { timeout: 5000 }).catch(() => fail.push('C: 놓친 차례만 다시가 고치기로 안 가요'));
  // 두 사람 대화: 말하는 사람이 바뀔 때 이름
  await p.goto(BASE + '/log/ramenfufu'); await p.waitForTimeout(1200);
  ok(await p.getByText('아직 끝낸 기록이 없어요.').count(), 'C: 안 한 대화에 기록 없음 안내가 없어요');
  await p.goto(BASE + '/log/nope'); await p.waitForTimeout(800);
  ok(await p.getByText('없는 대화예요.').count(), 'C: 없는 대화 안내가 없어요');
  await ctx.close();
}

// C: 대화 끝 화면 "야마모토 씨와 5번 주고받았어요"를 누르면 대화 다시 보기
{
  const [ctx, p] = await page({ settings: { autoNext: false, askMode: false } });
  const id = 'konbini';
  const talk = talkById(id);
  await p.goto(BASE + '/talk/' + id + '?mode=both'); await p.waitForTimeout(1200);
  let last = -1;
  for (let guard = 0; guard < 40; guard++) {
    if (await p.getByRole('heading', { name: '대화 하나 완성!' }).count()) break;
    if (await p.locator('.opt.mint').count()) {
      const said = (await p.locator('.tk-b.them.guess .tk-main').innerText()).replace(/반말|오사카 말/g, '').trim();
      const s = talk.steps.find((x) => x.idx > last && x.type === 'them' && (x.line.ko === said || x.alts.some((a) => a.ko === said)));
      if (!s) { fail.push(`C 끝: 상대 말을 못 찾음 ${said}`); break; }
      last = s.idx;
      const M = ((s.line.ko === said ? null : s.alts.find((a) => a.ko === said)) || s.line).mean;
      const texts = (await p.locator('.opt.mint').allInnerTexts()).map((t) => t.trim());
      await p.locator('.opt.mint').nth(texts.indexOf(M)).click(); await p.waitForTimeout(450);
      await p.getByRole('button', { name: '대답하러 가기' }).click(); await p.waitForTimeout(350);
      continue;
    }
    const me = talk.steps[last + 1];
    if (!me || me.type !== 'me') { fail.push(`C 끝: 내 차례가 아니에요 (${last})`); break; }
    last = me.idx;
    const shown = (await p.locator('.opt').allInnerTexts()).map((t) => t.trim());
    const o = me.options.find((x) => shown.includes(x.natural.ko));
    if (!o) { fail.push(`C 끝 ${me.idx}: 맞는 대답이 보기에 없어요`); break; }
    await p.locator('.opt').nth(shown.indexOf(o.natural.ko)).click(); await p.waitForTimeout(500);
    for (let k = 0; k < 2; k++) {
      const n = p.locator('.result .ob-btn.coral');
      if (await n.count()) { await n.first().click(); await p.waitForTimeout(350); }
    }
  }
  ok(await p.getByRole('heading', { name: '대화 하나 완성!' }).count(), 'C 끝: 대화를 끝내지 못했어요');
  const row = p.locator('.tk-end-sum .tk-end-log');
  ok(await row.count() && (await row.innerText()).endsWith('번 주고받았어요'), 'C 끝: 대화 끝 화면 "n번 주고받았어요"가 누를 수 있게 안 돼 있어요');
  await row.click();
  await p.waitForURL(new RegExp('/log/' + id), { timeout: 5000 }).catch(() => fail.push('C 끝: /log로 안 가요'));
  await p.locator('.tlog-b').first().waitFor({ timeout: 5000 }).catch(() => {});
  ok((await p.locator('.tlog-b.them').count()) >= talk.steps.filter((s) => s.type === 'them' && !s.when).length, 'C 끝: 방금 한 대화 기록이 모자라요');
  ok((await p.locator('.tlog-b.miss').count()) === 0, 'C 끝: 다 맞혔는데 놓친 차례가 있어요');
  ok(await p.getByRole('button', { name: '처음부터' }).count(), 'C 끝: 처음부터 버튼이 없어요');
  await ctx.close();
}

await b.close();
if (errs.length) fail.push('페이지 오류: ' + errs.slice(0, 3).join(' / '));
if (fail.length) { console.error('시안 27 실패:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log('시안 27 OK: 그림으로 듣기 · 닮은 소리 귀 · 내 대화 다시 보기');
