// 내 소개 + 질문 귀 (concept 11-96)
//  - 내 사실 다섯 가지(어디서 · 일본 몇 번째 · 며칠 · 하는 일 · 누구랑)를 한 번 고르면 "내 대답 5줄"
//  - 옆자리 사람이 여러 말투로 물어보면 내 대답 5줄 중에서 맞는 걸 골라요 (보기 = 늘 내 대답 5줄, 한글 발음만)
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)

/** 사실 칸: [키, 이름, 고를 것들 [값, 이름, 내 대답 {ja, ko, mean}]] */
export const INTRO_FACTS = [
  ['from', '어디서', [
    ['seoul', '서울', { ja: 'ソウルから来ました', ko: '소-루까라 키마시따', mean: '서울에서 왔어요' }],
    ['busan', '부산', { ja: 'プサンから来ました', ko: '푸상까라 키마시따', mean: '부산에서 왔어요' }],
    ['korea', '그 밖', { ja: '韓国から来ました', ko: '캉코꾸까라 키마시따', mean: '한국에서 왔어요' }],
  ]],
  ['times', '일본은', [
    ['first', '처음', { ja: '初めてです', ko: '하지메떼데스', mean: '처음이에요' }],
    ['second', '두 번째', { ja: '二回目です', ko: '니까이메데스', mean: '두 번째예요' }],
    ['often', '자주', { ja: '何回も来ています', ko: '낭까이모 키떼이마스', mean: '여러 번 왔어요' }],
  ]],
  ['days', '며칠', [
    ['3', '2~3일', { ja: '三日います', ko: '밋까 이마스', mean: '사흘 있어요' }],
    ['5', '4~5일', { ja: '五日います', ko: '이쯔까 이마스', mean: '닷새 있어요' }],
    ['7', '일주일', { ja: '一週間います', ko: '잇슈-깡 이마스', mean: '일주일 있어요' }],
  ]],
  ['job', '하는 일', [
    ['office', '회사원', { ja: '会社員です', ko: '카이샤인데스', mean: '회사원이에요' }],
    ['student', '학생', { ja: '学生です', ko: '각세-데스', mean: '학생이에요' }],
    ['public', '공무원', { ja: '公務員です', ko: '코-무인데스', mean: '공무원이에요' }],
    ['own', '자영업', { ja: '自営業です', ko: '지에-교-데스', mean: '자영업이에요' }],
    ['rest', '쉬는 중', { ja: '今は休んでいます', ko: '이마와 야슨데 이마스', mean: '지금은 쉬고 있어요' }],
  ]],
  ['with', '누구랑', [
    ['alone', '혼자', { ja: '一人です', ko: '히또리데스', mean: '혼자예요' }],
    ['friend', '친구', { ja: '友達とです', ko: '토모다찌또데스', mean: '친구랑이에요' }],
    ['family', '가족', { ja: '家族とです', ko: '카조꾸또데스', mean: '가족이랑이에요' }],
    ['partner', '연인', { ja: '恋人とです', ko: '코이비또또데스', mean: '연인이랑이에요' }],
  ]],
];

