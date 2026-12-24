// 시안 31 (concept 11-142) 해 보기
//  A 귀로만 판: 대화 10개 전에는 시작 창에 귀로만 줄이 없고, 켜 두면 보여요. 켜면 상대 말풍선은 소리 막대 + [글자 보기],
//    글자 보기는 그 차례만, 둘까지만 열고 끝내면 대화 끝 "귀로만 들었어요 · n차례 중 m · 작품에 귀 도장", 서버 기록 · 도전 "귀로만 1판", 작품 모음 "귀" 도장,
//    무대 "귀로만" 버튼으로 끄면 그 대화는 글자가 보여요. 대답하기 판은 가리지 않아요
//  B 아이가 말 걸 때 대화 5개: 학습 판 "아이" 표시, 아이 얼굴, 대화 5개를 SE(320×568)에서 끝까지
//  C 단어 서랍: 복습 › 내 단어 창 · 내 탑 기록 칸에서 들어가요. 서랍 여섯, 열면 모은 단어 브릭 + 빈 칸, 빈 칸 → 그 대화 시작
// 로컬: BASE=http://localhost:4173 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/next31.mjs
import { talkById } from '../src/content/build.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const VIS = 'next31-' + Date.now();
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript((v) => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: v, seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, levelCheckOffer: false, level: 1, settings: { autoNext: false, preWords: 0, askMode: false } }));
  // 귀로만 판은 글자가 없으니, 들려준 말을 적어 두고 그걸로 뜻을 골라요
  window.__spk = [];
  if (window.speechSynthesis) {
    const o = window.speechSynthesis.speak.bind(window.speechSynthesis);
    window.speechSynthesis.speak = (u) => { window.__spk.push(u.text); o(u); };
  }
}, VIS);
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const bottom = (sel) => p.evaluate((s) => Math.round(Math.max(-1, ...[...document.querySelectorAll(s)].map((o) => o.getBoundingClientRect().bottom))), sel);
const setStore = (patch) => p.evaluate((x) => { const s = JSON.parse(localStorage.getItem('oracy.v1')); localStorage.setItem('oracy.v1', JSON.stringify({ ...s, ...x, settings: { ...s.settings, ...(x.settings || {}) } })); }, patch);
const api = (path) => p.evaluate(([u, v]) => fetch('/api/v1' + u, { headers: { 'X-Visitor-Id': v } }).then((r) => r.json()), [path, VIS]);
const TAGS = /반말|오사카 말|하카타 말|홋카이도 말|오키나와 말/g;
const said = async (sel = '.tk-b.them.guess .tk-main') => (await p.locator(sel).first().innerText()).replace(TAGS, '').trim();
const done = () => p.getByRole('heading', { name: '대화 하나 완성!' }).count();
const meanOf = (talk, ko) => {
  for (const s of talk.steps) if (s.type === 'them') {
    if (ko.endsWith(s.line.ko)) return s.line.mean;
    const a = s.alts.find((x) => ko.endsWith(x.ko));
    if (a) return a.mean || s.line.mean;
  }
  return null;
};
/** 들려준 일본어로 뜻 찾기 (읽기 고정으로 글자가 조금 바뀌어도 가장 많이 겹치는 줄) */
const meanOfJa = (talk, ja) => {
  let best = null, score = -1;
  for (const s of talk.steps) if (s.type === 'them') {
    for (const c of [{ ja: s.line.ja, mean: s.line.mean }, ...s.alts.map((a) => ({ ja: a.ja, mean: a.mean || s.line.mean }))]) {
      const chars = [...c.ja.replace(/[、。！？\s]/g, '')];
      const hit = chars.filter((ch) => ja.includes(ch)).length / Math.max(1, chars.length) - Math.abs(ja.length - c.ja.length) / 100;
      if (hit > score) { score = hit; best = c.mean; }
    }
  }
  return best;
};
/** 알아듣기 판을 끝까지. ear = 귀로만 판 (peekAt 번째 차례만 글자 보기) */
async function hearAll(id, { ear = false, peekAt = [] } = {}) {
  const talk = talkById(id);
  let heard = 0;
  for (let g = 0; g < 50 && !(await done()); g++) {
    if (await p.locator('.opt.mint').count()) {
      await p.waitForTimeout(300);
      let m;
      if (ear) {
        ok(await p.locator('.tk-b.them.guess .tk-eo').count(), `${id} ${heard + 1}번째 차례: 귀로만인데 소리 막대가 없어요`);
        ok(!(await p.locator('.tk-b.them.guess .tk-main').count()) && !(await p.locator('.tk-b.them.guess .ja').count()), `${id} ${heard + 1}번째 차례: 귀로만인데 글자가 보여요`);
        if (peekAt.includes(heard)) {
          await p.locator('.tk-eo-peek').click(); await p.waitForTimeout(200);
          ok(await p.locator('.tk-b.them.guess .tk-main').count(), `${id}: 글자 보기를 눌렀는데 글자가 안 보여요`);
          m = meanOf(talk, await said());
        } else {
          await p.evaluate(() => { window.__spk = []; });
          await p.locator('.tk-b.them.guess .tk-play').click(); await p.waitForTimeout(500);
          const ja = await p.evaluate(() => window.__spk[window.__spk.length - 1] || '');
          m = meanOfJa(talk, ja);
        }
      } else m = meanOf(talk, await said());
      if (!m) { fail.push(`${id}: 상대 말을 못 찾음`); break; }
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
  ok(heard >= 4, `${id} 맞힌 상대 말이 ${heard}개뿐이에요`);
  ok(!(await wide()), `${id} 대화 끝 화면이 320 폭을 넘쳐요`);
  return heard;
}

// ---------- B 아이가 말 걸 때 ----------
const KIDS = ['kidpark', 'kidtrain', 'kidaqua', 'kidinn', 'kidfish'];
ok(KIDS.every((id) => talkById(id).steps.filter((s) => s.type === 'them').some((s) => s.casual)), '아이 대화에 "반말" 표시가 붙는 줄이 없어요');
await p.goto(BASE + '/learn?in=all'); await p.waitForTimeout(1200);
ok((await p.locator('.spot .lr-arc', { hasText: '아이' }).count()) === 3, `Lv1 학습 판 "아이" 표시가 3개가 아니에요 (${await p.locator('.spot .lr-arc', { hasText: '아이' }).count()})`);
for (const id of KIDS.slice(1)) {
  ok(talkById(id)?.kid, `${id} 대화가 없어요`);
  await p.goto(BASE + '/talk/' + id); await p.waitForTimeout(1300);
  ok(await p.locator('.tk-row.them svg.face').count(), `${id} 말풍선 옆에 얼굴이 없어요`);
  await hearAll(id);
}

// ---------- A 귀로만 판 ----------
// 대화 10개 전: 시작 창에 귀로만 줄이 없어요
await setStore({ settings: { askMode: true } });
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
await p.locator('.ob-btn.coral.wide').first().click(); await p.waitForTimeout(700);
let sheet = p.getByRole('dialog', { name: '어떻게 할까요?' });
ok(await sheet.count(), '시작 창이 안 떠요');
ok(!(await sheet.locator('.msk-ear').count()), '대화 4개만 했는데 시작 창에 귀로만 줄이 있어요');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
// 내 정보 › 듣기에서 켜면 시작 창에도 보여요
await p.goto(BASE + '/me'); await p.waitForTimeout(1000);
await p.locator('.me-li', { hasText: '듣기' }).click(); await p.waitForTimeout(400);
await p.getByRole('switch', { name: '귀로만' }).click(); await p.waitForTimeout(200);
ok((await p.evaluate(() => JSON.parse(localStorage.getItem('oracy.v1')).settings.earOnly)) === true, '내 정보에서 귀로만을 켜도 기억하지 않아요');
ok(!(await wide()), '내 정보 듣기 창이 320 폭을 넘쳐요');
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
await p.locator('.ob-btn.coral.wide').first().click(); await p.waitForTimeout(700);
sheet = p.getByRole('dialog', { name: '어떻게 할까요?' });
ok(await sheet.locator('.msk-ear .switch.on').count(), '귀로만을 켰는데 시작 창에 켜진 귀로만 줄이 없어요');
ok(!(await wide()), '시작 창(귀로만 줄)이 320 폭을 넘쳐요');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
await setStore({ settings: { askMode: false } });

// 귀로만으로 놀이터 대화: 둘째 차례만 글자 보기
await p.goto(BASE + '/talk/kidpark'); await p.waitForTimeout(1400);
ok(await p.locator('.tk-eo-pill').count(), '귀로만 판인데 무대에 "귀로만" 버튼이 없어요');
ok((await bottom('.tk-eo-peek')) <= 568 && (await bottom('.opt.mint')) <= 568, '귀로만 판 글자 보기 · 뜻 보기가 SE 화면 밖이에요');
ok(!(await wide()), '귀로만 판이 320 폭을 넘쳐요');
const heardN = await hearAll('kidpark', { ear: true, peekAt: [1] });
const eoLine = (await p.locator('.tk-eo-done').innerText().catch(() => '')).replace(/\s+/g, ' ');
ok(eoLine.includes(`귀로만 들었어요 · ${heardN}차례 중 ${heardN - 1}`) && eoLine.includes('작품에 귀 도장'), `대화 끝 귀로만 줄이 이상해요 ("${eoLine}")`);
await p.waitForTimeout(800);
const prog = await api('/progress');
const pk = (prog.plays || []).find((x) => x.talkId === 'kidpark');
ok(pk && pk.ear === heardN - 1 && pk.earPeek === 1, `서버 기록의 귀로만 수가 이상해요 (${JSON.stringify(pk && { ear: pk.ear, earPeek: pk.earPeek })})`);
const shop = await api('/shop');
const ce = (shop.missions || []).find((x) => x.id === 'c-ear');
ok(ce && ce.n === 1 && ce.target === 1, `도전 "귀로만 1판"이 안 세졌어요 (${JSON.stringify(ce)})`);
await p.goto(BASE + '/tower?tab=art'); await p.waitForTimeout(1500);
ok(await p.locator('.ash-eo').count(), '작품 모음에 "귀" 도장이 없어요');

// 무대 "귀로만" 버튼으로 끄면 그 대화는 글자가 보여요
await p.goto(BASE + '/talk/kidtrain'); await p.waitForTimeout(1400);
if (await p.getByRole('button', { name: '처음부터' }).count()) { await p.getByRole('button', { name: '처음부터' }).click(); await p.waitForTimeout(800); }
ok(await p.locator('.tk-b.them.guess .tk-eo').count(), 'kidtrain 귀로만인데 소리 막대가 없어요');
await p.locator('.tk-eo-pill').click(); await p.waitForTimeout(300);
ok(await p.locator('.tk-b.them.guess .tk-main').count() && !(await p.locator('.tk-eo-pill').count()), '귀로만을 껐는데 글자가 안 보이거나 버튼이 남아 있어요');
// 대답하기 판은 가리지 않아요
await p.goto(BASE + '/talk/kidaqua?mode=reply'); await p.waitForTimeout(1400);
if (await p.getByRole('button', { name: '처음부터' }).count()) { await p.getByRole('button', { name: '처음부터' }).click(); await p.waitForTimeout(800); }
ok(!(await p.locator('.tk-eo').count()) && !(await p.locator('.tk-eo-pill').count()), '대답하기 판인데 귀로만으로 가려요');
await setStore({ settings: { earOnly: false } });

// ---------- C 단어 서랍 ----------
await p.goto(BASE + '/review'); await p.waitForTimeout(1500);
await p.locator('.rv-words').click(); await p.waitForTimeout(400);
ok(await p.locator('.rv-dw').count(), '내 단어 창 맨 위에 "단어 서랍" 줄이 없어요');
await p.locator('.rv-dw').click(); await p.waitForTimeout(1500);
ok(p.url().includes('/drawer'), '단어 서랍으로 안 갔어요');
ok((await p.locator('.dw-row').count()) === 6, `서랍이 여섯이 아니에요 (${await p.locator('.dw-row').count()})`);
ok(await p.getByText(/모은 단어 \d+ · 놓친 단어 \d+/).count(), '단어 서랍 머리줄에 "모은 단어 n · 놓친 단어 m"이 없어요');
ok(await p.locator('.dw-bar i.g').count(), '서랍 막대에 채운 칸이 없어요');
ok(!(await wide()), '단어 서랍이 320 폭을 넘쳐요');
await p.locator('.dw-row', { hasText: '관광지' }).click(); await p.waitForTimeout(600);
ok(p.url().includes('d=sights'), '서랍을 열어도 주소가 안 바뀌어요');
ok(await p.locator('.dw-w:not(.empty)').count(), '관광지 서랍에 모은 단어가 없어요 (수족관 · 금붕어 대화를 했는데)');
ok(await p.locator('.dw-w.empty').count(), '관광지 서랍에 빈 칸이 없어요');
ok(!(await wide()), '열린 서랍이 320 폭을 넘쳐요');
await p.locator('.dw-w.empty:not([disabled])').first().click(); await p.waitForTimeout(400);
const pick = p.getByRole('dialog', { name: /빈 칸 \d+개가 이 대화에서 나와요/ });
ok(await pick.count(), '빈 칸을 눌러도 "이 대화에서 나와요" 창이 안 떠요');
const place = (await pick.locator('.dw-pick b').innerText().catch(() => '')).trim();
await pick.getByRole('button', { name: '이 대화 시작' }).click(); await p.waitForTimeout(1500);
ok(p.url().includes('/talk/'), `빈 칸 창에서 대화로 안 갔어요 (${place})`);
await p.goto(BASE + '/tower?tab=rec'); await p.waitForTimeout(1800);
ok(await p.locator('.tw-dw').count(), '내 탑 기록 칸에 "단어 서랍"이 없어요');
ok(!(await wide()), '내 탑 기록 칸이 320 폭을 넘쳐요');

if (errs.length) fail.push('화면 오류: ' + errs.join(' | '));
await b.close();
console.log('[next31] ' + (fail.length ? '✗ ' + fail.join('\n✗ ') : '귀로만 판 · 아이 대화 5개 · 단어 서랍 문제 없음'));
if (fail.length) process.exit(1);
