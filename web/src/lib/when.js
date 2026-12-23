// 언제 귀 (시안 35 C, concept 11-146): 짧은 말을 듣고 언제 얘기인지 시간 줄 위 브릭 다섯 개에서 골라요 (어제야, 내일이야?)
// 날짜 · 시각은 숫자 귀에 있어서, 여기는 숫자가 없는 말만 (아까 · 모레 · 곧)
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

/**
 * 때를 나타내는 말 스물넷, 옛날부터 앞으로 순서대로
 * { id, side: -1 지난 일 | 0 지금 | 1 앞으로, ja, kana, ko, mean, pair: 헷갈리는 짝, not: 보기에 같이 두지 않을 말(뜻이 겹쳐요),
 *   lines: [[대화, 일본어, 한글("{}" 자리에 그 말), 뜻, 반말이면 1]] × 2 }
 */
export const WHEN_WORDS = [
  { id: 'mukashi', side: -1, ja: '昔', kana: 'むかし', ko: '무까시', mean: '옛날', pair: 'itsuka', not: ['kyonen'], lines: [
    ['seaside', 'ここ、昔は海だったんですよ。', '코꼬, {}와 우미닷딴데스요', '여기, 옛날엔 바다였어요'],
    ['izakaya', '昔、ソウルに住んでたんだ。', '{}, 소-루니 슨데딴다', '옛날에 서울에 살았어', 1]] },
  { id: 'kyonen', side: -1, ja: '去年', kana: 'きょねん', ko: '쿄넨', mean: '작년', pair: 'rainen', not: ['mukashi'], lines: [
    ['plane', '去年、韓国に行きましたよ。', '{}, 캉코꾸니 이끼마시따요', '작년에 한국에 갔어요'],
    ['cafe', 'このお店、去年できたんです。', '코노 오미세, {} 데끼딴데스', '이 가게, 작년에 생겼어요']] },
  { id: 'sengetsu', side: -1, ja: '先月', kana: 'せんげつ', ko: '셍게쯔', mean: '지난달', pair: 'raigetsu', not: ['konomae'], lines: [
    ['laundry', '先月、引っ越してきたんです。', '{}, 힉꼬시떼 키딴데스', '지난달에 이사 왔어요'],
    ['guesthouse', '先月は、ずっと雨だったよ。', '{}와, 즛또 아메닷따요', '지난달엔 계속 비가 왔어', 1]] },
  { id: 'senshu', side: -1, ja: '先週', kana: 'せんしゅう', ko: '센슈-', mean: '지난주', pair: 'raishu', not: ['konomae'], lines: [
    ['omiyage', '先週、お祭りだったんですよ。', '{}, 오마쯔리닷딴데스요', '지난주에 축제였어요'],
    ['guesthouse2', '先週からここにいるの。', '{}까라 코꼬니 이루노', '지난주부터 여기 있어', 1]] },
  { id: 'konomae', side: -1, ja: 'この前', kana: 'このまえ', ko: '코노마에', mean: '요전에', pair: 'kondo', not: ['sengetsu', 'senshu', 'ototoi', 'kino', 'yube'], lines: [
    ['izakaya2', 'この前、テレビで見たよ。', '{}, 테레비데 미따요', '요전에 텔레비전에서 봤어', 1],
    ['park', 'この前も、ここで会いましたね。', '{}모, 코꼬데 아이마시따네', '요전에도 여기서 만났죠']] },
  { id: 'ototoi', side: -1, ja: 'おととい', kana: 'おととい', ko: '오또또이', mean: '그저께', pair: 'asatte', not: ['konomae'], lines: [
    ['ryokan', 'おととい、雪が降ったんですよ。', '{}, 유끼가 훗딴데스요', '그저께 눈이 왔어요'],
    ['guesthouse', 'おとといから、泊まってるの。', '{}까라, 토맛떼루노', '그저께부터 묵고 있어', 1]] },
  { id: 'kino', side: -1, ja: '昨日', kana: 'きのう', ko: '키노-', mean: '어제', pair: 'kyo', not: ['yube', 'konomae'], lines: [
    ['ramen', '昨日、あの店に行きました。', '{}, 아노 미세니 이끼마시따', '어제 그 가게에 갔어요'],
    ['taxi', '昨日は暑かったですね。', '{}와 아쯔깟따데스네', '어제는 더웠죠']] },
  { id: 'yube', side: -1, ja: 'ゆうべ', kana: 'ゆうべ', ko: '유-베', mean: '어젯밤', pair: 'komban', not: ['kino', 'konomae'], lines: [
    ['guesthouse3', 'ゆうべ、地震あったよね。', '{}, 지싱 앗따요네', '어젯밤에 지진 있었지', 1],
    ['hotel', 'ゆうべは、よく眠れましたか？', '{}와, 요꾸 네무레마시따까?', '어젯밤엔 잘 주무셨어요?']] },
  { id: 'kesa', side: -1, ja: '今朝', kana: 'けさ', ko: '케사', mean: '오늘 아침', pair: 'komban', not: ['sakki', 'kyo'], lines: [
    ['shinkansen', '今朝、富士山が見えましたよ。', '{}, 후지산가 미에마시따요', '오늘 아침에 후지산이 보였어요'],
    ['sushi', 'この魚、今朝とれたんだ。', '코노 사까나, {} 토레딴다', '이 생선, 오늘 아침에 잡혔어', 1]] },
  { id: 'sakki', side: -1, ja: 'さっき', kana: 'さっき', ko: '삭끼', mean: '아까', pair: 'atode', not: ['kesa', 'tatta', 'kyo'], lines: [
    ['platform', 'さっき、ホームで会いましたよね？', '{}, 호-무데 아이마시따요네?', '아까 승강장에서 만났죠?'],
    ['yatai', 'さっきのお店、おいしかったね。', '{}노 오미세, 오이시깟따네', '아까 그 가게, 맛있었지', 1]] },
  { id: 'tatta', side: -1, ja: 'たった今', kana: 'たったいま', ko: '탓따이마', mean: '방금', pair: 'sugu', not: ['sakki', 'ima', 'kyo'], lines: [
    ['busstop', 'バスは、たった今出ましたよ。', '바스와, {} 데마시따요', '버스는 방금 떠났어요'],
    ['guesthouse2', 'たった今、着いたところ。', '{}, 쯔이따 토꼬로', '방금 막 도착했어', 1]] },
  { id: 'ima', side: 0, ja: '今', kana: 'いま', ko: '이마', mean: '지금', pair: 'tatta', not: ['tatta', 'kyo', 'sugu'], lines: [
    ['arckiyo1', '今、お茶をいれますね。', '{}, 오챠오 이레마스네', '지금 차 드릴게요'],
    ['sakura', '桜は、今が満開なんですよ。', '사꾸라와, {}가 망까이난데스요', '벚꽃은 지금 활짝 폈어요']] },
  { id: 'kyo', side: 0, ja: '今日', kana: 'きょう', ko: '쿄-', mean: '오늘', pair: 'kino', not: ['kesa', 'sakki', 'tatta', 'ima', 'sugu', 'atode', 'komban'], lines: [
    ['park2', '今日は、お休みなんです。', '{}와, 오야스미난데스', '오늘은 쉬는 날이에요'],
    ['bar', '今日、誕生日なんだ。', '{}, 탄죠-비난다', '오늘 생일이야', 1]] },
  { id: 'sugu', side: 1, ja: 'もうすぐ', kana: 'もうすぐ', ko: '모-스구', mean: '곧', pair: 'sakki', not: ['ima', 'kyo', 'atode', 'komban'], lines: [
    ['hanabi', 'もうすぐ、花火が始まるよ。', '{}, 하나비가 하지마루요', '곧 불꽃놀이가 시작돼', 1],
    ['taxi', 'もうすぐ着きますよ。', '{} 쯔끼마스요', '곧 도착해요']] },
  { id: 'atode', side: 1, ja: 'あとで', kana: 'あとで', ko: '아또데', mean: '이따가', pair: 'sakki', not: ['sugu', 'kyo', 'komban', 'kondo'], lines: [
    ['askphoto', 'あとで写真送るね。', '{} 샤싱 오꾸루네', '이따가 사진 보낼게', 1],
    ['ryokan', 'あとで、お部屋に行きますね。', '{}, 오헤야니 이끼마스네', '이따가 방으로 갈게요']] },
  { id: 'komban', side: 1, ja: '今晩', kana: 'こんばん', ko: '콤방', mean: '오늘 밤', pair: 'yube', not: ['sugu', 'atode', 'kyo'], lines: [
    ['festival', '今晩、お祭りがあるよ。', '{}, 오마쯔리가 아루요', '오늘 밤에 축제가 있어', 1],
    ['bar2', '今晩、一緒に飲みませんか？', '{}, 잇쇼니 노미마셍까?', '오늘 밤 같이 안 마실래요?']] },
  { id: 'ashita', side: 1, ja: '明日', kana: 'あした', ko: '아시따', mean: '내일', pair: 'asatte', not: ['kondo'], lines: [
    ['summit', '明日は、晴れるといいね。', '{}와, 하레루또 이-네', '내일은 맑으면 좋겠다', 1],
    ['nomikai', '明日、どこに行くんですか？', '{}, 도꼬니 이꾼데스까?', '내일 어디 가요?']] },
  { id: 'asatte', side: 1, ja: 'あさって', kana: 'あさって', ko: '아삿떼', mean: '모레', pair: 'ototoi', not: ['kondo'], lines: [
    ['guesthouse', '花火は、あさってだよ。', '하나비와, {}다요', '불꽃놀이는 모레야', 1],
    ['shinkansen2', 'あさって、東京に帰るんです。', '{}, 토-꾜-니 카에룬데스', '모레 도쿄로 돌아가요']] },
  { id: 'raishu', side: 1, ja: '来週', kana: 'らいしゅう', ko: '라이슈-', mean: '다음 주', pair: 'senshu', not: ['kondo'], lines: [
    ['cafe', 'この店、来週から休みなんです。', '코노 미세, {}까라 야스미난데스', '이 가게, 다음 주부터 쉬어요'],
    ['onsen', '来週、娘が来るの。', '{}, 무스메가 쿠루노', '다음 주에 딸이 와', 1]] },
  { id: 'saraishu', side: 1, ja: '再来週', kana: 'さらいしゅう', ko: '사라이슈-', mean: '다다음 주', pair: 'raishu', not: ['kondo'], lines: [
    ['laundry', '引っ越しは、再来週です。', '힉꼬시와, {}데스', '이사는 다다음 주예요'],
    ['karaoke', '再来週、また会おうよ。', '{}, 마따 아오-요', '다다음 주에 또 만나자', 1]] },
  { id: 'raigetsu', side: 1, ja: '来月', kana: 'らいげつ', ko: '라이게쯔', mean: '다음 달', pair: 'sengetsu', not: ['kondo'], lines: [
    ['gate', '来月、ソウルに行くんです。', '{}, 소-루니 이꾼데스', '다음 달에 서울에 가요'],
    ['yatai', '来月は、もう春だね。', '{}와, 모- 하루다네', '다음 달은 벌써 봄이네', 1]] },
  { id: 'kondo', side: 1, ja: '今度', kana: 'こんど', ko: '콘도', mean: '다음에', pair: 'konomae', not: ['atode', 'ashita', 'asatte', 'raishu', 'saraishu', 'raigetsu', 'rainen', 'itsuka'], lines: [
    ['kitchen', '今度、韓国料理を教えてね。', '{}, 캉코꾸 료-리오 오시에떼네', '다음에 한국 요리 가르쳐 줘', 1],
    ['ryokan', '今度は、春に来てくださいね。', '{}와, 하루니 키떼 쿠다사이네', '다음에는 봄에 오세요']] },
  { id: 'rainen', side: 1, ja: '来年', kana: 'らいねん', ko: '라이넹', mean: '내년', pair: 'kyonen', not: ['kondo', 'itsuka'], lines: [
    ['arcade', '来年、大学を卒業するんです。', '{}, 다이가꾸오 소쯔교-스룬데스', '내년에 대학을 졸업해요'],
    ['farewell', '来年も、ここで会おうね。', '{}모, 코꼬데 아오-네', '내년에도 여기서 만나자', 1]] },
  { id: 'itsuka', side: 1, ja: 'いつか', kana: 'いつか', ko: '이쯔까', mean: '언젠가', pair: 'mukashi', not: ['kondo', 'rainen'], lines: [
    ['karaoke', 'いつか、韓国に住んでみたいな。', '{}, 캉코꾸니 슨데 미따이나', '언젠가 한국에 살아 보고 싶어', 1],
    ['summit', 'いつか、一緒に山に登りましょう。', '{}, 잇쇼니 야마니 노보리마쇼-', '언젠가 같이 산에 올라요']] },
];
export const whenWord = (id) => WHEN_WORDS.find((w) => w.id === id);
const orderOf = (id) => WHEN_WORDS.findIndex((w) => w.id === id);

