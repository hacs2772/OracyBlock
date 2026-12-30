// 누구 귀 (시안 42 B, concept 11-153): 하하 · 슈진 · 무스메. 듣고 누구 얘기인지 가족 그림에서 골라요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

/** 사람: id → { name 그림에 적는 이름, row 0 위 · 1 가운데 · 2 아래, out 집 밖 사람 } */
export const WHO_PEOPLE = {
  mother: { name: '어머니', row: 0 }, father: { name: '아버지', row: 0 }, grandma: { name: '할머니', row: 0 },
  husband: { name: '남편', row: 1 }, wife: { name: '아내', row: 1 }, bro: { name: '형, 오빠', row: 1 }, sis: { name: '누나, 언니', row: 1 }, ybro: { name: '남동생', row: 1 }, ysis: { name: '여동생', row: 1 },
  daughter: { name: '딸', row: 2 }, son: { name: '아들', row: 2 }, grandchild: { name: '손주', row: 2 },
  boss: { name: '상사', row: 0, out: true }, senior: { name: '선배', row: 0, out: true }, mate: { name: '동료', row: 1, out: true }, friend: { name: '친구', row: 1, out: true }, neighbor: { name: '이웃', row: 1, out: true }, junior: { name: '후배', row: 2, out: true },
};
/** 말 하나: id → [사람, 일본어 소리, 한글 발음, 뜻, 짝(자기 가족 ↔ 상대 가족)] */
const WORDS = {
  haha: ['mother', 'はは', '하하', '어머니', 'okaasan'], okaasan: ['mother', 'おかあさん', '오까-상', '어머니', 'haha'],
  chichi: ['father', 'ちち', '치치', '아버지', 'otousan'], otousan: ['father', 'おとうさん', '오또-상', '아버지', 'chichi'],
  sobo: ['grandma', 'そぼ', '소보', '할머니', 'obaasan'], obaasan: ['grandma', 'おばあさん', '오바-상', '할머니', 'sobo'],
  shujin: ['husband', 'しゅじん', '슈진', '남편', 'goshujin'], danna: ['husband', 'だんな', '단나', '남편', 'goshujin'], goshujin: ['husband', 'ごしゅじん', '고슈진', '남편분', 'shujin'],
  tsuma: ['wife', 'つま', '쯔마', '아내', 'okusan'], okusan: ['wife', 'おくさん', '옥상', '아내분', 'tsuma'],
  ani: ['bro', 'あに', '아니', '형, 오빠', 'oniisan'], oniisan: ['bro', 'おにいさん', '오니-상', '형, 오빠', 'ani'],
  ane: ['sis', 'あね', '아네', '누나, 언니', 'oneesan'], oneesan: ['sis', 'おねえさん', '오네-상', '누나, 언니', 'ane'],
  otouto: ['ybro', 'おとうと', '오또-또', '남동생', 'otoutosan'], otoutosan: ['ybro', 'おとうとさん', '오또-또상', '남동생분', 'otouto'],
  imouto: ['ysis', 'いもうと', '이모-또', '여동생', 'imoutosan'], imoutosan: ['ysis', 'いもうとさん', '이모-또상', '여동생분', 'imouto'],
  musume: ['daughter', 'むすめ', '무스메', '딸', 'musumesan'], musumesan: ['daughter', 'むすめさん', '무스메상', '따님', 'musume'],
  musuko: ['son', 'むすこ', '무스꼬', '아들', 'musukosan'], musukosan: ['son', 'むすこさん', '무스꼬상', '아드님', 'musuko'],
  mago: ['grandchild', 'まご', '마고', '손주', 'omagosan'], omagosan: ['grandchild', 'おまごさん', '오마고상', '손주분', 'mago'],
  joushi: ['boss', 'じょうし', '죠-시', '상사'], senpai: ['senior', 'せんぱい', '셈빠이', '선배'], douryou: ['mate', 'どうりょう', '도-료-', '동료'],
  tomodachi: ['friend', 'ともだち', '토모다찌', '친구'], kinjo: ['neighbor', 'きんじょのひと', '킨죠노 히또', '이웃'], tonari: ['neighbor', 'となりのひと', '토나리노 히또', '옆집 사람'], kouhai: ['junior', 'こうはい', '코-하이', '후배'],
};
/** 말 하나 { id, person, say, ko, mean, pair } */
export const whoWord = (id) => {
  const [person, say, ko, mean, pair] = WORDS[id];
  return { id, person, say, ko, mean, pair: pair || null };
};

