// 나눠 쓰는 규칙 묶음 검사 (Expo 계획 1단계, concept 11-67): node scripts/check-core.mjs (npm run check에 들어 있어요)
// 아래 CORE 파일은 웹과 앱(Expo)이 똑같이 가져다 써요. 그래서
//  1) CORE 파일은 CORE 파일만 가져와요 (화면 · 서버 연결 · 저장 파일 금지)
//  2) 브라우저에만 있는 것(window · document · localStorage · navigator · fetch · 음성)과 Intl · toLocale…를 쓰지 않아요
// 새 규칙 파일을 CORE에 넣거나 CORE 파일에 import를 더할 때 이 검사가 지켜 줘요
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../src');
export const CORE = [
  'content/talks.js', // 대사
  'content/build.js', // 레벨 · 보기 · 판정
  'content/art.js', // 브릭 작품
  'lib/speed.js', // 쌓는 속도 · 쉬는 날
  'lib/tower.js', // 내 탑 계산
  'lib/progress.js', // 학습 기록 · 다시 만날 사람
  'lib/season.js', // 계절 대화
  'lib/looks.js', // 꾸미기 자리
  'lib/day.js', // 오늘 날짜 글자
  'lib/trip.js', // 여행 날짜 추천
  'lib/listen.js', // 소리로 듣기 줄 만들기
  'lib/noise.js', // 주변 소리 종류
  'lib/numbers.js', // 숫자 귀 문제
  'content/kansai.js', // 오사카 말
  'lib/intro.js', // 내 소개 · 질문 귀
  'lib/aizuchi.js', // 맞장구
  'lib/road.js', // 길 귀
  'lib/casual.js', // 반말 귀
  'lib/bye.js', // 헤어질 때
  'lib/mix.js', // 출발 전 한 판
  'lib/clerk.js', // 점원 말 귀
  'lib/menu.js', // 메뉴 귀
  'lib/follow.js', // 이어 묻기
  'lib/announce.js', // 안내 방송 귀
  'lib/praise.js', // 받아넘기기
  'lib/place.js', // 장소 한 판
  'lib/shelf.js', 'lib/shelfmix.js', // 연습장 정리
  'lib/ears.js', // 내 귀 지도
  'lib/earonly.js', // 귀로만 판
  'lib/drawer.js', // 단어 서랍
  'lib/longline.js', // 긴 말 잡기
  'lib/hint.js', // 속뜻 귀
  'lib/ending.js', // 말끝 귀
  'lib/when.js', // 언제 귀
  'lib/twomean.js', // 한 말 두 뜻
  'content/voicemail.js', // 만난 사람이 보낸 음성 메시지 30개
  'lib/voicemail.js', // 음성 메시지: 누구 것이 언제 오는지 · 문제
  'lib/keep.js', // 탑 지키기: 두 휴대폰 기록 합치기
  'lib/heard.js', // 방금 들은 말 찾기
  'content/common.js', // 여행에서 흔히 듣는 짧은 말
  'lib/duo.js', // 둘이 한 휴대폰으로
  'lib/daytrip.js', // 하루 여행
  'lib/people.js', // 만난 사람
  'content/said.js', // 만난 사람: 들려준 얘기 한 줄
  'lib/story.js', // 이야기 귀
  'lib/loan.js', // 외래어 귀
  'lib/oneword.js', // 단어 하나로 다시
  'lib/fast.js', // 빠른 말 귀
  'lib/week.js', // 이번 주 내 귀
  'lib/gap.js', // 빈칸 귀
  'lib/names.js', // 이름 귀
  'lib/voices.js', // 얼굴마다 목소리
  'lib/where.js', // 어디서 들었을까
  'lib/arcs.js', // 사흘 동안 같은 사람
  'lib/wall.js', // 잠금 화면 단어 카드
  'lib/myname.js', // 내 이름이 불릴 때
  'lib/earSpeed.js', // 내 귀에 맞춘 말 빠르기
  'lib/warm.js', // 들어가기 전 1분
  'lib/levelcheck.js', // 2분 듣고 내 레벨 찾기
  'lib/catch.js', // 들리면 탁
  'lib/soundalike.js', // 닮은 소리 귀
  'lib/picword.js', // 그림으로 듣기
  'lib/talklog.js', // 내 대화 다시 보기
  'content/dialect.js', // 하카타 말 · 홋카이도 말
  'lib/overhear.js', // 옆 테이블 엿듣기
  'lib/today10.js', // 오늘 10분
  'lib/topics.js', // 얘깃거리로 대화 찾기
  'lib/askback.js', // 못 들은 데만 되묻기
  'lib/count.js', // 세는 말 귀
  'lib/amount.js', // 얼마나 귀
  'lib/who.js', // 누구 귀
  'lib/which.js', // 어느 쪽 귀
  'lib/gave.js', // 누가 줬나 귀
  'lib/may.js', // 해도 되나 귀
  'lib/then.js', // 그때와 지금
  'lib/pos.js', // 어디에 있나 귀
  'lib/comeback.js', // 오랜만에 왔을 때
  'content/pickpic.js', // 골라 달라고 할 때 그림
  'lib/taste.js', // 맛 귀
  'lib/mimic.js', // 흉내말 귀
  'lib/yet.js', // 벌써 · 아직 귀
  'lib/night.js', // 자기 전 5분
  'lib/weather.js', // 날씨 귀
  'lib/shiritori.js', // 만난 사람과 끝말잇기
  'lib/karaoke.js', // 소리 따라 발음이 칠해지기
  'content/oldpic.js', // 옛날 얘기를 들려줄 때 그림
  'lib/wordwho.js', // 단어 하나 들여다보기
  'content/lostpic.js', // 말이 안 떠오를 때 그림
  'lib/recap.js', // 한 달, 한 해 돌아보기
  'lib/guess.js', // 맞혀 보라고 할 때 (힌트 고르기)
  'lib/oneline.js', // 저녁 알림의 한마디
  'content/howpic.js', // 차례로 알려 줄 때 작은 그림
  'content/guesspic.js', // 맞혀 보라고 할 때 작은 그림 (concept 11-156)
  'lib/tell.js', // 튕긴 말 알려 주기
  'lib/openup.js', // 화면을 조금씩 열기
  'lib/firstbrick.js', // 소개 화면에서 첫 브릭 둘
  'lib/town.js', // 학습 판 = 동네 한 장
  'lib/ride.js', // 신칸센 긴 대화
];
const BANNED = /\b(window|document|localStorage|sessionStorage|navigator|fetch|speechSynthesis|SpeechSynthesisUtterance|Intl|toLocale\w*|import\.meta)\b/;

// 주석과 글자(따옴표 안)를 지우고 코드만 남겨요. 대사 안의 낱말이 걸리지 않게
function codeOnly(src) {
  let out = '';
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    const n = src[i + 1];
    if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') i++; out += '\n'; continue; }
    if (c === '/' && n === '*') { const e = src.indexOf('*/', i + 2); const end = e < 0 ? src.length : e + 2; out += src.slice(i, end).replace(/[^\n]/g, ' '); i = end - 1; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; j++; }
      out += c + src.slice(i + 1, j).replace(/[^\n]/g, ' ') + c;
      i = j;
      continue;
    }
    out += c;
  }
  return out;
}

const fail = [];
for (const f of CORE) {
  const path = resolve(SRC, f);
  const src = readFileSync(path, 'utf8');
  for (const m of src.matchAll(/^\s*(?:import|export)\b[^'"]*?from\s*['"]([^'"]+)['"]/gm)) {
    const to = m[1];
    const target = to.startsWith('.') ? relative(SRC, resolve(dirname(path), to)) : to;
    if (!CORE.includes(target)) fail.push(`${f}: CORE가 아닌 ${to}를 가져와요`);
  }
  codeOnly(src).split('\n').forEach((line, i) => {
    const hit = line.match(BANNED);
    if (hit) fail.push(`${f}:${i + 1}: 브라우저에만 있는 ${hit[1]}를 써요`);
  });
}

// 규칙이 화면 없이도 똑같이 도는지 (앱에서 그대로 쓸 수 있게)
const { localDay } = await import('../src/lib/day.js');
const { nextTalk } = await import('../src/lib/progress.js');
const { talksAtLevel } = await import('../src/content/build.js');
if (localDay(new Date(2026, 0, 5)) !== '2026-01-05') fail.push(`localDay: ${localDay(new Date(2026, 0, 5))} (기대 2026-01-05)`);
const lv1 = talksAtLevel(1);
if (nextTalk(1, []).id !== lv1[0].id) fail.push('nextTalk: 기록이 없으면 첫 대화');
if (nextTalk(1, [], [lv1[2].id]).id !== lv1[2].id) fail.push('nextTalk: 하던 대화가 먼저');
const { tripState, mustPlaces, dayLabel, addDays } = await import('../src/lib/trip.js');
if (tripState({ date: '2026-12-16', area: 'osaka' }, '2026-12-04')?.days !== 12) fail.push('tripState: 12일 전');
if (tripState({ date: '2026-12-16' }, '2026-12-24') !== null) fail.push('tripState: 출발하고 7일 넘으면 사라져요');
if (tripState({ date: 'x' }) !== null) fail.push('tripState: 날짜가 이상하면 없음');
if (dayLabel('2026-12-16') !== '12월 16일 (수)') fail.push(`dayLabel: ${dayLabel('2026-12-16')}`);
if (addDays('2026-12-30', 3) !== '2027-01-02') fail.push('addDays: 해 넘기기');
const must = mustPlaces('osaka', 1, [{ talkId: 'taxi' }]);
if (must.length !== 6 || !must.find((m) => m.talk.id === 'taxi' && m.done) || must[5].name !== '오사카') fail.push('mustPlaces: 6곳 · 한 택시는 했어요 · 마지막 칸은 오사카');
const { listenLines, listenQueue, listenMinutes } = await import('../src/lib/listen.js');
const { talkById, GAME_TALKS } = await import('../src/content/build.js');
const ll = listenLines(talkById('shinmai'));
if (ll.length !== 5 || ll[0].them.ja !== '新米ですよ、おいしいですよ。' || ll[0].me?.ja !== '一つください') fail.push('listenLines: 햅쌀 주먹밥 5줄 · 첫 줄 상대 말과 첫째 대답');
// 두 사람 대화 (concept 11-136): 줄마다 누가 말했는지, 두 번째 사람이 있는 대화만 who: 2 · react2
const lr = listenLines(talkById('ramenfufu'));
if (lr[0]?.who !== 1 || lr[1]?.who !== 2) fail.push('listenLines: 두 사람 대화는 줄마다 누가 말했는지(who)');
for (const t of GAME_TALKS) {
  const two = t.steps.some((x) => x.who === 2) || t.steps.some((x) => x.type === 'me' && x.options.some((o) => o.react2 || o.react?.who === 2));
  if (two && !t.partner2) fail.push(`${t.id}: 두 번째 사람(who: 2 · react2)이 나오는데 partner2가 없어요`);
  if (t.partner2 && !t.steps.some((x) => x.who === 2)) fail.push(`${t.id}: partner2가 있는데 그 사람이 하는 말이 없어요`);
  for (const x of t.steps) if (x.type === 'me') for (const o of x.options) if (o.react2 && !o.react) fail.push(`${t.id}:${x.idx} react2는 react 다음에 와요`);
}
// 들어가기 전 1분 (concept 11-136): 여섯 곳 × 6마디, 끝낸 대화 먼저, 핵심 단어가 발음 줄 안에
const { warmLines, WARM_PLACES, warmOpen, warmPlaces, warmArrive, splitKey } = await import('../src/lib/warm.js');
for (const [k] of WARM_PLACES) {
  const L = warmLines(k);
  if (L.length !== 6 || new Set(L.map((l) => l.key.ko)).size !== 6) fail.push(`warmLines ${k}: 핵심 단어가 다른 6마디`);
  for (const l of L) if (!splitKey(l.ko, l.key.ko)[1]) fail.push(`warmLines ${k}: "${l.ko}"에서 핵심 단어 ${l.key.ko}를 못 찾아요`);
}
if (warmLines('konbini', new Set(['drugstore']))[0]?.talk !== 'drugstore') fail.push('warmLines: 끝낸 대화의 말이 먼저');
if (!warmArrive({ days: 0 }) || !warmArrive({ days: -1 }) || warmArrive({ days: -2 }) || warmArrive({ days: 1 }) || warmArrive(null) || warmPlaces().some(([k]) => k === 'airport') || warmPlaces().length !== 6) fail.push('warmArrive: 공항은 출발 날 · 다음 날에만, 칩은 장소 여섯');
if (!warmOpen({ days: 0 }) || !warmOpen({ days: -7 }) || warmOpen({ days: 1 }) || warmOpen(null)) fail.push('warmOpen: 출발한 날부터 여행 중에만');
const { levelCheckRound, levelCheckStop, levelVerdict, addCheck, offerCheck, checkTrend, LC_PER, LC_KEEP } = await import('../src/lib/levelcheck.js');
{
  const q = levelCheckRound('2026-12-17', 0);
  if (q.length !== 5 * LC_PER) fail.push(`내 레벨 찾기: 레벨마다 ${LC_PER}줄이 아니에요 (${q.length})`);
  for (const x of q) if (x.options.length !== 5 || !x.options.includes(x.answer)) fail.push(`내 레벨 찾기: ${x.talk} 보기가 5개가 아니거나 답이 없어요`);
  if (q.some((x, k) => k && x.level < q[k - 1].level)) fail.push('내 레벨 찾기: Lv1부터 차례로가 아니에요');
  if (JSON.stringify(levelCheckRound('2026-12-17', 0)) !== JSON.stringify(q)) fail.push('내 레벨 찾기: 같은 날 같은 판이 달라요');
  if (!levelCheckStop(q, [false, false]) || levelCheckStop(q, [false]) || levelCheckStop(q, [true, false])) fail.push('내 레벨 찾기: 둘 다 놓쳤을 때만 멈춰야 해요');
  const v = levelVerdict(q, [true, true, true, true, true, false, false, false]);
  if (v.rec !== 3 || v.stop !== 4) fail.push('내 레벨 찾기: Lv4에서 둘 다 놓치면 Lv3을 권해야 해요');
  if (levelVerdict(q, [false, false]).rec !== 1 || levelVerdict(q, Array(10).fill(true)).rec !== 5) fail.push('내 레벨 찾기: 끝 레벨 권하기가 이상해요');
  let c = [];
  for (let k = 0; k < LC_KEEP + 3; k++) c = addCheck(c, `2026-12-${String(k + 1).padStart(2, '0')}`, 2);
  if (c.length !== LC_KEEP) fail.push('내 레벨 찾기: 기록이 너무 많이 남아요');
  if (!offerCheck({ checks: [], finished: 1 }) || offerCheck({ checks: [], finished: 0 }) || offerCheck({ checks: c, finished: 3 }) || offerCheck({ checks: [], finished: 2, dismissed: true })) fail.push('내 레벨 찾기: 홈에서 권하는 때가 이상해요');
  if (checkTrend([]) || checkTrend([{ day: '2026-12-01', rec: 2 }]).before) fail.push('내 레벨 찾기: 기록 한 줄이 이상해요');
}
const { beats, wordSpan, catchWords, catchRound, catchJudge, caught, catchWordsOut, CATCH_N, CATCH_ABSENT } = await import('../src/lib/catch.js');
{
  if (beats('에끼') !== 2 || beats('캉코꾸') !== 4 || beats('료꼬-') !== 3 || beats('하이, 도-조.') !== 7) fail.push('들리면 탁: 박 세기가 이상해요');
  const sp = wordSpan('코꼬까라 에끼마데', '에끼');
  if (!sp || Math.abs(sp.from - 4 / 8) > 1e-9 || Math.abs(sp.to - 6 / 8) > 1e-9 || wordSpan('하이', '에끼')) fail.push('들리면 탁: 단어 자리가 이상해요');
  const W = catchWords();
  if (W.length < 10) fail.push(`들리면 탁: 잡을 단어가 너무 적어요 (${W.length})`);
  for (let n = 0; n < 40; n++) {
    const r = catchRound('2026-12-17', n, { maxLevel: 2 });
    const yes = r.qs.filter((q) => q.has);
    if (r.qs.length !== CATCH_N || yes.length !== CATCH_N - CATCH_ABSENT) { fail.push(`들리면 탁 ${r.word.ko}: 10줄 · 단어 줄 7이 아니에요`); continue; }
    if (new Set(r.qs.map((q) => q.ja)).size !== CATCH_N) fail.push(`들리면 탁 ${r.word.ko}: 같은 줄이 두 번 나와요`);
    for (const q of r.qs) {
      if (q.has && (!q.ko.includes(r.word.ko) || !q.span || q.span.from < 0 || q.span.to > 1 || q.span.to <= q.span.from)) fail.push(`들리면 탁 ${r.word.ko}: "${q.ko}" 단어 자리가 이상해요`);
      if (!q.has && (q.ko.includes(r.word.ko) || r.word.forms.some((f) => q.ja.includes(f)))) fail.push(`들리면 탁 ${r.word.ko}: 안 나온 줄 "${q.ko}"에 단어가 있어요`);
    }
  }
  if (JSON.stringify(catchRound('2026-12-17', 3)) !== JSON.stringify(catchRound('2026-12-17', 3))) fail.push('들리면 탁: 같은 날 같은 판이 달라요');
  const w0 = W[0];
  if (catchRound('2026-12-17', 9, { word: w0.kana }).word.kana !== w0.kana) fail.push('들리면 탁: 한 판 더가 같은 단어가 아니에요');
  const q = { has: true, span: { from: 0.5, to: 0.6 } };
  const J = [catchJudge(q, 0, 2, 1.2), catchJudge(q, 0, 2, 0.3), catchJudge(q, 0, 2, 3), catchJudge(q, 0, 2, 5), catchJudge(q, 0, 2, null), catchJudge({ has: false }, 0, 2, 1), catchJudge({ has: false }, 0, 2, null)];
  if (J.join() !== 'ok,early,late,miss,miss,wrong,quiet') fail.push(`들리면 탁: 판정이 이상해요 (${J.join()})`);
  if (!caught('late') || !caught('quiet') || caught('early') || caught('wrong')) fail.push('들리면 탁: 잡은 걸로 치는 판정이 이상해요');
  if (catchWordsOut(w0, ['ok', 'quiet']).length || catchWordsOut(w0, ['ok', 'wrong'])[0]?.key !== 'tak:' + w0.kana) fail.push('들리면 탁: 복습 단어가 이상해요');
}
const { SND, SND_KINDS, SND_N, sndRound, sndByKind, sndWeak, sndWords, maskLine } = await import('../src/lib/soundalike.js');
{
  const KANA = /^[ぁ-んァ-ヶー]{1,16}$/;
  for (const p of SND) {
    if (!SND_KINDS.some(([k]) => k === p.kind) || !p.mask.includes('?')) fail.push(`닮은 소리 ${p.a.ko}: 종류나 가린 자리가 이상해요`);
    if (p.a.mean === p.b.mean || p.a.ko === p.b.ko) fail.push(`닮은 소리 ${p.a.ko}: 짝이 같아요`);
    for (const s of [p.a, p.b]) {
      if (!KANA.test(s.kana)) fail.push(`닮은 소리 ${s.ko}: 가나가 아니에요 (${s.kana})`);
      if (!s.lineKo.includes(s.ko)) fail.push(`닮은 소리 ${s.ko}: 말 "${s.lineKo}" 안에 단어가 없어요`);
      if (!s.say.includes(s.kana) && !s.say.includes(s.kana.replace(/ー/g, ''))) fail.push(`닮은 소리 ${s.ko}: 말 읽기에 단어가 없어요`);
      if (maskLine(s.lineKo, s.ko, p.mask).includes(s.ko)) fail.push(`닮은 소리 ${s.ko}: 가렸는데 단어가 보여요`);
    }
  }
  if (new Set(SND.flatMap((p) => [p.a.mean, p.b.mean])).size !== SND.length * 2) fail.push('닮은 소리: 뜻이 겹치는 단어가 있어요 (보기가 둘이 될 수 있어요)');
  for (let n = 0; n < 30; n++) {
    const kind = [null, 'long', 'tsu', 'dak'][n % 4];
    const q = sndRound('2026-12-17', n, { kind });
    if (q.length !== SND_N) { fail.push(`닮은 소리: ${SND_N}문제가 아니에요`); break; }
    if (q.slice(0, 5).some((x) => x.form !== 'word') || q.slice(5).some((x) => x.form !== 'line')) fail.push('닮은 소리: 단어 다섯 다음 말 다섯이 아니에요');
    if (!kind && new Set(q.map((x) => x.kind)).size !== SND_KINDS.length) fail.push('닮은 소리: 섞어서 한 판에 세 종류가 다 안 나와요');
    if (kind && q.some((x) => x.kind !== kind)) fail.push(`닮은 소리: ${kind}만 한 판에 다른 종류가 섞였어요`);
    for (const x of q) {
      const p = SND[x.pairNo];
      const other = p[x.side === 'a' ? 'b' : 'a'].mean;
      if (x.options.length !== 5 || new Set(x.options).size !== 5 || !x.options.includes(x.answer) || !x.options.includes(other)) fail.push(`닮은 소리 ${p.a.ko}: 보기 5개에 답과 짝이 없어요`);
      if (x.shown.includes(p[x.side].ko)) fail.push(`닮은 소리 ${p.a.ko}: 듣기 전에 답이 글자로 보여요`);
    }
  }
  if (JSON.stringify(sndRound('2026-12-17', 2)) !== JSON.stringify(sndRound('2026-12-17', 2))) fail.push('닮은 소리: 같은 날 같은 판이 달라요');
  const q = sndRound('2026-12-17', 0, { kind: 'long' });
  const marks = q.map((_, i) => (i < 4 ? 'miss' : 'ok'));
  if (sndByKind(q, marks).long.join() !== '6,10' || sndWeak(q, marks) !== 'long') fail.push('닮은 소리: 종류마다 센 수가 이상해요');
  if (sndWeak(q, q.map(() => 'ok')) !== null) fail.push('닮은 소리: 다 맞혔는데 약한 쪽이 있어요');
  if (sndWords(q, marks).some((w) => !w.key.startsWith('snd:')) || !sndWords(q, marks).length) fail.push('닮은 소리: 복습 단어가 이상해요');
}
const { PICS, PIC_GROUPS, PIC_N, PIC_OPTS, picRound, picByGroup, picWords, picMissingArt } = await import('../src/lib/picword.js');
{
  const KANA = /^[ぁ-んァ-ヶー]{1,16}$/;
  if (PICS.length < 50) fail.push(`그림으로 듣기: 단어가 ${PICS.length}개뿐이에요`);
  if (picMissingArt().length) fail.push(`그림으로 듣기: 없는 브릭 그림 ${picMissingArt().join(', ')}`);
  const seen = (f) => new Set(PICS.map(f)).size === PICS.length;
  if (!seen((p) => p.kana) || !seen((p) => p.pic) || !seen((p) => p.mean) || !seen((p) => p.ko)) fail.push('그림으로 듣기: 가나 · 그림 · 뜻 · 발음이 겹쳐요');
  for (const p of PICS) {
    if (!KANA.test(p.kana) || !/[가-힣]/.test(p.ko) || !p.mean || !PIC_GROUPS.some(([g]) => g === p.group)) fail.push(`그림으로 듣기 ${p.ko}: 단어가 이상해요`);
    if (p.line && (!p.line.ja || !p.line.ko || !p.line.mean || !p.line.place)) fail.push(`그림으로 듣기 ${p.ko}: 대화 한 줄이 이상해요`);
  }
  for (const [g] of PIC_GROUPS) if (PICS.filter((p) => p.group === g).length < PIC_OPTS + 1) fail.push(`그림으로 듣기: ${g} 묶음 단어가 모자라요`);
  if (PICS.filter((p) => p.line).length < 30) fail.push('그림으로 듣기: 대화 한 줄이 있는 단어가 너무 적어요');
  for (let n = 0; n < 30; n++) {
    const q = picRound('2026-12-' + String((n % 28) + 1).padStart(2, '0'), n, n % 5 === 0 ? { prefer: ['でんしゃ', 'ビール'] } : {});
    if (q.length !== PIC_N || new Set(q.map((x) => x.kana)).size !== PIC_N) { fail.push('그림으로 듣기: 한 판이 10개가 아니거나 겹쳐요'); break; }
    const per = {};
    q.forEach((x) => (per[x.group] = (per[x.group] || 0) + 1));
    if (Math.max(...Object.values(per)) > 3) { fail.push('그림으로 듣기: 한 묶음이 너무 많아요'); break; }
    if (n % 5 === 0 && !(q.some((x) => x.kana === 'でんしゃ') && q.some((x) => x.kana === 'ビール'))) { fail.push('그림으로 듣기: 놓친 단어가 먼저 안 나와요'); break; }
    const bad = q.find((x) => x.options.length !== PIC_OPTS || new Set(x.options).size !== PIC_OPTS || !x.options.includes(x.answer) || x.options.some((o) => PICS.find((p) => p.kana === o).group !== x.group));
    if (bad) { fail.push(`그림으로 듣기 ${bad.ko}: 보기가 이상해요`); break; }
  }
  if (JSON.stringify(picRound('2026-12-17', 1)) !== JSON.stringify(picRound('2026-12-17', 1))) fail.push('그림으로 듣기: 같은 날 같은 판이 달라요');
  const g = picRound('2026-12-17', 0, { group: 'food' });
  if (g.some((x) => x.group !== 'food')) fail.push('그림으로 듣기: 묶음만 한 판이 섞여요');
  const q = picRound('2026-12-17', 0);
  const marks = q.map((_, i) => (i % 3 ? 'ok' : 'miss'));
  const by = picByGroup(q, marks);
  if (Object.values(by).reduce((a, [, t]) => a + t, 0) !== PIC_N) fail.push('그림으로 듣기: 묶음별 셈이 이상해요');
  const w = picWords(q, marks);
  if (w.length !== 4 || w.some((x) => !x.key.startsWith('pic:') || !KANA.test(x.say))) fail.push('그림으로 듣기: 복습 단어가 이상해요');
}
// 옆 테이블 엿듣기 (concept 11-139): 장면 12개(장소 여섯 × 둘) · 4줄 두 사람 · 답 1 + 틀린 답 4(겹치지 않게) · 단어 셋이 줄 안에 · 한 판 장소가 겹치지 않게
{
  const { OVH_SCENES, OVH_PLACES, OVH_N, OVH_OPTS, ovhRound, ovhWords } = await import('../src/lib/overhear.js');
  const { FACE_VOICE } = await import('../src/lib/voices.js');
  const KANA = /^[ぁ-んァ-ヶー]{1,16}$/;
  const kflat2 = (x) => String(x || '').replace(/[\s,.!?~\-、。]/g, '');
  if (OVH_SCENES.length < 12) fail.push('옆 테이블 엿듣기: 장면이 12개보다 적어요');
  for (const [k] of OVH_PLACES) if (OVH_SCENES.filter((x) => x.place === k).length < 2) fail.push(`옆 테이블 엿듣기: ${k} 장면이 둘보다 적어요`);
  if (new Set(OVH_SCENES.map((x) => x.id)).size !== OVH_SCENES.length) fail.push('옆 테이블 엿듣기: 장면 id가 겹쳐요');
  const gists = OVH_SCENES.map((x) => x.gist);
  if (new Set(gists).size !== gists.length) fail.push('옆 테이블 엿듣기: 답이 겹쳐요');
  for (const x of OVH_SCENES) {
    const n = `옆 테이블 엿듣기 ${x.id}`;
    if (x.lines.length < 4 || x.lines.length > 6) fail.push(`${n}: 줄이 4~6개가 아니에요`);
    if (!x.lines.some((l) => l.who === 1) || !x.lines.some((l) => l.who === 2)) fail.push(`${n}: 두 사람이 다 말하지 않아요`);
    if (x.faces.length !== 2 || x.faces[0] === x.faces[1] || x.faces.some((f) => !FACE_VOICE[f])) fail.push(`${n}: 두 얼굴이 이상해요`);
    for (const l of x.lines) {
      if (!/^[\u3040-\u30ff\u4e00-\u9fff、。！？ー・]+$/.test(l.ja)) fail.push(`${n}: 일본어에 이상한 글자 ${l.ja}`);
      if (/[a-zA-Z\u3040-\u30ff]/.test(l.ko) || !l.mean) fail.push(`${n}: 한글 발음 · 뜻이 이상해요 ${l.ko}`);
    }
    if (x.wrong.length !== OVH_OPTS - 1 || new Set([x.gist, ...x.wrong]).size !== OVH_OPTS) fail.push(`${n}: 보기가 5개가 아니에요`);
    if (x.wrong.some((w) => gists.includes(w))) fail.push(`${n}: 틀린 답이 다른 장면의 답과 같아요`);
    if (x.keys.length !== 3) fail.push(`${n}: 단어가 셋이 아니에요`);
    const all = kflat2(x.lines.map((l) => l.ko).join(''));
    for (const k of x.keys) {
      if (!KANA.test(k.kana)) fail.push(`${n}: 단어 가나가 복습 규칙에 안 맞아요 ${k.kana}`);
      if (!all.includes(kflat2(k.ko))) fail.push(`${n}: 단어 "${k.ko}"가 줄 안에 없어요`);
    }
    if (!x.join.ja || !x.join.ko || !x.join.mean) fail.push(`${n}: 끼어들 한마디가 비었어요`);
  }
  for (let n = 0; n < 30; n++) {
    const q = ovhRound('2026-12-' + String((n % 28) + 1).padStart(2, '0'), n, n % 4 === 0 ? { prefer: ['parkdog'] } : {});
    if (q.length !== OVH_N) { fail.push('옆 테이블 엿듣기: 한 판이 세 장면이 아니에요'); break; }
    if (new Set(q.map((x) => x.place)).size !== OVH_N) { fail.push('옆 테이블 엿듣기: 한 판에 같은 장소가 둘'); break; }
    if (q.some((x) => x.options.length !== OVH_OPTS || !x.options.includes(x.answer))) { fail.push('옆 테이블 엿듣기: 보기에 답이 없어요'); break; }
    if (n % 4 === 0 && q[0].id !== 'parkdog') { fail.push('옆 테이블 엿듣기: 놓친 장면이 먼저 나오지 않아요'); break; }
  }
  if (JSON.stringify(ovhRound('2026-12-17', 1)) !== JSON.stringify(ovhRound('2026-12-17', 1))) fail.push('옆 테이블 엿듣기: 같은 날 같은 판이 달라요');
  const q = ovhRound('2026-12-17', 0);
  const w = ovhWords(q, ['ok', 'miss', 'ok']);
  if (w.length !== 3 || w.some((x) => !x.key.startsWith('ovh:') || !KANA.test(x.say))) fail.push('옆 테이블 엿듣기: 복습 단어가 이상해요');
}
const { talkLog } = await import('../src/lib/talklog.js');
{
  // 모든 대화: 다 맞힌 기록이면 상대 말 · 내 대답이 번갈아, 놓친 차례 없음
  for (const t of GAME_TALKS) {
    const shown = [];
    const tags = (t.mem || []).map((f) => f[0]);
    t.steps.forEach((s) => {
      if (s.when && !tags.includes(s.when)) return;
      shown.push(s);
      if (s.type === 'me' && s.options[0].go && !tags.includes(s.options[0].go)) tags.push(s.options[0].go);
    });
    const bricks = t.steps.map((s) => (shown.includes(s) ? { tone: 'mint' } : { tone: 'mint', gone: true, path: true }));
    bricks.push({ tone: 'yellow' });
    const { rows, missed } = talkLog(t, bricks);
    const main = rows.filter((r) => !r.react);
    if (missed || main.length !== shown.length) { fail.push(`대화 다시 보기 ${t.id}: 줄 수가 이상해요 (${main.length}/${shown.length})`); continue; }
    if (rows.some((r) => !r.ko || !r.ja || (!r.mean && !r.kr))) fail.push(`대화 다시 보기 ${t.id}: 빈 말풍선이 있어요`);
    if (main.some((r) => r.side === 'me' && !r.kr && !/^[a-z0-9]+:\d+:\d+$/.test(r.phrase))) fail.push(`대화 다시 보기 ${t.id}: 바로 쓰기 key가 이상해요`);
  }
  // 가지: 두 번째 대답의 가지에 실제로 끼운 브릭이 있으면 그 대답과 그 가지 말이 나와요
  const pl = talkById('plane');
  const work = pl.steps.map((s) => (s.when === 'trip' ? { tone: 'mint', gone: true, path: true } : s.when === 'work' && s.type === 'them' ? { gone: true } : { tone: 'mint' }));
  work.push({ tone: 'yellow' });
  const lg = talkLog(pl, work);
  if (!lg.rows.some((r) => r.side === 'me' && r.mean === '일 때문이에요') || lg.rows.some((r) => r.ko === pl.steps.find((s) => s.when === 'trip' && s.type === 'them').line.ko)) fail.push('대화 다시 보기: 가지를 못 찾아요');
  if (lg.missed !== pl.steps.filter((s) => s.when === 'work' && s.type === 'them').length || !lg.rows.some((r) => r.mark === 'miss')) fail.push('대화 다시 보기: 놓친 차례 셈이 이상해요');
  // 두 사람 대화: 두 번째 사람 말이 who 2
  const duo = GAME_TALKS.find((t) => t.partner2);
  if (duo) {
    const b = duo.steps.map(() => ({ tone: 'mint' }));
    b.push({ tone: 'yellow' });
    if (!talkLog(duo, b).rows.some((r) => r.who === 2)) fail.push('대화 다시 보기: 두 번째 사람 말이 없어요');
  }
}
if (splitKey('첵꾸인데스까?', '첵꾸잉')[1] !== '첵꾸인') fail.push('splitKey: 받침만 다른 핵심 단어');
if (listenQueue([talkById('shinmai'), talkById('plane')]).at(-1).talkNo !== 1) fail.push('listenQueue: 둘째 대화 번호');
{
  const lb = listenLines(talkById('bento'));
  if (lb[0].lead?.ja !== 'おいしそうですね' || lb[0].them.ja !== 'あら、ありがとうございます。駅弁なんですよ。' || lb[1].lead) fail.push('listenLines: 먼저 말 걸기는 첫 줄에 내 첫마디(lead)');
}
if (listenMinutes(1) !== 1 || listenMinutes(50) !== 10) fail.push('listenMinutes');

const { memoAsk, memoChoices, memoBoard, addMemo } = await import('../src/lib/trip.js');
{
  const t = { date: '2026-12-01', area: 'osaka' };
  if (memoAsk(t, [], '2026-12-02')) fail.push('memoAsk: 여행 2일째는 아직 안 물어요');
  if (!memoAsk(t, [], '2026-12-03')) fail.push('memoAsk: 여행 3일째부터 물어요');
  if (!memoAsk(t, [], '2026-12-15') || memoAsk(t, [], '2026-12-16')) fail.push('memoAsk: 출발 14일 뒤까지');
  if (memoAsk(t, [{ date: '2026-12-01' }], '2026-12-05')) fail.push('memoAsk: 이미 고른 여행은 다시 안 물어요');
  const ch = memoChoices('osaka', 2, [{ talkId: 'plane', finishedAt: '2026-11-01', bricks: '[]' }]);
  if (ch.length !== 6 || ch[0].talk.id !== 'plane' || ch[0].said.length !== 2 || ch[1].said.length !== 1 || !ch.every((c) => c.heard.length && c.heard[0].words.length)) fail.push('memoChoices: 6곳 · 끝낸 곳 2개 · 안 한 곳 1개 · 상대 말 단어');
  if (ch.some((c) => c.said.some((p) => !/^[a-z0-9]+:\d+:\d$/.test(p.key))) || ch.some((c) => c.heard.some((h) => !/^[a-z0-9]+:\d+$/.test(h.key)))) fail.push('memoChoices: 서버 키 모양');
  const b = memoBoard({ used: ['plane:1:0'], places: ['plane', 'taxi'] });
  if (b.length !== 2 || !b[0].used || b[1].used) fail.push('memoBoard: 써 본 곳만 금색');
  const m = addMemo([{ date: '2026-01-01' }, { date: '2026-12-01' }], { date: '2026-12-01', used: ['x'] });
  if (m.length !== 2 || m[0].used[0] !== 'x') fail.push('addMemo: 같은 여행은 바꿔 넣기');
}
const { noiseKind, NOISE_KIND, noiseLevel, noiseRec, noisyDone } = await import('../src/lib/noise.js');
if (noiseKind('izakaya') !== 'shop' || noiseKind('platform') !== 'station' || noiseKind('hotel') !== 'room') fail.push('noiseKind: 이자카야 가게 · 승강장 역 · 호텔 실내');
for (const t of (await import('../src/content/talks.js')).TALKS) if (!NOISE_KIND[noiseKind(t.id)]) fail.push('noiseKind: 이름 없는 종류 ' + t.id);
if (noiseLevel(undefined) !== 0 || noiseLevel(2) !== 2 || noiseLevel(5) !== 0) fail.push('noiseLevel');
if (noiseRec(0) !== 0 || noiseRec(2) !== 1) fail.push('noiseRec: 다시 만남부터 조금');
const nd = noisyDone([{ talkId: 'izakaya', noise: 1, crooked: false }, { talkId: 'bar', noise: 2, crooked: true }, { talkId: 'park', noise: 0, crooked: false }]);
if (nd.size !== 1 || !nd.has('izakaya')) fail.push('noisyDone: 비뚤지 않게 시끄러운 곳에서 끝낸 곳만');
const { numRound, numQuestion, numWords, NUM_WORDS, numWordChoices, numRng } = await import('../src/lib/numbers.js');
{
  const { talkById } = await import('../src/content/build.js');
  for (const k of ['mix', 'price', 'time', 'no', 'date']) for (let n = 0; n < 60; n++) for (const q of numRound(k, '2026-01-01', n)) {
    if (new Set(q.options).size !== 5 || !q.options.includes(q.answer)) { fail.push(`numRound ${k}: 보기 5개가 아니에요 ${q.answer}`); break; }
    if (!talkById(q.talk)) fail.push('numRound: 없는 장소 ' + q.talk);
    if (!/^[가-힣0-9 ,.\-]+$/.test(q.ko.replace(/[!?]/g, ''))) fail.push('numRound: 한글 발음에 다른 글자 ' + q.ko);
    if (!/^[ぁ-んァ-ヶー、 ]+$/.test(q.ja)) fail.push('numRound: 일본어가 가나만이 아니에요 ' + q.ja);
  }
  if (JSON.stringify(numRound('price', 'd', 0)) !== JSON.stringify(numRound('price', 'd', 0))) fail.push('numRound: 같은 날 같은 문제');
  const q = numQuestion('price', 'x');
  if (!numWords([q]).every((w) => w.key.startsWith('num:') && w.say && w.mean)) fail.push('numWords: 복습 단어 모양');
  if (new Set(NUM_WORDS.map((w) => w.key)).size !== NUM_WORDS.length) fail.push('NUM_WORDS: 키가 겹쳐요');
  const c = numWordChoices(NUM_WORDS.find((w) => w.mean === '800'), numRng('t'));
  if (c.length !== 5 || !c.includes('800') || c.some((m) => /[시월일분]/.test(m))) fail.push('numWordChoices: 같은 종류 숫자 5개');
}

// 소개 화면용 장소 이름 목록이 대사와 맞는지 (scripts/gen-places.mjs)

// 오사카 말 (concept 11-94): 줄 모양 · 핵심 단어가 한글 발음 안에 · 원래 대화에 그 차례가 있음
const { KANSAI_STD, KANSAI_LINES, KANSAI_WORDS, kansaiOn } = await import('../src/content/kansai.js');
const { GAME_TALKS: GT } = await import('../src/content/build.js');
const kflat = (x) => String(x || '').replace(/[\s,.!?~\-、。「」]/g, '');
const kbase = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && [4, 16, 21].includes(c % 28) ? w.slice(0, -1) + String.fromCharCode(0xac00 + c - (c % 28)) : w; };
const khas = (line, w) => kflat(line).includes(kflat(w)) || kflat(line).includes(kbase(kflat(w)));
for (const [key, l] of Object.entries(KANSAI_LINES)) {
  const [id, idx] = key.split(':');
  const st = GT.find((t) => t.id === id)?.steps.find((x) => x.idx === Number(idx));
  if (!st || st.type !== 'them') fail.push(`오사카 말 ${key}: 그런 상대 차례가 없어요`);
  else if (st.kansai !== l) fail.push(`오사카 말 ${key}: 대화에 안 붙었어요`);
  if (!/^[\u3040-\u30ff\u4e00-\u9fff、。！？ー・]+$/.test(l.ja)) fail.push(`오사카 말 ${key}: 일본어에 이상한 글자 ${l.ja}`);
  if (/[a-zA-Z\u3040-\u30ff]/.test(l.ko)) fail.push(`오사카 말 ${key}: 한글 발음에 다른 글자 ${l.ko}`);
  if (!l.keys.length) fail.push(`오사카 말 ${key}: 핵심 단어가 없어요`);
  for (const k of l.keys) if (!khas(l.ko, k.ko)) fail.push(`오사카 말 ${key}: 핵심 단어 "${k.ko}"가 "${l.ko}" 안에 없어요`);
}
for (const key of Object.keys(KANSAI_STD)) {
  const [id, idx, a] = key.split(':');
  const st = GT.find((t) => t.id === id)?.steps.find((x) => x.idx === Number(idx));
  const std = a ? st?.alts?.[Number(a.slice(1)) - 1]?.std : st?.std;
  if (!std?.ko) fail.push(`도쿄 말 ${key}: 대화에 안 붙었어요`);
}
if (KANSAI_WORDS.some((w) => !w.ko || !w.mean || !w.stdKo)) fail.push('오사카 말 단어에 빈 칸이 있어요');
if (!kansaiOn('trip', 'osaka') || kansaiOn('trip', 'tokyo') || kansaiOn('off', 'osaka') || !kansaiOn('on', '')) fail.push('kansaiOn이 이상해요');