/** 끝 화면 "내 시간 줄": [왼쪽 이름, 그 줄의 말들] */
export const WHEN_ROWS = [
  ['예전', ['mukashi', 'kyonen']],
  ['지난번', ['sengetsu', 'senshu', 'konomae']],
  ['어제쯤', ['ototoi', 'kino', 'yube']],
  ['조금 전', ['kesa', 'sakki', 'tatta']],
  ['지금', ['ima', 'kyo']],
  ['조금 뒤', ['sugu', 'atode', 'komban']],
  ['내일쯤', ['ashita', 'asatte']],
  ['다음번', ['raishu', 'saraishu', 'raigetsu']],
  ['나중', ['kondo', 'rainen', 'itsuka']],
];

export const WHEN_ROUND = 10;
/** "놓친 말만 다시"가 너무 짧지 않게 */
export const WHEN_MIN = 5;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const clash = (a, b) => a.id === b.id || a.not.includes(b.id) || b.not.includes(a.id);

/** 시간 줄 다섯 칸: 답 + 헷갈리는 짝 + 나머지. 지난 일과 앞으로가 둘씩 있고, 서로 뜻이 안 겹치고, 언제나 옛날 → 앞으로 순서 */
function slotsOf(w, r) {
  const pair = whenWord(w.pair);
  for (let t = 0; t < 60; t++) {
    const out = clash(w, pair) ? [w] : [w, pair];
    for (const x of shuffleR(WHEN_WORDS, r)) {
      if (out.length >= 5) break;
      if (out.some((o) => clash(o, x)) || out.filter((o) => o.side === x.side).length >= 3) continue;
      out.push(x);
    }
    if (out.length === 5 && [-1, 1].every((s) => out.filter((o) => o.side === s).length >= 2)) return out.sort((a, b) => orderOf(a.id) - orderOf(b.id));
  }
  throw new Error(`언제 귀 ${w.id}: 시간 줄 다섯 칸을 못 채워요`);
}