/** [말, 대화(말하는 얼굴), 일본어, 한글("{}" 자리에 그 말), 뜻, 표시: f · m 말하는 사람이 여자 · 남자 / y 나에게 묻는 말 / c 반말]. 자기 가족 24줄 → 나에게 묻는 말 8줄 → 집 밖 사람 8줄 */
export const WHO_LINES = [
  ['haha', 'busstop', '母は九十三、元気よ', '{}와 큐-쥬-산, 겡끼요', '어머니는 아흔셋인데 정정하셔', 'fc'],
  ['shujin', 'chcat', '主人はお酒が飲めないの', '{}와 오사께가 노메나이노', '남편은 술을 못 마셔', 'fc'],
  ['musume', 'plane', '娘がソウルにいるんです', '{}가 소-루니 이룬데스', '딸이 서울에 있어요', 'f'],
  ['otouto', 'park2', '弟も韓国語、勉強してるよ', '{}모 캉코꾸고, 벵꾜-시떼루요', '남동생도 한국어 공부해', 'fc'],
  ['mago', 'chpark', '孫が来年、小学校なの', '{}가 라이넨, 쇼-각꼬-나노', '손주가 내년에 초등학교에 가', 'fc'],
  ['ani', 'nomikai', '兄は大阪に住んでます', '{}와 오-사까니 슨데마스', '형은 오사카에 살아요', 'm'],

  ['chichi', 'chlake', '父が駅まで迎えに来ます', '{}가 에끼마데 무까에니 키마스', '아버지가 역까지 데리러 와요', 'f'],
  ['tsuma', 'izakaya', '妻は韓国ドラマが大好きで', '{}와 캉코꾸 도라마가 다이스끼데', '아내는 한국 드라마를 정말 좋아해서요', 'm'],
  ['musuko', 'kdrama', '息子は背が高いのよ', '{}와 세가 타까이노요', '아들은 키가 커', 'fc'],
  ['imouto', 'chbus', '妹が来月、結婚します', '{}가 라이게쯔, 켁꼰시마스', '여동생이 다음 달에 결혼해요', 'm'],
  ['ane', 'rckawa', '姉とよく温泉に行くの', '{}또 요꾸 온센니 이꾸노', '언니랑 온천에 자주 가', 'fc'],
  ['sobo', 'guesthouse', '祖母の家はこの近くです', '{}노 이에와 코노 치까꾸데스', '할머니 댁은 이 근처예요', 'f'],

  ['danna', 'busstop', 'うちの旦那、料理が上手なの', '우찌노 {}, 료-리가 죠-즈나노', '우리 남편은 요리를 잘해', 'fc'],
  ['haha', 'plane', 'これ、母が作ったんです', '코레, {}가 쯔꿋딴데스', '이거 어머니가 만드신 거예요', 'f'],
  ['mago', 'kakueki', '孫は甘いものが好きでね', '{}와 아마이 모노가 스끼데네', '손주는 단것을 좋아해서 말이야', 'mc'],
  ['otouto', 'chbar', '弟は野球の選手なんだ', '{}와 야뀨-노 센슈난다', '남동생은 야구 선수야', 'mc'],
  ['musume', 'chpark', '娘に写真を送るの', '{}니 샤싱오 오꾸루노', '딸한테 사진을 보낼 거야', 'fc'],
  ['ani', 'cafe', '兄がこの店をやってるの', '{}가 코노 미세오 얏떼루노', '오빠가 이 가게를 해', 'fc'],

  ['shujin', 'omiyage', '主人と二人で来ました', '{}또 후따리데 키마시따', '남편이랑 둘이 왔어요', 'f'],
  ['chichi', 'phsakana', '父は漁師だったよ', '{}와 료-시닷따요', '아버지는 어부셨어', 'mc'],
  ['tsuma', 'tonari', '妻におみやげを買うんだ', '{}니 오미야게오 카운다', '아내한테 선물을 살 거야', 'mc'],
  ['imouto', 'rckawa', '妹は看護師をしてるの', '{}와 캉고시오 시떼루노', '여동생은 간호사로 일해', 'fc'],
  ['ane', 'highway', '姉がソウルに留学してます', '{}가 소-루니 류-가꾸시떼마스', '누나가 서울에서 유학해요', 'm'],
  ['musuko', 'kotatsu', '息子が迎えに来るよ', '{}가 무까에니 쿠루요', '아들이 데리러 와', 'fc'],

  ['goshujin', 'busstop', 'ご主人は、お酒飲みますか？', '{}와, 오사께 노미마스까?', '남편분은 술 드세요?', 'y'],
  ['omagosan', 'park', 'お孫さんは、いますか？', '{}와, 이마스까?', '손주분은 있어요?', 'y'],
  ['okaasan', 'plane', 'お母さんは、お元気ですか？', '{}와, 오겡끼데스까?', '어머니는 건강하세요?', 'y'],
  ['otoutosan', 'chlake', '弟さんは、何歳ですか？', '{}와, 난사이데스까?', '남동생분은 몇 살이에요?', 'y'],
  ['okusan', 'izakaya', '奥さんは、日本語わかりますか？', '{}와, 니홍고 와까리마스까?', '아내분은 일본어 아세요?', 'y'],
  ['otousan', 'omiyage', 'お父さんに、おみやげ買った？', '{}니, 오미야게 캇따?', '아버지 선물 샀어?', 'yc'],
  ['musumesan', 'chcat', '娘さんは、学生さんですか？', '{}와, 각세-산데스까?', '따님은 학생이에요?', 'y'],
  ['oniisan', 'nomikai', 'お兄さんも、一緒に来たの？', '{}모, 잇쇼니 키따노?', '형도 같이 왔어?', 'yc'],

  ['douryou', 'chbar', '同僚とよくここに来ます', '{}또 요꾸 코꼬니 키마스', '동료랑 여기 자주 와요', 'm'],
  ['kinjo', 'kotatsu', '近所の人が、みかんをくれたの', '{}가, 미깡오 쿠레따노', '이웃이 귤을 줬어', 'fc'],
  ['senpai', 'nomikai', '先輩がおごってくれたんだ', '{}가 오곳떼꾸레딴다', '선배가 사 줬어', 'mc'],
  ['tomodachi', 'cafe', '友達が韓国で働いてるんだ', '{}가 캉코꾸데 하따라이떼룬다', '친구가 한국에서 일해', 'fc'],
  ['joushi', 'izakaya', '上司がまだ会社にいるんです', '{}가 마다 카이샤니 이룬데스', '상사가 아직 회사에 있어요', 'm'],
  ['tonari', 'chcat', '隣の人は、犬を飼ってるよ', '{}와, 이누오 캇떼루요', '옆집 사람은 개를 키워', 'fc'],
  ['kouhai', 'chbus', '後輩を待ってるところです', '{}오 맛떼루 토꼬로데스', '후배를 기다리는 중이에요', 'm'],
  ['senpai', 'chlake', 'この店は、先輩に聞いたんです', '코노 미세와, {}니 키-딴데스', '이 가게는 선배한테 들었어요', 'f'],
];

