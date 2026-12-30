// 내 소개 + 질문 귀 (concept 11-96)
//  - 내 사실 다섯 가지(어디서 · 일본 몇 번째 · 며칠 · 하는 일 · 누구랑)를 한 번 고르면 "내 대답 5줄"
//  - 옆자리 사람이 여러 말투로 물어보면 내 대답 중에서 맞는 걸 골라요 (보기 = 내 대답 5줄, 한글 발음만)
//  - 내 소개 더 (concept 11-100): 좋아하는 일본 음식 · 좋았던 것 · 한국 추천 · 칭찬 받으면
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { meanMap } from './tell.js';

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
  // 내 소개 더 (concept 11-100): 좋아하는 것 · 칭찬 받았을 때
  ['food', '일본 음식', [
    ['ramen', '라멘', { ja: 'ラーメンが好きです', ko: '라-멩가 스끼데스', mean: '라멘을 좋아해요' }],
    ['sushi', '스시', { ja: '寿司が好きです', ko: '스시가 스끼데스', mean: '스시를 좋아해요' }],
    ['yakitori', '야키토리', { ja: '焼き鳥が好きです', ko: '야끼또리가 스끼데스', mean: '야키토리를 좋아해요' }],
    ['okonomi', '오코노미야키', { ja: 'お好み焼きが好きです', ko: '오꼬노미야끼가 스끼데스', mean: '오코노미야키를 좋아해요' }],
  ]],
  ['liked', '좋았던 것', [
    ['onsen', '온천', { ja: '温泉がよかったです', ko: '온셍가 요깟따데스', mean: '온천이 좋았어요' }],
    ['eat', '먹거리', { ja: '食べ物がおいしかったです', ko: '타베모노가 오이시깟따데스', mean: '음식이 맛있었어요' }],
    ['walk', '거리 구경', { ja: '街歩きが楽しかったです', ko: '마찌아루끼가 타노시깟따데스', mean: '거리 구경이 즐거웠어요' }],
    ['temple', '절 · 신사', { ja: 'お寺がきれいでした', ko: '오떼라가 키레-데시따', mean: '절이 예뻤어요' }],
  ]],
  ['kfood', '한국 추천', [
    ['chicken', '치킨', { ja: 'チキンがおすすめです', ko: '치킹가 오스스메데스', mean: '치킨을 추천해요' }],
    ['tteok', '떡볶이', { ja: 'トッポッキがおすすめです', ko: '톱뽁끼가 오스스메데스', mean: '떡볶이를 추천해요' }],
    ['samgyeop', '삼겹살', { ja: 'サムギョプサルがおすすめです', ko: '사무교뿌사루가 오스스메데스', mean: '삼겹살을 추천해요' }],
  ]],
  // 칭찬 받으면: 고를 것 없이 늘 이 한 줄
  ['praise', '칭찬 받으면', [
    ['humble', '늘', { ja: 'いえいえ、まだまだです', ko: '이에이에, 마다마다데스', mean: '아니에요, 아직 멀었어요' }],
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
  food: [
    ['日本の食べ物で何が好き？', '니혼노 타베모노데 나니가 스끼?', '일본 음식 중에 뭘 좋아해요?', ['たべもの', '타베모노', '음식']],
    ['好きな日本料理はありますか？', '스끼나 니혼료-리와 아리마스까?', '좋아하는 일본 요리 있어요?', ['にほんりょうり', '니혼료-리', '일본 요리']],
    ['食べ物は何が好きですか？', '타베모노와 나니가 스끼데스까?', '음식은 뭘 좋아해요?', ['すき', '스끼', '좋아함']],
  ],
  liked: [
    ['日本で何がよかった？', '니혼데 나니가 요깟따?', '일본에서 뭐가 좋았어요?', ['よかった', '요깟따', '좋았다']],
    ['旅行はどうですか？', '료꼬-와 도-데스까?', '여행은 어때요?', ['りょこう', '료꼬-', '여행']],
    ['何が一番楽しかった？', '나니가 이찌방 타노시깟따?', '뭐가 제일 즐거웠어요?', ['いちばん', '이찌방', '제일']],
  ],
  kfood: [
    ['韓国のおすすめの食べ物は？', '캉코꾸노 오스스메노 타베모노와?', '한국 음식 뭐 추천해요?', ['おすすめ', '오스스메', '추천']],
    ['韓国に行ったら何を食べたらいい？', '캉코꾸니 잇따라 나니오 타베따라 이-?', '한국 가면 뭘 먹으면 좋아요?', ['いったら', '잇따라', '가면']],
    ['韓国料理で何が一番おいしい？', '캉코꾸료-리데 나니가 이찌방 오이시-?', '한국 요리 중에 뭐가 제일 맛있어요?', ['かんこくりょうり', '캉코꾸료-리', '한국 요리']],
  ],
  praise: [
    ['日本語上手ですね！', '니혼고 죠-즈데스네!', '일본어 잘하시네요!', ['じょうず', '죠-즈', '잘함']],
    ['日本語うまいね！', '니혼고 우마이네!', '일본어 잘하네!', ['うまい', '우마이', '잘한다']],
    ['え、日本語話せるんですか？', '에, 니혼고 하나세룬데스까?', '어, 일본어 할 줄 알아요?', ['にほんご', '니혼고', '일본어']],
  ],
};

/** 같이 보기로 내면 둘 다 맞을 수 있는 칸 (일본 음식을 물었는데 "온천이 좋았어요"도 말이 돼요) */
export const INTRO_CLASH = { food: ['liked'], liked: ['food', 'kfood'], kfood: ['liked'] };

/** 상대 (질문 귀 무대 그림 · 얼굴): 옆자리가 생기는 대화 */
export const INTRO_TALKS = ['izakaya', 'bar', 'ramen', 'sushi', 'yatai'];
export const INTRO_ROUND = 10;

export const DEFAULT_INTRO = { from: 'seoul', times: 'first', days: '3', job: 'office', with: 'alone', food: 'ramen', liked: 'onsen', kfood: 'chicken', praise: 'humble' };

/** 고른 사실 → 칸마다 고른 값 (모르는 값은 기본으로) */
export function introFacts(saved) {
  const out = {};
  for (const [k, , list] of INTRO_FACTS) out[k] = list.some(([v]) => v === saved?.[k]) ? saved[k] : DEFAULT_INTRO[k];
  return out;
}

/** 내 대답 (칸마다 한 줄, 9줄) [{ fact, ja, ko, mean }] */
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
  // 칸마다 한 문제씩 + 남은 자리는 다른 말투로 (말투 세 가지 중에서)
  const byFact = Object.entries(INTRO_QS).map(([fact, list]) => [fact, shuffleR(list, r)]);
  const first = byFact.map(([fact, list]) => [fact, list[0]]);
  const extra = shuffleR(byFact.map(([fact, list]) => [fact, list[1]]), r).slice(0, Math.max(0, INTRO_ROUND - first.length));
  // 같은 칸 질문이 연달아 나오지 않게 (안 되면 다시 섞어요)
  const adj = (list) => list.some(([f], i) => i && f === list[i - 1][0]);
  let picked = shuffleR([...first, ...extra], r).slice(0, INTRO_ROUND);
  for (let k = 0; k < 30 && adj(picked); k++) picked = shuffleR(picked, r);
  return picked.map(([fact, [ja, ko, mean, kw]], i) => {
    const mine = lines.find((l) => l.fact === fact);
    return {
      fact, ja, ko, mean, say: ja,
      talk: INTRO_TALKS[Math.floor(r() * INTRO_TALKS.length)],
      key: { key: 'intro:' + kw[0], ko: kw[1], mean: kw[2], say: kw[0] },
      // 보기 5개: 내 대답 + 다른 칸 대답 4개 (같이 맞을 수 있는 칸은 빼요)
      options: (() => {
        const ro = introRng(`o:${day}:${n}:${i}`);
        const others = shuffleR(lines.filter((l) => l.fact !== fact && !(INTRO_CLASH[fact] || []).includes(l.fact)), ro).slice(0, 4);
        return shuffleR([mine, ...others].map((l) => l.ko), ro);
      })(),
      tell: meanMap(lines),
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