/** 말 하나 + 몇 번째 줄 → 문제 { ja, ko, pre, post, word, wordMean, pair, options: 시간 줄 다섯 칸, now: "지금" 자리(%), answer } */
export function whenQuestion(w, i, seed) {
  const [talk, ja, ko, mean, casual] = w.lines[i];
  const [pre, post] = ko.split('{}');
  const slots = slotsOf(w, rng('wq:' + seed));
  const before = slots.filter((x) => x.side < 0).length;
  const now = ((before + (slots.some((x) => x.side === 0) ? 0.5 : 0)) / 5) * 100;
  const pair = whenWord(w.pair);
  return {
    id: w.id, talk, ja, say: ja, ko: pre + w.ko + post, pre, post, mean, casual: !!casual,
    word: { ko: w.ko, mean: w.mean, say: w.kana }, pair: { ko: pair.ko, mean: pair.mean, say: pair.kana },
    options: slots.map((x) => x.mean), answer: w.mean, now,
  };
}

/**
 * 한 판 10문제. 하루에 스물네 개를 섞어 두고 "한 판 더"를 누를 때마다 이어서 나와요 (세 판이면 다 만나요)
 * only: 놓친 말 id들. 있으면 그 말마다 두 줄 모두, 모자라면 다른 말로 다섯 문제까지
 */