export const WHO_ROUND = 10;
export const WHO_MIN = 5;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/**
 * 그림에 놓을 다섯 사람 [위, 가운데 둘, 아래]. 가족이면 위 하나 아래 둘이거나 위 둘 아래 하나, 가운데 자리 사이가 말하는 사람(나)
 * 남편과 아내는 함께 안 나와요 (말하는 사람의 짝은 하나라서)
 */
function boardOf(person, flag, r) {
  const P = WHO_PEOPLE;
  const out = !!P[person].out;
  const spouse = person === 'husband' || person === 'wife' ? person : flag.includes('f') ? 'husband' : flag.includes('m') ? 'wife' : r() < 0.5 ? 'husband' : 'wife';
  const pool = (row) => Object.keys(P).filter((k) => !!P[k].out === out && P[k].row === row && (k !== 'husband' && k !== 'wife' || k === spouse));
  const up = out || r() < 0.5 ? 2 : 1;
  return [up, 2, 3 - up].map((n, row) => {
    const list = pool(row);
    const pick = P[person].row === row ? [person, ...shuffleR(list.filter((k) => k !== person), r).slice(0, n - 1)] : shuffleR(list, r).slice(0, n);
    return shuffleR(pick, r);
  });
}

/** 줄 → 문제 { rows: 그림 줄 셋, options: 다섯 사람, answer: 사람, you: 나에게 묻는 말인지 } */
export function whoQuestion(line, seed) {
  const [wid, talk, ja, ko, mean, flag] = line;
  const word = whoWord(wid);
  const [pre, post] = ko.split('{}');
  const rows = boardOf(word.person, flag, rng(`whq:${seed}:${ja}`));
  return {
    id: wid, talk, ja, say: ja, ko: pre + word.ko + post, pre, post, mean, casual: flag.includes('c'), word, you: flag.includes('y'),
    rows, options: rows.flat(), answer: word.person,
    pair: word.pair ? (flag.includes('y') ? [whoWord(word.pair), word] : [word, whoWord(word.pair)]) : null,
  };
}