/** 질문: 사실 칸마다 말투 세 가지 [ja, ko, mean, [핵심 단어 가나, 한글 발음, 뜻]] */
export const INTRO_QS = {
  from: [
    ['どこから来たんですか？', '도꼬까라 키딴데스까?', '어디서 왔어요?', ['どこから', '도꼬까라', '어디서']],
    ['お国はどちらですか？', '오꾸니와 도찌라데스까?', '어느 나라에서 오셨어요?', ['おくに', '오꾸니', '나라']],
    ['韓国のどこから？', '캉코꾸노 도꼬까라?', '한국 어디에서?', ['どこから', '도꼬까라', '어디서']],
  ],
  times: [
    ['日本は何回目？', '니혼와 난까이메?', '일본은 몇 번째예요?', ['なんかいめ', '난까이메', '몇 번째']],
    ['日本は初めてですか？', '니혼와 하지메떼데스까?', '일본은 처음이에요?', ['はじめて', '하지메떼', '처음']],
    ['前にも来たことある？', '마에니모 키따 코또 아루?', '전에도 와 본 적 있어요?', ['まえにも', '마에니모', '전에도']],
  ],
  days: [
    ['何日いるの？', '난니찌 이루노?', '며칠 있어요?', ['なんにち', '난니찌', '며칠']],
    ['いつまで日本にいるんですか？', '이쯔마데 니혼니 이룬데스까?', '언제까지 일본에 있어요?', ['いつまで', '이쯔마데', '언제까지']],
    ['何泊ですか？', '남빠꾸데스까?', '몇 박이에요?', ['なんぱく', '남빠꾸', '몇 박']],
  ],
  job: [
    ['お仕事は何ですか？', '오시고또와 난데스까?', '무슨 일 하세요?', ['しごと', '시고또', '일']],
    ['何の仕事してるの？', '난노 시고또 시떼루노?', '무슨 일 해요?', ['しごと', '시고또', '일']],
    ['普段は何してるんですか？', '후당와 나니 시떼룬데스까?', '평소에는 뭐 해요?', ['ふだん', '후당', '평소']],
  ],
  with: [
    ['一人で来たの？', '히또리데 키따노?', '혼자 왔어요?', ['ひとりで', '히또리데', '혼자서']],
    ['誰と来たんですか？', '다레또 키딴데스까?', '누구랑 왔어요?', ['だれと', '다레또', '누구랑']],
    ['今日は誰と一緒？', '쿄-와 다레또 잇쇼?', '오늘은 누구랑 같이예요?', ['いっしょ', '잇쇼', '같이']],
  ],
};

/** 상대 (질문 귀 무대 그림 · 얼굴): 옆자리가 생기는 대화 */
export const INTRO_TALKS = ['izakaya', 'bar', 'ramen', 'sushi', 'yatai'];
export const INTRO_ROUND = 10;

export const DEFAULT_INTRO = { from: 'seoul', times: 'first', days: '3', job: 'office', with: 'alone' };

/** 고른 사실 → 칸마다 고른 값 (모르는 값은 기본으로) */
export function introFacts(saved) {
  const out = {};
  for (const [k, , list] of INTRO_FACTS) out[k] = list.some(([v]) => v === saved?.[k]) ? saved[k] : DEFAULT_INTRO[k];
  return out;
}

/** 내 대답 5줄 [{ fact, ja, ko, mean }] */
export function introLines(saved) {
  const f = introFacts(saved);
  return INTRO_FACTS.map(([k, , list]) => ({ fact: k, ...list.find(([v]) => v === f[k])[2] }));
}

export function introRng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/**
 * 한 판 10문제. 같은 날 · 같은 판 번호 · 같은 사실이면 같은 문제
 * 문제: { fact, talk, ja, ko, mean, say, key: { key, ko, mean, say }, options: [ko × 5], answer: ko, mine: 내 대답 }
 */
export function introRound(saved, day, n = 0) {
  const lines = introLines(saved);
  const r = introRng(`intro:${day}:${n}:${JSON.stringify(introFacts(saved))}`);
  // 칸마다 두 문제씩 (말투 세 가지 중 둘)
  const all = shuffleR(Object.entries(INTRO_QS).flatMap(([fact, list]) => shuffleR(list, r).slice(0, 2).map((q) => [fact, q])), r);
  // 같은 칸 질문이 연달아 나오지 않게
  const picked = [];
  const rest = [...all];
  while (picked.length < INTRO_ROUND && rest.length) {
    const i = rest.findIndex(([f]) => f !== picked[picked.length - 1]?.[0]);
    picked.push(rest.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return picked.map(([fact, [ja, ko, mean, kw]], i) => {
    const mine = lines.find((l) => l.fact === fact);
    return {
      fact, ja, ko, mean, say: ja,
      talk: INTRO_TALKS[Math.floor(r() * INTRO_TALKS.length)],
      key: { key: 'intro:' + kw[0], ko: kw[1], mean: kw[2], say: kw[0] },
      options: shuffleR(lines.map((l) => l.ko), introRng(`o:${day}:${n}:${i}`)),
      answer: mine.ko,
      mine,
    };
  });
}

/** 놓친 문제 → 복습 단어 (질문의 핵심 단어) */
export function introWords(qs) {
  const map = new Map();
  for (const q of qs) map.set(q.key.key, q.key);
  return [...map.values()];
}