// 하카타 말 · 홋카이도 말 (concept 11-139): 오사카 말과 같은 검사 + 켜는 차례
{
  const { HAKATA_LINES, HOKKAIDO_LINES, OKINAWA_LINES, HAKATA_WORDS, HOKKAIDO_WORDS, OKINAWA_WORDS, dialectList, dialectOn, dialectTalks } = await import('../src/content/dialect.js');
  for (const [dk, name, lines] of [['hakata', '하카타 말', HAKATA_LINES], ['hokkaido', '홋카이도 말', HOKKAIDO_LINES], ['okinawa', '오키나와 말', OKINAWA_LINES]]) {
    for (const [key, l] of Object.entries(lines)) {
      const [id, idx] = key.split(':');
      const st = GT.find((t) => t.id === id)?.steps.find((x) => x.idx === Number(idx));
      if (!st || st.type !== 'them') fail.push(`${name} ${key}: 그런 상대 차례가 없어요`);
      else if (st[dk] !== l) fail.push(`${name} ${key}: 대화에 안 붙었어요`);
      if (!/^[\u3040-\u30ff\u4e00-\u9fff、。！？ー・]+$/.test(l.ja)) fail.push(`${name} ${key}: 일본어에 이상한 글자 ${l.ja}`);
      if (/[a-zA-Z\u3040-\u30ff]/.test(l.ko)) fail.push(`${name} ${key}: 한글 발음에 다른 글자 ${l.ko}`);
      if (!l.keys.length) fail.push(`${name} ${key}: 핵심 단어가 없어요`);
      for (const k of l.keys) if (!khas(l.ko, k.ko)) fail.push(`${name} ${key}: 핵심 단어 "${k.ko}"가 "${l.ko}" 안에 없어요`);
      if (st && st.line.ko === l.ko) fail.push(`${name} ${key}: 도쿄 말과 똑같아요`);
    }
    if (dialectTalks(dk).length < 5) fail.push(`${name} 대화가 5개보다 적어요`);
  }
  if ([...HAKATA_WORDS, ...HOKKAIDO_WORDS, ...OKINAWA_WORDS].some((w) => !w.ko || !w.mean || !w.stdKo)) fail.push('하카타 · 홋카이도 말 단어에 빈 칸이 있어요');
  if (!dialectOn('hakata', 'trip', 'fukuoka') || dialectOn('hakata', 'trip', 'osaka') || dialectOn('hokkaido', 'off', 'hokkaido') || !dialectOn('hokkaido', 'on', '')) fail.push('dialectOn이 이상해요');
  if (dialectList({}, 'tokyo').length) fail.push('도쿄 여행인데 동네 말이 켜져요');
  if (dialectList({ kansai: 'on' }, 'fukuoka').join() !== 'hakata,kansai') fail.push('여행지 말(하카타)을 먼저 고르지 않아요');
  if (dialectList({ hokkaido: 'off' }, 'hokkaido').length) fail.push('끈 홋카이도 말이 켜져요');
  if (dialectList({}, 'okinawa').join() !== 'okinawa' || dialectOn('okinawa', 'trip', 'fukuoka')) fail.push('오키나와 말은 여행지가 오키나와일 때');
}

// 짧은 연습 셋 (concept 11-96~98): 보기 5개 · 답이 보기 안 · 같은 날 같은 문제 · 핵심 단어가 문장 안 · 무대 대화가 있어요
const DRILL_KEY = /^(intro|aiz|road|cas|bye|num|rep|clk|menu|fol|ann|prs|plc|sty|loan|where|one|fast|gap|name|myn|hnt|end|whn|hrd|cnt|amt|who|wch|gve|may|pos|tst|mim|yet|wea|srt):[ぁ-んァ-ヶー]{1,16}$|^two:[ぁ-んー]{1,14}[1-9]$/;
const checkRound = (name, qs, words, n) => {
  if (qs.length !== n) fail.push(`${name}: 한 판이 ${qs.length}문제 (기대 ${n})`);
  qs.forEach((q, i) => {
    if (q.options.length !== 5 || new Set(q.options).size !== 5) fail.push(`${name} ${i}: 보기가 5개가 아니거나 겹쳐요`);
    if (!q.options.includes(q.answer)) fail.push(`${name} ${i}: 답이 보기에 없어요`);
    if (q.talk && !GT.find((t) => t.id === q.talk)) fail.push(`${name} ${i}: 없는 대화 ${q.talk}`);
    if (!q.ja || !q.ko || !q.mean) fail.push(`${name} ${i}: 빈 칸`);
  });
  for (const w of words(qs)) if (!DRILL_KEY.test(w.key) || !w.ko || !w.mean || !w.say) fail.push(`${name}: 복습 단어 ${w.key}가 서버 규칙과 안 맞아요`);
};
const { INTRO_FACTS, INTRO_QS, INTRO_CLASH, introRound, introWords, introLines } = await import('../src/lib/intro.js');
for (const [k, , list] of INTRO_FACTS) {
  if (!INTRO_QS[k]) fail.push(`내 소개 ${k}: 질문이 없어요`);
  for (const q of INTRO_QS[k] || []) if (!khas(q[1], q[3][1])) fail.push(`내 소개 질문: "${q[3][1]}"가 "${q[1]}" 안에 없어요`);
  if (new Set(list.map((x) => x[2].ko)).size !== list.length) fail.push(`내 소개 ${k}: 대답이 겹쳐요`);
  if (!INTRO_QS[k] || INTRO_QS[k].length < 2) fail.push(`내 소개 ${k}: 말투가 두 가지보다 적어요`);
}
for (const pickIdx of [0, 1, 2, 3, 4, 5]) {
  const saved = Object.fromEntries(INTRO_FACTS.map(([k, , list]) => [k, list[pickIdx % list.length][0]]));
  const qs = introRound(saved, '2026-12-04', pickIdx);
  checkRound('내 소개', qs, introWords, 10);
  if (JSON.stringify(qs) !== JSON.stringify(introRound(saved, '2026-12-04', pickIdx))) fail.push('내 소개: 같은 날 같은 판인데 문제가 달라요');
  qs.forEach((q, i) => { if (i && q.fact === qs[i - 1].fact) fail.push('내 소개: 같은 칸 질문이 연달아 나와요'); });
  if (new Set(introLines(saved).map((l) => l.ko)).size !== INTRO_FACTS.length) fail.push('내 소개: 내 대답이 겹쳐요');
  qs.forEach((q) => { for (const c of INTRO_CLASH[q.fact] || []) if (q.options.includes(introLines(saved).find((l) => l.fact === c).ko)) fail.push(`내 소개 ${q.fact}: 같이 맞을 수 있는 ${c} 대답이 보기에 있어요`); });
}
const { AIZ, AIZ_STORIES, AIZ_OPPOSITE, aizRound, aizWords } = await import('../src/lib/aizuchi.js');
for (const s of AIZ_STORIES) {
  if (!AIZ[s[3]]) fail.push(`맞장구 이야기 "${s[1]}": 없는 맞장구 ${s[3]}`);
  if (!khas(s[1], s[4][1])) fail.push(`맞장구 이야기: "${s[4][1]}"가 "${s[1]}" 안에 없어요`);
}
for (const [k, list] of Object.entries(AIZ_OPPOSITE)) if (list.some((x) => x === 'he' || x === 'sou' || x === k)) fail.push(`맞장구 ${k}: 어디에나 맞는 말을 틀린 보기로 써요`);
for (let n = 0; n < 4; n++) {
  const qs = aizRound('2026-12-04', n);
  checkRound('맞장구', qs, aizWords, 10);
  qs.forEach((q) => {
    const other = q.options.filter((o) => o !== q.answer);
    const near = Object.entries(AIZ).filter(([k]) => k !== q.react && !AIZ_OPPOSITE[q.react].includes(k)).map(([, a]) => a.ko);
    if (other.some((o) => near.includes(o))) fail.push(`맞장구 "${q.ko}": 뜻이 비슷한 맞장구가 틀린 보기에 있어요`);
  });
}
// 되묻기 (concept 11-99): 브릭 이름 · 복습 단어가 내 말 안에 있어요
const { REPAIR } = await import('../src/content/talks.js');
for (const [k, R] of Object.entries(REPAIR)) {
  if (!khas(R.ko, R.short) || !khas(R.ko, R.word.ko)) fail.push(`되묻기 ${k}: "${R.short}"가 "${R.ko}" 안에 없어요`);
  if (!/^rep:[ぁ-んァ-ヶー]{1,16}$/.test(R.word.key) || !R.ack?.ja || !R.mean) fail.push(`되묻기 ${k}: 빈 칸이 있어요`);
}
const { roadRound, roadWords, roadParse } = await import('../src/lib/road.js');
for (let n = 0; n < 6; n++) {
  const qs = roadRound('2026-12-04', n);
  checkRound('길 귀', qs, roadWords, 10);
  qs.forEach((q) => {
    if (q.options.some((o) => roadParse(o).kind === 'e') && !q.tee) fail.push(`길 귀 "${q.ko}": 막힌 길 보기인데 지도가 안 막혀 있어요`);
    for (const p of q.parts) if (!khas(q.ko, p.ko)) fail.push(`길 귀: "${p.ko}"가 "${q.ko}" 안에 없어요`);
  });
}

// 반말 귀 (concept 11-102): 줄인 말이 그 줄 안에 · 틀린 보기는 다른 줄인 말 · 다른 이야기 거리
const { CAS_CUTS, CAS_LINES, casRound, casWords } = await import('../src/lib/casual.js');
for (const l of CAS_LINES) {
  if (!CAS_CUTS[l[3]]) fail.push(`반말 귀 "${l[1]}": 없는 줄인 말 ${l[3]}`);
  if (!khas(l[1], l[5][1])) fail.push(`반말 귀: "${l[5][1]}"가 "${l[1]}" 안에 없어요`);
  if (!/^[ぁ-んァ-ヶー]{1,16}$/.test(l[5][0])) fail.push(`반말 귀 "${l[1]}": 복습 키 ${l[5][0]}`);
  if (/[a-zA-Z\u3040-\u30ff]/.test(l[1] + l[6][1])) fail.push(`반말 귀 "${l[1]}": 한글 발음에 다른 글자`);
}
for (const k of Object.keys(CAS_CUTS)) if (CAS_LINES.filter((l) => l[3] === k).length < 2) fail.push(`반말 귀 ${k}: 예문이 두 개보다 적어요`);
if (new Set(CAS_LINES.map((l) => l[2])).size !== CAS_LINES.length) fail.push('반말 귀: 뜻이 겹치는 줄이 있어요');
for (let n = 0; n < 6; n++) {
  const qs = casRound('2026-12-07', n);
  checkRound('반말 귀', qs, casWords, 10);
  if (new Set(qs.map((q) => q.cut)).size !== 10) fail.push('반말 귀: 한 판에 같은 줄인 말이 두 번');
  qs.forEach((q) => {
    const line = CAS_LINES.find((l) => l[2] === q.answer);
    for (const o of q.options) { const l = CAS_LINES.find((x) => x[2] === o); if (o !== q.answer && (l[3] === line[3] || l[4] === line[4])) fail.push(`반말 귀 "${q.ko}": 같은 줄인 말 · 이야기 거리 보기 "${o}"`); }
  });
}
// 헤어질 때 (concept 11-103): 보기에 작별 대답은 하나만
const { BYE_REPLY, BYE_LINES, BYE_OFF, byeRound, byeWords } = await import('../src/lib/bye.js');
for (const l of BYE_LINES) {
  if (!BYE_REPLY[l[3]]) fail.push(`헤어질 때 "${l[1]}": 없는 대답 ${l[3]}`);
  if (!khas(l[1], l[4][1])) fail.push(`헤어질 때: "${l[4][1]}"가 "${l[1]}" 안에 없어요`);
}
for (const k of Object.keys(BYE_REPLY)) if (BYE_LINES.filter((l) => l[3] === k).length < 3) fail.push(`헤어질 때 ${k}: 인사가 세 개보다 적어요`);
const byeKo = Object.values(BYE_REPLY).map((r) => r.ko);
for (let n = 0; n < 6; n++) {
  const qs = byeRound('2026-12-07', n);
  checkRound('헤어질 때', qs, byeWords, 10);
  qs.forEach((q) => { if (q.options.filter((o) => byeKo.includes(o)).length !== 1) fail.push(`헤어질 때 "${q.ko}": 작별 대답이 보기에 둘 이상`); });
  if (new Set(qs.map((q) => q.reply)).size < 5) fail.push('헤어질 때: 한 판에 대답이 고르지 않아요');
}
if (BYE_OFF.some((o) => /もう|ゆっくり|また|げんき|元気/.test(o.ja))) fail.push('헤어질 때: 틀린 보기에 이 순간에 맞을 수 있는 말');
// 내 이름이 불릴 때 (concept 11-133): 이름 → 일본식 소리, 한 판 10문제 중 3개는 다른 사람, 이름은 복습 단어에 안 들어가요
const { myCall, kanaFromKo, mynameRound, mynameWords, MYNAME_LINES, nameLine, NAME_IN_TALKS } = await import('../src/lib/myname.js');
const NAME_CASES = [['김지훈', 'キム', 'ジフン', '키무', '지훈'], ['박민수', 'パク', 'ミンス', '파꾸', '민스'], ['최현우', 'チェ', 'ヒョヌ', '체', '효누'], ['정하은', 'チョン', 'ハウン', '촌', '하운'], ['남궁민', 'ナムグン', 'ミン', '나무군', '민'], ['류다연', 'リュ', 'ダヨン', '류', '다욘']];
for (const [n, f, g, fk, gk] of NAME_CASES) {
  const c = myCall({ name: n });
  if (c?.f.ja !== f || c?.g.ja !== g || c?.f.ko !== fk || c?.g.ko !== gk) fail.push(`내 이름 ${n}: ${c?.f.ja}/${c?.g.ja} ${c?.f.ko}/${c?.g.ko} (기대 ${f}/${g} ${fk}/${gk})`);
}
if (kanaFromKo('기무') !== 'ギム' || myCall({ name: '김지훈', fko: '기무' }).f.ja !== 'ギム') fail.push('내 이름: 고쳐 쓴 소리가 가타카나로 안 바뀌어요');
if (myCall({ name: '김' }) || myCall({ name: 'kim' }) || myCall(null)) fail.push('내 이름: 한 글자 · 영어 이름을 받았어요');
for (const l of MYNAME_LINES) if (!khas(l[5], l[7][1])) fail.push(`내 이름 귀: "${l[7][1]}"가 "${l[5]}" 안에 없어요`);
for (const n of ['김지훈', '이서연', '남궁민']) for (let k = 0; k < 6; k++) {
  const call = myCall({ name: n });
  const qs = mynameRound(call, '2026-12-11', k);
  checkRound('내 이름 귀', qs, mynameWords, 10);
  if (qs.filter((q) => !q.mine).length !== 3) fail.push('내 이름 귀: 다른 사람 이름 문제가 셋이 아니에요');
  qs.forEach((q) => {
    if (!q.ja.startsWith(q.nameJa)) fail.push(`내 이름 귀 "${q.ko}": 이름으로 시작하지 않아요`);
    if (q.options.filter((o) => o.endsWith(q.answer.split(', ').slice(1).join(', '))).length < 2) fail.push(`내 이름 귀 "${q.ko}": 같은 말 다른 이름 보기가 없어요`);
  });
  if (mynameWords(qs).some((w) => [call.name, call.f.ko + ' 사마', call.g.ko + ' 상', call.f.ja, call.g.ja].some((x) => (w.key + w.ko + w.mean + w.say).includes(x)))) fail.push('내 이름 귀: 복습 단어에 이름이 들어가요 (서버로 가요)');
}
for (const [id, [idx]] of Object.entries(NAME_IN_TALKS)) {
  const t = GT.find((x) => x.id === id);
  if (!t?.steps.find((s) => s.type === 'them' && s.idx === idx)) fail.push(`내 이름 대화 ${id}:${idx}: 상대 차례가 아니에요`);
  if (!nameLine(id, idx, myCall({ name: '김지훈' }))?.ja.startsWith('キム') && !nameLine(id, idx, myCall({ name: '김지훈' }))?.ja.startsWith('ジフン')) fail.push(`내 이름 대화 ${id}: 이름이 안 붙어요`);
  if (nameLine(id, idx, null)) fail.push(`내 이름 대화 ${id}: 이름이 없는데 붙어요`);
}
// 출발 전 한 판 (concept 11-104): 연습마다 두 문제, 연달아 같은 연습 없음
const { mixRound, mixWords, mixScore, MIX_KINDS, MIX_EACH } = await import('../src/lib/mix.js');
for (const saved of [null, { from: 'busan', food: 'sushi' }]) {
  for (let n = 0; n < 6; n++) {
    const qs = mixRound(saved, '2026-12-07', n);
    checkRound('섞어서', qs, mixWords, 10);
    const count = {};
    qs.forEach((q, i) => { count[q.kind] = (count[q.kind] || 0) + 1; if (!MIX_KINDS[q.kind]) fail.push('섞어서: 이름 없는 연습 ' + q.kind); if (i && q.kind === qs[i - 1].kind) fail.push('섞어서: 같은 연습이 연달아'); });
    if (Object.values(count).some((c) => c !== MIX_EACH)) fail.push('섞어서: 연습마다 두 문제가 아니에요 ' + JSON.stringify(count));
    if (saved ? !count.intro : !count.cas) fail.push('섞어서: 내 소개 / 반말 귀 바꾸기가 안 돼요');
    if (mixScore(qs, qs.map(() => 'ok')).some((s) => s.ok !== s.total)) fail.push('섞어서: 점수 계산');
    if (mixWords(qs).some((w) => w.key.startsWith('bye:'))) fail.push('섞어서: 서버가 안 받는 단어');
  }
}

// 단어 끝 ん(ㅇ)은 문장 안에서 뒷소리에 따라 ㄴ · ㅁ (첵꾸잉 → 첵꾸인데스까, 후지상 → 후지산니)
const nswap = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 === 21 ? [w, w.slice(0, -1) + String.fromCharCode(0xac00 + c - 21 + 4), w.slice(0, -1) + String.fromCharCode(0xac00 + c - 21 + 16)] : [w]; };
const khasN = (line, w) => nswap(kflat(w)).some((x) => kflat(line).includes(x));
// 점원 말 귀 (concept 11-105): 핵심 단어가 그 말 안에 · 대답이 있음 · 틀린 보기는 다른 이야기 거리
const { CLERK_PLACES, CLERK_LINES, CLERK_ANS, clerkRound, clerkWords } = await import('../src/lib/clerk.js');
for (const l of CLERK_LINES) {
  if (!CLERK_PLACES.some((p) => p[0] === l[3])) fail.push(`점원 말 "${l[1]}": 없는 장소 ${l[3]}`);
  if (!khasN(l[1], l[5][1])) fail.push(`점원 말: "${l[5][1]}"가 "${l[1]}" 안에 없어요`);
  if (!l[6].length || l[6].some((k) => !CLERK_ANS[k])) fail.push(`점원 말 "${l[1]}": 대답이 없어요`);
  if (/[a-zA-Z\u3040-\u30ff]/.test(l[1])) fail.push(`점원 말 "${l[1]}": 한글 발음에 다른 글자`);
}
for (const [k] of CLERK_PLACES) if (CLERK_LINES.filter((l) => l[3] === k).length < 6) fail.push(`점원 말 ${k}: 여섯 마디보다 적어요`);
if (new Set(CLERK_LINES.map((l) => l[2])).size !== CLERK_LINES.length) fail.push('점원 말: 뜻이 겹쳐요');
for (const kind of ['mix', ...CLERK_PLACES.map((p) => p[0])]) {
  for (let n = 0; n < 3; n++) {
    const qs = clerkRound(kind, '2026-12-07', n);
    checkRound('점원 말 ' + kind, qs, clerkWords, kind === 'mix' ? 10 : 6);
    if (new Set(qs.map((q) => q.ja)).size !== qs.length) fail.push(`점원 말 ${kind}: 한 판에 같은 말이 두 번`);
    qs.forEach((q) => {
      const line = CLERK_LINES.find((l) => l[2] === q.answer);
      for (const o of q.options) { const l = CLERK_LINES.find((x) => x[2] === o); if (o !== q.answer && l[4] === line[4]) fail.push(`점원 말 "${q.ko}": 같은 이야기 거리 보기 "${o}"`); }
    });
  }
}
// 메뉴 귀 (concept 11-106)
const { MENU_ITEMS, MENU_GROUPS, menuRound, menuWords } = await import('../src/lib/menu.js');
for (const it of MENU_ITEMS) {
  if (!MENU_GROUPS.some((g) => g[0] === it[4])) fail.push(`메뉴 ${it[0]}: 없는 묶음`);
  if (!/^[ぁ-んァ-ヶー]{1,16}$/.test(it[1])) fail.push(`메뉴 ${it[0]}: 복습 키 ${it[1]}`);
  if (/[a-zA-Z\u3040-\u30ff]/.test(it[2])) fail.push(`메뉴 ${it[0]}: 한글 발음에 다른 글자`);
}
if (new Set(MENU_ITEMS.map((x) => x[3])).size !== MENU_ITEMS.length) fail.push('메뉴: 뜻이 겹쳐요');
for (const kind of ['mix', ...MENU_GROUPS.map((g) => g[0])]) {
  for (let n = 0; n < 3; n++) {
    const qs = menuRound(kind, '2026-12-07', n);
    checkRound('메뉴 ' + kind, qs, menuWords, 10);
    qs.forEach((q) => {
      if (!khas(q.ko, q.item.ko)) fail.push(`메뉴: "${q.item.ko}"가 "${q.ko}" 안에 없어요`);
      const it = MENU_ITEMS.find((x) => x[3] === q.answer);
      for (const o of q.options) { const x = MENU_ITEMS.find((y) => y[3] === o); if (o !== q.answer && (x[4] !== it[4] || x[5] === it[5])) fail.push(`메뉴 "${q.ko}": 다른 묶음 · 비슷한 메뉴 보기 "${o}"`); }
    });
  }
}
// 이어 묻기 (concept 11-107): 보기 중 맞는 질문은 하나 (나머지는 이미 말한 것 · 안 맞는 말)
const { FOLLOW_Q, FOLLOW_STORIES, FOLLOW_OFF, followRound, followWords } = await import('../src/lib/follow.js');
for (const st of FOLLOW_STORIES) {
  if (!FOLLOW_Q[st[3]]) fail.push(`이어 묻기 "${st[1]}": 없는 질문 ${st[3]}`);
  if (st[4][st[3]]) fail.push(`이어 묻기 "${st[1]}": 맞는 질문을 이미 말했대요`);
  if (Object.keys(st[4]).length < 2) fail.push(`이어 묻기 "${st[1]}": 이미 말한 것이 둘보다 적어요`);
  for (const [k, w] of Object.entries(st[4])) {
    if (!FOLLOW_Q[k]) fail.push(`이어 묻기 "${st[1]}": 없는 질문 ${k}`);
    if (!khasN(st[1], w[1])) fail.push(`이어 묻기: "${w[1]}"가 "${st[1]}" 안에 없어요`);
  }
}
const fqKo = Object.values(FOLLOW_Q).map((q) => q.ko);
for (let n = 0; n < 6; n++) {
  const qs = followRound('2026-12-07', n);
  checkRound('이어 묻기', qs, followWords, 10);
  qs.forEach((q) => {
    const st = FOLLOW_STORIES.find((x) => x[0] === q.ja);
    for (const o of q.options) {
      if (o === q.answer) continue;
      const k = Object.keys(FOLLOW_Q).find((x) => FOLLOW_Q[x].ko === o);
      if (k && !st[4][k]) fail.push(`이어 묻기 "${q.ko}": 아직 안 말한 다른 질문 "${o}"가 보기에 있어요`);
      if (!k && !FOLLOW_OFF.some((x) => x.ko === o)) fail.push(`이어 묻기 "${q.ko}": 모르는 보기 "${o}"`);
    }
  });
}
if (fqKo.length !== new Set(fqKo).size) fail.push('이어 묻기: 질문이 겹쳐요');

