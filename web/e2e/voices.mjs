// 얼굴마다 목소리 (concept 11-123) 해 보기 (목소리는 가짜: 여자 Kyoko · 남자 Otoya)
//  - 홈 큰 버튼 → "어떻게 할까요?" 창에 "목소리" 줄 (얼굴마다 · 한 목소리, 처음엔 얼굴마다) + 상대 목소리 들어 보기
//  - 얼굴마다면 그 얼굴의 높이 · 빠르기, 남자 얼굴은 남자 목소리. 한 목소리면 보통
//  - 대화 · 연습장 문제의 상대 말도 그 얼굴 목소리. 되묻는 내 말은 보통 목소리
//  - 내 정보 "상대 목소리": 미리 듣기 넷 (할머니 · 기사님 · 점원 · 또래)
// 로컬: BASE=http://localhost:8090 PW=/opt/node-tools/node_modules/playwright/index.js node e2e/voices.mjs
import { readFileSync } from 'node:fs';
import { FACE_VOICE, VOICE_SAMPLES } from '../src/lib/voices.js';
import { nameRound } from '../src/lib/names.js';

const pw = await import(process.env.PW || 'playwright');
const lib = pw.default || pw;
const BASE = process.env.BASE || 'http://localhost:4173';
const fail = [];
const errs = [];
const ok = (c, m) => { if (!c) fail.push(m); };
// 대화 → 얼굴 (Face.jsx의 FACE_OF를 글자로 읽어요)
const faceSrc = readFileSync(new URL('../src/components/Face.jsx', import.meta.url), 'utf8');
const FACE_OF = Object.fromEntries([...faceSrc.slice(faceSrc.indexOf('export const FACE_OF')).split('};')[0].matchAll(/(\w+): '(\w+)'/g)].map((m) => [m[1], m[2]]));
const b = await lib.chromium.launch();
const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
await ctx.addInitScript(() => {
  if (!localStorage.getItem('oracy.v1')) localStorage.setItem('oracy.v1', JSON.stringify({ visitorId: 'voices-' + Date.now(), seenTour: true, seenGame: true, seenCheck: true, seenIntro: true, introDay: new Date().toLocaleDateString('sv-SE'), seenHelp: { learn: true, review: true, tower: true, shop: true }, settings: { autoNext: false, preWords: 0 } }));
  const said = [];
  window.__said = said;
  const VOICES = [
    { name: 'Kyoko', voiceURI: 'com.apple.voice.Kyoko', lang: 'ja-JP', localService: true },
    { name: 'Otoya', voiceURI: 'com.apple.voice.Otoya', lang: 'ja-JP', localService: true },
  ];
  let cur = null;
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.pitch = 1; this.rate = 1; this.voice = null; } };
  const fake = {
    speaking: false, paused: false, pending: false, onvoiceschanged: null,
    getVoices: () => VOICES,
    speak(u) { if (u.text && u.text.trim()) said.push({ text: u.text, pitch: u.pitch, rate: u.rate, voice: u.voice ? u.voice.name : '' }); cur = setTimeout(() => u.onend && u.onend(), 150); },
    cancel() { clearTimeout(cur); },
    resume() {}, pause() {}, addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
});
const p = await ctx.newPage();
p.on('pageerror', (e) => errs.push(e.message));
const last = () => p.evaluate(() => window.__said[window.__said.length - 1] || null);
const clear = () => p.evaluate(() => { window.__said.length = 0; });
const wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const near = (a, b) => Math.abs(a - b) < 0.011;
const sexVoice = (face) => (FACE_VOICE[face].sex === 'm' ? 'Otoya' : 'Kyoko');

