// 말끝 귀 (시안 34 C, concept 11-145): 같은 단어인데 끝소리만 다른 짧은 말을 듣고 뜻을 골라요 (먹었어 · 안 먹어 · 먹고 싶어 · 먹어 봐 · 먹자)
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요. 문법 이름은 쓰지 않고 뜻으로만 말해요
import { hearMap } from './tell.js';

/** 끝소리 다섯 [키, 끝소리(한글), 하고 싶은 말, 일본어] */
export const END_KINDS = [
  ['ta', '-따', '했어', 'た'],
  ['nai', '-나이', '안 해', 'ない'],
  ['tai', '-따이', '하고 싶어', 'たい'],
  ['te', '-떼', '해 줘', 'て'],
  ['you', '-요-', '하자', 'よう'],
];
export const endKind = (k) => END_KINDS.find((x) => x[0] === k);

/**
 * 단어 열둘: { id, talk: 말하는 사람이 나오는 대화, pre: 앞말 [일본어, 한글, 뜻],
 *   forms: 끝소리 순서대로 [일본어 앞, 일본어 끝, 가나, 한글 앞, 한글 끝, 뜻] }
 * 앞말은 다섯 줄이 똑같아요. 끝소리로만 갈라지게요
 */
export const END_VERBS = [
  { id: 'eat', talk: 'nomikai', pre: ['これ、', '코레,', '이거'], forms: [
    ['食べ', 'た', 'たべた', '타베', '따', '먹었어'], ['食べ', 'ない', 'たべない', '타베', '나이', '안 먹어'], ['食べ', 'たい', 'たべたい', '타베', '따이', '먹고 싶어'],
    ['食べ', 'て', 'たべて', '타베', '떼', '먹어 봐'], ['食べ', 'よう', 'たべよう', '타베', '요-', '먹자']] },
  { id: 'go', talk: 'festival', pre: ['先に', '사끼니', '먼저'], forms: [
    ['いっ', 'た', 'いった', '잇', '따', '갔어'], ['いか', 'ない', 'いかない', '이까', '나이', '안 가'], ['いき', 'たい', 'いきたい', '이끼', '따이', '가고 싶어'],
    ['いっ', 'て', 'いって', '잇', '떼', '가 있어'], ['い', 'こう', 'いこう', '이', '꼬-', '가자']] },
  { id: 'drink', talk: 'bar2', pre: ['お茶、', '오챠,', '차'], forms: [
    ['飲ん', 'だ', 'のんだ', '논', '다', '마셨어'], ['飲ま', 'ない', 'のまない', '노마', '나이', '안 마셔'], ['飲み', 'たい', 'のみたい', '노미', '따이', '마시고 싶어'],
    ['飲ん', 'で', 'のんで', '논', '데', '마셔 봐'], ['飲', 'もう', 'のもう', '노', '모-', '마시자']] },
  { id: 'see', talk: 'seaside', pre: ['海、', '우미,', '바다'], forms: [
    ['見', 'た', 'みた', '미', '따', '봤어'], ['見', 'ない', 'みない', '미', '나이', '안 봐'], ['見', 'たい', 'みたい', '미', '따이', '보고 싶어'],
    ['見', 'て', 'みて', '미', '떼', '봐 봐'], ['見', 'よう', 'みよう', '미', '요-', '보자']] },
  { id: 'buy', talk: 'arcade', pre: ['これ、', '코레,', '이거'], forms: [
    ['買っ', 'た', 'かった', '캇', '따', '샀어'], ['買わ', 'ない', 'かわない', '카와', '나이', '안 사'], ['買い', 'たい', 'かいたい', '카이', '따이', '사고 싶어'],
    ['買っ', 'て', 'かって', '캇', '떼', '사 줘'], ['買', 'おう', 'かおう', '카', '오-', '사자']] },
  { id: 'come', talk: 'yatai', pre: ['ここに', '코꼬니', '여기'], forms: [
    ['来', 'た', 'きた', '키', '따', '왔어'], ['来', 'ない', 'こない', '코', '나이', '안 와'], ['来', 'たい', 'きたい', '키', '따이', '오고 싶어'],
    ['来', 'て', 'きて', '키', '떼', '와 줘'], ['来', 'よう', 'こよう', '코', '요-', '오자']] },
  { id: 'wait', talk: 'themepark', pre: ['ここで', '코꼬데', '여기서'], forms: [
    ['待っ', 'た', 'まった', '맛', '따', '기다렸어'], ['待た', 'ない', 'またない', '마따', '나이', '안 기다려'], ['待ち', 'たい', 'まちたい', '마찌', '따이', '기다리고 싶어'],
    ['待っ', 'て', 'まって', '맛', '떼', '기다려 줘'], ['待', 'とう', 'まとう', '마', '또-', '기다리자']] },
  { id: 'sit', talk: 'hanabi', pre: ['ここに', '코꼬니', '여기'], forms: [
    ['座っ', 'た', 'すわった', '스왓', '따', '앉았어'], ['座ら', 'ない', 'すわらない', '스와라', '나이', '안 앉아'], ['座り', 'たい', 'すわりたい', '스와리', '따이', '앉고 싶어'],
    ['座っ', 'て', 'すわって', '스왓', '떼', '앉아 줘'], ['座', 'ろう', 'すわろう', '스와', '로-', '앉자']] },
  { id: 'shoot', talk: 'photo', pre: ['写真、', '샤싱,', '사진'], forms: [
    ['撮っ', 'た', 'とった', '톳', '따', '찍었어'], ['撮ら', 'ない', 'とらない', '토라', '나이', '안 찍어'], ['撮り', 'たい', 'とりたい', '토리', '따이', '찍고 싶어'],
    ['撮っ', 'て', 'とって', '톳', '떼', '찍어 줘'], ['撮', 'ろう', 'とろう', '토', '로-', '찍자']] },
  { id: 'rest', talk: 'ropeway', pre: ['今日は', '쿄-와', '오늘은'], forms: [
    ['休ん', 'だ', 'やすんだ', '야슨', '다', '쉬었어'], ['休ま', 'ない', 'やすまない', '야스마', '나이', '안 쉬어'], ['休み', 'たい', 'やすみたい', '야스미', '따이', '쉬고 싶어'],
    ['休ん', 'で', 'やすんで', '야슨', '데', '쉬어'], ['休', 'もう', 'やすもう', '야스', '모-', '쉬자']] },
  { id: 'ride', talk: 'busstop', pre: ['このバス、', '코노 바스,', '이 버스'], forms: [
    ['乗っ', 'た', 'のった', '놋', '따', '탔어'], ['乗ら', 'ない', 'のらない', '노라', '나이', '안 타'], ['乗り', 'たい', 'のりたい', '노리', '따이', '타고 싶어'],
    ['乗っ', 'て', 'のって', '놋', '떼', '타'], ['乗', 'ろう', 'のろう', '노', '로-', '타자']] },
  { id: 'talk', talk: 'guesthouse3', pre: ['日本語で', '니홍고데', '일본어로'], forms: [
    ['話し', 'た', 'はなした', '하나시', '따', '말했어'], ['話さ', 'ない', 'はなさない', '하나사', '나이', '말 안 해'], ['話し', 'たい', 'はなしたい', '하나시', '따이', '말하고 싶어'],
    ['話し', 'て', 'はなして', '하나시', '떼', '말해 줘'], ['話', 'そう', 'はなそう', '하나', '소-', '말하자']] },
];
export const END_ROUND = 10;
/** "놓친 끝소리만"에서 놓친 끝소리가 나오는 문제 수 (나머지는 다른 끝소리. 답이 뻔하지 않게) */
export const END_FOCUS = 6;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const formOf = (v, i) => {
  const [jh, jt, kana, head, tail, mean] = v.forms[i];
  return { kind: END_KINDS[i][0], head, tail, ko: head + tail, mean, kana, say: `${v.pre[0]}${jh}${jt}。`, word: jh + jt };
};