// 안내 방송 귀 (concept 11-109)
const { ANN_PLACES, ANN_LINES, annRound, annWords } = await import('../src/lib/announce.js');
for (const l of ANN_LINES) {
  if (!ANN_PLACES.some((p) => p[0] === l[3])) fail.push(`방송 "${l[1]}": 없는 탈 것 ${l[3]}`);
  if (!l[5].length) fail.push(`방송 "${l[1]}": 핵심 단어가 없어요`);
  for (const w of l[5]) if (!khasN(l[1], w[1])) fail.push(`방송: "${w[1]}"가 "${l[1]}" 안에 없어요`);
  if (/[a-zA-Z\u3040-\u30ff]/.test(l[1])) fail.push(`방송 "${l[1]}": 한글 발음에 다른 글자`);
  if (!l[6]) fail.push(`방송 "${l[1]}": 할 일이 없어요`);
  if (l[2].length > 17) fail.push(`방송 "${l[2]}": 뜻 보기가 길어요 (SE 한 줄)`);
}
for (const [k] of ANN_PLACES) {
  const mine = ANN_LINES.filter((l) => l[3] === k);
  if (mine.length < 6) fail.push(`방송 ${k}: 여섯 개보다 적어요`);
  if (new Set(mine.map((l) => l[4])).size !== mine.length) fail.push(`방송 ${k}: 이야기 거리가 겹쳐요`);
}
if (new Set(ANN_LINES.map((l) => l[2])).size !== ANN_LINES.length) fail.push('방송: 뜻이 겹쳐요');
for (const kind of ['mix', ...ANN_PLACES.map((p) => p[0])]) {
  for (let n = 0; n < 3; n++) {
    const qs = annRound(kind, '2026-12-08', n);
    checkRound('방송 ' + kind, qs, annWords, kind === 'mix' ? 10 : ANN_LINES.filter((l) => l[3] === kind).length);
    if (new Set(qs.map((q) => q.ja)).size !== qs.length) fail.push(`방송 ${kind}: 한 판에 같은 방송이 두 번`);
    qs.forEach((q) => {
      const line = ANN_LINES.find((l) => l[2] === q.answer);
      for (const o of q.options) {
        const l = ANN_LINES.find((x) => x[2] === o);
        if (o !== q.answer && l[4] === line[4] && l[3] === line[3]) fail.push(`방송 "${q.ko}": 같은 이야기 거리 보기 "${o}"`);
        if (o !== q.answer && l[3] !== line[3] && !ANN_LINES.filter((x) => x[3] === line[3]).every((x) => q.options.includes(x[2]) || x[4] === line[4])) fail.push(`방송 "${q.ko}": 같은 탈 것 방송이 남았는데 다른 곳 보기 "${o}"`);
      }
    });
  }
}

// 속뜻 귀 (concept 11-144)
{
  const { HNT_LINES, HNT_KIND, HNT_SIGNS, hntRound, hntWords } = await import('../src/lib/hint.js');
  if (HNT_LINES.length !== 30) fail.push(`속뜻 귀: 말이 ${HNT_LINES.length}개 (기대 30)`);
  for (const [k, where, talk, me, them, real, wrong, sig, note] of HNT_LINES) {
    if (!HNT_KIND[k] || !where || !note) fail.push(`속뜻 귀 "${them[1]}": 빈 칸`);
    if (!GT.find((t) => t.id === talk)) fail.push(`속뜻 귀 "${them[1]}": 없는 대화 ${talk}`);
    if (!khasN(them[1], sig[1])) fail.push(`속뜻 귀: "${sig[1]}"가 "${them[1]}" 안에 없어요`);
    if (/[a-zA-Z\u3040-\u30ff]/.test(them[1] + me[1])) fail.push(`속뜻 귀 "${them[1]}": 한글 발음에 다른 글자`);
    if (wrong.length !== 4 || new Set([real, ...wrong]).size !== 5) fail.push(`속뜻 귀 "${them[1]}": 보기가 겹치거나 모자라요`);
    for (const o of [real, ...wrong]) if (o.length > 17) fail.push(`속뜻 귀 "${o}": 보기가 길어요`);
  }
  if (new Set(HNT_LINES.map((l) => l[4][0])).size !== 30) fail.push('속뜻 귀: 같은 말이 두 번');
  for (const [ko] of HNT_SIGNS) if (!HNT_LINES.some((l) => ko.startsWith(l[7][1]))) fail.push(`속뜻 귀: 신호 ${ko}가 문제에 없어요`);
  for (let n = 0; n < 5; n++) {
    const qs = hntRound('2026-12-22', n);
    checkRound('속뜻 귀', qs, hntWords, 10);
    if (new Set(qs.map((q) => q.ja)).size !== 10) fail.push('속뜻 귀: 한 판에 같은 말이 두 번');
    if (qs.filter((q) => q.kind === 'yes').length !== 3) fail.push('속뜻 귀: 그대로인 말이 3개가 아니에요');
  }
  if (new Set([0, 1, 2].flatMap((n) => hntRound('2026-12-22', n).filter((q) => q.kind !== 'yes').map((q) => q.ja))).size !== 21) fail.push('속뜻 귀: 한 판 더에 같은 말이 일찍 나와요');
}
// 둘이 한 휴대폰으로 (concept 11-145)
{
  const D = await import('../src/lib/duo.js');
  const jo = (w, a, b) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
  let d = D.newDuo('  민지  ');
  const t = [];
  t.push(D.duoTurn(d)); d = D.duoPlace(d, 0); // 나
  t.push(D.duoTurn(d), D.duoTurn(d, 1)); // 민지 → 튕김 → 나
  if (D.duoIMissed(d, 1)) fail.push('둘이 하기: 옆 사람이 놓친 게 내 복습에 들어가요');
  d = D.duoPlace(d, 2, 1); // 내가 구해 줌
  t.push(D.duoTurn(d));
  if (!D.duoIMissed(d, 1) || !D.duoIMissed(d, 2) || D.duoIMissed(d, 0)) fail.push('둘이 하기: 내가 놓친 것 세기');
  d = D.duoSkip(d, 4); // 둘 다 튕김
  t.push(D.duoTurn(d));
  if (t.join('') !== '01001') fail.push('둘이 하기: 차례 ' + t.join(''));
  if (D.duoCount(d).join() !== '2,0' || d.saves.join() !== '1,0' || D.duoLine(d, jo) !== '내가 한 번 구해 줬어요') fail.push('둘이 하기: 세기 ' + D.duoLine(d, jo));
  if (D.duoTone(d, 1) !== 'coral' || D.duoTone(d, 5) !== null) fail.push('둘이 하기: 색');
  if (D.duoLine({ ...d, saves: [0, 2] }, jo) !== '민지가 두 번 구해 줬어요' || D.duoNameOf('') !== '친구' || D.duoNameOf('가나다라마바사').length !== 6) fail.push('둘이 하기: 이름 · 한 줄');
}
// 또 만났네요 (concept 11-145)
{
  const A = await import('../src/lib/arcs.js');
  const P = await import('../src/lib/people.js');
  const { dueMeets, nextTalk } = await import('../src/lib/progress.js');
  if (A.MEETS.size !== 5) fail.push(`또 만났네요: ${A.MEETS.size}개 (기대 5)`);
  for (const [first, t] of A.MEETS) {
    const f = GT.find((x) => x.id === first);
    if (!f || f.partner !== t.partner || f.level !== t.level || t.place !== f.place + ', 두 번째' || !t.recall?.length) fail.push(`또 만났네요 ${t.id}: 첫 만남과 안 맞아요`);
    const plays = [{ talkId: first, day: '2026-12-10' }];
    if (A.arcLocked(t.id, [], '2026-12-30') !== true || !A.arcLocked(t.id, plays, '2026-12-12') || A.arcLocked(t.id, plays, '2026-12-13')) fail.push(`또 만났네요 ${t.id}: 열리는 날`);
    if (A.meetRows(plays, '2026-12-13').map((m) => m.talk.id).join() !== t.id || dueMeets(plays, '2026-12-13').some((m) => m.talk.id === first)) fail.push(`또 만났네요 ${t.id}: 홈 줄`);
    const two = P.metPeople([{ talkId: t.id, day: '2026-12-13' }, ...plays], '2026-12-13');
    if (two.length !== 1 || two[0].talks.map((x) => x.id).join() !== first + ',' + t.id) fail.push(`또 만났네요 ${t.id}: 만난 사람 한 줄로`);
    if (P.metPeople(plays, '2026-12-13')[0].next.talk.id !== t.id) fail.push(`또 만났네요 ${t.id}: 만난 사람 다음 만남`);
    if (nextTalk(t.level, [])?.meet) fail.push('또 만났네요: 다음 대화로 바로 나와요');
  }
}
// 말끝 귀 (concept 11-145)
{
  const E = await import('../src/lib/ending.js');
  if (E.END_VERBS.length !== 12 || E.END_KINDS.length !== 5) fail.push('말끝 귀: 단어 열둘 · 끝소리 다섯이 아니에요');
  for (const v of E.END_VERBS) {
    if (!GT.find((t) => t.id === v.talk)) fail.push(`말끝 귀 ${v.id}: 없는 대화 ${v.talk}`);
    if (v.forms.length !== 5 || new Set(v.forms.map((f) => f[5])).size !== 5) fail.push(`말끝 귀 ${v.id}: 뜻이 겹치거나 모자라요`);
    v.forms.forEach(([jh, jt, kana, head, tail, mean], i) => {
      if (!kana.endsWith(jt)) fail.push(`말끝 귀 ${v.id}: 가나 ${kana}의 끝이 ${jt}가 아니에요`);
      if (/[a-zA-Z\u3040-\u30ff]/.test(head + tail) || !head || !tail || !jh) fail.push(`말끝 귀 ${v.id}: 한글 발음 ${head}${tail}`);
      if (mean.length > 9) fail.push(`말끝 귀 "${mean}": 보기가 길어요`);
      const want = [['た', 'だ'], ['ない'], ['たい'], ['て', 'で'], null][i];
      if (want ? !want.includes(jt) : !/^[こよもおとろそ]う$/.test(jt)) fail.push(`말끝 귀 ${v.id}: ${i}번째 끝소리가 ${jt}`);
    });
  }
  const all = new Set();
  for (let n = 0; n < 6; n++) {
    const qs = E.endRound('2026-12-22', n);
    checkRound('말끝 귀', qs, E.endWords, 10);
    if (new Set(qs.map((q) => q.verb)).size !== 10) fail.push('말끝 귀: 한 판에 같은 단어가 두 번');
    for (const [k] of E.END_KINDS) if (qs.filter((q) => q.kind === k).length !== 2) fail.push(`말끝 귀: ${k}가 두 번이 아니에요`);
    qs.forEach((q) => all.add(q.ja));
    const f = E.endRound('2026-12-22', n, ['tai', 'you']);
    checkRound('말끝 귀 놓친 끝소리만', f, E.endWords, 10);
    if (f.filter((q) => q.kind === 'tai' || q.kind === 'you').length !== E.END_FOCUS) fail.push('말끝 귀: 놓친 끝소리만 문제 수');
  }
  if (all.size !== 60) fail.push(`말끝 귀: 여섯 판에 ${all.size}줄 (기대 60)`);
  const q3 = E.endRound('2026-12-22', 0).slice(0, 3);
  if (E.missedEnds(q3, ['ok', 'miss', 'ok']).join() !== q3[1].kind || E.addEnds({ [q3[1].kind]: [1, 2] }, q3.slice(1, 2), ['miss'])[q3[1].kind].join() !== '2,3') fail.push('말끝 귀: 놓친 끝소리 세기');
}
// 언제 귀 (concept 11-146)
{
  const W = await import('../src/lib/when.js');
  if (W.WHEN_WORDS.length !== 24) fail.push(`언제 귀: 때를 나타내는 말이 ${W.WHEN_WORDS.length}개 (기대 24)`);
  if (new Set(W.WHEN_WORDS.map((w) => w.mean)).size !== 24 || new Set(W.WHEN_WORDS.map((w) => w.ko)).size !== 24) fail.push('언제 귀: 뜻이나 발음이 겹쳐요');
  if (W.WHEN_ROWS.flatMap((r) => r[1]).join() !== W.WHEN_WORDS.map((w) => w.id).join()) fail.push('언제 귀: 내 시간 줄 순서가 말 순서와 달라요');
  const order = W.WHEN_WORDS.map((w) => w.mean);
  for (const w of W.WHEN_WORDS) {
    if (!W.whenWord(w.pair) || w.pair === w.id || w.not.some((x) => !W.whenWord(x))) fail.push(`언제 귀 ${w.id}: 짝이나 겹치는 말 이름`);
    if (w.lines.length !== 2) fail.push(`언제 귀 ${w.id}: 줄이 두 개가 아니에요`);
    w.lines.forEach(([talk, ja, ko, mean], i) => {
      if (!GT.find((t) => t.id === talk)) fail.push(`언제 귀 ${w.id}: 없는 대화 ${talk}`);
      if (!ja.includes(w.ja) || ko.split('{}').length !== 2 || !mean.includes(w.mean.replace(/에$/, ''))) fail.push(`언제 귀 ${w.id}: "${mean}"에 그 말이 없어요`);
      if (/[0-9一二三四五六七八九十]/.test(ja.replace(/一緒/g, ''))) fail.push(`언제 귀 ${w.id}: 숫자가 들어 있어요 (숫자 귀에서 해요)`);
      for (let k = 0; k < 60; k++) {
        const q = W.whenQuestion(w, i, k);
        const at = q.options.map((o) => order.indexOf(o));
        if (at.some((x, j) => j && x <= at[j - 1])) fail.push(`언제 귀 ${w.id}: 시간 줄 순서가 뒤집혔어요`);
        const ids = at.map((x) => W.WHEN_WORDS[x]);
        if (ids.some((a) => ids.some((b) => a.not.includes(b.id)))) fail.push(`언제 귀 ${w.id}: 뜻이 겹치는 보기 ${q.options.join('/')}`);
        if (!ids.some((x) => x.side < 0) || !ids.some((x) => x.side > 0)) fail.push(`언제 귀 ${w.id}: 한쪽만 있는 시간 줄`);
      }
    });
  }
  const met = new Set();
  for (let n = 0; n < 5; n++) {
    const qs = W.whenRound('2026-12-23', n);
    checkRound('언제 귀', qs, W.whenWords, 10);
    if (new Set(qs.map((q) => q.id)).size !== 10) fail.push('언제 귀: 한 판에 같은 말이 두 번');
    qs.forEach((q) => met.add(q.ja));
    if (n === 2 && new Set([...met].map((ja) => W.WHEN_WORDS.find((w) => w.lines.some((l) => l[1] === ja)).id)).size !== 24) fail.push('언제 귀: 세 판에 스물네 개를 다 못 만나요');
    checkRound('언제 귀 놓친 말만', W.whenRound('2026-12-23', n, ['ima']), W.whenWords, W.WHEN_MIN);
    const f = W.whenRound('2026-12-23', n, ['kino', 'asatte', 'atode']);
    checkRound('언제 귀 놓친 말만', f, W.whenWords, 6);
  }
  if (met.size !== 48) fail.push(`언제 귀: 다섯 판에 ${met.size}줄 (기대 48)`);
  const q2 = W.whenRound('2026-12-23', 0).slice(0, 2);
  const log = W.addWhen({ [q2[0].id]: 0 }, q2, ['ok', 'miss']);
  if (log[q2[0].id] !== 1 || log[q2[1].id] !== 0 || W.missedWhen(q2, ['ok', 'miss']).join() !== q2[1].id) fail.push('언제 귀: 내 시간 줄 세기');
}
// 한 말 두 뜻 (concept 11-147)
{
  const T = await import('../src/lib/twomean.js');
  const { wordChoices } = await import('../src/content/build.js');
  const all = T.TWO_WORDS.flatMap((w) => w.lines);
  if (T.TWO_WORDS.length !== 20 || all.length <= 40) fail.push(`한 말 두 뜻: 단어 ${T.TWO_WORDS.length}개 · 줄 ${all.length}개`);
  if (new Set(T.TWO_WORDS.map((w) => w.kana)).size !== 20) fail.push('한 말 두 뜻: 같은 말이 두 번');
  for (const w of T.TWO_WORDS) {
    w.senses.forEach((s, i) => { if (!w.lines.some((l) => l[0] === i) || s[0].length > 8 || s[1].length > 14) fail.push(`한 말 두 뜻 ${w.id}: ${s[0]} 뜻에 줄이 없거나 글자가 길어요`); });
    w.lines.forEach((l, i) => {
      const q = T.twoQuestion(w, i, 'x');
      if (l[8].length !== 3 || new Set(q.options).size !== 5 || !q.options.includes(q.answer) || !q.options.includes(q.otherOpt)) fail.push(`한 말 두 뜻 ${w.id} ${i}: 보기 ${q.options.join('/')}`);
      if (q.pre + w.ko + q.post !== l[5]) fail.push(`한 말 두 뜻 ${w.id} ${i}: "${w.ko}"가 "${l[5]}" 안에 없어요`);
      if (!GT.find((t) => t.id === l[1])) fail.push(`한 말 두 뜻 ${w.id} ${i}: 없는 대화 ${l[1]}`);
      if (q.other[0] === q.sense[0]) fail.push(`한 말 두 뜻 ${w.id} ${i}: 두 뜻이 같아요`);
      if ((w.hide || []).some(([k]) => q.ja.includes(k))) fail.push(`한 말 두 뜻 ${w.id} ${i}: 맞히기 전에 한자로 뜻이 보여요`);
      const longest = Math.max(...q.options.map((o) => o.length));
      if (longest > 16 || l[3].length > 26) fail.push(`한 말 두 뜻 ${w.id} ${i}: 글자가 길어요 (${longest}, ${l[3].length})`);
      const sc = T.twoScene(`two:${w.kana}${l[0] + 1}`);
      if (!sc || sc.sense[0] !== w.senses[l[0]][0]) fail.push(`한 말 두 뜻 ${w.id}: 복습 장면을 못 찾아요`);
      for (let k = 0; k < 20; k++) {
        const o = wordChoices({ key: `two:${w.kana}${l[0] + 1}`, ko: w.ko, mean: w.senses[l[0]][0], say: w.kana }, ':' + k);
        if (o.length !== 5 || new Set(o).size !== 5 || !o.includes(q.sense[0]) || !o.includes(sc.other[0])) fail.push(`한 말 두 뜻 ${w.id}: 복습 보기 ${o.join('/')}`);
      }
    });
  }
  if (T.twoScene('two:ない1') || T.twoScene('num:いち') || T.twoScene('two:はし3')) fail.push('한 말 두 뜻: 없는 복습 장면');
  const met = new Set();
  for (let n = 0; n < 24; n++) {
    const qs = T.twoRound('2026-12-23', n);
    checkRound('한 말 두 뜻', qs, T.twoWords, 10);
    if (JSON.stringify(qs) !== JSON.stringify(T.twoRound('2026-12-23', n))) fail.push('한 말 두 뜻: 같은 날 같은 판인데 문제가 달라요');
    qs.forEach((q, i) => { met.add(q.id + q.ja + q.scene); if (i && qs[i - 1].id === q.id) fail.push('한 말 두 뜻: 같은 말이 연달아 나와요'); });
    if (T.twoTally(qs, []).some((x) => x.senses.length !== 2 || x.senses[0].mean === x.senses[1].mean) || T.twoTally(qs, []).length !== 5) fail.push('한 말 두 뜻: 한 판에 두 뜻을 다 못 만나요');
    if (n === 3 && new Set([...Array(4).keys()].flatMap((k) => T.twoRound('2026-12-23', k).map((q) => q.id))).size !== 20) fail.push('한 말 두 뜻: 네 판에 스무 개를 다 못 만나요');
    checkRound('한 말 두 뜻 놓친 말만', T.twoRound('2026-12-23', n, ['hai']), T.twoWords, T.TWO_MIN * 2);
  }
  if (met.size !== all.length) fail.push(`한 말 두 뜻: 여러 판에 ${met.size}줄 (기대 ${all.length})`);
  const q2 = T.twoRound('2026-12-23', 0);
  if (T.missedTwo(q2, q2.map((_, i) => (i === 1 ? 'miss' : 'ok'))).join() !== q2[1].id || T.twoTally(q2, ['miss'])[0].senses.filter((s) => !s.ok).length !== 1) fail.push('한 말 두 뜻: 놓친 말 세기');
}
// 방금 들은 말 찾기 (concept 11-146)
{
  const H = await import('../src/lib/heard.js');
  const rows = H.heardRows();
  if (rows.length < 2000) fail.push(`들은 말 찾기: 찾을 말이 ${rows.length}줄뿐이에요`);
  for (const r of rows) {
    if (!r.word || !DRILL_KEY.test(r.word.key)) fail.push(`들은 말 찾기 "${r.ko}": 복습 단어가 서버 규칙과 안 맞아요`);
    if (!r.answers.length && !r.todo) fail.push(`들은 말 찾기 "${r.ko}": 대답이 없어요`);
  }
  const M = await import('../src/content/common.js');
  if (new Set(M.COMMON_LINES.map((l) => l[1])).size !== M.COMMON_LINES.length || new Set(M.COMMON_LINES.map((l) => l[2])).size !== M.COMMON_LINES.length) fail.push('흔히 듣는 말: 발음이나 뜻이 겹쳐요');
  for (const l of M.COMMON_LINES) {
    if (!M.COMMON_PLACES[l[3]] || !GT.find((t) => t.id === M.COMMON_PLACES[l[3]][1])) fail.push(`흔히 듣는 말 "${l[1]}": 곳`);
    if (rows.find((r) => r.ko === l[1])?.mean !== l[2]) fail.push(`흔히 듣는 말 "${l[1]}": 이미 다른 데 있는 말이에요`);
    for (let k = 0; k < 20; k++) { const o = M.commonOptions(l, k); if (o.length !== 5 || new Set(o).size !== 5 || o[0] !== l[2]) fail.push(`흔히 듣는 말 "${l[1]}": 보기 ${o.join('/')}`); }
  }
  // 된소리를 거센소리로, 긴소리 없이 적어도 그 말이 나와야 해요
  for (const [q, want] of [['후쿠로', '후꾸로'], ['아타타메마스카', '아따따메마스까'], ['도코카라', '도꼬까라'], ['레시토', '레시-또'], ['마모나쿠', '마모나꾸'], ['콘센토', '콘센또'], ['하지메떼', '하지메떼'], ['타바코', '따바꼬'], ['타오루와 오유니', '타오루와, 오유니'], ['히토리데 키탄', '히또리데 키땅'], ['쇼쇼 오마치쿠다사이', '쇼-쇼- 오마찌 쿠다사이'], ['오사게시테모', '오사게시떼모'], ['나나메', '나나메'], ['고치라데 메시아가리마스카', '메시아가리마스까'], ['에이고 데키마스카', '에-고, 데끼마스까']]) {
    const f = H.findHeard(q)[0];
    if (!f || !f.row.ko.slice(f.a, f.b + 1).includes(want)) fail.push(`들은 말 찾기: "${q}"로 "${want}"를 못 찾아요 (${f?.row.ko})`);
  }
  for (const t of H.HEARD_TRY) if (H.findHeard(t).length < 2) fail.push(`들은 말 찾기: 보기 "${t}"의 결과가 적어요`);
  for (const q of ['비빔밥 주세요', '사진 찍어 주세요', '아', '', 'ㅋㅋ', '123']) if (H.findHeard(q).length) fail.push(`들은 말 찾기: "${q}"에 엉뚱한 말이 나와요`);
  const kos = ['후꾸로, 고리요-데스까?', '마모나꾸 리리꾸 이따시마스', '타오루와, 오유니 쯔께나이데네'];
  let list = H.addHeard([], H.rawItem('  후쿠로  고리요 ', '2026-12-22'));
  if (list[0].raw !== '후쿠로 고리요') fail.push('들은 말 찾기: 적어 두기');
  list = H.addHeard(list, { ko: kos[0], mean: '-', day: '2026-12-22' }, '후쿠로 고리요');
  if (list.length !== 1) fail.push('들은 말 찾기: 찾은 말은 적어 둔 글자를 대신해요');
  list = H.markRv(list, kos[0], 'ok');
  for (const ko of [kos[1], kos[2], kos[0]]) list = H.addHeard(list, { ko, mean: '-', day: '2026-12-23' });
  if (list.length !== 3 || list[0].ko !== kos[0] || list[0].rv !== 'ok') fail.push('들은 말 찾기: 같은 말은 한 줄, 맨 위로');
  checkRound('들은 말로 한 판', H.heardRound(list, '2026-12-23'), H.heardWords, 3);
  if (H.dropHeard(list, { ko: kos[0] }).length !== 2) fail.push('들은 말 찾기: 모음에서 빼기');
}
// 하루 여행 (concept 11-144)
{
  const D = await import('../src/lib/daytrip.js');
  const SAID_ALL = (await import('../src/content/said.js')).SAID;
  const { SEASON_TALKS: SE } = await import('../src/content/build.js');
  if (D.DAY_CITIES.length !== 6) fail.push('하루 여행: 도시가 여섯이 아니에요');
  for (const [k] of D.DAY_CITIES) for (let lv = 1; lv <= 5; lv++) for (let m = 1; m <= 12; m++) {
    const p = D.dayPlan(k, lv, [], m);
    if (new Set(p.map((t) => t.id)).size !== 4) fail.push(`하루 여행 ${k} Lv${lv} ${m}월: 같은 사람이 두 번`);
    if (p.some((t) => SE[t.id] && !SE[t.id].includes(m))) fail.push(`하루 여행 ${k} ${m}월: 철이 안 맞는 대화`);
    if (p.some((t) => t.arc)) fail.push(`하루 여행 ${k}: 사흘 이야기가 들어갔어요`);
    if (p.some((t) => !SAID_ALL[t.id])) fail.push(`하루 여행 ${k}: 들려준 얘기가 없는 대화`);
    const q = D.dayPlan(k, lv, p.map((t) => ({ talkId: t.id })), m);
    if (lv <= 3 && q.filter((t) => p.includes(t)).length > 2) fail.push(`하루 여행 ${k} Lv${lv} ${m}월: 해 본 대화가 또 나와요`);
  }
  let d = D.newDay('osaka', D.dayPlan('osaka', 1, [], 12), '2026-12-22');
  const start = d;
  d = D.fillDay(d, d.ids[1]);
  if (d.done.join() !== '1' || D.daySlot(d) !== 0 || D.fillDay(d, d.ids[1]) !== null || D.fillDay(d, 'plane') !== null || start.done.length) fail.push('하루 여행: 자리 채우기');
  for (const id of [d.ids[0], d.ids[3], d.ids[2]]) d = D.fillDay(d, id);
  if (!D.dayFull(d) || D.daySlot(d) !== -1 || D.dayLine(d) !== '하루를 다 보냈어요') fail.push('하루 여행: 다 채운 하루');
  if (D.dayOf({ area: 'osaka', ids: ['no', 'a', 'b', 'c'], done: [] }) || D.dayOf(null)) fail.push('하루 여행: 이상한 기록');
}

// 받아넘기기 (concept 11-110)
const { PRS_REPLY, PRS_ORDER, PRS_OFF, PRS_LINES, prsRound, prsWords } = await import('../src/lib/praise.js');
for (const l of PRS_LINES) {
  if (!PRS_REPLY[l[3]]) fail.push(`받아넘기기 "${l[1]}": 없는 한마디 ${l[3]}`);
  if (!khasN(l[1], l[4][1])) fail.push(`받아넘기기: "${l[4][1]}"가 "${l[1]}" 안에 없어요`);
  if (/[a-zA-Z\u3040-\u30ff]/.test(l[1])) fail.push(`받아넘기기 "${l[1]}": 한글 발음에 다른 글자`);
  if (!GT.find((t) => t.id === l[5])) fail.push(`받아넘기기 "${l[1]}": 없는 대화 ${l[5]}`);
}
for (const k of PRS_ORDER) {
  if (PRS_LINES.filter((l) => l[3] === k).length < 4) fail.push(`받아넘기기 ${k}: 상대 말이 넷보다 적어요`);
  for (const w of PRS_REPLY[k].wrong) if (!PRS_REPLY[w] || w === k) fail.push(`받아넘기기 ${k}: 틀린 보기 한마디 ${w}가 이상해요`);
}
if (new Set(PRS_LINES.map((l) => l[2])).size !== PRS_LINES.length) fail.push('받아넘기기: 뜻이 겹쳐요');
const prsAll = [...PRS_ORDER.map((k) => PRS_REPLY[k].ko), ...PRS_OFF.map((o) => o.ko)];
if (new Set(prsAll).size !== prsAll.length) fail.push('받아넘기기: 한마디와 안 맞는 인사가 겹쳐요');
for (let n = 0; n < 5; n++) {
  const qs = prsRound('2026-12-08', n);
  checkRound('받아넘기기', qs, prsWords, 10);
  if (new Set(qs.map((q) => q.ja)).size !== qs.length) fail.push('받아넘기기: 한 판에 같은 말이 두 번');
  for (const k of PRS_ORDER) if (qs.filter((q) => q.reply === k).length !== 2) fail.push(`받아넘기기: 한 판에 ${k}가 두 번이 아니에요`);
  qs.forEach((q) => {
    const others = q.options.filter((o) => o !== q.answer && !PRS_OFF.some((x) => x.ko === o));
    if (others.length !== 1) fail.push(`받아넘기기 "${q.ko}": 다른 한마디 보기가 ${others.length}개`);
    for (const o of others) { const k = PRS_ORDER.find((x) => PRS_REPLY[x].ko === o); if (!PRS_REPLY[q.reply].wrong.includes(k)) fail.push(`받아넘기기 "${q.ko}": 맞을 수도 있는 한마디 "${o}"`); }
  });
}

const { PLACE_BOARDS, boardOf, boardTalks, placeRound, placeWords } = await import('../src/lib/place.js');
for (const t of GT) if (!boardOf(t.id)) fail.push(`장소 한 판: ${t.id}가 어느 판에도 없어요`);
for (const [b] of PLACE_BOARDS) {
  if (boardTalks(b).length < 10) fail.push(`장소 한 판 ${b}: 대화가 10개보다 적어요`);
  for (const day of ['2026-01-15', '2026-04-15', '2026-08-15', '2026-12-08']) for (let n = 0; n < 3; n++) {
    const done = n ? boardTalks(b).slice(0, n * 3).map((t) => t.id) : [];
    const qs = placeRound(b, day, n, { done, maxLevel: n + 1 });
    checkRound(`장소 한 판 ${b}`, qs, placeWords, 10);
    if (new Set(qs.map((q) => q.talk + q.ja)).size !== qs.length) fail.push(`장소 한 판 ${b}: 한 판에 같은 말이 두 번`);
    if (qs.some((q) => boardOf(q.talk) !== b)) fail.push(`장소 한 판 ${b}: 다른 판 대화가 섞였어요`);
    if (qs.some((q) => !q.keys.length)) fail.push(`장소 한 판 ${b}: 복습 단어 없는 문제`);
    for (const id of done.slice(0, 10)) if (!qs.some((q) => q.talk === id) && qs.length) fail.push(`장소 한 판 ${b}: 끝낸 대화 ${id}가 안 나왔어요`);
    if (JSON.stringify(qs) !== JSON.stringify(placeRound(b, day, n, { done, maxLevel: n + 1 }))) fail.push(`장소 한 판 ${b}: 같은 날 같은 판인데 문제가 달라요`);
  }
}

