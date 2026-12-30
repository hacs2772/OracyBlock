// 소개 화면에서 바로 한 번 해 보기 (시안 40 C, concept 11-151): 이자카야 대화의 첫 두 마디를 소개 화면에서 하고, 그 탑 그대로 이어서 대화해요
// 소개 화면이 대사 묶음을 기다리지 않게 첫 두 마디만 여기에 적어 둬요. 대사와 다르면 check-core가 알려 줘요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
export const FIRST = {
  id: 'izakaya', place: '이자카야 카운터', partner: '타나카 씨',
  them: { ja: '一人で来たの？', ko: '히또리데 키따노?', mean: '혼자 왔어?' },
  means: ['뭐 마시고 있어?', '어디서 왔어?', '혼자 왔어?', '술 안 마셔?', '좀 먹어 볼래?'],
  // 튕긴 뜻이 어떻게 들리는지 (concept 11-153). 대사 묶음에서 찾은 것과 같은지 check-core가 봐요
  sounds: {
    '뭐 마시고 있어?': ['何飲んでるの？', '나니 논데루노?'], '어디서 왔어?': ['どこから来たの？', '도꼬까라 키따노?'],
    '술 안 마셔?': ['お酒、飲まないの？', '오사께, 노마나이노?'], '좀 먹어 볼래?': ['ちょっと食べてみる？', '춋또 타베떼미루?'],
  },
  // [일본어, 한글 발음, 뜻, 맞으면 대답 번호, 튕겼을 때 한마디]
  says: [
    ['ひとつです', '히또쯔데스', '한 개예요', -1, '히또쯔는 물건 한 개예요. 사람은 히또리.'],
    ['はい、一人です', '하이, 히또리데스', '네, 혼자예요', 0],
    ['焼き鳥です', '야끼또리데스', '닭꼬치예요', -1],
    ['友達とです', '토모다찌또데스', '친구랑이요', 1],
    ['はい、旅行中です', '하이, 료꼬-쮸-데스', '네, 여행 중이에요', -1],
  ],
};
/** 처음부터 틀린 말을 몇 번 눌러도 답은 나와요 (첫 만남이라 브릭을 뺏지 않아요). 한 번이라도 튕겼으면 구멍 난 돌기로 남아 복습에 나와요 */
export function firstResume(talk, { missThem = 0, missMe = 0, say = 0 }) {
  const [them, me] = talk.steps;
  const words = [...(missThem ? them.keys : [])];
  const said = me.options[say].natural.ko;
  return {
    playId: null, si: 2,
    bricks: [{ tone: 'mint', tilt: false, missing: missThem ? '1' : '' }, { tone: 'coral', shine: true }],
    stats: {
      bounces: missThem + missMe, hints: 0, speakN: 0, writeN: 0, chooseN: 1, okN: 1, nearN: 0, rescueN: 0,
      missed: words, fixes: missThem ? [{ turnIdx: 0, kind: 'hole', prev: '' }] : [],
      answers: { 1: said }, variant: { 0: 0 }, tags: [], path: [0, 1],
      turns: { 0: { w: missThem, s: 0, h: 0, n: 0 }, 1: { w: missMe, s: 0, h: 0, n: 0 } },
      again: 0, mode: 'both', noise: 0, ear: false, duo: null,
    },
  };
}