export function whenRound(day, n = 0, only = []) {
  const deck = shuffleR(WHEN_WORDS, rng(`whn:${day}`));
  let list;
  if (only.length) {
    const miss = deck.filter((w) => only.includes(w.id)).slice(0, WHEN_ROUND / 2);
    list = miss.flatMap((w) => [[w, 0], [w, 1]]);
    for (const w of deck.slice(n % deck.length).concat(deck)) if (list.length < WHEN_MIN && !only.includes(w.id) && !list.some((x) => x[0] === w)) list.push([w, n % 2]);
    list = shuffleR(list, rng(`whn:${day}:${n}:${only.join()}`));
  } else {
    list = Array.from({ length: WHEN_ROUND }, (_, k) => {
      const at = n * WHEN_ROUND + k;
      return [deck[at % deck.length], (Math.floor(at / deck.length) + orderOf(deck[at % deck.length].id)) % 2];
    });
  }
  return list.map(([w, i], k) => whenQuestion(w, i, `${day}:${n}:${k}`));
}

/** 놓친 문제 → 복습 단어 */
export const whenWords = (qs) => [...new Map(qs.map((q) => ['whn:' + q.word.say, { key: 'whn:' + q.word.say, ...q.word }])).values()];

/** 이번 판에 놓친 말 id */
export const missedWhen = (qs, marks) => [...new Set(qs.filter((_, i) => marks[i] === 'miss').map((q) => q.id))];

/** 내 시간 줄 { 말 id: 1 알아들음 | 0 놓침 }에 이번 판을 더해요. 한 판에 두 번 나온 말은 한 번이라도 놓쳤으면 놓친 것 */
export function addWhen(log, qs, marks) {
  const now = {};
  qs.forEach((q, i) => { if (marks[i]) now[q.id] = marks[i] === 'miss' ? 0 : (now[q.id] ?? 1); });
  return { ...(log || {}), ...now };
}