// 연습장 정리 (concept 11-112 · 11-148: 여섯 칸)
const { SHELVES, NO_SCORE, todayPick, shelfOf, shelfWeak, shelfMixKey } = await import('../src/lib/shelf.js');
const shelfKeys = SHELVES.flatMap(([, , ks]) => ks);
if (SHELVES.length !== 6 || shelfKeys.length < 34) fail.push(`연습장: 칸 ${SHELVES.length}개 · 연습 ${shelfKeys.length}개 (여섯 칸 · 34개 이상이어야 해요)`);
for (const [, name, ks, hint] of SHELVES) if (ks.length > 8 || !hint) fail.push(`연습장: ${name} 칸이 여덟 줄을 넘거나 설명이 없어요 (한 화면에 안 보여요)`);
if (new Set(shelfKeys).size !== shelfKeys.length) fail.push('연습장: 칸에 같은 연습이 두 번');
const DAY = '2026-12-08';
const tp = (last, o = {}) => todayPick(last, { today: DAY, ...o });
if (tp({})?.key !== 'plc') fail.push('연습장: 처음이면 첫 연습(장소 한 판)을 권해야 해요');
if (tp({ aiz: { ok: 4, total: 10, day: '2026-12-01' }, cas: { ok: 6, total: 10, day: '2026-12-05' } })?.key !== 'aiz') fail.push('연습장: 점수가 가장 낮은 연습을 권해야 해요');
if (tp({ aiz: { ok: 4, total: 10, day: '2026-12-07' }, cas: { ok: 6, total: 10, day: '2026-12-01' } })?.key !== 'cas') fail.push('연습장: 어제 한 칸은 쉬어야 해요 (다른 칸의 약한 연습 먼저)');
if (tp({ aiz: { ok: 4, total: 10, day: DAY } })?.key === 'aiz') fail.push('연습장: 오늘 한 연습을 또 권해요');
if (tp({}, { trip: { days: 2, during: false } })?.key !== 'mix') fail.push('연습장: 출발 3일 전엔 섞어서를 권해야 해요');
if (tp({}, { trip: { days: 10, during: false } })?.key !== 'plc') fail.push('연습장: 여행 2주 전엔 장소 한 판을 권해야 해요');
const allDone = Object.fromEntries(shelfKeys.map((k) => [k, { ok: 10, total: 10, day: DAY }]));
if (tp(allDone) !== null) fail.push('연습장: 오늘 다 했는데 또 권해요');
const allOld = Object.fromEntries(shelfKeys.map((k) => [k, { ok: 9, total: 10, day: '2026-11-20' }]));
if (!tp(allOld) || tp(allOld).key === 'listen' || tp(allOld).key === 'phrases') fail.push('연습장: 오래된 연습을 권하지 않아요');
{
  // 날마다 권하는 대로 하나씩 40일: 같은 칸이 이틀 연달아 안 나오고, 점수 있는 연습이 다 한 번씩 나와요 (안 놓친 사람 · 자주 놓치는 사람)
  for (const okOf of [() => 10, (i) => (i % 3 ? 9 : 6)]) {
    const last = {};
    const seen = [];
    for (let i = 0; i < 40; i++) {
      const day = new Date(Date.UTC(2026, 11, 8 + i)).toISOString().slice(0, 10);
      const k = todayPick(last, { today: day }).key;
      seen.push(k);
      last[k] = { ok: okOf(i), total: 10, day };
    }
    for (let i = 1; i < seen.length; i++) if (shelfOf(seen[i]) === shelfOf(seen[i - 1])) fail.push(`오늘은 이거: ${i}일째와 그다음 날이 같은 칸이에요 (${seen[i - 1]} → ${seen[i]})`);
    for (const [sk] of SHELVES) if (!seen.slice(0, 12).some((k) => shelfOf(k) === sk)) fail.push(`오늘은 이거: 12일 동안 ${sk} 칸이 한 번도 안 나와요`);
  }
  const firsts = shelfKeys.filter((k) => !NO_SCORE.has(k));
  const L = {};
  for (let i = 0; i < firsts.length; i++) { const k = todayPick(L, { today: DAY })?.key; if (!k || L[k]) { fail.push(`오늘은 이거: 처음 해 볼 연습이 ${i}개에서 끊겨요`); break; } L[k] = { ok: 10, total: 10, day: DAY }; }
  // 놓침 표시: 많이 놓친 연습이 있는 칸 → 섞어서 한 판을 잘하면 사라지고, 그 뒤에 또 놓치면 다시
  const w = { fast: { ok: 5, total: 10, day: '2026-12-05' } };
  if (!shelfWeak(w, 'sound') || shelfWeak(w, 'mean') || shelfWeak({}, 'sound')) fail.push('놓침 표시: 많이 놓친 칸에만 붙어야 해요');
  if (shelfWeak({ ...w, [shelfMixKey('sound')]: { ok: 9, total: 10, day: '2026-12-06' } }, 'sound')) fail.push('놓침 표시: 섞어서 한 판을 잘했는데 안 사라져요');
  if (!shelfWeak({ fast: { ok: 5, total: 10, day: '2026-12-07' }, [shelfMixKey('sound')]: { ok: 9, total: 10, day: '2026-12-06' } }, 'sound')) fail.push('놓침 표시: 그 뒤에 또 놓쳤는데 안 붙어요');
}

// 칸마다 섞어서 한 판 (concept 11-148)
{
  const X = await import('../src/lib/shelfmix.js');
  const { myCall } = await import('../src/lib/myname.js');
  const { DEFAULT_INTRO } = await import('../src/lib/intro.js');
  const full = { done: ['ramen', 'onsen'], level: 2, call: myCall({ name: '김지훈' }), intro: DEFAULT_INTRO };
  for (const [sk, name, ks] of SHELVES) {
    for (const k of X.SHELF_MIX[sk] || []) if (!ks.includes(k)) fail.push(`섞어서 한 판 ${name}: ${k}는 이 칸 연습이 아니에요`);
    for (const me of [{}, full]) {
      const drills = X.mixDrills(sk, me);
      for (let n = 0; n < 8; n++) {
        const qs = X.shelfMixRound(sk, DAY, n, me);
        const at = `섞어서 한 판 ${name} ${n}`;
        if (qs.length !== X.SHELF_MIX_N) fail.push(`${at}: ${qs.length}문제`);
        if (new Set(qs.map((q) => q.dr)).size !== drills.length) fail.push(`${at}: 안 나온 연습이 있어요`);
        qs.forEach((q, i) => {
          if (q.options.length !== 5 || new Set(q.options).size !== 5 || !q.options.includes(q.answer)) fail.push(`${at}-${i} ${q.dr}: 보기가 이상해요`);
          if (!q.say || !X.shelfMixWords([q]).length) fail.push(`${at}-${i} ${q.dr}: 소리나 복습 단어가 없어요`);
          if (i && q.dr === qs[i - 1].dr && q.qn !== 2) fail.push(`${at}-${i}: 같은 연습이 연달아 나와요`);
        });
        if (JSON.stringify(qs) !== JSON.stringify(X.shelfMixRound(sk, DAY, n, me))) fail.push(`${at}: 같은 날 같은 판인데 문제가 달라요`);
      }
      // 놓친 말이 있으면 그 말이 든 문제가 나와요 (다음 날)
      const miss = X.shelfMixWords(X.shelfMixRound(sk, DAY, 0, me)).map((w) => w.key);
      const again = X.shelfMixRound(sk, '2026-12-09', 0, { ...me, missed: new Set(miss) });
      if (!again.some((q) => q.again)) fail.push(`섞어서 한 판 ${name}: 놓쳤던 말이 다시 안 나와요`);
    }
  }
  if (X.missedKeys([{ key: 'a', missed: 1, stage: 0 }, { key: 'b', missed: 0, stage: 0 }, { key: 'c', missed: 2, stage: 4 }]).size !== 1) fail.push('섞어서 한 판: 놓친 단어를 잘못 골라요');
}

// 오늘 10분 (concept 11-140)
{
  const { DRILL_PAGE } = await import('../src/lib/shelf.js');
  const T = await import('../src/lib/today10.js');
  for (const k of shelfKeys) if (!DRILL_PAGE[k]) fail.push(`오늘 10분: 연습 ${k}의 이름 · 주소가 없어요`);
  if (T.courseDrill({}, { today: DAY }) !== 'plc') fail.push('오늘 10분: 연습은 오늘은 이거와 같아야 해요');
  if (T.courseDrill(allDone, { today: DAY }) !== T.T10_FALLBACK) fail.push('오늘 10분: 오늘 다 했으면 숫자 귀');
  const ws = [{ dueDay: DAY, missed: 1 }, { dueDay: '2026-12-09', missed: 5 }, ...Array.from({ length: 7 }, () => ({ dueDay: '2026-12-01', missed: 2 }))];
  if (T.courseWords(ws, DAY).length !== T.T10_WORDS || T.courseWords(ws, DAY).some((w) => w.dueDay > DAY)) fail.push('오늘 10분: 놓친 단어는 오늘 볼 것만 5개까지');
  let c = T.planCourse({ day: DAY, talk: 'ramen', words: 4, drill: 'numbers', last: { numbers: { ok: 5, total: 10, day: '2026-12-01' } } });
  if (c.step !== 'talk' || T.courseLine(c, '라멘집').map((x) => x.state).join() !== 'now,,') fail.push('오늘 10분: 처음은 대화부터');
  if (T.afterTalk(c, 0).step !== 'drill' || T.courseLine(T.afterTalk(c, 0)).length !== 2) fail.push('오늘 10분: 놓친 단어가 없으면 그 칸은 빠져요');
  c = T.afterTalk(c, 9);
  if (c.step !== 'words' || c.words !== T.T10_WORDS || T.stepPath(c) !== '/review?course=1') fail.push('오늘 10분: 대화 뒤엔 놓친 단어');
  c = T.afterWords(c, 3, 5);
  if (c.step !== 'drill' || T.stepPath(c) !== '/numbers?course=1' || T.nextLabel(c) !== '숫자 귀') fail.push('오늘 10분: 단어 뒤엔 연습');
  if (T.drillFinished(c, { numbers: { ok: 5, total: 10, day: '2026-12-01' } }, DAY)) fail.push('오늘 10분: 예전 기록을 끝낸 것으로 봐요');
  if (!T.drillFinished(c, { numbers: { ok: 8, total: 10, day: DAY } }, DAY)) fail.push('오늘 10분: 연습을 끝냈는데 못 알아채요');
  c = T.afterDrill(c, { ok: 8, total: 10 });
  if (!T.courseDone(c, DAY) || T.courseDone(c, '2026-12-09') || T.courseOf(c, '2026-12-09') !== null) fail.push('오늘 10분: 끝 · 날 바뀜');
  if (T.courseLine(c).some((x) => x.state !== 'done') || T.stepPath(c) !== '/today') fail.push('오늘 10분: 끝나면 모두 지남');
}

// 내 귀 지도 (concept 11-113)
const { earMap, weakBoard, nextBoard, talkEar, boardMissed } = await import('../src/lib/ears.js');
const { placeMissRound } = await import('../src/lib/place.js');
{
  const t = GT.find((x) => x.id === 'onsen');
  const them = t.steps.filter((s) => s.type === 'them');
  const bricks = t.steps.map((s) => (s.type === 'them' && (s.idx === them[0].idx || s.idx === them[1].idx) ? { t: 'mint', s: 0, k: 0, m: '', g: 1 } : { t: 'mint', s: 0, k: 0, m: '' }));
  bricks.push({ t: 'cap', s: 0, k: 0, m: '' });
  const plays = [{ talkId: 'onsen', day: '2026-12-01', crooked: true, bricks: JSON.stringify(bricks) }, { talkId: 'plane', day: '2026-12-05', crooked: false, bricks: '[]' }];
  const e = talkEar(t, plays[0]);
  if (e.missed.length !== 2 || e.missed[0] !== them[0].idx || e.heard !== them.length - 2) fail.push('귀 지도: 놓친 말을 잘못 세요');
  const m = earMap(plays, DAY);
  if (m.length !== 6 || m.some((x) => x.cells < 0 || x.cells > 10)) fail.push('귀 지도: 판이 여섯이 아니거나 칸 수가 이상해요');
  if (weakBoard(m) !== 'stay') fail.push('귀 지도: 놓친 말이 있는 숙소 판이 약한 판이 아니에요');
  if (nextBoard(earMap([], DAY)) !== 'ride') fail.push('귀 지도: 기록이 없을 때 다음 판이 첫 판이 아니에요');
  if (earMap(plays, '2026-12-30').find((x) => x.board === 'stay').faded !== true) fail.push('귀 지도: 오래된 판이 흐려지지 않아요');
  const miss = boardMissed('stay', plays);
  const qs = placeMissRound('stay', miss, DAY, 0, {});
  checkRound('놓친 말만 한 판', qs, placeWords, 10);
  if (!qs.slice(0, 2).every((q) => q.talk === 'onsen') || !qs.slice(0, 2).some((q) => q.ja === them[0].line.ja)) fail.push('놓친 말만 한 판: 놓친 말이 맨 앞에 안 나와요');
}

// 귀로만 판 · 단어 서랍 (concept 11-142)
{
  const E = await import('../src/lib/earonly.js');
  if (E.earRowShown(9, false) || !E.earRowShown(10, false) || !E.earRowShown(0, true)) fail.push('귀로만: 시작 창 줄이 보이는 때가 이상해요');
  if (E.earActive(true, 'reply') || !E.earActive(true, 'hear') || E.earActive(false, 'hear')) fail.push('귀로만: 대답하기 판은 가리지 않아야 해요');
  if (!E.earStamp({ ear: 3, earPeek: 2 }) || E.earStamp({ ear: 3, earPeek: 3 }) || E.earStamp({ ear: 0, earPeek: 0 }) || E.earStamp({ ear: 5, earPeek: 0, crooked: true })) fail.push('귀로만: 귀 도장 규칙');
  const D = await import('../src/lib/drawer.js');
  const empty0 = D.drawers([], [], { level: 1, month: 7 });
  if (empty0.length !== 6 || empty0.some((d) => !d.total || d.heard || d.cells.got || d.cells.miss)) fail.push('단어 서랍: 처음엔 여섯 서랍 모두 빈 칸이어야 해요');
  for (const d of empty0) for (const x of d.items) if (x.talk && (x.talk.level > 1 || x.talk.day > 1)) { fail.push(`단어 서랍: 빈 칸 ${x.ko}가 아직 못 하는 대화 ${x.talk.id}로 가요`); break; }
  const w1 = D.drawerWords('sights')[0].w.key;
  const w2 = D.drawerWords('sights')[1].w.key;
  const s1 = D.drawers([{ key: w1, stage: 2, missed: 1 }, { key: w2, stage: 0, missed: 2 }], ['kidaqua'], { level: 1, month: 12 }).find((d) => d.board === 'sights');
  if (s1.heard !== 2 || s1.miss !== 1 || s1.items[0].state !== 'got' || s1.items[1].state !== 'miss') fail.push('단어 서랍: 모은 단어 → 놓친 단어 → 빈 칸 순서');
  const rk = (x) => (x.state !== 'empty' ? 0 : !x.talk ? 3 : x.talk.id === 'kidaqua' ? 2 : 1);
  if (!s1.items.some((x) => x.talk?.id === 'kidaqua') || s1.items.some((x, i, a) => i && rk(x) < rk(a[i - 1]))) fail.push('단어 서랍: 빈 칸은 안 해 본 대화 먼저, 남은 단어는 해 본 대화로');
  const lv = (l) => D.drawers([], [], { level: l, month: 12 }).reduce((n, d) => n + d.total, 0);
  if (!(lv(1) < lv(2) && lv(2) < lv(5))) fail.push('단어 서랍: 레벨이 오르면 서랍이 커져야 해요');
}

// 긴 말 잡기 (concept 11-143)
{
  const L = await import('../src/lib/longline.js');
  const kana = /^lng:[ぁ-んァ-ヶー]{1,16}$/; // 서버 DrillController.KEY 와 같아야 해요
  const lines = L.longLines();
  if (lines.length < 150) fail.push(`긴 말 잡기: 긴 말이 모자라요 (${lines.length}개)`);
  for (const l of lines) for (const w of l.words) if (!kana.test('lng:' + w.kana) || !l.ko.includes(w.ko)) fail.push(`긴 말 잡기 "${l.ko}": ${w.ko}`);
  for (const level of [1, 2, 3, 4, 5]) for (let n = 0; n < 12; n++) {
    const qs = L.longRound('2026-12-22', n, { level });
    if (qs.length !== L.LONG_N || new Set(qs.map((q) => q.ja)).size !== L.LONG_N) fail.push(`긴 말 잡기 Lv${level}: ${qs.length}문제`);
    for (const q of qs) {
      if (q.options.length !== L.LONG_OPTS || q.answer.length !== 2 || new Set(q.options.map((w) => w.mean)).size !== L.LONG_OPTS) fail.push(`긴 말 잡기 "${q.ko}": 보기가 이상해요`);
      const wrong = q.options.filter((w) => !q.answer.includes(w));
      if (wrong.some((w) => q.ja.includes(w.kana) || L.plainSound(q.ko).includes(L.plainSound(w.ko)))) fail.push(`긴 말 잡기 "${q.ko}": 틀린 단어가 말 속에 있어요`);
      if (q.options.some((w, i) => q.options.some((x, j) => j > i && L.soundsNear(w.ko, x.ko)))) fail.push(`긴 말 잡기 "${q.ko}": 소리가 닮은 보기 ${q.options.map((w) => w.ko).join(' · ')}`);
      if (L.markWords(q.ko, q.answer).filter((x) => x.on >= 0).length !== 2) fail.push(`긴 말 잡기 "${q.ko}": 노란 단어 둘이 안 보여요`);
      if (q.answer.some((w) => !w.forms.some((f) => L.pieceWith(q.ja, w).includes(f)))) fail.push(`긴 말 잡기 "${q.ja}": 토막에 단어가 없어요`);
    }
  }
  const q0 = L.longRound('2026-12-22', 0, { level: 1 });
  if (JSON.stringify(q0) !== JSON.stringify(L.longRound('2026-12-22', 0, { level: 1 }))) fail.push('긴 말 잡기: 같은 날 같은 판이 달라요');
  const [w1, w2] = q0[0].answer.map((w) => w.kana);
  const bad = q0[0].options.find((w) => ![w1, w2].includes(w.kana)).kana;
  const j = L.longJudge(q0[0], [w1, bad]);
  if (j.got.join() !== w1 || j.bad.join() !== bad || j.left[0]?.kana !== w2) fail.push('긴 말 잡기: 판정');
  const all = q0.map((q) => q.answer.map((w) => w.kana));
  if (L.longMissed(q0, all).length || L.longMissed(q0, [[w1], ...all.slice(1)])[0]?.key !== 'lng:' + w2) fail.push('긴 말 잡기: 복습 단어');
  if (L.longRound('2026-12-22', 1, { level: 1, prefer: [q0[3].ja] })[0].ja !== q0[3].ja) fail.push('긴 말 잡기: 놓친 말이 다음 판에 안 와요');
}

// 만난 사람 (concept 11-143)
{
  const P = await import('../src/lib/people.js');
  const { SAID } = await import('../src/content/said.js');
  const { GAME_TALKS: G } = await import('../src/content/build.js');
  for (const t of G) {
    const s = SAID[t.id];
    if (!s) fail.push(`만난 사람: ${t.id} 들려준 얘기가 없어요 (content/said.js)`);
    else if (s.length > 27 || !/요$/.test(s) || /[—✨]/.test(s)) fail.push(`만난 사람: ${t.id} "${s}"`);
    if (P.threeLines(t).length !== 3) fail.push(`만난 사람: ${t.id} 말이 셋이 아니에요`);
  }
  for (const id of Object.keys(SAID)) if (!G.some((t) => t.id === id)) fail.push(`만난 사람: 없는 대화 ${id}`);
  const br = '';
  const plays = [{ talkId: 'park', day: '2026-12-22', bricks: br }, { talkId: 'archaru2', day: '2026-12-20', bricks: br }, { talkId: 'archaru1', day: '2026-12-19', bricks: br }, { talkId: 'guesthouse', day: '2026-12-18', bricks: br }, { talkId: 'izakaya2', day: '2026-12-22', bricks: br }, { talkId: 'izakaya', day: '2026-12-10', bricks: br }];
  const m = P.metPeople(plays, '2026-12-22');
  const by = (id) => m.find((x) => x.talks.some((t) => t.id === id));
  if (m.length !== 4) fail.push(`만난 사람: ${m.length}명 (같은 사람은 한 줄)`);
  if (by('archaru1') !== by('archaru2') || by('archaru1').next.talk.id !== 'archaru3' || by('archaru1').next.again !== 0) fail.push('만난 사람: 사흘 이야기는 한 줄, 다음 날로');
  if (by('izakaya') !== by('izakaya2') || !by('guesthouse').due || by('park').due || !m[0].due) fail.push('만난 사람: 오늘 다시 만날 사람이 앞에');
  if (P.metPeople([], '2026-12-22').length || P.lastTime('park', []) || P.lastTime('park', plays)?.said !== SAID.park) fail.push('만난 사람: 지난번에');
}

// 이야기 귀 (concept 11-114)
const { STORIES, STY_TOPICS, STY_REPLY, storyRound, storyWords } = await import('../src/lib/story.js');
{
  const kana = /^[ぁ-んァ-ヶー]+$/;
  const byKey = new Map();
  for (const s of STORIES) {
    const [topic, ja, ko, mean, q1, q2, kws, reply] = s;
    if (!STY_TOPICS.some((t) => t[0] === topic)) fail.push(`이야기 귀: 없는 갈래 ${topic}`);
    if (!STY_REPLY[reply]) fail.push(`이야기 귀 "${mean}": 없는 받는 말 ${reply}`);
    if (!/^[가-힣ー\-\s.,!?…·]+$/.test(ko.replace(/-/g, ''))) fail.push(`이야기 귀 "${ko}": 한글 발음에 다른 글자`);
    if (kws.length !== 3) fail.push(`이야기 귀 "${mean}": 요점 단어가 셋이 아니에요`);
    for (const [k, wk, wm] of kws) {
      if (!kana.test(k)) fail.push(`이야기 귀: 요점 단어 ${k}가 가나가 아니에요`);
      if (!khas(ko, wk)) fail.push(`이야기 귀: "${wk}"가 "${ko}" 안에 없어요`);
      if (byKey.has(k) && byKey.get(k) !== wm) fail.push(`이야기 귀: ${k} 뜻이 둘 (${byKey.get(k)} · ${wm})`);
      byKey.set(k, wm);
    }
    for (const [ask, ans, wrong] of [q1, q2]) {
      if (wrong.length !== 4 || new Set([ans, ...wrong]).size !== 5) fail.push(`이야기 귀 "${ask}": 보기가 다섯이 아니거나 겹쳐요`);
      if ([ans, ...wrong].some((o) => o.length > 18)) fail.push(`이야기 귀 "${ask}": 보기가 너무 길어요`);
    }
  }
  for (const [t] of STY_TOPICS) if (STORIES.filter((s) => s[0] === t).length < 5) fail.push(`이야기 귀 ${t}: 이야기가 다섯보다 적어요`);
  for (let n = 0; n < 6; n++) {
    const qs = storyRound(DAY, n);
    checkRound('이야기 귀', qs, storyWords, 10);
    for (let i = 0; i < qs.length; i += 2) if (qs[i].ja !== qs[i + 1].ja || qs[i].qn !== 1 || qs[i + 1].qn !== 2) fail.push('이야기 귀: 물음 1 · 2가 짝으로 안 나와요');
    if (new Set(qs.map((q) => q.topic)).size !== 5) fail.push('이야기 귀: 한 판에 같은 갈래가 두 번');
  }
}

// 외래어 귀 (concept 11-115)
const { LOAN_KINDS, LOAN_LINES, LOAN_RULES, loanRound, loanWords } = await import('../src/lib/loan.js');
{
  const kana = /^[ぁ-んァ-ヶー]+$/;
  const byKey = new Map();
  for (const l of LOAN_LINES) {
    const [, ko, mean, kind, , kws, short, rule] = l;
    if (!LOAN_KINDS.some((k) => k[0] === kind)) fail.push(`외래어 귀 "${ko}": 없는 묶음 ${kind}`);
    if (!LOAN_RULES[rule]) fail.push(`외래어 귀 "${ko}": 없는 소리 규칙 ${rule}`);
    if (/[a-zA-Z\u3040-\u30ff]/.test(ko)) fail.push(`외래어 귀 "${ko}": 한글 발음에 다른 글자`);
    if (!kws.length) fail.push(`외래어 귀 "${ko}": 외래어가 없어요`);
    for (const [k, wk, wm] of kws) {
      if (!kana.test(k)) fail.push(`외래어 귀: ${k}가 가나가 아니에요`);
      if (!khasN(ko, wk)) fail.push(`외래어 귀: "${wk}"가 "${ko}" 안에 없어요`);
      if (byKey.has(k) && byKey.get(k) !== wm) fail.push(`외래어 귀: ${k} 뜻이 둘`);
      byKey.set(k, wm);
    }
    if (!short || short.length > 12) fail.push(`외래어 귀 "${short}": 보기가 비었거나 길어요`);
    if (!mean) fail.push(`외래어 귀 "${ko}": 뜻이 없어요`);
  }
  for (const [k] of LOAN_KINDS) {
    const ls = LOAN_LINES.filter((l) => l[3] === k);
    if (ls.length < 10) fail.push(`외래어 귀 ${k}: 문장이 10개보다 적어요`);
    if (new Set(ls.map((l) => l[6])).size !== ls.length) fail.push(`외래어 귀 ${k}: 보기 말이 겹쳐요`);
  }
  for (const k of ['mix', ...LOAN_KINDS.map((x) => x[0])]) for (let n = 0; n < 4; n++) {
    const qs = loanRound(k, DAY, n);
    checkRound(`외래어 귀 ${k}`, qs, loanWords, 10);
    if (new Set(qs.map((q) => q.ja)).size !== qs.length) fail.push(`외래어 귀 ${k}: 한 판에 같은 문장이 두 번`);
    if (k === 'mix' && new Set(qs.map((q) => q.kind)).size !== LOAN_KINDS.length) fail.push('외래어 귀: 섞어서에 빠진 묶음이 있어요');
  }
}

// 단어 하나로 다시 (concept 11-118)
const { ONE_PLACES, ONE_SCENES, ONE_HUH, onewordRound, onewordWords } = await import('../src/lib/oneword.js');
{
  const kana = /^[ぁ-んァ-ヶー]{1,16}$/;
  const keys = new Set();
  for (const [place, want, me, key, fillers, back, short] of ONE_SCENES) {
    const pk = ONE_PLACES.find((p) => p[0] === place);
    if (!pk) fail.push(`단어 하나로 다시 "${want}": 없는 장소 ${place}`);
    if (!kana.test(key[0])) fail.push(`단어 하나로 다시: ${key[0]}가 가나가 아니에요`);
    if (keys.has(key[0])) fail.push(`단어 하나로 다시: ${key[0]} 장면이 둘`);
    keys.add(key[0]);
    for (const ko of [me[1], back[1], short[1], key[1], ...fillers]) if (/[a-zA-Z\u3040-\u30ff]/.test(ko)) fail.push(`단어 하나로 다시 "${ko}": 한글 발음에 다른 글자`);
    if (!khasN(me[1], key[1])) fail.push(`단어 하나로 다시: "${key[1]}"가 내 말 "${me[1]}" 안에 없어요`);
    if (!khasN(back[1], key[1])) fail.push(`단어 하나로 다시: 상대가 "${key[1]}"를 되짚지 않아요`);
    if (!khasN(short[1], key[1])) fail.push(`단어 하나로 다시: 짧은 말 "${short[1]}"에 단어가 없어요`);
    if (fillers.length !== 2 || fillers.some((f) => !khasN(me[1], f) || f === key[1])) fail.push(`단어 하나로 다시 "${want}": 덜 중요한 말 둘이 내 말 안에 없어요`);
    for (const o of ONE_SCENES.filter((x) => x[0] === place && x !== ONE_SCENES.find((y) => y[3] === key))) {
      if (khasN(me[1], o[3][1])) fail.push(`단어 하나로 다시 "${want}": 다른 장면 단어 "${o[3][1]}"도 내 말에 들어 있어요`);
    }
    if (!want || !back[2] || !key[2] || !pk?.[2] || !GT.find((t) => t.id === pk[2])) fail.push(`단어 하나로 다시 "${want}": 빈 칸`);
  }
  for (const [p] of ONE_PLACES) if (ONE_SCENES.filter((s) => s[0] === p).length < 5) fail.push(`단어 하나로 다시 ${p}: 장면이 5개보다 적어요`);
  if (ONE_HUH.some((h) => !h[0] || !h[1])) fail.push('단어 하나로 다시: "에?" 말에 빈 칸');
  for (let n = 0; n < 6; n++) {
    const qs = onewordRound(DAY, n);
    checkRound('단어 하나로 다시', qs, onewordWords, 10);
    if (new Set(qs.map((q) => q.key.key)).size !== qs.length) fail.push('단어 하나로 다시: 한 판에 같은 장면이 두 번');
    for (const p of ONE_PLACES) if (qs.filter((q) => q.place === p[1]).length !== 2) fail.push(`단어 하나로 다시: 한 판에 ${p[1]}가 둘이 아니에요`);
    if (JSON.stringify(qs) !== JSON.stringify(onewordRound(DAY, n))) fail.push('단어 하나로 다시: 같은 날 같은 판인데 문제가 달라요');
  }
}

// 빠른 말 귀 (concept 11-119)
const { FAST_RULES, FAST_RULE, FAST_LINES, fastRound, fastWords } = await import('../src/lib/fast.js');
{
  const kana = /^[ぁ-んァ-ヶー]{1,16}$/;
  const byKey = new Map();
  const means = new Set();
  for (const [rule, talk, topic, fast, slow, mean, piece] of FAST_LINES) {
    if (!FAST_RULE[rule]) fail.push(`빠른 말 귀 "${fast[1]}": 없는 소리 ${rule}`);
    if (!GT.find((t) => t.id === talk)) fail.push(`빠른 말 귀 "${fast[1]}": 없는 대화 ${talk}`);
    if (!topic || !mean) fail.push(`빠른 말 귀 "${fast[1]}": 빈 칸`);
    if (means.has(mean)) fail.push(`빠른 말 귀: 뜻 "${mean}"이 둘`);
    means.add(mean);
    for (const ko of [fast[1], slow[1], piece[1], piece[2]]) if (/[a-zA-Z\u3040-\u30ff]/.test(ko)) fail.push(`빠른 말 귀 "${ko}": 한글 발음에 다른 글자`);
    if (!kana.test(piece[0])) fail.push(`빠른 말 귀: ${piece[0]}가 가나가 아니에요`);
    if (!khasN(fast[1], piece[1])) fail.push(`빠른 말 귀: 빠른 말 "${piece[1]}"이 "${fast[1]}" 안에 없어요`);
    if (!khasN(slow[1], piece[2])) fail.push(`빠른 말 귀: 천천히 "${piece[2]}"가 "${slow[1]}" 안에 없어요`);
    if (fast[0] === slow[0] || slow[1].length <= fast[1].length) fail.push(`빠른 말 귀 "${fast[1]}": 천천히 한 말이 더 길지 않아요`);
    if (byKey.has(piece[0]) && byKey.get(piece[0]) !== piece[3]) fail.push(`빠른 말 귀: ${piece[0]} 뜻이 둘`);
    byKey.set(piece[0], piece[3]);
  }
  for (const [k] of FAST_RULES) if (FAST_LINES.filter((l) => l[0] === k).length < 6) fail.push(`빠른 말 귀 ${k}: 문장이 6개보다 적어요`);
  for (let n = 0; n < 8; n++) {
    const qs = fastRound(DAY, n);
    checkRound('빠른 말 귀', qs, fastWords, 10);
    if (new Set(qs.map((q) => q.ja)).size !== qs.length) fail.push('빠른 말 귀: 한 판에 같은 문장이 두 번');
    if (new Set(qs.map((q) => q.rule)).size !== FAST_RULES.length) fail.push('빠른 말 귀: 한 판에 빠진 소리가 있어요');
    for (const q of qs) {
      const topic = FAST_LINES.find((l) => l[5] === q.mean)[2];
      for (const o of q.options) if (o !== q.answer && FAST_LINES.find((l) => l[5] === o)[2] === topic) fail.push(`빠른 말 귀 "${q.mean}": 같은 거리 보기 "${o}"`);
    }
  }
}

// 이번 주 내 귀 (concept 11-120)
const { lastWeek, weekLabel, weekSummary, WEEK_NEW, WEEK_MISS } = await import('../src/lib/week.js');
{
  const lw = lastWeek('2026-12-09'); // 수요일 → 11월 30일(월) ~ 12월 6일(일)
  if (lw.from !== '2026-11-30' || lw.to !== '2026-12-06') fail.push(`이번 주 내 귀: 지난주가 이상해요 ${lw.from}~${lw.to}`);
  const lm = lastWeek('2026-12-07'); // 월요일 → 바로 전 주
  if (lm.from !== '2026-11-30' || lm.to !== '2026-12-06') fail.push(`이번 주 내 귀: 월요일의 지난주가 이상해요 ${lm.from}~${lm.to}`);
  const ls = lastWeek('2026-12-13'); // 일요일도 같은 주
  if (ls.from !== '2026-11-30') fail.push('이번 주 내 귀: 일요일의 지난주가 이상해요');
  if (weekLabel(lw) !== '11월 30일 ~ 12월 6일' || weekLabel(lastWeek('2026-12-16')) !== '12월 7일 ~ 13일') fail.push('이번 주 내 귀: 날짜 글자가 이상해요');
  // 기록 만들기: 상대 차례는 들음(t) · 놓침(m), 내 차례는 그냥, 꼭대기 하나
  const mk = (talk, day, missIdx = []) => ({ talkId: talk.id, day, crooked: false, bricks: JSON.stringify([...talk.steps.map((s) => (s.type === 'them' && missIdx.includes(s.idx) ? { t: 'coral', m: 'x' } : { t: 'mint' })), { t: 'gold' }]) });
  const [ta, tb, tc] = [GT[0], GT[1], GT[2]];
  const themA = ta.steps.filter((s) => s.type === 'them');
  if (weekSummary([], '2026-12-09') !== null || weekSummary([mk(ta, '2026-12-08')], '2026-12-09') !== null) fail.push('이번 주 내 귀: 지난주 기록이 없는데 카드가 나와요');
  const plays = [mk(ta, '2026-12-08'), mk(ta, '2026-12-05', [themA[0].idx]), mk(ta, '2026-12-01'), mk(tb, '2026-12-02'), mk(tc, '2026-11-20'), mk(tc, '2026-12-03')];
  const w = weekSummary(plays, '2026-12-09');
  if (!w || w.people !== 3) fail.push(`이번 주 내 귀: 만난 사람이 3명이 아니에요 (${w?.people})`);
  const themN = [ta, tb, tc].reduce((n, t) => n + t.steps.filter((s) => s.type === 'them').length, 0);
  if (w && (w.lines !== themN || w.heard !== themN - 1)) fail.push(`이번 주 내 귀: 들은 말 ${w?.lines}/${themN}, 알아들은 말 ${w?.heard}`);
  if (w && (w.fresh.length > WEEK_NEW || w.missed.length > WEEK_MISS || !w.missed.length)) fail.push('이번 주 내 귀: 단어 수가 이상해요');
  if (w && w.fresh.some((f) => w.missed.some((m) => m.key === f.key))) fail.push('이번 주 내 귀: 놓친 단어가 새로 알아들은 단어에도 있어요');
  const newKeys = new Set([ta, tb].flatMap((t) => t.steps.flatMap((s) => (s.type === 'them' ? s.keys.map((k) => k.key) : []))));
  if (w && w.fresh.length && !newKeys.has(w.fresh[0].key)) fail.push('이번 주 내 귀: 전에 만난 사람 단어가 새 단어 앞에 와요');
  if (w && w.works.length !== 3) fail.push('이번 주 내 귀: 작품이 3개가 아니에요');
}