// 1) 시작 창
await p.goto(BASE + '/'); await p.waitForTimeout(1200);
await p.locator('.ob-btn.coral.wide').first().click(); await p.waitForTimeout(700);
const sheet = p.getByRole('dialog', { name: '어떻게 할까요?' });
ok(await sheet.count(), '시작 창이 안 떠요');
// 소리는 한 줄로 접혀 있어요 (시안 15 C). 고르기 칸이 먼저
ok(!(await sheet.getByRole('group', { name: /주변 소리|목소리/ }).count()), '시작 창 소리 줄이 처음부터 펼쳐져 있어요');
await sheet.locator('.msk-snd').click(); await p.waitForTimeout(200);
ok(await sheet.getByRole('group', { name: '목소리' }).count(), '시작 창에 "목소리" 줄이 없어요');
ok(await sheet.getByRole('button', { name: '얼굴마다', pressed: true }).count(), '목소리 기본이 얼굴마다가 아니에요');
ok(!(await wide()), '시작 창이 320 폭을 넘쳐요');
await clear();
await sheet.locator('.msk-fv-try').click(); await p.waitForTimeout(300);
const tryFace = await sheet.locator('.msk-fv-try').getAttribute('aria-label');
let u = await last();
ok(u && u.pitch !== 1, `시작 창 들어 보기가 얼굴 목소리가 아니에요 (${JSON.stringify(u)}, ${tryFace})`);
await sheet.getByRole('button', { name: '한 목소리' }).click(); await p.waitForTimeout(200);
await sheet.locator('.msk-fv-try').click(); await p.waitForTimeout(300);
u = await last();
ok(u && u.pitch === 1 && u.voice === 'Kyoko', `한 목소리인데 높이 · 목소리가 바뀌었어요 (${JSON.stringify(u)})`);
ok((await sheet.locator('.msk-fv-try').innerText()).includes('한 목소리'), '한 목소리 설명이 없어요');
await sheet.getByRole('button', { name: '얼굴마다' }).click(); await p.waitForTimeout(200);
await clear();
await sheet.locator('.msk-card', { hasText: '알아듣기' }).click(); await p.waitForTimeout(2000);
const id = (p.url().match(/\/talk\/([a-z0-9-]+)/) || [])[1];
ok(id, '대화 화면으로 안 갔어요');
if (id) {
  const face = FACE_OF[id];
  const saidAll = await p.evaluate(() => window.__said.slice());
  const them = saidAll[0];
  ok(them && near(them.pitch, FACE_VOICE[face].pitch) && them.voice === sexVoice(face), `대화 첫 상대 말이 ${face} 목소리가 아니에요 (${JSON.stringify(them)})`);
}

// 2) 연습장 문제 (이름 귀)
await clear();
await p.goto(BASE + '/names'); await p.waitForTimeout(800);
await p.getByRole('button', { name: '한 판 시작' }).click(); await p.waitForTimeout(1200);
{
  const q = nameRound(new Date().toLocaleDateString('sv-SE'), 0)[0];
  const face = FACE_OF[q.talk];
  u = await last();
  ok(u && near(u.pitch, FACE_VOICE[face].pitch) && u.voice === sexVoice(face), `이름 귀 첫 문제가 ${face} 목소리가 아니에요 (${JSON.stringify(u)})`);
}

// 3) 내 정보
await p.goto(BASE + '/me'); await p.waitForTimeout(1200);
await p.locator('.me-li', { hasText: '듣기' }).click(); await p.waitForTimeout(300);
ok(await p.getByRole('group', { name: /상대 목소리/ }).count(), '내 정보에 "상대 목소리"가 없어요');
ok((await p.locator('.me-fv button').count()) === VOICE_SAMPLES.length, '내 정보 미리 듣기가 넷이 아니에요');
for (const [face, name] of VOICE_SAMPLES) {
  await p.getByRole('button', { name: `${name} 목소리 들어 보기` }).click(); await p.waitForTimeout(250);
  u = await last();
  ok(u && near(u.pitch, FACE_VOICE[face].pitch) && u.voice === sexVoice(face), `내 정보 ${name} 미리 듣기가 이상해요 (${JSON.stringify(u)})`);
}
ok(!(await wide()), '내 정보가 320 폭을 넘쳐요');

ok(!errs.length, '페이지 오류: ' + errs.join(' | '));
await b.close();
if (fail.length) { console.log('✗ ' + fail.length + '\n' + fail.map((x) => '  ' + x).join('\n')); process.exit(1); }
console.log('얼굴마다 목소리: 문제 없음');