/** 단어 하나 + 끝소리 → 문제 { ja, ko, pre, say, head, tail, mean: 줄 전체 뜻, options, answer, others: 다른 끝소리 넷 } */
export function endQuestion(v, i, seed) {
  const f = formOf(v, i);
  return {
    ...f, verb: v.id, talk: v.talk, ja: v.pre[0] + f.word, pre: v.pre[1], ko: `${v.pre[1]} ${f.ko}`, short: f.ko, line: `${v.pre[2]} ${f.mean}`,
    options: shuffleR(v.forms.map((x) => x[5]), rng('eq:' + seed)), answer: f.mean,
    tell: hearMap(v.forms.map((x, k) => [x[5], formOf(v, k).say, `${v.pre[1]} ${formOf(v, k).ko}`]).filter((_, k) => k !== i)),
    others: v.forms.map((_, k) => k).filter((k) => k !== i).map((k) => formOf(v, k)),
  };
}

/**
 * 한 판 10문제: 단어 열이 한 번씩, 끝소리 다섯이 두 번씩. "한 판 더"를 여섯 번 누르면 60줄을 다 만나요
 * only: 놓친 끝소리 키들. 있으면 6문제는 그 끝소리에서, 4문제는 다른 끝소리에서
 */
export function endRound(day, n = 0, only = []) {
  const verbs = shuffleR(END_VERBS, rng(`end:${day}`));
  const idx = END_KINDS.map((_, i) => i);
  const hit = idx.filter((i) => only.includes(END_KINDS[i][0]));
  const rest = idx.filter((i) => !hit.includes(i));
  const slots = hit.length && rest.length
    ? Array.from({ length: END_ROUND }, (_, k) => (k < END_FOCUS ? hit[k % hit.length] : rest[(n + k) % rest.length]))
    : idx.flatMap((i) => [i, i]);
  const list = slots.map((i, k) => [verbs[(n * 2 + k) % verbs.length], i]);
  return shuffleR(list, rng(`end:${day}:${n}:${only.join()}`)).map(([v, i], k) => endQuestion(v, i, `${day}:${n}:${k}`));
}

/** 놓친 문제 → 복습 단어 */
export const endWords = (qs) => [...new Map(qs.map((q) => ['end:' + q.kana, { key: 'end:' + q.kana, ko: q.short, mean: q.mean, say: q.word }])).values()];

/** 이번 판에 놓친 끝소리 키 (많이 놓친 것부터) */
export function missedEnds(qs, marks) {
  const n = {};
  qs.forEach((q, i) => { if (marks[i] === 'miss') n[q.kind] = (n[q.kind] || 0) + 1; });
  return END_KINDS.map((k) => k[0]).filter((k) => n[k]).sort((a, b) => n[b] - n[a]);
}

/** 지금까지 끝소리마다 [놓친 수, 들은 수]에 이번 판을 더해요 */
export function addEnds(log, qs, marks) {
  const out = { ...(log || {}) };
  qs.forEach((q, i) => {
    if (!marks[i]) return;
    const [m, t] = Array.isArray(out[q.kind]) ? out[q.kind] : [0, 0];
    out[q.kind] = [m + (marks[i] === 'miss' ? 1 : 0), t + 1];
  });
  return out;
}