// 빈칸 귀 (concept 11-121): 가린 단어가 문장 안에 · 보기에 가린 자리 하나 · 비슷한 뜻 보기 없음
const { gapLines, gapRound, gapWords, GAP_MARK } = await import('../src/lib/gap.js');
const { similar: gapSimilar } = await import('../src/content/build.js');
{
  const L = gapLines();
  if (L.length < 300) fail.push(`빈칸 귀: 쓸 수 있는 말이 ${L.length}개뿐이에요`);
  for (const x of L) {
    const g = x.gap;
    if (!x.line.ja.startsWith(g.ja[0]) || !x.line.ja.endsWith(g.ja[1]) || g.ja[0].length + g.ja[1].length >= x.line.ja.length) fail.push(`빈칸 귀 ${x.talk.id}: 일본어를 나눈 게 이상해요`);
    if (g.ko.join(g.word.ko) !== x.line.ko) fail.push(`빈칸 귀 ${x.talk.id}: "${x.line.ko}" 발음을 나눈 게 이상해요`);
    if (g.mean.split(GAP_MARK).length !== 2) fail.push(`빈칸 귀 ${x.talk.id}: 뜻에 가린 자리가 하나가 아니에요 "${g.mean}"`);
  }
  const done = GT.slice(0, 12).map((t) => t.id);
  for (const n of [0, 1, 2, 3]) {
    const qs = gapRound(n % 2 ? [] : done, 1 + n, DAY, n);
    checkRound('빈칸 귀', qs, gapWords, 10);
    if (JSON.stringify(qs) !== JSON.stringify(gapRound(n % 2 ? [] : done, 1 + n, DAY, n))) fail.push('빈칸 귀: 같은 날 같은 문제가 아니에요');
    for (const q of qs) {
      if (q.options.some((o) => o.split(GAP_MARK).length !== 2)) fail.push(`빈칸 귀 "${q.ko}": 보기에 가린 자리가 없어요`);
      for (const o of q.options) if (o !== q.answer && gapSimilar({ mean: o.replace(GAP_MARK, '') }, { mean: q.answer.replace(GAP_MARK, '') })) fail.push(`빈칸 귀 "${q.ko}": 비슷한 보기 "${o}"`);
    }
  }
  const mine = gapRound(done, 1, DAY, 0);
  if (mine.filter((q) => done.includes(q.talk)).length < 8) fail.push('빈칸 귀: 끝낸 대화의 말이 먼저 나오지 않아요');
}

// 이름 귀 (concept 11-122): 이름 · 힌트 말이 문장 안에 · 힌트 말은 한 종류 것만 · 한 판에 다섯 종류 두 번씩
const { NAME_KINDS, NAME_CLUES, NAME_LINES, nameRound, nameWords, mapXY } = await import('../src/lib/names.js');
{
  const kana = /^[ぁ-んァ-ヶー]+$/;
  const kinds = new Set(NAME_KINDS.map(([k]) => k));
  for (const [k, [kind, ja, kn, ko, mean]] of Object.entries(NAME_CLUES)) {
    if (!kinds.has(kind) || !ja || !ko || !mean || !kana.test(kn)) fail.push(`이름 귀 힌트 ${k}: 빈 칸이거나 이상해요`);
  }
  const perKind = {};
  for (const l of NAME_LINES) {
    const [talk, [nj, nk, nko], ja, ko, mean, clue, dot] = l;
    const c = NAME_CLUES[clue];
    if (!GT.find((t) => t.id === talk)) fail.push(`이름 귀 "${ko}": 없는 대화 ${talk}`);
    if (!c) { fail.push(`이름 귀 "${ko}": 없는 힌트 ${clue}`); continue; }
    perKind[c[0]] = (perKind[c[0]] || 0) + 1;
    if (!ja.includes(nj) || !kana.test(nk) || !khasN(ko, nko)) fail.push(`이름 귀 "${ko}": 이름 "${nko}"이 문장 안에 없어요`);
    if (!ja.includes(c[1]) || !khasN(ko, c[3])) fail.push(`이름 귀 "${ko}": 힌트 말 "${c[3]}"이 문장 안에 없어요`);
    if (/[a-zA-Z\u3040-\u30ff]/.test(ko) || !mean) fail.push(`이름 귀 "${ko}": 한글 발음에 다른 글자 · 빈 뜻`);
    // 다른 종류의 힌트 말이 같이 있으면 헷갈려요 ("○○역에서 왔어요")
    for (const [k2, c2] of Object.entries(NAME_CLUES)) if (c2[0] !== c[0] && c2[1].length > 1 && ja.split(nj).join('').includes(c2[1])) fail.push(`이름 귀 "${ko}": 다른 종류의 힌트 ${k2}도 들어 있어요`);
    if ((c[0] === 'town') !== !!dot) fail.push(`이름 귀 "${ko}": 동네 이름에만 지도 점이 있어야 해요`);
    if (dot) { const [x, y] = mapXY(dot); if (x < 0 || x > 92 || y < 0 || y > 108) fail.push(`이름 귀 "${ko}": 지도 점이 밖이에요`); }
  }
  for (const [k] of NAME_KINDS) if ((perKind[k] || 0) < 8) fail.push(`이름 귀: ${k} 문장이 ${perKind[k] || 0}개뿐이에요`);
  for (const n of [0, 1, 2, 3, 4]) {
    const qs = nameRound(DAY, n);
    checkRound('이름 귀', qs, nameWords, 10);
    for (const [k] of NAME_KINDS) if (qs.filter((q) => q.kind === k).length !== 2) fail.push(`이름 귀: 한 판에 ${k}가 두 번이 아니에요`);
    if (JSON.stringify(qs) !== JSON.stringify(nameRound(DAY, n))) fail.push('이름 귀: 같은 날 같은 문제가 아니에요');
  }
}