/** 섞되, 같은 사람이 잇달아 나오지 않게 */
function weave(list, r) {
  const left = shuffleR(list, r);
  const who = (l) => WORDS[l[0]][0];
  const out = [];
  while (left.length) {
    const count = (l) => left.filter((x) => who(x) === who(l)).length;
    const ok = left.filter((l) => !out.length || who(l) !== who(out[out.length - 1])).sort((a, b) => count(b) - count(a));
    const x = ok[0] || left[0];
    left.splice(left.indexOf(x), 1);
    out.push(x);
  }
  return out;
}

/** 한 판 10문제: 자기 가족 여섯 · 나에게 묻는 말 둘 · 집 밖 사람 둘. "한 판 더"를 네 번 하면 마흔 줄을 다 만나요 */
export function whoRound(day, n = 0) {
  const at = shuffleR([0, 1, 2, 3], rng(`who:${day}`))[n % 4];
  const list = [...WHO_LINES.slice(at * 6, at * 6 + 6), ...WHO_LINES.slice(24 + at * 2, 26 + at * 2), ...WHO_LINES.slice(32 + at * 2, 34 + at * 2)];
  return weave(list, rng(`who:${day}:${n}`)).map((l) => whoQuestion(l, `${day}:${n}`));
}

/** 놓친 말만 한 판: 그 사람 얘기가 나오는 줄, 모자라면 다른 줄로 다섯 문제까지 */
export function whoAgain(ids, day, n = 0) {
  const r = rng(`who2:${day}:${n}:${ids.join()}`);
  const people = new Set(ids.map((id) => WORDS[id][0]));
  const same = shuffleR(WHO_LINES.filter((l) => ids.includes(l[0])), r);
  const near = shuffleR(WHO_LINES.filter((l) => !ids.includes(l[0]) && people.has(WORDS[l[0]][0])), r);
  const rest = shuffleR(WHO_LINES.filter((l) => !people.has(WORDS[l[0]][0])), r);
  const list = [...same, ...near].slice(0, WHO_ROUND);
  while (list.length < WHO_MIN) list.push(rest.shift());
  return weave(list, r).map((l) => whoQuestion(l, `${day}:a${n}`));
}

/** 놓친 문제 → 복습 단어 */
export const whoWords = (qs) => [...new Map(qs.map((q) => ['who:' + q.word.say, { key: 'who:' + q.word.say, ko: q.word.ko, mean: q.word.mean, say: q.word.say }])).values()];
export const missedWho = (qs, marks) => [...new Set(qs.filter((_, i) => marks[i] === 'miss').map((q) => q.id))];

/** 끝 화면: 이번에 만난 가족을 짝으로 [{ person, own, other, miss }] (놓친 줄 먼저) */
export function whoPairs(qs, marks) {
  const map = new Map();
  qs.forEach((q, i) => {
    if (!q.pair) return;
    const g = map.get(q.answer) || { person: q.answer, own: q.pair[0], other: q.pair[1], miss: false };
    if (marks[i] === 'miss') g.miss = true;
    map.set(q.answer, g);
  });
  return [...map.values()].sort((a, b) => b.miss - a.miss);
}
/** 끝 화면: 집 밖 사람 [{ word, miss }] */
export const whoOutside = (qs, marks) => [...new Map(qs.map((q, i) => [q, marks[i]]).filter(([q]) => !q.pair).map(([q, m]) => [q.id, { word: q.word, miss: m === 'miss' }])).values()];
/** 시작 화면에 보여 줄 짝 */
export const WHO_SHOW = ['haha', 'shujin', 'musume', 'otouto', 'mago'].map((id) => { const own = whoWord(id); return { person: own.person, own, other: whoWord(own.pair), miss: false }; });