// 얼굴마다 목소리 (concept 11-123): 얼굴마다 목소리가 있고 · 높이 · 빠르기가 휴대폰이 받는 범위 안
const { FACE_VOICE, VOICE_SAMPLES, faceVoice, voiceSex, voiceDesc } = await import('../src/lib/voices.js');
{
  const faceSrc = readFileSync(new URL('../src/components/Face.jsx', import.meta.url), 'utf8');
  const faces = [...faceSrc.slice(faceSrc.indexOf('const FACES'), faceSrc.indexOf('export const FACE_OF')).matchAll(/^\s+(\w+): \{ hair/gm)].map((m) => m[1]).filter((f) => f !== 'me');
  for (const f of faces) if (!FACE_VOICE[f]) fail.push(`얼굴마다 목소리: ${f} 얼굴의 목소리가 없어요`);
  for (const [f, v] of Object.entries(FACE_VOICE)) {
    if (!faces.includes(f)) fail.push(`얼굴마다 목소리: 없는 얼굴 ${f}`);
    if (v.pitch < 0.7 || v.pitch > (f.startsWith('kid') ? 1.5 : 1.3) || v.rate < 0.8 || v.rate > 1.15 || !['f', 'm'].includes(v.sex)) fail.push(`얼굴마다 목소리: ${f}의 높이 · 빠르기가 너무 커요`);
  }
  if (faceVoice('grandma', 'one').pitch !== 1 || faceVoice('nobody').rate !== 1 || faceVoice('grandma').rate >= 1) fail.push('얼굴마다 목소리: faceVoice가 이상해요');
  if (voiceSex('Microsoft Ichiro') !== 'm' || voiceSex('Kyoko') !== 'f' || voiceSex('日本語 日本') !== '') fail.push('얼굴마다 목소리: 남녀 짐작이 이상해요');
  if (voiceDesc('grandma') !== '높고 느린 목소리' || voiceDesc('driver') !== '낮고 빠른 목소리' || voiceDesc('youngW') !== '보통 목소리') fail.push(`얼굴마다 목소리: 한 줄 설명이 이상해요 (${voiceDesc('grandma')} · ${voiceDesc('driver')} · ${voiceDesc('youngW')})`);
  for (const [f, name, ja] of VOICE_SAMPLES) if (!FACE_VOICE[f] || !name || !ja) fail.push(`얼굴마다 목소리: 미리 듣기 ${f}가 이상해요`);
}

// 어디서 들었을까 (concept 11-116)
const { WH_LINES, WH_FACES, whereRound, whereWords } = await import('../src/lib/where.js');
const { PLACE_BOARDS: WH_BOARDS, boardOf: whBoardOf } = await import('../src/lib/place.js');
{
  const kana = /^[ぁ-んァ-ヶー]+$/;
  for (const l of WH_LINES) {
    const [board, talk, ja, ko, mean, kws, more] = l;
    if (!GT.find((t) => t.id === talk)) fail.push(`어디서 들었을까: 없는 대화 ${talk}`);
    else if (whBoardOf(talk) !== board) fail.push(`어디서 들었을까 "${ko}": ${talk}는 ${board} 판이 아니에요`);
    if (/[a-zA-Z\u3040-\u30ff]/.test(ko) || /[a-zA-Z\u3040-\u30ff]/.test(more[1])) fail.push(`어디서 들었을까 "${ko}": 한글 발음에 다른 글자`);
    if (!ja || !mean || more.length !== 3 || more.some((x) => !x)) fail.push(`어디서 들었을까 "${ko}": 빈 칸`);
    for (const [k, wk] of kws) {
      if (!kana.test(k)) fail.push(`어디서 들었을까: ${k}가 가나가 아니에요`);
      if (!khasN(ko, wk)) fail.push(`어디서 들었을까: "${wk}"가 "${ko}" 안에 없어요`);
    }
  }
  for (const [b] of WH_BOARDS) if (WH_LINES.filter((l) => l[0] === b).length < 8) fail.push(`어디서 들었을까 ${b}: 말이 8개보다 적어요`);
  for (let n = 0; n < 6; n++) {
    const qs = whereRound(DAY, n, n % 2 ? ['izakaya', 'taxi', 'onsen'] : []);
    checkRound('어디서 들었을까', qs, whereWords, 10);
    for (const q of qs) {
      const boards = q.options.map((id) => whBoardOf(id));
      if (new Set(boards).size !== 5) fail.push(`어디서 들었을까 "${q.ko}": 같은 판 그림이 둘`);
      if (!WH_FACES.includes(q.face)) fail.push('어디서 들었을까: 얼굴이 이상해요');
    }
    const per = {};
    for (const q of qs) per[q.board] = (per[q.board] || 0) + 1;
    if (Object.values(per).some((c) => c > 2) || Object.keys(per).length !== WH_BOARDS.length) fail.push('어디서 들었을까: 판이 고르지 않아요');
  }
}

// 사흘 동안 같은 사람 (concept 11-117)
{
  const { ARCS, arcState, arcRows, arcLocked, arcBusyIds } = await import('../src/lib/arcs.js');
  const { nextTalk, dueMeets } = await import('../src/lib/progress.js');
  const { placeRound } = await import('../src/lib/place.js');
  const { talkById: tb } = await import('../src/content/build.js');
  if (ARCS.size < 3) fail.push('사흘 이야기가 3개보다 적어요');
  for (const [arc, talks] of ARCS) {
    if (talks.length !== 3 || talks.some((t) => !t)) { fail.push(`사흘 이야기 ${arc}: 첫째 · 둘째 · 셋째 날이 다 있어야 해요`); continue; }
    const lastCh = talks[0].partner.charCodeAt(talks[0].partner.length - 1) - 0xac00;
    if (lastCh >= 0 && lastCh % 28) fail.push(`사흘 이야기 ${arc}: 끝 화면이 "${talks[0].partner}와"라서 받침 없는 이름이어야 해요`);
    const same = GT.filter((t) => t.partner === talks[0].partner && t.arc !== arc).map((t) => t.id);
    if (same.length) fail.push(`사흘 이야기 ${arc}: "${talks[0].partner}"는 다른 대화(${same.join(', ')})에도 나오는 이름이에요`);
    if (new Set(talks.map((t) => t.partner)).size !== 1) fail.push(`사흘 이야기 ${arc}: 상대 이름이 날마다 달라요`);
    if (new Set(talks.map((t) => t.level)).size !== 1) fail.push(`사흘 이야기 ${arc}: 레벨이 날마다 달라요`);
    for (const t of talks.slice(1)) {
      if (!Array.isArray(t.recall) || t.recall.length !== 3) { fail.push(`사흘 이야기 ${t.id}: 어제 들은 말(recall)이 3개가 아니에요`); continue; }
      const prev = talks[t.day - 2];
      const prevKana = new Set(prev.steps.flatMap((s) => (s.type === 'them' ? [...s.keys, ...s.alts.flatMap((x) => x.keys)] : s.options.flatMap((o) => o.words))).map((w) => String(w.key).split('|')[0]));
      for (const [k, ko, mean] of t.recall) {
        if (!/^[ぁ-んァ-ヶー]{1,16}$/.test(k) || !ko || !mean) fail.push(`사흘 이야기 ${t.id}: recall ${k} 모양이 이상해요`);
        if (!prevKana.has(k)) fail.push(`사흘 이야기 ${t.id}: recall ${k}가 어제 대화(${prev.id})에 없어요`);
      }
    }
    const [d1, d2, d3] = talks;
    const play = (id, day) => ({ talkId: id, day, level: d1.level, crooked: false });
    // 아무것도 안 했으면 둘째 · 셋째 날은 잠겨 있어요
    if (!arcLocked(d2.id, [], '2026-05-01') || !arcLocked(d3.id, [], '2026-05-01') || arcLocked(d1.id, [], '2026-05-01')) fail.push(`사흘 이야기 ${arc}: 처음 잠금이 이상해요`);
    // 첫날을 오늘 끝내면 둘째 날은 내일
    let st = arcState(arc, [play(d1.id, '2026-05-01')], '2026-05-01');
    if (st.next || st.wait !== 2 || !arcLocked(d2.id, [play(d1.id, '2026-05-01')], '2026-05-01')) fail.push(`사흘 이야기 ${arc}: 첫날 끝낸 날 둘째 날이 열려 버려요`);
    st = arcState(arc, [play(d1.id, '2026-05-01')], '2026-05-02');
    if (st.next?.id !== d2.id || arcLocked(d2.id, [play(d1.id, '2026-05-01')], '2026-05-02')) fail.push(`사흘 이야기 ${arc}: 다음 날 둘째 날이 안 열려요`);
    const two = [play(d2.id, '2026-05-02'), play(d1.id, '2026-05-01')];
    if (arcState(arc, two, '2026-05-02').wait !== 3 || arcState(arc, two, '2026-05-03').next?.id !== d3.id) fail.push(`사흘 이야기 ${arc}: 셋째 날 열림이 이상해요`);
    const all = [play(d3.id, '2026-05-03'), ...two];
    if (!arcState(arc, all, '2026-05-03').finished || arcRows(all, '2026-05-03').some((r) => r.arc === arc)) fail.push(`사흘 이야기 ${arc}: 다 끝내도 홈에 남아요`);
    if (arcBusyIds(all, '2026-05-10').includes(d1.id)) fail.push(`사흘 이야기 ${arc}: 다 끝냈는데 다시 만나기에서 빠져요`);
    // 첫날 기록이 잘려도 둘째 날 기록이 있으면 끝낸 걸로
    if (arcState(arc, [play(d2.id, '2026-05-02')], '2026-05-03').next?.id !== d3.id) fail.push(`사흘 이야기 ${arc}: 잘린 기록에서 이상해요`);
    // 다시 만나기 1·3·7일이 다음 날 만남과 겹치지 않아요
    if (dueMeets([play(d1.id, '2026-05-01')], '2026-05-02').some((m) => m.talk.id === d1.id)) fail.push(`사흘 이야기 ${arc}: 다음 날 다시 만나기에도 나와요`);
    // 다음 대화 · 장소 한 판에 뒷날이 먼저 나오지 않아요
    if (talks.slice(1).some((t) => nextTalk(d1.level, []).id === t.id)) fail.push(`사흘 이야기 ${arc}: 다음 대화로 뒷날이 나와요`);
  }
  for (const b of ['stay', 'food']) for (let n = 0; n < 4; n++) {
    if (placeRound(b, '2026-05-01', n).some((q) => tb(q.talk)?.day > 1)) fail.push(`장소 한 판 ${b}: 안 끝낸 사흘 이야기 뒷날이 나와요`);
  }
}

{
  // 내 귀에 맞춘 말 빠르기 (concept 11-135)
  const { nextEar, earRate, earBar, earState, EAR_MIN, EAR_MAX } = await import('../src/lib/earSpeed.js');
  let e = { f: 1, hist: [] };
  const up = nextEar(e, 0);
  if (up.change !== 'up' || !(up.f > 1)) fail.push('내 귀 빠르기: 안 튕겼는데 안 빨라져요');
  let top = { f: EAR_MAX, hist: [] };
  if (nextEar(top, 0).f > EAR_MAX || nextEar(top, 0).change) fail.push('내 귀 빠르기: 가장 빠를 때 더 빨라져요');
  const one = nextEar(e, 4);
  if (one.change) fail.push('내 귀 빠르기: 한 판만 어려워도 느려져요');
  const two = nextEar(one, 3);
  if (two.change !== 'down' || !(two.f < 1) || two.hist.length) fail.push('내 귀 빠르기: 두 판 연달아 어려운데 안 느려지거나 기록이 남아요');
  let low = { f: EAR_MIN, hist: [5] };
  if (nextEar(low, 5).f < EAR_MIN) fail.push('내 귀 빠르기: 가장 느릴 때 더 느려져요');
  if (nextEar(e, 1).change || nextEar(e, 1).f !== 1) fail.push('내 귀 빠르기: 한 번 튕긴 판에서 바뀌어요');
  if (earState(null).f !== 1 || earState({ f: 'x' }).f !== 1 || earState({ f: 9 }).f !== EAR_MAX) fail.push('내 귀 빠르기: 이상한 값을 못 거르네요');
  if (earRate(1.2, { f: 2 }) > 1.2 * EAR_MAX + 1e-9 || earRate(1.05, up, false) !== 1.05) fail.push('내 귀 빠르기: 말 빠르기 계산이 이상해요');
  if (earBar({ f: EAR_MIN }) !== 0 || earBar({ f: EAR_MAX }) !== 100) fail.push('내 귀 빠르기: 막대 끝이 안 맞아요');
  for (let i = 0, x = e; i < 30; i++) { x = nextEar(x, 0); if (Math.round(x.f * 100) % 5) fail.push('내 귀 빠르기: 0.05 단위가 아니에요'); e = x; }
}

const { placeBoards } = await import('./gen-places.mjs');
const { readFileSync: rf } = await import('node:fs');
const saved = JSON.parse(rf(new URL('../src/lib/place-boards.json', import.meta.url), 'utf8'));
if (JSON.stringify(saved) !== JSON.stringify(placeBoards())) fail.push('src/lib/place-boards.json이 대사와 달라요 → node scripts/gen-places.mjs');
if (placeBoards().boards.reduce((a, b) => a + b[2], 0) !== placeBoards().total) fail.push('소개 화면 장소 묶음: 묶음마다 곳 수를 더하면 전체와 달라요 (한 장소가 두 묶음에?)');

{
  const { talkById, trimOk } = await import('../src/content/build.js');
  const st = talkById('ramenfufu').steps.find((x) => x.type === 'me' && x.options.some((o) => o.react2));
  for (let i = 0; i < 20; i++) if (!trimOk(st, 2).choose.some((c) => c.kind === 'ok' && st.options[c.option].react2)) { fail.push('trimOk: 두 사람이 맞받는 대답이 보기에서 빠져요'); break; }
}
{
  // 여행지 두 곳 이상 (concept 11-141)
  const { tripState, tripLegs, legOn, tripMust, dialectAreas, routeName } = await import('../src/lib/trip.js');
  const { dialectList } = await import('../src/content/dialect.js');
  const trip = { date: '2027-03-10', area: 'osaka', legs: [{ area: 'osaka', days: 3 }, { area: 'kansai', days: 2 }] };
  const L = tripLegs(trip);
  if (!L || L[1].from !== 3 || legOn(L, 1).area !== 'osaka' || legOn(L, 4).area !== 'kansai' || legOn(L, 9).area !== 'kansai' || legOn(L, 0).area !== 'osaka') fail.push('tripLegs/legOn: 날짜별 도시가 이상해요');
  if (tripLegs({ ...trip, legs: [{ area: 'osaka', days: 3 }] }) || tripLegs({ ...trip, legs: [{ area: 'osaka', days: 3 }, { area: 'xx', days: 2 }] })) fail.push('tripLegs: 한 곳이면 null');
  const before = tripState(trip, '2027-03-01');
  const d4 = tripState(trip, '2027-03-13');
  if (before.area !== 'osaka' || before.areas.join() !== 'osaka,kansai' || d4.area !== 'kansai' || !d4.during) fail.push('tripState: 오늘 있는 곳이 이상해요');
  if (!tripState(trip, '2027-03-20') || tripState(trip, '2027-03-22')) fail.push('tripState: 여러 곳이면 다 돈 날부터 7일까지');
  const must = tripMust(before, 2, []);
  if (must.length !== 6 || must.filter((m) => m.area).map((m) => m.area).join() !== 'osaka,kansai' || new Set(must.map((m) => m.talk.id)).size !== 6) fail.push('tripMust: 도시마다 지역 칸이 하나씩, 6곳 ' + must.map((m) => m.name).join('/'));
  if (routeName(before) !== '오사카 → 교토 · 나라') fail.push('routeName: ' + routeName(before));
  const hk = { date: '2027-01-10', area: 'hokkaido', legs: [{ area: 'hokkaido', days: 2 }, { area: 'tokyo', days: 2 }] };
  if (!dialectList({}, dialectAreas(tripState(hk, '2027-01-01'))).includes('hokkaido') || !dialectList({}, dialectAreas(tripState(hk, '2027-01-11'))).includes('hokkaido') || dialectList({}, dialectAreas(tripState(hk, '2027-01-12'))).includes('hokkaido')) fail.push('dialectAreas: 셋째 날부터 홋카이도 말이 꺼져야 해요');
}
{
  // 탑 지키기 (concept 11-147): 두 휴대폰에서 따로 바뀐 것 합치기
  const K = await import('../src/lib/keep.js');
  const D = K.pickKeep({ level: 1, seenIntro: false, seenTour: false, seenGame: false, introDay: '', levelCheckOffer: true, seenHelp: {}, trip: null, ear: { f: 1, hist: [] }, today10: null, dayTrip: null, ride: null, dayDone: {}, lastDrill: {}, levelChecks: [], tripMemos: [], heard: [], whenEar: null, endEar: null, voices: {}, thenNow: [], comeback: null, night: null, settings: { speed: 'normal', theme: 'auto', kana: true, voice: '' } });
  const mk = (x) => ({ ...D, ...x, settings: { ...D.settings, ...(x.settings || {}) } });
  const picked = K.pickKeep({ visitorId: 'v', token: 't', user: { id: 1 }, myName: { name: '김지훈' }, duoName: '민지', offline: 1, looks: ['x'], trip: { date: '2027-01-01' }, settings: { voice: 'a', push: { on: true }, theme: 'dark' } });
  if (Object.keys(picked).sort().join() !== 'settings,trip' || Object.keys(picked.settings).join() !== 'theme') fail.push('keep: 휴대폰에만 있어야 할 것이 섞였어요 ' + JSON.stringify(picked));
  if (K.worthKeeping(D, D) || K.worthKeeping(mk({ seenIntro: true, seenTour: true }), D) || !K.worthKeeping(mk({ trip: { date: '2027-01-01' } }), D)) fail.push('keep: 소개만 본 사람은 저장하지 않고, 여행 날짜를 넣으면 저장해야 해요');
  const H = (ko, day, rv) => ({ ko, day, ...(rv ? { rv } : {}) });
  // 처음 맞추기: 빈 휴대폰은 서버 것 그대로
  const srv = mk({ seenIntro: true, trip: { date: '2027-01-01', area: 'osaka' }, heard: [H('비-루', '2026-12-20', 'ok')], settings: { theme: 'dark' }, whenEar: { a: 1 }, endEar: { ne: [1, 4] } });
  if (!K.same(K.mergeKeep(null, D, srv, D), srv)) fail.push('keep: 빈 휴대폰이 서버 것과 달라요');
  if (!K.same(K.mergeKeep(null, srv, null, D), srv)) fail.push('keep: 서버에 없으면 휴대폰 것 그대로여야 해요');
  // 한쪽만 바뀌었으면 바뀐 쪽 (지운 것도)
  const a = K.mergeKeep(srv, mk({ ...srv, trip: null, settings: { theme: 'dark' } }), mk({ ...srv, settings: { theme: 'light' } }), D);
  if (a.trip !== null || a.settings.theme !== 'light') fail.push('keep: 한쪽에서 지운 여행 · 저쪽에서 바꾼 화면이 안 남아요');
  // 들은 말: 한쪽에서 지우고 저쪽에서 더함
  const b = K.mergeKeep(srv, mk({ ...srv, heard: [] }), mk({ ...srv, heard: [H('미즈', '2026-12-22'), H('비-루', '2026-12-20', 'ok')] }), D);
  if (b.heard.map((x) => x.ko).join() !== '미즈') fail.push('keep: 지운 들은 말이 돌아왔거나 더한 말이 없어요 ' + JSON.stringify(b.heard));
  // 둘 다 바뀜: 연습 기록은 나중 날, 말끝 귀는 더한 만큼, 하루 여행은 한 자리씩 합침
  const day = (done) => ({ area: 'osaka', ids: ['a', 'b', 'c', 'd'], done, day: '2026-12-22' });
  const base = mk({ endEar: { ne: [1, 4] }, dayTrip: day([0]) });
  const c = K.mergeKeep(base, mk({ endEar: { ne: [2, 6] }, dayTrip: day([0, 1]), lastDrill: { num: { ok: 9, day: '2026-12-22' } } }), mk({ endEar: { ne: [1, 7], yo: [0, 2] }, dayTrip: day([0, 3]), lastDrill: { num: { ok: 5, day: '2026-12-21' }, road: { ok: 7, day: '2026-12-20' } } }), D);
  if (c.endEar.ne.join() !== '2,9' || c.endEar.yo.join() !== '0,2') fail.push('keep: 말끝 귀 더하기가 이상해요 ' + JSON.stringify(c.endEar));
  if (c.dayTrip.done.join() !== '0,1,3') fail.push('keep: 하루 여행 자리가 안 합쳐져요');
  if (c.lastDrill.num.ok !== 9 || c.lastDrill.road?.ok !== 7) fail.push('keep: 연습 기록은 나중에 한 것이 남아야 해요');
  // 같은 것을 여러 번 합쳐도 그대로 · 모르는 칸은 지우지 않음 · 로그인한 사람의 레벨은 계정 것
  if (!K.same(K.mergeKeep(srv, c, c, D), c) || !K.same(K.mergeKeep(null, c, c, D), c)) fail.push('keep: 같은 것을 합치면 그대로여야 해요');
  if (K.mergeKeep(null, D, { ...srv, later: 5 }, D).later !== 5) fail.push('keep: 더 새 판이 만든 칸이 지워져요');
  if ('level' in K.keepPatch({ ...D, level: 3 }, { ...D, level: 1 }, { member: true }) || K.keepPatch({ ...D, level: 3 }, { ...D, level: 1 }).level !== 1) fail.push('keep: 레벨 규칙이 이상해요');
  // 로그아웃하면 내 것은 비고 화면 설정은 남아요
  const e = K.emptyMine({ ...srv, settings: { ...srv.settings, intro: { a: 1 }, voice: 'v' } }, D);
  if (e.trip || e.heard.length || e.settings.intro || e.settings.theme !== 'dark' || e.settings.voice !== 'v') fail.push('keep: 로그아웃 비우기가 이상해요 ' + JSON.stringify(e));
  const vs = K.mergeKeep(mk({ voices: { a: { day: '2026-12-01', r: 0 } } }), mk({ voices: { a: { day: '2026-12-01', r: 0 }, b: { day: '2026-12-03', r: 1 } } }), mk({ voices: { a: { day: '2026-12-01', r: 0 }, c: { day: '2026-12-04', r: 0 } } }), D).voices;
  if (Object.keys(vs).sort().join() !== 'a,b,c') fail.push('keep: 들은 음성이 안 합쳐져요 ' + JSON.stringify(vs));
  // 고칠 수 있는 칸은 모두 규칙이 있어야 해요 (KEEP_FIELDS에 더하고 규칙을 빼먹지 않게)
  for (const k of K.KEEP_FIELDS) if (!(k in c)) fail.push('keep: 규칙이 없는 칸 ' + k);
  if (K.codeText('4826159') !== '482 615' || K.codeText('482') !== '482' || K.codeDigits(' 482 615') !== '482615') fail.push('keep: 번호 띄어 쓰기');
  const now = new Date(2026, 11, 23, 21, 0);
  if (K.savedText(new Date(2026, 11, 23, 20, 12), now) !== '오늘 오후 8시 12분' || K.savedText(new Date(2026, 11, 22, 0, 5), now) !== '어제 오전 12시 5분' || K.savedText(new Date(2026, 11, 3, 1, 1), now) !== '12월 3일') fail.push('keep: 마지막 저장 글자');
}
// ---- 만난 사람이 보낸 음성 메시지 (concept 11-148) ----
{
  const { VOICEMAILS, SHORT } = await import('../src/content/voicemail.js');
  const V = await import('../src/lib/voicemail.js');
  const { talkById } = await import('../src/content/build.js');
  if (VOICEMAILS.length !== 30 || new Set(VOICEMAILS.map((m) => m.id)).size !== 30) fail.push('음성 메시지: 30개가 아니거나 번호가 겹쳐요');
  const HAN = /^[가-힣 ,.!?~-]+$/;
  const all = [];
  for (const m of VOICEMAILS) {
    const at = '음성 ' + m.id;
    const talk = talkById(m.talk);
    if (!talk) { fail.push(`${at}: 대화 ${m.talk}이 없어요`); continue; }
    if (talk.arc && talk.day !== 3) fail.push(`${at}: 사흘 이야기는 셋째 날을 끝낸 다음에 와야 해요`);
    if (m.lines.length !== 3 || m.keys.length !== 2 || m.ok.length !== 2 || m.no.length < 4) fail.push(`${at}: 마디 셋 · 단어 둘 · 대답 둘 · 안 어울리는 말 넷이 있어야 해요`);
    if (V.voiceSecs(m) > 15) fail.push(`${at}: ${V.voiceSecs(m)}초예요 (15초까지)`);
    for (const l of [...m.lines, m.react, ...m.ok.filter(Array.isArray)]) { all.push(l); if (l.length !== 3 || !HAN.test(l[1]) || !/[ぁ-んァ-ヶ一-龠]/.test(l[0]) || !l[2]) fail.push(`${at}: 말이 이상해요 ${l.join(' | ')}`); }
    for (const k of [...m.ok.filter((x) => !Array.isArray(x)), ...m.no]) if (!SHORT[k]) fail.push(`${at}: 모르는 짧은 대답 ${k}`);
    if (m.no.some((k) => m.ok.includes(k))) fail.push(`${at}: 어울리는 대답이 틀린 보기에도 있어요`);
    for (const w of V.voiceWords(m)) if (!/^vce:[ぁ-んー]{1,16}$/.test(w.key) || !w.ko || !w.mean) fail.push(`${at}: 복습 단어가 이상해요 ${w.key}`);
    const q = V.voiceQuestion(m);
    if (q.about.options.length !== 5 || new Set(q.about.options).size !== 5 || q.about.options.filter((o) => o === m.about).length !== 1) fail.push(`${at}: 무슨 얘기 보기가 이상해요 ${q.about.options.join(' / ')}`);
    const rs = q.reply.options;
    const want = talk.level <= 2 ? 2 : 1;
    if (rs.length !== 5 || new Set(rs.map((r) => r.ko)).size !== 5 || rs.filter((r) => r.ok).length !== want) fail.push(`${at}: 대답 보기가 이상해요 ${rs.map((r) => r.ko).join(' / ')}`);
    if (JSON.stringify(q) !== JSON.stringify(V.voiceQuestion(m))) fail.push(`${at}: 다시 열면 보기가 달라져요`);
  }
  // 같은 일본어는 늘 같은 한글 발음
  const ko = new Map();
  for (const [ja, k] of [...all, ...Object.values(SHORT).flat()]) { if (ko.has(ja) && ko.get(ja) !== k) fail.push(`음성: "${ja}" 발음이 두 가지예요 (${ko.get(ja)} · ${k})`); ko.set(ja, k); }
  // 언제 오는지: 끝낸 다음 날부터, 이틀에 하나, 안 들어도 그대로, 계절 것은 그 달에만
  const T = '2026-12-10';
  const pl = (talkId, day) => ({ talkId, day });
  if (V.nextVoice([pl('cafe', T)], {}, T)) fail.push('음성: 끝낸 날 바로 와요');
  if (V.nextVoice([pl('taxi', '2026-12-01')], {}, T)) fail.push('음성: 메시지가 없는 사람인데 와요');
  const P = [pl('cafe', '2026-12-08'), pl('archaru3', '2026-12-05'), pl('archaru3', '2026-12-09')];
  if (V.nextVoice(P, {}, T)?.id !== 'chihiro1' || V.nextVoice(P, {}, '2027-01-30')?.id !== 'chihiro1') fail.push('음성: 먼저 만난 사람 것이 와서 그대로 있어야 해요');
  const h1 = { chihiro1: { day: T, r: 0 } };
  if (V.nextVoice(P, h1, T) || V.nextVoice(P, h1, '2026-12-11')) fail.push('음성: 이틀이 안 됐는데 또 와요');
  if (V.nextVoice(P, h1, '2026-12-12')?.id !== 'hana') fail.push('음성: 이틀 뒤에는 다른 사람 것이 먼저 와야 해요');
  if (V.nextVoice(P, { ...h1, hana: { day: '2026-12-12', r: 1 } }, '2026-12-14')?.id !== 'chihiro2') fail.push('음성: 그다음은 치히로 두 번째 것이에요');
  const K = [pl('kidinn', '2026-07-01')];
  if (V.nextVoice(K, {}, '2026-07-10') || V.nextVoice(K, {}, '2026-12-10')?.id !== 'magoko') fail.push('음성: 눈 얘기는 겨울에만 와야 해요');
  // 다 만난 사람이면 30개를 겹치지 않고 다 들어요
  const every = [...new Set(VOICEMAILS.map((m) => m.talk))].map((t) => pl(t, '2026-11-01'));
  const got = {};
  const d = new Date('2026-12-01T00:00:00');
  for (let n = 0; n < 40; n++) { const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; const m = V.nextVoice(every, got, day); if (m) got[m.id] = { day, r: 0 }; d.setDate(d.getDate() + 2); }
  if (Object.keys(got).length !== 30) fail.push(`음성: 다 만났는데 ${Object.keys(got).length}개만 와요`);
  const w = V.voicesWith(['archaru1', 'archaru2', 'archaru3'], { chihiro1: { day: '2026-12-10', r: 1 }, chihiro2: { day: '2026-12-14', r: 0 }, hana: { day: '2026-12-12', r: 0 } });
  if (w.map((x) => x.m.id).join() !== 'chihiro2,chihiro1' || w[1].reply.ko !== '쯔기와, 잇쇼니 이꼬-!') fail.push('음성: 주고받은 음성 목록이 이상해요');
}
{
  // 얘깃거리로 대화 찾기 · 미안할 때 · 신칸센 긴 대화 (concept 11-149)
  const T = await import('../src/lib/topics.js');
  const R = await import('../src/lib/ride.js');
  const K = await import('../src/lib/keep.js');
  const { metPeople } = await import('../src/lib/people.js');
  const { nextTalk, dueMeets } = await import('../src/lib/progress.js');
  const { artCells, artSize } = await import('../src/content/art.js');
  const wordsOf = (t) => new Set(t.steps.flatMap((s) => (s.type === 'them' ? [...s.keys, ...s.alts.flatMap((a) => a.keys)] : s.options.flatMap((o) => o.words))).map((w) => w.ko + '/' + w.mean));
  if (T.TOPICS.length !== 8 || new Set(T.TOPICS.map((t) => t.key)).size !== 8) fail.push('얘깃거리: 여덟 묶음이어야 해요');
  for (const t of T.TOPICS) {
    const talks = t.ids.map((id) => GAME_TALKS.find((x) => x.id === id));
    if (new Set(t.ids).size !== t.ids.length || talks.length < 8) fail.push(`얘깃거리 ${t.key}: 대화가 모자라거나 겹쳐요`);
    if (talks.some((x) => !x || x.day > 1 || x.meet || x.ride)) { fail.push(`얘깃거리 ${t.key}: 없는 대화나 차례가 있는 대화가 있어요`); continue; }
    if (!talks.some((x) => x.level <= 2)) fail.push(`얘깃거리 ${t.key}: 쉬운 대화가 없어요`);
    for (const [ko, mean] of t.words) if (talks.filter((x) => wordsOf(x).has(ko + '/' + mean)).length < 2) fail.push(`얘깃거리 ${t.key}: "${ko}(${mean})"가 두 대화도 안 나와요`);
    if (T.topicWords(t).some((w) => !w.say)) fail.push(`얘깃거리 ${t.key}: 들어 볼 일본어가 없는 단어가 있어요`);
    const list = T.topicTalks(t, 2, [{ talkId: t.ids[0] }]);
    if (list.length !== t.ids.length || list[list.length - 1].talk.id !== t.ids[0]) fail.push(`얘깃거리 ${t.key}: 해 본 대화가 맨 뒤가 아니에요`);
    for (const id of t.ids) { const m = T.topicMore(id, 2, []); if (!m || m.talks.length !== 2 || m.talks.some((x) => x.id === id || !m.topic.ids.includes(x.id))) fail.push(`얘깃거리 하나 더 ${id}: 두 개가 아니거나 다른 얘기예요`); }
  }
  if (T.topicMore('longride1', 1, []) || T.topicMore('phinu', 1, []).topic.key !== 'animal') fail.push('얘깃거리 하나 더: 얘깃거리를 잘못 골라요');
  const tc = T.topicCounts([{ talkId: 'inu' }, { talkId: 'nara' }, { talkId: 'nara' }, { talkId: 'ramen' }]);
  if (tc[0].topic.key !== 'animal' || tc[0].n !== 2 || tc[tc.length - 1].n) fail.push('내가 해 본 얘기: 사람 수가 이상해요');

  // 미안할 때: 다섯 개, 어디든 사과하는 말이 있고 반말은 푸딩 하나만
  const sorry = GAME_TALKS.filter((t) => t.sorry);
  if (sorry.length !== 5) fail.push('미안할 때 대화는 다섯이에요');
  for (const t of sorry) if (!t.steps.slice(0, 4).some((s) => s.type === 'me' && s.options.some((o) => /스미마셍|고멘/.test(o.natural.ko)))) fail.push(`미안할 때 ${t.id}: 처음에 사과하는 말이 없어요`);

  // 신칸센: 세 구간이 한 사람, 앞에서 한 대답이 뒤에서 다시 나와요
  if (R.RIDE.length !== 3 || R.RIDE.some((t, i) => t.ride !== i + 1 || t.id !== 'longride' + (i + 1) || t.partner !== R.RIDE[0].partner || t.level !== R.RIDE[0].level)) fail.push('신칸센: 세 구간이 이상해요 (id는 App.jsx도 써요)');
  const forks = R.FORKS.map((f) => f.map(([k]) => k));
  const go1 = R.RIDE[0].steps.filter((s) => s.type === 'me' && s.options.some((o) => o.go));
  if (go1.length !== 3 || go1.some((s, i) => !s.mine || s.options.map((o) => o.go).join() !== forks[i].join())) fail.push('신칸센: 첫 구간 갈림길 셋은 늘 내가 골라야 해요');
  const usedForks = new Set();
  for (const t of R.RIDE.slice(1)) {
    for (const f of t.mem || []) {
      if (!forks.some((x) => x.join() === f.join())) fail.push(`신칸센 ${t.id}: 모르는 갈림길 ${f}`);
      usedForks.add(f.join());
      for (const k of f) if (!t.steps.some((s) => s.when === k && s.type === 'them') || !t.steps.some((s) => s.when === k && s.type === 'me')) fail.push(`신칸센 ${t.id}: "${k}"일 때의 말이 없어요`);
    }
    // 여덟 가지 대답 어느 쪽이든 칸 수에 넘치지 않고, 끝나면 남는 칸은 많아야 하나
    for (let n = 0; n < 8; n++) {
      const tags = forks.map((f, i) => f[(n >> i) & 1]);
      const bricks = [...t.steps.map((s) => (!s.when || tags.includes(s.when) ? { tone: 'mint' } : { tone: 'mint', gone: true, path: true })), { tone: 'yellow' }];
      const a = artCells(t, bricks, tags).cells;
      const b = artCells(t, bricks).cells;
      if (a.length !== artSize(t) || a.filter((c) => c === 'auto').length || a.join() !== b.join()) fail.push(`신칸센 ${t.id}: 작품 칸이 안 맞아요 (${tags})`);
      if (talkLog(t, bricks).rows.filter((r) => !r.react).length !== t.steps.filter((s) => !s.when || tags.includes(s.when)).length) fail.push(`신칸센 ${t.id}: 다시 보기 줄이 안 맞아요 (${tags})`);
    }
  }
  if (usedForks.size !== 3) fail.push('신칸센: 처음에 한 대답 셋이 모두 뒤에서 다시 나와야 해요');
  // 진행: 앞 구간을 끝내야 열리고, 그날 바로 이어 탈 수 있고, 다시 타면 처음부터
  let r = null;
  if (R.nextLeg(r) !== 1 || R.legOpen(r, 2) || !R.legOpen(r, 1) || R.rideStarted(r)) fail.push('신칸센: 처음은 도쿄역이에요');
  r = R.finishLeg(r, 1, ['seoul', 'mild', 'again'], '2026-12-23');
  if (R.nextLeg(r) !== 2 || !R.legOpen(r, 2) || R.legOpen(r, 3) || R.rideMem(r).join() !== 'seoul,mild,again') fail.push('신칸센: 첫 구간 뒤가 이상해요');
  const re = R.finishLeg(r, 1, ['busan', 'spicy', 'first'], '2026-12-23');
  if (R.rideMem(re).join() !== 'busan,spicy,first') fail.push('신칸센: 첫 구간을 다시 하면 새 대답을 기억해야 해요');
  r = R.finishLeg(R.finishLeg(r, 2, R.rideMem(r), '2026-12-24'), 3, R.rideMem(r), '2026-12-25');
  if (!R.rideFull(r) || r.trips !== 1 || R.rideFacts(r).join() !== '서울에서 왔어요,매운 건 잘 못 먹어요,교토는 두 번째예요') fail.push('신칸센: 도착이 이상해요 ' + JSON.stringify(r));
  if (R.finishLeg(r, 2, [], '2026-12-26').trips !== 1) fail.push('신칸센: 끝낸 구간을 다시 해도 한 번 탄 거예요');
  const ag = R.rideAgain(r, '2026-12-26');
  if (R.nextLeg(ag) !== 1 || ag.trips !== 1 || ag.mem.length) fail.push('신칸센: 다시 타기가 이상해요');
  if (R.nextLeg({ done: 'x' }) !== 1 || R.rideMem({ done: [1], mem: ['zzz'] }).join() !== 'busan,spicy,first') fail.push('신칸센: 깨진 기록을 못 견뎌요');
  // 다른 곳에서 저절로 권하지 않고, 만난 사람은 한 줄, 1 · 3 · 7일 다시 만나기에는 안 나와요
  for (let lv = 1; lv <= 5; lv++) { const plays = []; for (let n = 0; n < 60; n++) { const t = nextTalk(lv, plays); if (t.ride) { fail.push('신칸센: 다음 대화로 나와요'); break; } plays.unshift({ talkId: t.id, level: lv, crooked: false, day: '2026-12-01' }); } }
  const rp = R.RIDE.map((t) => ({ talkId: t.id, level: 2, crooked: false, day: '2026-12-01' }));
  if (dueMeets(rp, '2026-12-23').length) fail.push('신칸센: 다시 만나기에 나와요 (서버 PushService와도 같아야 해요)');
  const pp = metPeople(rp, '2026-12-23');
  if (pp.length !== 1 || pp[0].talks.map((t) => t.ride).join() !== '1,2,3' || pp[0].due) fail.push('신칸센: 만난 사람이 한 줄이어야 해요');
  // 두 휴대폰에서 따로 탔으면 끝낸 구간을 합치고, 더 많이 탄 쪽이 이겨요
  const D = { ride: null };
  const mg = (m, t, b = null) => K.mergeKeep(b, { ride: m }, { ride: t }, D).ride;
  const l1 = R.finishLeg(null, 1, ['seoul', 'mild', 'again'], '2026-12-23');
  const l2 = R.finishLeg(l1, 2, [], '2026-12-24');
  if (mg(null, l1)?.done.join() !== '1' || mg(l2, null)?.done.join() !== '1,2') fail.push('keep: 한쪽만 탄 신칸센이 안 남아요');
  const both = mg({ done: [1], mem: ['busan'], day: '2026-12-25', trips: 0 }, l2);
  if (both.done.join() !== '1,2' || both.mem.join() !== 'busan') fail.push('keep: 신칸센 구간이 안 합쳐져요 ' + JSON.stringify(both));
  if (mg(ag, l2).trips !== 1) fail.push('keep: 더 많이 탄 쪽이 남아야 해요');
}
// ---------- 시안 39 (concept 11-150) ----------
{
  // A 내가 궁금한 걸 물어보는 대화
  const asks = GAME_TALKS.filter((t) => t.asks);
  if (asks.length !== 5) fail.push(`물어보는 대화가 ${asks.length}개예요 (다섯)`);
  const norm = (x) => x.replace(/[^가-힣0-9]/g, '');
  for (const t of asks) {
    if (t.asks.length !== 4 || t.steps.length !== 8) fail.push(`${t.id}: 궁금한 것 넷 · 차례 여덟이어야 해요`);
    if (new Set(t.asks.map((a) => a.fact)).size !== 4) fail.push(`${t.id}: 알아낸 것이 겹쳐요`);
    t.asks.forEach((a, k) => {
      const q = t.steps[2 * k]; const r = t.steps[2 * k + 1];
      if (q?.type !== 'me' || !q.opener || r?.type !== 'them') { fail.push(`${t.id}:${k} 질문 → 대답 짝이 아니에요`); return; }
      if (!a.name || !a.hint || !/[요죠]$/.test(a.fact)) fail.push(`${t.id}:${k} 카드 글이 이상해요 (${a.fact})`);
      if (norm(a.fact).includes(norm(q.options[0].natural.mean || '?'))) fail.push(`${t.id}:${k} 알아낸 것이 질문 그대로예요`);
      // 질문 보기: 맞는 질문 하나 + 이 대화의 다른 질문 셋 + 안 맞는 말 하나
      const others = t.asks.map((_, j) => t.steps[2 * j].options[0].natural.ko);
      const kos = q.choose.map((o) => o.ko);
      if (q.choose.length !== 5 || new Set(kos).size !== 5 || !others.every((x) => kos.includes(x))) fail.push(`${t.id}:${k} 질문 보기가 이상해요 (${kos.join(' / ')})`);
      if (r.meanings.length !== 5 || new Set(r.meanings).size !== 5 || !r.meanings.includes(r.line.mean)) fail.push(`${t.id}:${k} 뜻 보기가 이상해요 (${r.meanings.join(' / ')})`);
    });
    const ls = (await import('../src/lib/listen.js')).listenLines?.(t);
    if (ls && (ls.length !== 4 || ls.some((l) => !l.lead || l.me))) fail.push(`${t.id}: 소리로 듣기는 내 질문 → 대답 넷이어야 해요`);
  }
  // B 못 들은 데만 되묻기
  const A = await import('../src/lib/askback.js');
  if (A.ABK_LINES.length !== 42 || A.ABK_KINDS.some((k) => A.ABK_LINES.filter((l) => l.kind === k).length !== 7)) fail.push('되묻기: 되묻는 말마다 일곱 줄이어야 해요');
  const kanaKo = new Map();
  for (const l of A.ABK_LINES) {
    if (!talkById(l.talk)) fail.push(`되묻기 ${l.id}: 없는 대화 ${l.talk}`);
    if (!A.ABK_NOISE[l.noise]) fail.push(`되묻기 ${l.id}: 없는 소리 ${l.noise}`);
    if (!/^[ぁ-んァ-ヶー]{1,16}$/.test(l.hid.kana)) fail.push(`되묻기 ${l.id}: 복습 이름(${l.hid.kana})이 서버 규칙과 안 맞아요`);
    if (l.ko.join('').includes(l.hid.ko) || l.ja.join('').includes(l.hid.ja)) fail.push(`되묻기 ${l.id}: 묻힌 말이 앞뒤에 보여요`);
    if (!l.mean.replace(/\s/g, '').includes(l.hid.mean.replace(/\s/g, ''))) fail.push(`되묻기 ${l.id}: 뜻에 묻힌 말(${l.hid.mean})이 없어요 (${l.mean})`);
    if (/뭐|무엇/.test(l.mean)) fail.push(`되묻기 ${l.id}: "난데스까?"로도 물을 수 있어요`);
    if (kanaKo.has(l.hid.kana) && kanaKo.get(l.hid.kana) !== l.hid.ko) fail.push(`되묻기: ${l.hid.kana} 발음이 두 가지`);
    kanaKo.set(l.hid.kana, l.hid.ko);
  }
  const rest = new Set();
  for (let d = 0; d < 60; d++) {
    const qs = A.abkRound('d' + d, d % 3);
    const by = {}; qs.forEach((q) => { by[q.kind] = (by[q.kind] || 0) + 1; });
    if (qs.length !== 10 || Object.values(by).some((n) => n !== 2) || new Set(qs.map((q) => q.id)).size !== 10) { fail.push('되묻기: 한 판이 다섯 가지 둘씩이 아니에요'); break; }
    if (qs.some((q, i) => i && q.kind === qs[i - 1].kind)) { fail.push('되묻기: 같은 되묻는 말이 이어서 나와요'); break; }
    if (qs.some((q) => q.options.length !== 5 || new Set(q.options).size !== 5 || !q.options.includes(q.answer) || (q.options.includes('time') && q.options.includes('when')))) { fail.push('되묻기: 보기가 다섯이 아니거나 몇 시 · 언제가 같이 있어요'); break; }
    rest.add(A.ABK_KINDS.find((k) => !by[k]));
    const sc = A.abkScore(qs, qs.map((q) => (q.kind === qs[0].kind ? 'miss' : 'ok')));
    if (sc.length !== 5 || sc[4].kind !== qs[0].kind || sc[4].ok !== 0) { fail.push('되묻기: 끝 표가 이상해요'); break; }
    const ag = A.abkAgain(qs.slice(0, 2), d); if (ag.length !== 2 || !ag.every((q) => qs.slice(0, 2).some((x) => x.id === q.id))) { fail.push('되묻기: 놓친 말만 한 판이 이상해요'); break; }
  }
  if (rest.size !== 6) fail.push('되묻기: 여섯 가지가 돌아가며 쉬어야 해요');
  // 시안 40 (concept 11-151) A 말이 엇갈렸을 때: 상대가 잘못 알고 있는 것 → 바로잡기 셋씩
  const mix = GAME_TALKS.filter((t) => t.mixup);
  if (mix.length !== 5) fail.push(`말이 엇갈렸을 때 대화가 ${mix.length}개예요`);
  for (const t of mix) {
    const at = t.steps.filter((s) => s.mis);
    if (at.length !== 3 || t.steps.filter((s) => s.fixup).length !== 3) fail.push(`${t.id}: 엇갈리는 곳은 셋이에요`);
    for (const s of at) {
      const f = t.steps[s.idx + 1];
      if (s.mis.opts.length !== 5 || new Set(s.mis.opts).size !== 5 || !s.mis.opts.includes(s.mis.a)) fail.push(`${t.id}:${s.idx} 어떻게 아는지 보기가 이상해요`);
      if (!f?.fixup || typeof f.fixup !== 'string' || !f.mine) { fail.push(`${t.id}:${s.idx} 다음이 바로잡기가 아니에요`); continue; }
      const oks = f.choose.filter((c) => c.kind === 'ok');
      if (f.choose.length !== 5 || oks.length !== 2 || new Set(f.choose.map((c) => c.ko)).size !== 5) fail.push(`${t.id}:${f.idx} 바로잡기 보기가 이상해요`);
      if (!oks.every((c) => /^이이에|쟈 나꾸떼/.test(c.ko)) || f.choose.some((c) => c.kind !== 'ok' && /^이이에/.test(c.ko))) fail.push(`${t.id}:${f.idx} 바로잡는 말은 "이이에"나 "쟈 나꾸떼"예요`);
      if (norm(f.fixup).includes(norm(s.mis.a))) fail.push(`${t.id}:${f.idx} "진짜는" 줄이 잘못 안 것과 같아요`);
    }
  }
  // B 세는 말 귀
  const C = await import('../src/lib/count.js');
  if (C.COUNT_LINES.length !== 40) fail.push('세는 말: 마흔 줄이어야 해요');
  for (const f of C.COUNT_FAMS) {
    const ns = C.COUNT_LINES.filter((l) => l[0] === f.id).map((l) => l[1]).join('');
    if (ns !== '11223345' || f.words.length !== 5) fail.push(`세는 말 ${f.id}: 줄 차례가 달라요 (${ns})`);
    if (!f.words.every((w) => /^[ぁ-んー]{1,16}$/.test(w[0]))) fail.push(`세는 말 ${f.id}: 복습 이름이 서버 규칙과 안 맞아요`);
  }
  for (const l of C.COUNT_LINES) {
    if (!talkById(l[2])) fail.push(`세는 말: 없는 대화 ${l[2]}`);
    if (l[4].split('{}').length !== 2) fail.push(`세는 말: 자리표가 하나가 아니에요 (${l[4]})`);
    if (!l[3].includes('一二三四五'[l[1] - 1])) fail.push(`세는 말: 일본어 숫자가 달라요 (${l[3]})`);
  }
  for (let d = 0; d < 40; d++) {
    const seen = new Set();
    for (let n = 0; n < 4; n++) {
      const qs = C.countRound('d' + d, n);
      qs.forEach((q) => seen.add(q.ja));
      if (qs.length !== 10 || C.COUNT_FAMS.some((f) => { const x = qs.filter((q) => q.fam === f.id); return x.length !== 2 || x[0].n === x[1].n; })) { fail.push('세는 말: 한 판이 묶음마다 다른 개수 둘씩이 아니에요'); break; }
      if (qs.some((q, i) => i && q.fam === qs[i - 1].fam)) { fail.push('세는 말: 같은 묶음이 이어서 나와요'); break; }
      if (qs.some((q) => [...q.options].sort().join('') !== '12345' || !q.near.some((w) => w.n === q.n))) { fail.push('세는 말: 보기가 이상해요'); break; }
    }
    if (seen.size !== 40) { fail.push(`세는 말: 네 판에 ${seen.size}줄만 나와요`); break; }
    const ag = C.countAgain(['long3', 'cup1'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ja)).size !== ag.length || !['long3', 'cup1'].every((id) => ag.some((q) => q.id === id))) { fail.push('세는 말: 놓친 말만 한 판이 이상해요'); break; }
  }
  // 시안 41 (concept 11-152) A 기쁘거나 속상할 때: 받아 주는 차례 셋씩, 좋은 일과 속상한 일이 다 있어요
  const cheer = GAME_TALKS.filter((t) => t.cheer);
  if (cheer.length !== 5) fail.push(`기쁘거나 속상할 때 대화가 ${cheer.length}개예요`);
  for (const t of cheer) {
    const at = t.steps.filter((s) => s.feel);
    if (at.length !== 3 || new Set(at.map((s) => s.feel)).size !== 2) fail.push(`${t.id}: 받아 주는 차례는 셋, 좋은 일과 속상한 일이 다 있어야 해요`);
    for (const s of at) {
      const oks = s.choose.filter((c) => c.kind === 'ok');
      if (!s.mine || s.choose.length !== 5 || oks.length !== 2 || new Set(s.choose.map((c) => c.ko)).size !== 5) fail.push(`${t.id}:${s.idx} 받아 주기 보기가 이상해요`);
      const wrongSide = s.feel === 'good' ? /잔넨|타이헨|심빠이|사미시/ : /오메데또|요깟따/;
      if (oks.some((c) => wrongSide.test(c.ko)) || !s.choose.some((c) => c.kind !== 'ok' && wrongSide.test(c.ko))) fail.push(`${t.id}:${s.idx} 반대 마음의 말이 틀린 보기에 하나는 있어야 해요`);
    }
  }
  // 시안 42 (concept 11-153) A 추천해 줄 때: 쪽지 세 칸(무엇 · 어디 · 언제), 같은 칸에 들어갈 다른 말 넷, 가 볼게요 · 시간이 없어요 둘 다
  const reco = GAME_TALKS.filter((t) => t.reco);
  if (reco.length !== 5) fail.push(`추천해 줄 때 대화가 ${reco.length}개예요`);
  const flatKo = (x) => x.replace(/[\s,.!?~…]/g, '');
  for (const t of reco) {
    const m = t.steps.filter((s) => s.memo);
    if (m.map((s) => s.memo.slot).join() !== '무엇,어디,언제') fail.push(`${t.id}: 쪽지는 무엇 · 어디 · 언제 세 칸이에요`);
    for (const s of m) {
      if (![s.line, ...s.alts].every((l) => flatKo(l.ko).includes(flatKo(s.memo.ko)))) fail.push(`${t.id}:${s.idx} 쪽지 말 "${s.memo.ko}"이 대사에 없어요`);
      for (const x of [s, ...s.alts]) if (x.meanings.length !== 5 || new Set(x.meanings).size !== 5) fail.push(`${t.id}:${s.idx} 뜻 보기가 다섯이 아니에요`);
    }
    const go = t.steps.find((s) => s.options?.some((o) => o.go));
    if (!go || go.options.map((o) => o.go).sort().join() !== 'no,yes') fail.push(`${t.id}: 가 볼게요 · 시간이 없어요가 둘 다 있어야 해요`);
    if (t.steps[t.steps.length - 1].type !== 'me' || t.steps.filter((s) => s.when === 'yes').length !== 2 || t.steps.filter((s) => s.when === 'no').length !== 2) fail.push(`${t.id}: 갈림 뒤가 두 차례씩이 아니에요`);
  }
  // C 튕긴 말 알려 주기: 뜻 보기는 거의 다 소리가 있어야 해요, 소개 첫 두 마디의 소리는 대사와 같게
  const TL = await import('../src/lib/tell.js');
  let has = 0, all = 0; const noSound = new Set();
  for (const t of GAME_TALKS) for (const s of t.steps) if (s.type === 'them' && !s.mis) for (const x of s.meanings) if (x !== s.line.mean) { all++; if (TL.meanLine(x, t.id)) has++; else noSound.add(x); }
  if (has / all < 0.97) fail.push(`튕긴 뜻의 소리가 ${all - has}/${all}개 없어요 (${[...noSound].slice(0, 5).join(' / ')})`);
  for (const s of reco.flatMap((t) => t.steps.filter((x) => x.type === 'them').map((x) => [t.id, x]))) for (const x of s[1].meanings) if (!TL.meanLine(x, s[0])) fail.push(`${s[0]}:${s[1].idx} "${x}"의 소리가 없어요`);
  const FB = await import('../src/lib/firstbrick.js');
  for (const x of FB.FIRST.means) if (x !== FB.FIRST.them.mean) { const l = TL.meanLine(x, FB.FIRST.id); const w = FB.FIRST.sounds[x]; if (!l || !w || l.ja !== w[0] || l.ko !== w[1]) fail.push(`소개 첫 마디: "${x}"의 소리가 대사와 달라요`); }
  // 시안 43 (concept 11-155) A 차례로 알려 줄 때: 먼저 · 그다음 · 마지막, 하나 알아들을 때마다 그림 하나
  const how = GAME_TALKS.filter((t) => t.how);
  const { HOW_PIC } = await import('../src/content/howpic.js');
  if (how.length !== 5) fail.push(`차례로 알려 줄 때 대화가 ${how.length}개예요`);
  for (const t of how) {
    const m = t.steps.filter((s) => s.memo);
    if (m.map((s) => s.memo.slot).join() !== '먼저,그다음,마지막') fail.push(`${t.id}: 차례는 먼저 · 그다음 · 마지막이에요`);
    if (HOW_PIC[t.id]?.length !== 4) fail.push(`${t.id}: 그림은 처음 + 셋이에요`);
    for (const s of m) {
      if (![s.line, ...s.alts].every((l) => flatKo(l.ko).includes(flatKo(s.memo.ko)))) fail.push(`${t.id}:${s.idx} 차례 말 "${s.memo.ko}"이 대사에 없어요`);
      for (const x of [s, ...s.alts]) if (x.meanings.length !== 5 || new Set(x.meanings).size !== 5) fail.push(`${t.id}:${s.idx} 뜻 보기가 다섯이 아니에요`);
      for (const x of s.meanings) if (!TL.meanLine(x, t.id)) fail.push(`${t.id}:${s.idx} "${x}"의 소리가 없어요`);
    }
  }
  // B 어느 쪽 귀
  const WC = await import('../src/lib/which.js');
  if (WC.WHICH_LINES.length !== 40 || new Set(WC.WHICH_LINES.map((l) => l[6])).size !== 40) fail.push('어느 쪽 귀: 서로 다른 마흔 줄이어야 해요');
  const kindsWant = ['yori', 'hoga', 'hodo', 'both'];
  WC.WHICH_LINES.forEach((l, i) => {
    const [kind, talk, a, b, at, , ja, ko, , [say, wko]] = l;
    if (!talkById(talk)) fail.push(`어느 쪽 귀: 없는 대화 ${talk}`);
    if (kind !== (i < 32 ? kindsWant[Math.floor(i / 8)] : i < 36 ? 'both' : 'open')) fail.push(`어느 쪽 귀: 줄 차례가 달라요 (${ja})`);
    if (!/^[ぁ-んー]{1,16}$/.test(say)) fail.push(`어느 쪽 귀: 복습 이름이 서버 규칙과 안 맞아요 (${say})`);
    if (!ko.includes(wko)) fail.push(`어느 쪽 귀: 꼭 들을 덩어리 "${wko}"가 발음에 없어요 (${ko})`);
    if (a === b || a.length > 8 || b.length > 8) fail.push(`어느 쪽 귀: 견주는 둘이 이상해요 (${ja})`);
    // 갈라 주는 말이 정말 그 말이고, 답이 그 말과 맞는지
    const mark = { yori: 'より', hoga: '方', hodo: 'ほど', both: 'どっちも', open: /迷|まだ/ }[kind];
    if (!(mark instanceof RegExp ? mark.test(ja) : ja.includes(mark))) fail.push(`어느 쪽 귀: 갈라 주는 말이 없어요 (${ja})`);
    if (kind === 'both' ? (at !== (i < 32 ? 2 : 3)) : kind === 'open' ? at !== 4 : at > 1) fail.push(`어느 쪽 귀: 답이 이상해요 (${ja})`);
    if (kind === 'hodo' && (!/ない/.test(ja) || at !== 1)) fail.push(`어느 쪽 귀: 호도는 뒤에 나이, 답은 나중 것 (${ja})`);
  });
  for (let d = 0; d < 40; d++) {
    const seen = new Set();
    for (let n = 0; n < 4; n++) {
      const qs = WC.whichRound('d' + d, n);
      qs.forEach((q) => seen.add(q.ja));
      if (qs.length !== 10 || kindsWant.slice(0, 3).some((k) => qs.filter((q) => q.kind === k).length !== 2) || qs.filter((q) => q.kind === 'both').length !== 3) { fail.push('어느 쪽 귀: 한 판의 섞임이 이상해요'); break; }
      if (qs.some((q, i) => i && q.kind === qs[i - 1].kind)) { fail.push(`어느 쪽 귀: 같은 말이 이어서 나와요 (d${d} ${n})`); break; }
      if (qs.some((q) => q.options.length !== 5 || new Set(q.options).size !== 5 || !q.options.includes(q.answer) || q.options.slice(2).join() !== WC.WHICH_REST.join())) { fail.push('어느 쪽 귀: 보기가 이상해요'); break; }
    }
    if (seen.size !== 40) { fail.push(`어느 쪽 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
    const ag = WC.whichAgain(['hodo', 'open'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ja)).size !== ag.length || !['hodo', 'open'].every((k) => ag.some((q) => q.kind === k))) { fail.push('어느 쪽 귀: 놓친 말만 한 판이 이상해요'); break; }
  }
  // C 저녁 알림의 한마디: 서버가 읽는 표가 지금 대사와 같은지, 대화마다 한 줄은 있는지
  const OL = await import('../src/lib/oneline.js');
  const table = OL.pushTable();
  if (Object.keys(table).length !== GAME_TALKS.length) fail.push(`알림 한마디: ${GAME_TALKS.filter((t) => !table[t.id]).map((t) => t.id).join(', ')}에 실을 말이 없어요`);
  for (const [id, [name, ls]] of Object.entries(table)) {
    if (name.length > 24) fail.push(`알림 한마디 ${id}: 이름이 길어요 (${name})`);
    for (const [i, ko] of ls) { const l = OL.oneLine(talkById(id), i); if (!l || l.ko !== ko || new Set(l.options).size !== 5 || !l.options.includes(l.mean)) fail.push(`알림 한마디 ${id}:${i}: 문제를 만들지 못해요`); }
  }
  const pushFile = new URL('../../backend/src/main/resources/push-lines.json', import.meta.url);
  if (existsSync(pushFile) && JSON.stringify(JSON.parse(readFileSync(pushFile, 'utf8'))) !== JSON.stringify(table)) fail.push('알림 한마디 표가 대사와 달라요: node scripts/push-lines.mjs');
  // 시안 44 (concept 11-156): A 맞혀 보라고 할 때. 어떤 차례로 불러도 힌트 둘 · 세 번째에 맞고, 힌트와 안 맞게 부르면 튕겨요
  const GS = await import('../src/lib/guess.js');
  const { GUESS_PIC } = await import('../src/content/guesspic.js');
  const gts = GAME_TALKS.filter((t) => t.guess);
  if (gts.length !== 5) fail.push(`맞혀 보라고 할 때 대화가 ${gts.length}개예요`);
  for (const t of gts) {
    const list = t.steps.filter((s) => s.guess);
    const G = list[0]?.guess;
    if (list.length !== 1 || list[0].options.length !== 5 || G.labels.length !== 5 || !list[0].mine || list[0].options.some((o) => !o.react)) { fail.push(`${t.id}: 부르는 차례가 이상해요`); continue; }
    if (t.steps.some((s) => s.type === 'me' && !s.guess && s.choose.some((c) => c.kind === 'off' && list[0].options.some((o) => o.natural.mean === c.mean)))) fail.push(`${t.id}: 부르는 말이 다른 차례 보기에 나와요`);
    if (G.pic === 'thing' && GUESS_PIC[t.id]?.length !== 5) fail.push(`${t.id}: 그림 다섯이 없어요`);
    for (const l of G.lo ? [G.lo, G.hi] : G.hints.map((x) => x.line)) if (!l.ko.includes(l.key.ko) || !/[!.]$|[가-힣]$/.test(l.mean)) fail.push(`${t.id}: 힌트 "${l.ko}"에 핵심 단어가 없어요`);
    const rs = [0, 0.35, 0.7, 0.999];
    for (let a = 0; a < 5; a++) for (const r1 of rs) {
      const x = GS.callGuess(G, GS.newGuess(), a, () => r1);
      if (x.kind !== 'hint' || x.g.cand.includes(a) || x.g.cand.length < 2) { fail.push(`${t.id}: ${G.labels[a]} 다음 힌트가 이상해요`); continue; }
      for (let c = 0; c < 5; c++) {
        if (!x.g.cand.includes(c)) { const m = GS.callGuess(G, x.g, c); if (m.kind !== 'miss' || !m.line) fail.push(`${t.id}: 안 맞게 불렀는데 안 튕겨요`); continue; }
        for (const r2 of rs) {
          const y = GS.callGuess(G, x.g, c, () => r2);
          if (y.kind !== 'hint' || !y.g.cand.length || y.g.cand.some((k) => k === c || !x.g.cand.includes(k))) { fail.push(`${t.id}: ${G.labels[a]} → ${G.labels[c]} 다음 힌트가 이상해요`); continue; }
          if (y.g.cand.some((k) => GS.callGuess(G, y.g, k).kind !== 'hit') || !y.g.cand.includes(GS.giveUp(y.g, () => r2))) fail.push(`${t.id}: 세 번째에 안 맞아요`);
        }
      }
    }
  }
  // B 누가 줬나 귀
  const GV = await import('../src/lib/gave.js');
  if (GV.GAVE_LINES.length !== 40 || new Set(GV.GAVE_LINES.map((l) => l[3])).size !== 40) fail.push('누가 줬나 귀: 서로 다른 마흔 줄이어야 해요');
  GV.GAVE_LINES.forEach((l, i) => {
    const [kind, talk, other, ja, ko, , [say, wko]] = l;
    const way = Math.floor(i / 8);
    if (!talkById(talk) || !GV.GAVE_WORDS[kind] || !GV.GAVE_FACE[other]) fail.push(`누가 줬나 귀: 없는 이름 (${ja})`);
    if (!/^[ぁ-んー]{1,16}$/.test(say) || !ko.includes(wko)) fail.push(`누가 줬나 귀: 꼭 들을 덩어리가 이상해요 (${ja})`);
    if ((kind === 'kou') !== (way === 4) || (kind === 'cho' && way !== 3) || (kind === 'mora' && ![0, 3].includes(way)) || (kind === 'age' && ![1, 2].includes(way))) fail.push(`누가 줬나 귀: 방향이 이상해요 (${ja})`);
    if (way < 2 && !/[にが]/.test(ja)) fail.push(`누가 줬나 귀: 누구인지 안 나와요 (${ja})`);
  });
  for (let d = 0; d < 40; d++) {
    const seen = new Set();
    for (let n = 0; n < 4; n++) {
      const qs = GV.gaveRound('d' + d, n); qs.forEach((q) => seen.add(q.ja));
      if (qs.length !== 10 || [0, 1, 2, 3, 4].some((w) => qs.filter((q) => q.at === w).length !== 2) || qs.some((q, i) => (i && q.at === qs[i - 1].at) || new Set(q.options).size !== 5 || q.options[q.at] !== q.answer)) { fail.push('누가 줬나 귀: 한 판이 이상해요'); break; }
    }
    if (seen.size !== 40) { fail.push(`누가 줬나 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
    const ag = GV.gaveAgain(['mora', 'cho'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ja)).size !== ag.length || !['mora', 'cho'].every((k) => ag.some((q) => q.kind === k))) { fail.push('누가 줬나 귀: 놓친 말만 한 판이 이상해요'); break; }
  }
  // 시안 45 (concept 11-157) A 농담할 때: 받아치는 차례 셋(농담 둘 + 진짜 하나), 안 믿는 말도 속아 주는 말도 다 맞아요
  const jokes = GAME_TALKS.filter((t) => t.joke);
  if (jokes.length !== 5) fail.push(`농담할 때 대화가 ${jokes.length}개예요`);
  for (const t of jokes) {
    const at = t.steps.filter((s) => s.joke);
    if (at.length !== 3 || at.filter((s) => s.joke.real).length !== 1) fail.push(`${t.id}: 농담 둘과 진짜 하나여야 해요`);
    if (at[0]?.joke.real) fail.push(`${t.id}: 첫 번째는 농담이어야 해요 ("또 농담?"이 말이 되게)`);
    for (const s of at) {
      if (!s.mine || s.choose.length !== 5 || new Set(s.choose.map((c) => c.ko)).size !== 5 || s.choose.filter((c) => c.kind === 'ok').length !== 2) fail.push(`${t.id}:${s.idx} 받아치기 보기가 이상해요`);
      if (s.options.map((o) => o.take).join() !== 'doubt,believe' || new Set(s.options.map((o) => o.react?.ko)).size !== 2) fail.push(`${t.id}:${s.idx} 두 말에 상대가 다르게 웃어야 해요`);
      if (!s.joke.truth || s.joke.truth.length > 20) fail.push(`${t.id}:${s.idx} 실은 한 줄이 없거나 길어요`);
      const said = s.options.map((o) => /죠-단|바레따|에다까라|에다요|고훔|키노-|하찌쥬-/.test(o.react.ko) && !/혼또-(다요|난다|데스)|코레와 혼또-/.test(o.react.ko));
      if (said.some((x) => x === s.joke.real)) fail.push(`${t.id}:${s.idx} 맞받는 말에서 농담인지 진짜인지 안 밝혀요`);
      if (t.steps[s.idx - 1].line.others?.length !== 4) fail.push(`${t.id}:${s.idx} 농담 차례의 다른 말이 넷이어야 해요`);
    }
  }
  // B 해도 되나 귀
  const MY = await import('../src/lib/may.js');
  if (MY.MAY_LINES.length !== 40 || new Set(MY.MAY_LINES.map((l) => l[2])).size !== 40) fail.push('해도 되나 귀: 서로 다른 마흔 줄이어야 해요');
  const TAIL = { ok: /(てもいい|ていい|てもだいじょうぶ)$/, no: /(ちゃだめ|ないで)$/, free: /なくて(もいい|だいじょうぶ)$/, must: /(ないと|なきゃ)$/, good: /ほうがいい$/ };
  for (const k of MY.MAY_KINDS) if (MY.MAY_LINES.filter((l) => l[0] === k.key).length !== 8) fail.push(`해도 되나 귀: ${k.answer} 여덟 줄이 아니에요`);
  for (const [kind, talk, ja, ko, , [say, wko]] of MY.MAY_LINES) {
    if (!talkById(talk)) fail.push(`해도 되나 귀: 없는 대화 ${talk}`);
    if (!/^[ぁ-んー]{1,16}$/.test(say) || !ko.includes(wko)) fail.push(`해도 되나 귀: 꼭 들을 덩어리가 이상해요 (${ja})`);
    if (!TAIL[kind]?.test(say) || (kind === 'ok' && /なくて/.test(say))) fail.push(`해도 되나 귀: 말끝과 갈래가 안 맞아요 (${ja})`);
  }
  for (let d = 0; d < 40; d++) {
    const seen = new Set();
    for (let n = 0; n < 4; n++) {
      const qs = MY.mayRound('d' + d, n); qs.forEach((q) => seen.add(q.ja));
      if (qs.length !== 10 || MY.MAY_KINDS.some((k) => qs.filter((q) => q.kind === k.key).length !== 2) || qs.some((q, i) => (i && q.kind === qs[i - 1].kind) || q.options.join() !== qs[0].options.join() || !q.options.includes(q.answer))) { fail.push('해도 되나 귀: 한 판이 이상해요'); break; }
    }
    if (seen.size !== 40) { fail.push(`해도 되나 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
    const ag = MY.mayAgain(['free', 'must'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ja)).size !== ag.length || !['free', 'must'].every((k) => ag.some((q) => q.kind === k))) { fail.push('해도 되나 귀: 놓친 말만 한 판이 이상해요'); break; }
  }
  // 시안 47 (concept 11-159) A 말이 안 떠오를 때: 설명을 알아듣고 단어 하나. 틀린 보기는 설명과 전혀 안 맞는 말로 손으로 적은 넷
  {
    const { LOST_PIC } = await import('../src/content/lostpic.js');
    const lost = GAME_TALKS.filter((t) => t.lost);
    if (lost.length !== 5) fail.push(`말이 안 떠오를 때 대화가 ${lost.length}개예요`);
    for (const t of lost) {
      const at = t.steps.filter((s) => s.lost);
      if (at.length !== 3 || t.lost.length !== 3 || at[0]?.idx < 2) fail.push(`${t.id}: 찾아 줄 말이 셋이고 인사 다음에 나와야 해요`);
      at.forEach((s, k) => {
        const line = t.steps[s.idx - 1].line;
        if (s.lost !== k + 1 || !s.mine || s.options.length !== 1 || !s.options[0].react) fail.push(`${t.id}:${s.idx} 찾아 줄 말은 하나고 상대가 맞받아야 해요`);
        if (s.choose.length !== 5 || new Set(s.choose.map((c) => c.ko)).size !== 5 || new Set(s.choose.map((c) => c.mean)).size !== 5 || s.choose.filter((c) => c.kind === 'ok').length !== 1) fail.push(`${t.id}:${s.idx} 보기가 이상해요`);
        if (line.others?.length !== 4) fail.push(`${t.id}:${s.idx} 설명 차례의 다른 말이 넷이어야 해요`);
        for (const l of [line, ...t.steps[s.idx - 1].alts]) {
          if (l.clues?.length !== 2 || l.clues.some((c) => [...c].length > 12)) fail.push(`${t.id}:${s.idx} 단서는 짧게 둘이에요 (${l.ko})`);
          if (l.ko.includes(s.options[0].words[0].ko) || l.clues?.some((c) => c.includes(s.options[0].words[0].mean))) fail.push(`${t.id}:${s.idx} 설명에 답이 들어 있어요 (${l.ko})`);
        }
        const pic = LOST_PIC[t.lost[k]];
        if (!pic?.length || pic.some(([a, b, w, h]) => typeof a !== 'string' && (a < 0 || b < 0 || a + w > 10.01 || b + h > 7.01))) fail.push(`${t.id}: ${t.lost[k]} 그림이 없거나 칸 밖이에요`);
      });
      // 앞으로 나올 설명이 다른 차례의 틀린 뜻으로 미리 새지 않게
      for (const s of t.steps) if (s.type === 'them' && !s.line.clues) for (const x of at) if (s.meanings.includes(t.steps[x.idx - 1].line.mean)) fail.push(`${t.id}:${s.idx} 뒤에 나올 설명이 보기에 있어요`);
    }
  }
  // B 맛 귀
  {
    const T = await import('../src/lib/taste.js');
    if (T.TASTE_LINES.length !== 40 || new Set(T.TASTE_LINES.map((l) => l[3])).size !== 40) fail.push('맛 귀: 서로 다른 마흔 줄이어야 해요');
    for (const k of T.TASTE_KINDS) { const ls = T.TASTE_LINES.filter((l) => l[0] === k.key); if (ls.length !== 8 || !ls.some((l) => l[5].includes('t'))) fail.push(`맛 귀: ${k.answer} 여덟 줄(음식만 보면 틀리는 말도)이 아니에요`); }
    for (const l of T.TASTE_LINES) {
      const q = T.tasteQuestion(l); const said = T.TASTE_KINDS.filter((k) => q.ko.includes(k.ko));
      if (!talkById(q.talk)) fail.push(`맛 귀: 없는 대화 ${q.talk}`);
      if (said.length !== 1 || said[0].key !== q.kind) fail.push(`맛 귀: 맛 말이 하나여야 해요 (${q.ko})`);
      if (/くない|じゃない|辛/.test(q.say)) fail.push(`맛 귀: 안 달다는 말이나 두 가지로 읽히는 글자가 있어요 (${q.say})`);
    }
    for (let d = 0; d < 40; d++) {
      const seen = new Set();
      for (let n = 0; n < 4; n++) {
        const qs = T.tasteRound('d' + d, n); qs.forEach((q) => seen.add(q.ko));
        if (qs.length !== 10 || T.TASTE_KINDS.some((k) => qs.filter((q) => q.kind === k.key).length !== 2) || qs.some((q, i) => (i && q.kind === qs[i - 1].kind) || q.options.join() !== qs[0].options.join() || !q.options.includes(q.answer))) { fail.push('맛 귀: 한 판이 이상해요'); break; }
      }
      if (seen.size !== 40) { fail.push(`맛 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
      const ag = T.tasteAgain(['salty', 'sour'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ko)).size !== ag.length || !['salty', 'sour'].every((k) => ag.some((q) => q.kind === k))) { fail.push('맛 귀: 놓친 말만 한 판이 이상해요'); break; }
    }
  }
  // C 단어 하나 들여다보기
  {
    const W = await import('../src/lib/wordwho.js');
    const { talkWords } = await import('../src/content/build.js');
    // 뜻이 여러 가지로 적혔지만 같은 말이라고 확인한 단어. 여기 없는데 뜻의 첫 글자가 다르면 "소리만 같은 다른 말"인지 봐야 해요
    const SAME = new Set('ひま おれい たいへん いきます みっか いい たのしい しゅっしん ほんと すごい よてい たのしみ みたい ひとり なに ちょっと やきとり たべて ゆっくり わたしも よく あつい いぬ だいすき あまい すっきり いちばん よかった きて まで つかれた たのしかった つかれました もうすぐ さびしい おなじ おつかれさま じもと だいじ ごゆっくり こいびと げんき さんじ どうぞ みんな はなせて ふくろ かため からい おまたせ いただきます いま ちかく えらい みて めずらしい よろしく はずかしい すべる あとで ホーム おごる こえ あげる だけ かならず わさび からあげ てづくり おしえて たべもの たすかった バイバイ サイズ おおきい おじぎ やく こんど おみやげ やった びっくり さかな のって ひも すみません かんたん おやすみなさい ばしょ いいんですか にひゃくねん からくち せんべい じぶんで おび あし すぐ そば みてて こども しんせん おかえし さんぜんえん ごじゅうねん にてます はは ちゃわん ひる はっぱ やわらかい ほる なま まっすぐ みごろ ちょうど ひゃくねん まよいました とれました なか たまごやき そと たすかりました のみもの さっき ねむれた スマホ しつれいします じゅうじ なにか もってます くる ずっと アイス さわらないで とりに ちがいます はちじ わすれもの ふたり カムサハムニダ わたしの できました かけて もって さんにん ごめんなさい ろくじゅう さんじゅうねん とちゅう じゅうねん'.split(' '));
    const means = new Map();
    for (const t of GAME_TALKS) for (const s of t.steps) for (const w of s.type === 'them' ? [...s.keys, ...s.alts.flatMap((a) => a.keys)] : s.options.flatMap((o) => o.words)) { if (!means.has(w.key)) means.set(w.key, new Set()); means.get(w.key).add(w.mean.trim()); }
    for (const [key, set] of means) {
      const list = [...set];
      if (W.SPLIT[key]) { for (const m of list) if (W.senseOf(key, m) < 0) fail.push(`단어 들여다보기: ${key} "${m}"를 어느 뜻에 모을지 SPLIT에 적어요`); }
      else if (!SAME.has(key) && new Set(list.map((m) => m.replace(/^(안|잘|더|못) /, '')[0])).size > 1) fail.push(`단어 들여다보기: ${key}의 뜻(${list.join(' / ')})이 같은 말이면 check-core의 SAME에, 소리만 같으면 wordwho.js의 SPLIT에 적어요`);
    }
    for (const [key, g] of Object.entries(W.SPLIT)) for (const m of g.flat()) if (!means.get(key)?.has(m)) fail.push(`단어 들여다보기: SPLIT의 ${key} "${m}"가 대화에 없어요`);
    const plays = (...ids) => ids.map((id) => ({ talkId: id, day: '2027-01-08', bricks: '[]' }));
    const who = (w, ps, o) => W.wordWho(w, ps, { level: 3, month: 1, ...o });
    const a = who({ key: 'おすすめ', mean: '추천' }, plays('guesthouse', 'shinkansen', 'sushi'));
    if (a.met.map((x) => x.talk).join() !== 'guesthouse,shinkansen,sushi' || a.more < 3 || !a.go || a.met.some((x) => !W.markWord(x.ko, x.word)[1])) fail.push('단어 들여다보기: 오스스메를 말한 세 사람이 안 나와요');
    if (who({ key: 'おすすめ', mean: '추천' }, [], { now: 'sushi' }).met[0]?.talk !== 'sushi') fail.push('단어 들여다보기: 방금 끝낸 대화가 안 세어져요');
    const rain = who({ key: 'あめ', mean: '비' }, []); const candy = who({ key: 'あめ', mean: '사탕' }, []);
    if (!rain.more || !candy.more || rain.go?.id === candy.go?.id) fail.push('단어 들여다보기: 비와 사탕이 안 나뉘어요');
    if (!W.wordKnown({ key: 'tst:からい', mean: '맵다' }) || W.wordKnown({ key: 'num:zzz', mean: '없음' })) fail.push('단어 들여다보기: 연습에서 온 단어를 못 찾아요');
    const every = plays(...GAME_TALKS.map((t) => t.id));
    for (const t of GAME_TALKS) for (const w of talkWords(t)) {
      if (!W.wordKnown(w)) { fail.push(`단어 들여다보기: ${t.id} ${w.ko}를 못 찾아요`); continue; }
      const x = who(w, every); if (x.more || !(x.met.length || x.mine.length)) fail.push(`단어 들여다보기: ${t.id} ${w.ko}에 보여 줄 말이 없어요`);
    }
  }
  // 시안 48 (concept 11-160) A 옛날 얘기를 들려줄 때: 알아들은 단어를 그대로 되받기. 틀린 보기는 얘기에 안 나온 말로 손으로 적은 넷
  {
    const { OLD_PIC } = await import('../src/content/oldpic.js');
    const olds = GAME_TALKS.filter((t) => t.olds);
    if (olds.length !== 5) fail.push(`옛날 얘기 대화가 ${olds.length}개예요`);
    if (new Set(olds.flatMap((t) => t.olds)).size !== Object.keys(OLD_PIC).length) fail.push('옛날 얘기: 안 쓰거나 두 번 쓰는 그림이 있어요');
    for (const t of olds) {
      const at = t.steps.filter((s) => s.old);
      if (at.length !== 3 || t.olds.length !== 3 || at[0]?.idx < 2) fail.push(`${t.id}: 옛날 얘기가 셋이고 인사 다음에 나와야 해요`);
      const all = t.steps.flatMap((s) => (s.type === 'them' ? [s.line, ...s.alts].map((l) => l.ko) : s.options.flatMap((o) => [o.react?.ko || '']))).join(' ');
      at.forEach((s, k) => {
        const line = t.steps[s.idx - 1].line; const w = s.options[0].words[0]; const pic = OLD_PIC[t.olds[k]];
        if (s.old !== k + 1 || !s.mine || s.options.length !== 1 || !s.options[0].react) fail.push(`${t.id}:${s.idx} 되받을 단어는 하나고 상대가 맞받아야 해요`);
        if (s.choose.length !== 5 || new Set(s.choose.map((c) => c.ko)).size !== 5 || s.choose.filter((c) => c.kind === 'ok').length !== 1) fail.push(`${t.id}:${s.idx} 보기가 이상해요`);
        for (const c of s.choose) { const x = c.ko.replace(/데스까!\?$/, ''); if (c.kind !== 'ok' && all.split(/[\s,.!?]+/).some((y) => (x.length > 1 ? y.startsWith(x) : [x, x + '와', x + '가', x + '오'].includes(y)))) fail.push(`${t.id}:${s.idx} 틀린 보기 ${c.ko}가 얘기에 나와요`); }
        if (line.others?.length !== 4) fail.push(`${t.id}:${s.idx} 옛날 얘기 차례의 다른 말이 넷이어야 해요`);
        for (const l of [line, ...t.steps[s.idx - 1].alts]) if (!l.was || !l.ko.replace(/\s/g, '').includes(w.ko.slice(0, -1).replace(/\s/g, '')) || !l.mean.includes(w.mean) || !(l.ko.includes('무까시'))) fail.push(`${t.id}:${s.idx} 되받을 단어나 무까시가 얘기에 없어요 (${l.ko})`);
        for (const side of ['was', 'now']) if (!pic?.[side]?.[0] || pic[side][1].some(([a, b, w2, h]) => typeof a !== 'string' && (a < 0 || b < 0 || a + w2 > 10.01 || b + h > 7.01))) fail.push(`${t.id}: ${t.olds[k]} ${side} 그림이 없거나 칸 밖이에요`);
      });
      for (const s of t.steps) if (s.type === 'them' && !s.line.was) for (const x of at) if (s.meanings.includes(t.steps[x.idx - 1].line.mean)) fail.push(`${t.id}:${s.idx} 뒤에 나올 옛날 얘기가 보기에 있어요`);
    }
  }
  // B 흉내말 귀
  {
    const M = await import('../src/lib/mimic.js');
    if (M.MIMIC_WORDS.length !== 20 || M.MIMIC_GROUPS.some(([g]) => M.MIMIC_WORDS.filter((w) => w.g === g).length !== 5) || new Set(M.MIMIC_WORDS.map((w) => w.answer)).size !== 20) fail.push('흉내말 귀: 네 묶음에 다섯 마디씩이어야 해요');
    for (const w of M.MIMIC_WORDS) {
      if (M.MIMIC_LINES.filter((l) => l[0] === w.key).length !== 2) fail.push(`흉내말 귀: ${w.ko}가 두 줄이 아니에요`);
      if (w.near.some((k) => !M.mimicWord(k)?.near.includes(w.key))) fail.push(`흉내말 귀: ${w.ko}의 가까운 말은 서로 적어야 해요`);
    }
    for (const l of M.MIMIC_LINES) {
      if (!talkById(l[1])) fail.push(`흉내말 귀: 없는 대화 ${l[1]}`);
      if (M.MIMIC_WORDS.filter((w) => l[3].includes(w.ko)).map((w) => w.key).join() !== l[0]) fail.push(`흉내말 귀: 흉내말이 하나여야 해요 (${l[3]})`);
    }
    for (let d = 0; d < 40; d++) {
      const seen = new Set();
      const good = (q) => { const ws = q.options.map(M.mimicOf); const a = M.mimicWord(q.kind); return ws.length === 5 && new Set(ws).size === 5 && ws.includes(a) && ws.filter((w) => w.g === a.g).length === 3 && !ws.some((x) => ws.some((y) => x.near.includes(y.key))); };
      for (let n = 0; n < 4; n++) {
        const qs = M.mimicRound('d' + d, n); qs.forEach((q) => seen.add(q.ko));
        const bad = qs.find((q) => !good(q));
        if (qs.length !== 10 || new Set(qs.map((q) => q.kind)).size !== 10 || bad) { fail.push(`흉내말 귀: 한 판이 이상해요 (${bad?.ko} ${bad?.options.join(' / ')})`); break; }
      }
      if (seen.size !== 40) { fail.push(`흉내말 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
      const ag = M.mimicAgain(['pera', 'zaa'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ko)).size !== ag.length || !['pera', 'zaa'].every((k) => ag.some((q) => q.kind === k)) || ag.some((q) => !good(q))) { fail.push('흉내말 귀: 놓친 말만 한 판이 이상해요'); break; }
    }
  }
  // C 소리 따라 발음이 칠해지기: 모든 상대 말이 빠짐없이 나뉘고, 조각마다 읽을 말이 있어요
  {
    const R = await import('../src/lib/karaoke.js');
    let n = 0, asKana = 0;
    for (const t of GAME_TALKS) for (const s of t.steps) if (s.type === 'them') for (const l of [s.line, ...s.alts]) {
      const ps = R.pieces(l.ja, l.ko);
      if (ps.map((p) => p.ko).join(' ') !== l.ko || ps.some((p, i) => !p.say || p.to < p.from || (i && p.from < ps[i - 1].to - 1e-9)) || Math.abs(ps[ps.length - 1].to - 1) > 1e-9) fail.push(`칠하기: ${t.id} "${l.ko}"가 이상하게 나뉘어요`);
      for (const p of ps) { n++; if (!l.ja.includes(p.say)) asKana++; }
      const keys = s.alts.includes(l) ? l.keys : s.keys;
      if (keys?.length && !R.keyMarks(ps, keys).some(Boolean)) fail.push(`칠하기: ${t.id} "${l.ko}"에 노랗게 할 단어가 없어요`);
    }
    if (asKana / n > 0.2) fail.push(`칠하기: 일본어 조각을 못 찾은 게 너무 많아요 (${asKana}/${n})`);
    const ps = R.pieces('ここは昔、海だったんだよ', '코꼬와 무까시, 우미닷딴다요');
    if (ps.map((p) => p.say).join('|') !== 'ここは|むかし|うみだったんだよ') fail.push(`칠하기: 조각의 일본어가 달라요 (${ps.map((p) => p.say).join('|')})`);
    if (R.fillOf(ps, 0).some((x) => x) || R.fillOf(ps, 1).some((x) => x !== 1) || R.kanaOf('무까시와') !== 'むかしわ') fail.push('칠하기: 칠하는 자리나 가나가 이상해요');
    if (R.learnRatio(1, ps.map((p) => p.ko).join(' '), 1, 0.1) !== 1 || !(R.learnRatio(1, ps.map((p) => p.ko).join(' '), 1, 3) > 1)) fail.push('칠하기: 목소리 빠르기를 잘못 배워요');
  }
  // 시안 49 (concept 11-161)
{
  // A 한국말 가르쳐 줄 때
  const KT = GAME_TALKS.filter((t) => t.krs);
  if (KT.length !== 5) fail.push(`한국말 가르쳐 주는 대화가 ${KT.length}개`);
  for (const t of KT) {
    const ks = t.steps.filter((s) => s.kr && s.type === 'me');
    if (ks.length !== 3) fail.push(`${t.id}: 가르쳐 주는 차례가 ${ks.length}개`);
    for (const s of ks) {
      const q = t.steps[s.idx - 1], o = s.options[0], w = o.words[0];
      if (!q.kr || s.options.length !== 1 || s.choose.length !== 5) fail.push(`${t.id}:${s.idx} 묻는 줄이나 보기가 이상해요`);
      for (const l of [q.line, ...q.alts]) if (!/「.+」/.test(l.ja) || !/'.+'/.test(l.ko)) fail.push(`${t.id}:${s.idx} 묻는 단어에 따옴표가 없어요 (${l.ko})`);
      if (!/^[가-힣 ?!.]+$/.test(o.natural.ko) || /[가-힣]/.test(o.natural.ja) || !o.react) fail.push(`${t.id}:${s.idx} 한국말 대답이 이상해요 (${o.natural.ko})`);
      if (s.choose.some((c) => c.kind !== 'ok' && (!c.jko || !c.ja)) || new Set(s.choose.map((c) => c.ko)).size !== 5) fail.push(`${t.id}:${s.idx} 틀린 보기에 일본어 소리가 없어요`);
      if (!w?.mean) fail.push(`${t.id}:${s.idx} 물어본 단어가 없어요`);
    }
  }
  // B 벌써 · 아직 귀
  const Y = await import('../src/lib/yet.js');
  const keys = Y.YET_KINDS.map((k) => k.key);
  if (Y.YET_SCENES.length !== 8 || Y.YET_LINES.length !== 40) fail.push('벌써 · 아직 귀: 여덟 장면 마흔 줄이어야 해요');
  for (const [sc, opts] of Y.YET_SCENES) {
    if (new Set(opts).size !== 5 || Y.YET_LINES.filter((l) => l[0] === sc).map((l) => l[1]).join() !== keys.join()) fail.push(`벌써 · 아직 귀: ${sc} 장면이 이상해요`);
    if (!opts[0].startsWith('벌써') || !opts[1].startsWith('아직') || !opts[2].startsWith('지금') || !/^(방금|막) /.test(opts[3]) || !opts[4].startsWith('이제')) fail.push(`벌써 · 아직 귀: ${sc} 보기 자리가 달라요`);
  }
  for (const l of Y.YET_LINES) {
    if (!talkById(l[2])) fail.push(`벌써 · 아직 귀: 없는 대화 ${l[2]}`);
    const cues = [l[4].includes('모- ') && !/나[이인]/.test(l[4]) && 'done', l[4].includes('마다') && 'yet', l[4].includes('이마') && 'now', /삭끼|바까리/.test(l[4]) && 'just', /모- .*나[이인]/.test(l[4]) && 'stop'].filter(Boolean);
    if (cues.join() !== l[1] || !l[4].includes(l[6][0])) fail.push(`벌써 · 아직 귀: 갈라 주는 말이 하나여야 해요 (${l[4]} ${cues})`);
  }
  for (let d = 0; d < 40; d++) {
    const seen = new Set();
    for (let n = 0; n < 4; n++) {
      const qs = Y.yetRound('d' + d, n); qs.forEach((q) => seen.add(q.ko));
      if (qs.length !== 10 || keys.some((k) => qs.filter((q) => q.kind === k).length !== 2) || qs.some((q, i) => q.options.indexOf(q.answer) !== keys.indexOf(q.kind) || Object.keys(q.tell).length !== 5 || (i && qs[i - 1].kind === q.kind))) { fail.push('벌써 · 아직 귀: 한 판이 이상해요'); break; }
    }
    if (seen.size !== 40) { fail.push(`벌써 · 아직 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
    const ag = Y.yetAgain(['done', 'stop'], 'd' + d); if (ag.length < 5 || !['done', 'stop'].every((k) => ag.some((q) => q.kind === k)) || new Set(ag.map((q) => q.ko)).size !== ag.length) { fail.push('벌써 · 아직 귀: 놓친 말만 한 판이 이상해요'); break; }
  }
  // C 자기 전 5분
  const N = await import('../src/lib/night.js');
  if (!N.isNight(21) || !N.isNight(3) || N.isNight(20) || N.isNight(4) || N.nightDay('2027-01-02', 1) !== '2027-01-01' || N.nightDay('2027-01-02', 22) !== '2027-01-02') fail.push('자기 전: 밤 시간이 이상해요');
  let last = N.nightPace(0);
  for (let p = 0; p <= 1.001; p += 0.05) { const x = N.nightPace(p); if (x.vol > last.vol || x.rate > last.rate || x.gap < last.gap || x.vol < 0.2 || x.rate < 0.65) fail.push('자기 전: 점점 느리고 작아져야 해요'); last = x; }
  const plays = [{ talkId: 'krsake', day: '2027-01-02', bricks: '' }, { talkId: 'cafe', day: '2027-01-02', bricks: '' }, { talkId: 'taxi', day: '2027-01-01', bricks: '' }];
  const met = N.nightTalks(plays, '2027-01-02');
  if (!met.today || met.talks.map((t) => t.id).sort().join() !== 'cafe,krsake' || N.nightTalks(plays, '2027-01-05').today || N.nightTalks(plays, '2027-01-05').talks.length !== 3 || N.nightTalks([], '2027-01-05').talks.length) fail.push('자기 전: 들을 사람이 이상해요');
  for (const t of GAME_TALKS) {
    const ls = N.nightLines([t]);
    if (ls.length < 2 || ls.some((l) => !l.ja || !l.ko || !l.mean || t.steps[l.i].kr)) { fail.push(`자기 전: ${t.id}에 들을 말이 없어요`); continue; }
    const pick = N.morningPick(ls);
    const q = N.morningAsk({ day: '2027-01-02', pick, done: false }, '2027-01-03', 8);
    if (!pick || !q || q.options.length !== 5 || new Set(q.options).size !== 5 || !q.options.includes(q.mean)) fail.push(`자기 전: ${t.id} 아침 문제가 이상해요`);
  }
  const nt = { day: '2027-01-02', pick: { word: { key: 'おいしい', say: 'おいしい', ko: '오이시-', mean: '맛있다' } }, done: false };
  if (N.morningAsk(nt, '2027-01-03', 8)?.options.length !== 5 || N.morningAsk(nt, '2027-01-02', 23) || N.morningAsk(nt, '2027-01-03', 2) || N.morningAsk(nt, '2027-01-04', 8) || N.morningAsk({ ...nt, done: true }, '2027-01-03', 8)) fail.push('자기 전: 다음 날 하루만 물어봐야 해요');
  if (N.nightWordLines([{ key: 'a', say: 'あ', ko: '아', mean: '아', missed: 0 }, { key: 'b', say: 'い', ko: '이', mean: '이', missed: 2 }]).length !== 1) fail.push('자기 전: 놓친 단어만 들려줘야 해요');
}
// 시안 50 (concept 11-162)
{
  // A 비밀 얘기를 들을 때
  const ST = GAME_TALKS.filter((t) => t.secs);
  if (ST.length !== 5) fail.push(`비밀 얘기 대화가 ${ST.length}개`);
  for (const t of ST) {
    const hs = t.steps.filter((s) => s.hush), k = t.steps.find((s) => s.keep), q = t.steps[k.idx - 1];
    if (hs.length !== 2 || !t.partner2 || t.steps.length !== 10) fail.push(`${t.id}: 비밀은 둘, 두 번째 사람이 있어야 해요`);
    for (const s of hs) if (s.type !== 'them' || s.who !== 1 || s.alts.some((a) => a.keys[0].ko !== s.keys[0].ko)) fail.push(`${t.id}:${s.idx} 말투가 바뀌어도 들은 비밀 단어는 같아야 해요`);
    if (q.who !== 2 || !k.mine || !/난노 하나시|나니까 이- 하나시/.test(q.line.ko + q.alts.map((a) => a.ko)) || k.idx < hs[1].idx) fail.push(`${t.id}: 지키는 차례 앞은 다른 사람이 묻는 말이어야 해요`);
    const ok = k.choose.filter((c) => c.kind === 'ok'), no = k.choose.filter((c) => c.kind !== 'ok');
    if (ok.length !== 2 || no.length !== 3 || k.options[0].natural.ko !== '나이쇼데스' || new Set(k.choose.map((c) => c.ko)).size !== 5) fail.push(`${t.id}: 지키는 보기가 이상해요`);
    // 틀린 보기에는 두 비밀 줄(말투가 바뀌어도) 어디에나 나온 단어가 들어 있어야 "비밀이 새요"가 맞아요
    const said = hs.flatMap((s) => [[...s.keys.map((w) => w.ko)], ...s.alts.map((a) => a.keys.map((w) => w.ko))]).flat();
    for (const c of no) if (!said.some((w) => c.ko.includes(w.replace(/따$/, '')))) fail.push(`${t.id}: "${c.ko}"에 비밀이 안 들어 있어요`);
    for (const c of ok) if (said.some((w) => c.ko.includes(w))) fail.push(`${t.id}: "${c.ko}"는 비밀이 새요`);
  }
  // B 날씨 귀
  const W = await import('../src/lib/weather.js');
  const keys = W.WEA_KINDS.map((k) => k.key);
  if (W.WEA_LINES.length !== 40 || new Set(W.WEA_LINES.map((l) => l[2])).size !== 40 || keys.some((k) => W.WEA_LINES.filter((l) => l[0] === k).length !== 8)) fail.push('날씨 귀: 날씨마다 여덟 줄이어야 해요');
  const CUE = { sun: /이- 텡끼|하레|쿠모 히또쯔 나이|포까뽀까|히가 데떼|카이세-|아끼바레/, rain: /아메|코사메|후리데스|부리데스|훗떼|쯔유|유-다찌|포쯔뽀쯔/, wind: /카제|쿄-후-|하루이찌방|뷰-뷰-|타이후-/, hot: /아쯔|모-쇼|아세가|나쯔바떼|산쥬-고도|넷쮸-/, cold: /사무|하나비에|하다자무|히에|시로이|레-도|코고에|쯔메따이/ };
  for (const l of W.WEA_LINES) {
    if (!talkById(l[1])) fail.push(`날씨 귀: 없는 대화 ${l[1]}`);
    const hit = keys.filter((k) => CUE[k].test(l[3]));
    if (hit.join() !== l[0] || !l[3].includes(l[5][0]) || l[6].length !== 3) fail.push(`날씨 귀: 날씨 말이 하나여야 해요 (${l[3]} ${hit})`);
    if (keys.some((k) => k !== l[0] && CUE[k].test(l[6][1]))) fail.push(`날씨 귀: 받아 주는 말이 다른 날씨예요 (${l[6][1]})`);
  }
  for (let d = 0; d < 40; d++) {
    const seen = new Set();
    for (let n = 0; n < 4; n++) {
      const qs = W.weaRound('d' + d, n, d % 13); qs.forEach((q) => seen.add(q.ko));
      if (qs.length !== 10 || keys.some((k) => qs.filter((q) => q.kind === k).length !== 2) || qs.some((q, i) => q.options.indexOf(q.answer) !== keys.indexOf(q.kind) || Object.keys(q.tell).length !== 5 || (i && qs[i - 1].kind === q.kind))) { fail.push('날씨 귀: 한 판이 이상해요'); break; }
    }
    if (seen.size !== 40) { fail.push(`날씨 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
    const ag = W.weaAgain(['rain', 'hot'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ko)).size !== ag.length || !['rain', 'hot'].every((k) => ag.some((q) => q.kind === k))) { fail.push('날씨 귀: 놓친 말만 한 판이 이상해요'); break; }
  }
  if (W.weaRound('m', 0, 7).some((q) => q.kind === 'hot' && !q.months.includes(7))) fail.push('날씨 귀: 여행 가는 달의 말이 먼저 나와야 해요');
  // C 끝말잇기
  const R = await import('../src/lib/shiritori.js');
  const { talkWords: tw } = await import('../src/content/build.js');
  const app = new Map(GAME_TALKS.flatMap((t) => tw(t)).map((w) => [w.key, w]));
  for (const w of R.SRT_WORDS) if (!app.has(w.key) || !DRILL_KEY.test('srt:' + w.key)) fail.push(`끝말잇기: 대화에 없는 말 ${w.key}`);
  if (new Set(R.SRT_WORDS.map((w) => w.key)).size !== R.SRT_WORDS.length || new Set(R.SRT_WORDS.map((w) => w.ko)).size !== R.SRT_WORDS.length) fail.push('끝말잇기: 같은 말이 두 번 있어요');
  for (const w of R.SRT_WORDS) if (!w.ko.startsWith(R.headKo(R.firstOf(w)))) fail.push(`끝말잇기: ${w.key}의 첫소리가 ${w.ko}와 안 맞아요`);
  for (let d = 0; d < 300; d++) {
    const g = R.srtRound('d' + d, { tone: ['', 'e', 'o'][d % 3] });
    const chain = g.turns.flatMap((x) => [x.them, x.answer]).concat(g.last || []);
    const bad = chain.length !== 11 || !R.endsN(g.last) || new Set(chain.map((w) => w.ko)).size !== 11 || chain.some((w, i) => i && (R.firstOf(w) !== R.lastOf(chain[i - 1]) || (i < 10 && R.endsN(w))))
      || g.turns.some((x) => { const link = x.options.filter((o) => R.firstOf(o) === R.lastOf(x.them)); return x.options.length !== 5 || new Set(x.options.map((o) => o.ko)).size !== 5 || link.length !== 2 || link.filter(R.endsN).length !== 1 || x.options.filter((o) => o.ko.startsWith(x.head)).length !== 2; });
    if (bad) { fail.push(`끝말잇기: d${d} 한 판이 이상해요`); break; }
  }
  const want = new Set(['うみ', 'みせ', 'せなか', 'やま', 'まど']);
  let hitN = 0, base = 0;
  for (let d = 0; d < 60; d++) { hitN += R.srtRound('k' + d, { missed: want }).turns.filter((x) => want.has(x.answer.key)).length; base += R.srtRound('k' + d).turns.filter((x) => want.has(x.answer.key)).length; }
  if (hitN <= base) fail.push(`끝말잇기: 놓친 단어가 먼저 나와야 해요 (${hitN} / ${base})`);
}
// 시안 46 (concept 11-158) A 골라 달라고 할 때: 둘 중 어느 쪽을 골라도 맞고, 앞의 둘은 고른 쪽마다 "왜?"가 달라요
  {
    const { PICK_PIC } = await import('../src/content/pickpic.js');
    const picks = GAME_TALKS.filter((t) => t.picks);
    if (picks.length !== 5) fail.push(`골라 달라고 할 때 대화가 ${picks.length}개예요`);
    for (const t of picks) {
      const at = t.steps.filter((s) => s.pick);
      if (at.length !== 3 || t.picks.length !== 3) fail.push(`${t.id}: 고르는 차례가 셋이어야 해요`);
      at.forEach((s, k) => {
        if (s.pick !== k + 1 || !s.mine || s.options.map((o) => o.go).join() !== t.picks[k].map((x) => x.go).join()) fail.push(`${t.id}:${s.idx} 고를 것과 대답이 안 맞아요`);
        if (new Set(s.options.map((o) => o.react?.ko)).size !== 2) fail.push(`${t.id}:${s.idx} 고른 쪽마다 다르게 받아 줘야 해요`);
        if (t.steps[s.idx - 1].line.others?.length !== 4) fail.push(`${t.id}:${s.idx} 묻는 차례의 다른 말이 넷이어야 해요 (그림만 보고 맞히지 않게)`);
        for (const x of t.picks[k]) {
          if (!PICK_PIC[x.go]?.length || PICK_PIC[x.go].some(([a, b, w, h]) => typeof a !== 'string' && (a < 0 || b < 0 || a + w > 10.01 || b + h > 7.01))) fail.push(`${t.id}: ${x.name} 그림이 없거나 칸 밖이에요`);
          const why = t.steps.filter((y) => y.when === x.go);
          if (why.length !== (k < 2 ? 2 : 0) || (k < 2 && (why[0].type !== 'them' || !why[1].why))) fail.push(`${t.id}: ${x.name}을 고른 까닭 차례가 이상해요`);
        }
      });
      for (const s of t.steps.filter((x) => x.pick || x.why)) if (s.choose.length !== 5 || new Set(s.choose.map((c) => c.ko)).size !== 5 || s.choose.filter((c) => c.kind === 'ok').length !== 2) fail.push(`${t.id}:${s.idx} 보기가 이상해요 ${s.choose.map((c) => c.ko + '/' + c.kind).join()}`);
    }
  }
  // B 어디에 있나 귀
  {
    const PS = await import('../src/lib/pos.js');
    if (PS.POS_LINES.length !== 40 || new Set(PS.POS_LINES.map((l) => l[4])).size !== 40) fail.push('어디에 있나 귀: 서로 다른 마흔 줄이어야 해요');
    const SAY = { up: ['うえ'], under: ['した'], side: ['よこ', 'となり'], in: ['なか'], back: ['うしろ', 'うら'] };
    for (const k of PS.POS_KINDS) if (PS.POS_LINES.filter((l) => l[0] === k.key).length !== 8) fail.push(`어디에 있나 귀: ${k.answer} 여덟 줄이 아니에요`);
    for (const [kind, base, , talk, ja, ko, , say] of PS.POS_LINES) {
      if (!talkById(talk)) fail.push(`어디에 있나 귀: 없는 대화 ${talk}`);
      if (!['desk', 'box', 'shop'].includes(base)) fail.push(`어디에 있나 귀: 없는 그림 ${base}`);
      if (!SAY[kind]?.includes(say) || !PS.POS_WORDS[say] || !ko.includes(PS.POS_WORDS[say][0])) fail.push(`어디에 있나 귀: 자리 말이 안 맞아요 (${ja})`);
      if (Object.values(PS.POS_WORDS).filter(([w]) => ko.includes(' ' + w)).length !== 1) fail.push(`어디에 있나 귀: 한 줄에 자리 말이 하나여야 해요 (${ko})`);
    }
    for (let d = 0; d < 40; d++) {
      const seen = new Set();
      for (let n = 0; n < 4; n++) {
        const qs = PS.posRound('d' + d, n); qs.forEach((q) => seen.add(q.ja));
        if (qs.length !== 10 || PS.POS_KINDS.some((k) => qs.filter((q) => q.kind === k.key).length !== 2) || qs.some((q, i) => (i && (q.kind === qs[i - 1].kind || q.options.indexOf(q.answer) === qs[i - 1].options.indexOf(qs[i - 1].answer))) || new Set(q.options).size !== 5 || !q.options.includes(q.answer))) { fail.push('어디에 있나 귀: 한 판이 이상해요'); break; }
      }
      if (seen.size !== 40) { fail.push(`어디에 있나 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
      const ag = PS.posAgain(['in', 'back'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ja)).size !== ag.length || !['in', 'back'].every((k) => ag.some((q) => q.kind === k))) { fail.push('어디에 있나 귀: 놓친 말만 한 판이 이상해요'); break; }
    }
  }
  // C 오랜만에 왔을 때
  {
    const B = await import('../src/lib/comeback.js');
    const K = await import('../src/lib/keep.js');
    const today = '2027-01-20';
    const good = (t, day, bad = []) => ({ talkId: t.id, day, bricks: JSON.stringify([...t.steps.map((s, i) => ({ t: s.type === 'them' ? 'mint' : 'coral', s: 0, k: 0, m: bad.includes(i) ? '1' : '' })), { t: 'yellow' }]) });
    const some = GAME_TALKS.filter((t) => B.clearTurns(good(t, today)).length);
    if (some.length < GAME_TALKS.length - 30) fail.push(`귀 풀기: 쓸 수 있는 대화가 ${some.length}개뿐이에요`);
    const plays = some.slice(0, 8).map((t) => good(t, '2027-01-08'));
    const ask = (o = {}) => B.comebackOf({ plays, activeDays: ['2027-01-08'], lastDrill: {}, comeback: null, today, ...o });
    const c = ask();
    if (c?.gap !== 12 || c.lines.length !== 5 || new Set(c.lines.map((l) => l.id)).size !== 5) fail.push('귀 풀기: 열이틀 만이면 다섯 사람의 말 다섯이어야 해요 ' + JSON.stringify(c));
    if (ask({ activeDays: ['2027-01-14'] }) || !ask({ activeDays: ['2027-01-13'] })) fail.push('귀 풀기: 일주일이 넘어야 나와요');
    if (ask({ lastDrill: { may: { ok: 1, total: 10, day: '2027-01-19' } } })) fail.push('귀 풀기: 어제 연습했으면 오랜만이 아니에요');
    if (ask({ comeback: { day: '2027-01-14', skip: true } }) || !ask({ comeback: { day: '2027-01-02' } })) fail.push('귀 풀기: 한 번 권했으면 일주일은 쉬어요');
    if (ask({ plays: [], activeDays: [] }) || ask({ plays: plays.slice(0, 1).map((p) => ({ ...p, bricks: '[]' })) })) fail.push('귀 풀기: 알아듣던 말이 없으면 안 권해요');
    const t0 = some[0]; const i0 = B.clearTurns(good(t0, today))[0];
    if (B.clearTurns(good(t0, today, [i0])).includes(i0)) fail.push('귀 풀기: 놓쳤던 말이 나와요');
    for (const t of some) for (const i of B.clearTurns(good(t, today)).slice(0, 3)) {
      const [q] = B.backQuestions([{ id: t.id, i }], today);
      if (q.options.length !== 5 || new Set(q.options).size !== 5 || !q.options.includes(q.answer) || !q.keys?.length) fail.push(`귀 풀기 ${t.id}:${i} 문제가 이상해요`);
    }
    const S = (n, sp, d) => B.spreadWords(n, sp, d);
    if (S(37, 'normal')?.days.join() !== '10,9,9,9' || S(10, 'normal') || S(11, 'normal')?.days.join() !== '6,5' || S(37, 'normal', 10)?.days.join() !== '0,10,9,9,9') fail.push('밀린 단어 나누기가 이상해요 ' + JSON.stringify([S(37, 'normal'), S(11, 'normal'), S(37, 'normal', 10)]));
    for (const sp of ['slow', 'normal', 'fast']) for (let n = 1; n < 200; n++) for (const d of [0, 1, 4, 30]) {
      const x = S(n, sp, d); if (!x) continue;
      if (x.days.reduce((a, b) => a + b, 0) !== n || x.days[0] !== x.today || Math.max(...x.days) > { slow: 5, normal: 10, fast: 20 }[sp] || B.spreadRows(x.days).reduce((a, r) => a + r[1], 0) !== n || B.spreadRows(x.days).length > 4) { fail.push(`밀린 단어 나누기: ${n}개 ${sp} ${d} → ${x.days}`); break; }
    }
    const m = K.mergeKeep({ comeback: null }, { comeback: { day: '2027-01-02' } }, { comeback: { day: '2027-01-20' } }, { comeback: null, settings: {} });
    if (m.comeback?.day !== '2027-01-20') fail.push('귀 풀기: 두 휴대폰 가운데 나중 날이 남아야 해요');
  }
  // C 그때와 지금 (concept 11-157)
  {
    const T = await import('../src/lib/then.js');
    const K = await import('../src/lib/keep.js');
    const today = '2027-01-20';
    const rowOf = (t, day, w = 2, v = 0) => ({ talkId: t.id, day, turns: t.steps.map((s, i) => `${i}:${s.type === 'them' ? w : 1}:${v}`).join(',') });
    let n = 0;
    for (const t of GAME_TALKS) {
      const turns = T.hearTurns(t, rowOf(t, '2026-12-01').turns);
      if (!turns) continue;
      n += 1;
      const qs = T.thenQuestions(t.id, turns, today);
      for (const q of qs) {
        const src = T.lineAt(t, q.i, 0);
        if (q.options.length !== 5 || new Set(q.options).size !== 5 || !q.options.includes(q.answer)) fail.push(`then ${t.id}:${q.i}: 보기 다섯이 이상해요 ${q.options.join(' / ')}`);
        if (q.options.join() === src.meanings.join()) fail.push(`then ${t.id}:${q.i}: 보기 차례가 그때와 같아요`);
        if (!q.keys?.length) fail.push(`then ${t.id}:${q.i}: 단어가 없어요`);
      }
      for (const [i, s] of t.steps.entries()) if (s.type === 'them') (s.alts || []).forEach((a, k) => { const l = T.lineAt(t, i, k + 1); if (l.ja !== a.ja || !l.meanings.includes(l.mean)) fail.push(`then ${t.id}:${i}: 다른 말투의 뜻이 보기에 없어요`); });
    }
    if (n < GAME_TALKS.length - 12) fail.push(`then: 견줄 수 있는 대화가 ${n}개뿐이에요`);
    const [A, B] = GAME_TALKS.filter((t) => T.hearTurns(t, rowOf(t, today).turns));
    const p = T.thenPick([rowOf(A, '2026-12-01', 1), rowOf(B, '2026-12-10', 2)], [], today);
    if (p?.id !== B.id) fail.push('then: 가장 많이 튕긴 사람이 먼저여야 해요');
    if (T.thenPick([rowOf(A, '2026-12-22')], [], today) || !T.thenPick([rowOf(A, '2026-12-21')], [], today)) fail.push('then: 30일이 지난 것만이어야 해요');
    if (T.thenPick([rowOf(A, '2026-12-01', 0)], [], today)) fail.push('then: 안 튕긴 대화는 권하지 않아요');
    if (T.thenPick([rowOf(A, '2026-12-01', 2, -1)], [], today) || T.thenPick([rowOf(A, '2026-12-01', 2, 9)], [], today)) fail.push('then: 둘이서 한 판 · 없어진 말투는 빼요');
    if (T.thenPick([rowOf(B, '2026-12-01')], [{ id: A.id, was: '2026-11-01', day: '2027-01-14', t: [] }], today) || !T.thenPick([rowOf(B, '2026-12-01')], [{ id: A.id, was: '2026-11-01', day: '2027-01-13', t: [] }], today)) fail.push('then: 일주일에 한 사람이어야 해요');
    if (T.thenPick([rowOf(A, '2026-12-01')], [{ id: A.id, was: '2026-12-01', day: '2027-01-05', t: [] }], today)) fail.push('then: 벌써 견준 판은 또 안 나와야 해요');
    if (T.thenPick([rowOf(A, '2026-12-01')], [], today, [{ talkId: A.id, day: '2027-01-18' }])) fail.push('then: 며칠 전에 만난 사람은 쉬어야 해요');
    const pk = { id: A.id, day: '2026-12-01', turns: [[0, 0, 2], [2, 0, 1], [4, 0, 1]] };
    const up = T.thenResult(pk, [0, 0, 1], today);
    const low = T.thenResult(pk, [2, 2, 1], today);
    if (up.low || !low.low || T.sumOf(up.t, 3) !== 1 || T.thenTitle(up) !== '튕김이 4번에서 1번으로 줄었어요') fail.push('then: 견주기가 이상해요 ' + JSON.stringify([up, low, T.thenTitle(up)]));
    if (T.thenTitle(T.thenResult(pk, [0, 0, 0], today)) !== '네 번 튕기던 말이 이제 다 들려요') fail.push('then: 제목 ' + T.thenTitle(T.thenResult(pk, [0, 0, 0], today)));
    if (T.thenShown([up, low]).length !== 1) fail.push('then: 더 튕긴 날은 기록 칸에 안 나와야 해요');
    if (T.agoText('2026-12-10', today) !== '한 달 전에' || T.agoText('2026-10-20', today) !== '석 달 전에' || T.agoText('2025-12-01', today) !== '일 년도 더 전에' || T.timesText(5) !== '다섯 번' || T.timesText(13) !== '13번') fail.push('then: 말 ' + [T.agoText('2026-12-10', today), T.agoText('2026-10-20', today), T.timesText(5), T.timesText(13)].join(' · '));
    const m = K.mergeKeep({ thenNow: [] }, { thenNow: [up] }, { thenNow: [{ ...low, id: B.id }] }, { thenNow: [], settings: {} });
    if (m.thenNow.length !== 2) fail.push('then: 두 휴대폰의 기록이 안 합쳐져요');
  }

  // C 한 달, 한 해 돌아보기
  const RC = await import('../src/lib/recap.js');
  for (const [day, want] of [['2026-12-24', null], ['2026-12-25', '2026'], ['2027-01-10', '2026'], ['2027-01-11', null], ['2027-02-01', '2027-01'], ['2027-02-05', '2027-01'], ['2027-02-06', null], ['2026-12-03', '2026-11']]) if (RC.recapNow(day) !== want) fail.push(`돌아보기: ${day}에는 ${want}여야 해요 (${RC.recapNow(day)})`);
  {
    const ids = GAME_TALKS.slice(0, 30).map((t) => t.id);
    const rows = ['2026-05-03', '2026-05-20', '2026-07-01', '2026-07-02', '2026-12-28'].flatMap((day, i) => ids.slice(i * 4, i * 4 + 6).map((talkId) => ({ talkId, day })));
    const y = RC.recapOf(rows, [...rows, ...rows], '2026', '2026-12-30');
    if (y.cols.map((c) => c.label).join() !== '5,6,7,8,9,10,11,12') fail.push('돌아보기: 처음 쓴 달부터 이번 달까지여야 해요');
    if (y.floors !== rows.length * 2 || y.cols.reduce((a, c) => a + c.people, 0) !== y.people) fail.push('돌아보기: 층이나 사람 수가 안 맞아요');
    if (y.cols.some((c) => c.h > RC.RECAP_TALL || (c.floors > 0) !== (c.h > 0)) || y.cols[1].talks !== 0) fail.push('돌아보기: 브릭 높이가 이상해요');
    const ws = y.cols.map((c) => c.word?.ko).filter(Boolean); if (new Set(ws).size !== ws.length) fail.push('돌아보기: 자주 들은 말이 겹쳐요');
    const m = RC.recapOf(rows, rows, '2026-05', '2026-12-30'); if (m.cols.length !== 5 || m.cols[0].floors !== 6 || m.cols[2].floors !== 6) fail.push('돌아보기: 한 달이 주로 안 나뉘어요');
    if (RC.recapOf(rows, rows, '2025', '2026-12-30') !== null) fail.push('돌아보기: 없는 해가 나와요');
  }
  // B 누구 귀
  const W = await import('../src/lib/who.js');
  if (W.WHO_LINES.length !== 40 || new Set(W.WHO_LINES.map((l) => l[2])).size !== 40) fail.push('누구 귀: 서로 다른 마흔 줄이어야 해요');
  W.WHO_LINES.forEach((l, i) => {
    const w = W.whoWord(l[0]); const P = W.WHO_PEOPLE[w.person];
    if (!talkById(l[1])) fail.push(`누구 귀: 없는 대화 ${l[1]}`);
    if (l[3].split('{}').length !== 2) fail.push(`누구 귀: 자리표가 하나가 아니에요 (${l[3]})`);
    if (!/^[ぁ-んー]{1,16}$/.test(w.say)) fail.push(`누구 귀 ${l[0]}: 복습 이름이 서버 규칙과 안 맞아요`);
    if ((i >= 32) !== !!P.out || (i >= 24 && i < 32) !== l[5].includes('y') || !!w.pair === !!P.out) fail.push(`누구 귀: 자기 가족 24 · 나에게 묻는 말 8 · 집 밖 8 차례가 달라요 (${l[2]})`);
    if (w.pair && W.whoWord(w.pair).person !== w.person) fail.push(`누구 귀 ${l[0]}: 짝이 다른 사람이에요`);
  });
  for (let d = 0; d < 40; d++) {
    const seen = new Set();
    for (let n = 0; n < 4; n++) {
      const qs = W.whoRound('d' + d, n);
      qs.forEach((q) => seen.add(q.ja));
      if (qs.length !== 10 || qs.filter((q) => q.you).length !== 2 || qs.filter((q) => !q.pair).length !== 2) { fail.push('누구 귀: 한 판의 섞임이 이상해요'); break; }
      if (qs.some((q, i) => i && q.answer === qs[i - 1].answer)) { fail.push(`누구 귀: 같은 답이 이어서 나와요 (d${d} ${n})`); break; }
      if (qs.some((q) => q.options.length !== 5 || new Set(q.options).size !== 5 || !q.options.includes(q.answer) || q.rows.map((r) => r.length).join().replace(/^1,2,2$|^2,2,1$/, '') || (q.options.includes('husband') && q.options.includes('wife')))) { fail.push('누구 귀: 그림이 이상해요'); break; }
    }
    if (seen.size !== 40) { fail.push(`누구 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
    const ag = W.whoAgain(['shujin', 'senpai'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ja)).size !== ag.length || !['shujin', 'senpai'].every((id) => ag.some((q) => q.id === id))) { fail.push('누구 귀: 놓친 말만 한 판이 이상해요'); break; }
  }
  // C 조금씩 열기
  const O = await import('../src/lib/openup.js');
  if ([0, 2, 3, 9, 10].map((n) => O.openStage(n, null)).join('') !== '00112') fail.push('조금씩 열기: 칸이 이상해요');
  if (O.openStage(0, O.openWhy({ trip: { days: 14 } })) !== 2 || O.openStage(0, O.openWhy({ trip: { days: 15 } })) !== 0 || O.openStage(0, O.openWhy({ all: true })) !== 2 || O.openStage(0, O.openWhy({ before: O.usedBefore({ learn: true }) })) !== 2 || O.usedBefore({})) fail.push('조금씩 열기: 처음부터 여는 사람이 이상해요');
  if (O.openNews(1, null, 0) !== 1 || O.openNews(2, 'before', 0) || O.openNews(1, null, 1)) fail.push('조금씩 열기: 열렸어요 줄이 이상해요');
  for (let lv = 1; lv <= 5; lv++) {
    const ts = talksAtLevel(lv).filter((t) => !t.ride);
    const f = O.firstTalks(ts, [], ts[3].id);
    if (f.length !== 3 || f[0] !== ts[3] || new Set(f.map((t) => t.id)).size !== 3) fail.push(`조금씩 열기 Lv${lv}: 처음 대화 셋이 이상해요`);
  }
  // 얼마나 귀 (concept 11-152)
  const M = await import('../src/lib/amount.js');
  if (M.AMOUNT_LINES.length !== 40) fail.push('얼마나 귀: 마흔 줄이어야 해요');
  M.AMOUNT_LINES.forEach((l, i) => {
    const w = M.amountWord(l[0]);
    if (w.n !== Math.floor(i / 8)) fail.push(`얼마나 귀: 단계마다 여덟 줄이 아니에요 (${l[2]})`);
    if (!talkById(l[1])) fail.push(`얼마나 귀: 없는 대화 ${l[1]}`);
    if (l[3].split('{}').length !== 2) fail.push(`얼마나 귀: 자리표가 하나가 아니에요 (${l[3]})`);
    if (!/^[ぁ-んー]{1,16}$/.test(w.say)) fail.push(`얼마나 귀 ${l[0]}: 복습 이름이 서버 규칙과 안 맞아요`);
    if (i % 2 && M.AMOUNT_LINES[i - 1][0] === l[0] && w.n !== 2) fail.push(`얼마나 귀: 짝이 같은 말이에요 (${l[2]})`);
  });
  for (let d = 0; d < 40; d++) {
    const seen = new Set();
    for (let n = 0; n < 4; n++) {
      const qs = M.amountRound('d' + d, n);
      qs.forEach((q) => seen.add(q.ja));
      if (qs.length !== 10 || M.AMOUNT_STEPS.some((s) => qs.filter((q) => q.n === s.n).length !== 2)) { fail.push('얼마나 귀: 한 판이 단계마다 둘씩이 아니에요'); break; }
      if (qs.some((q, i) => i && q.n === qs[i - 1].n)) { fail.push(`얼마나 귀: 같은 답이 이어서 나와요 (d${d} ${n})`); break; }
      if (qs.some((q) => q.options.join('') !== '01234' || q.near.length !== 3 || !q.near.some((w) => w.id === q.id))) { fail.push('얼마나 귀: 보기가 이상해요'); break; }
    }
    if (seen.size !== 40) { fail.push(`얼마나 귀: 네 판에 ${seen.size}줄만 나와요`); break; }
    const ag = M.amountAgain(['hanbunko', 'mattaku'], 'd' + d); if (ag.length < 5 || new Set(ag.map((q) => q.ja)).size !== ag.length || !['hanbunko', 'mattaku'].every((id) => ag.some((q) => q.id === id))) { fail.push('얼마나 귀: 놓친 말만 한 판이 이상해요'); break; }
  }
  // C 소개 화면의 두 마디 = 이자카야 대화의 첫 두 마디
  const { FIRST, firstResume } = await import('../src/lib/firstbrick.js');
  const iz = talkById(FIRST.id); const [z0, z1] = iz.steps;
  if (iz.place !== FIRST.place || iz.partner !== FIRST.partner || z0.line.ja !== FIRST.them.ja || z0.line.ko !== FIRST.them.ko || z0.line.mean !== FIRST.them.mean) fail.push('소개 첫 마디가 이자카야 대사와 달라요');
  if ([...FIRST.means].sort().join('|') !== [...z0.meanings].sort().join('|')) fail.push(`소개 뜻 보기가 달라요 (${z0.meanings.join(' / ')})`);
  if (FIRST.says.map((o) => o[1]).sort().join('|') !== z1.choose.map((o) => o.ko).sort().join('|')) fail.push(`소개 대답 보기가 달라요 (${z1.choose.map((o) => o.ko).join(' / ')})`);
  for (const [ja, ko, mean, k] of FIRST.says) {
    const c = z1.choose.find((o) => o.ko === ko);
    if (!c || c.ja !== ja || c.mean !== mean || (c.kind === 'ok') !== (k >= 0) || (k >= 0 && z1.options[k].natural.ko !== ko)) fail.push(`소개 대답이 대사와 달라요 (${ko}) ${JSON.stringify(c)}`);
  }
  const rs = firstResume(iz, { missThem: 1, missMe: 0, say: 1 });
  if (rs.si !== 2 || rs.bricks.length !== 2 || rs.bricks[0].missing !== '1' || !rs.stats.missed.length || rs.stats.answers[1] !== z1.options[1].natural.ko) fail.push('소개에서 이어 가는 탑이 이상해요');
  // C 동네 한 장
  const T = await import('../src/lib/town.js');
  const { BUILDS } = await import('../src/content/art.js');
  for (let lv = 1; lv <= 5; lv++) {
    const talks = talksAtLevel(lv).filter((t) => !t.ride);
    const tw = T.townOf(talks, [talks[0].id]);
    if (tw.length !== 6 || tw.reduce((a, b) => a + b.total, 0) !== talks.length || tw.reduce((a, b) => a + b.done, 0) !== 1) fail.push(`동네 Lv${lv}: 건물 여섯에 대화가 다 안 들어가요`);
    if (tw.some((b) => !BUILDS[b.art])) fail.push(`동네 Lv${lv}: 없는 건물 그림`);
  }
  for (const n of [5, 9, 14]) for (const total of [1, 3, 23]) for (let d = 0; d <= total; d++) {
    const up = T.townCells(n, d, total).filter((c) => c === 'ok').length;
    if ((d === 0) !== (up === 0) || (d === total) !== (up === n)) { fail.push(`동네: ${total}곳 중 ${d}곳인데 ${n}조각 중 ${up}조각`); break; }
  }
  const l3 = talksAtLevel(1).slice(0, 4);
  if (T.townOrder(l3, [l3[0].id], [l3[2].id], l3[3].id).map((t) => l3.indexOf(t)).join() !== '2,3,1,0') fail.push('동네: 안 목록 차례는 하던 것 → 다음 → 안 한 곳 → 끝낸 곳');
}
if (fail.length) {
  console.log(`✗ 나눠 쓰는 규칙 묶음 ${fail.length}곳\n` + fail.map((x) => '  ' + x).join('\n'));
  process.exit(1);
}
console.log(`나눠 쓰는 규칙 묶음 ${CORE.length}개 파일: 문제 없음`);
