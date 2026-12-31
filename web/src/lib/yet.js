// 벌써 · 아직 귀 (시안 49 B, concept 11-161): 짧은 말을 듣고 지금 어떻게 됐는지 골라요 (벌써 했다 · 아직 · 지금 · 방금 · 이제 안 한다)
// 다섯 자리는 늘 같고, 장면마다 보기 글자와 그림이 달라요. 한 장면 안의 다섯 보기는 서로 같은 말이 될 수 없는 것만 (벌써 닫았다 / 이제 안 한다 같은 짝은 안 써요)
// "언제 귀"는 어제 · 내일 같은 때를, 이건 됐는지 안 됐는지를 들어요. 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { hearMap } from './tell.js';

/** 갈라 주는 말 다섯. { key, ko: 이렇게 들려요, mean, eg: 보기 말, say } 차례 = 보기 자리 */
export const YET_KINDS = [
  { key: 'done', ko: '모- ~시따', mean: '벌써 했어요', eg: '모- 타베마시따', say: 'もう食べました' },
  { key: 'yet', ko: '마다', mean: '아직이에요', eg: '마다 키떼나이', say: 'まだ来てない' },
  { key: 'now', ko: '이마', mean: '지금이에요', eg: '이마 쯔꿋떼마스', say: '今、作ってます' },
  { key: 'just', ko: '삭끼 · 바까리', mean: '방금, 막', eg: '삭끼 데마시따', say: 'さっき出ました' },
  { key: 'stop', ko: '모- ~나이', mean: '이제 안 해요', eg: '모- 타베나이', say: 'もう食べない' },
];
export const yetKind = (k) => YET_KINDS.find((x) => x.key === k);

/** 장면 여덟: [키, 다섯 보기 (YET_KINDS 차례)] */
export const YET_SCENES = [
  ['pan', ['벌써 다 팔렸어요', '아직 남아 있어요', '지금 굽고 있어요', '방금 나왔어요', '이제 안 만들어요']],
  ['hana', ['벌써 다 졌어요', '아직 안 피었어요', '지금 활짝 폈어요', '막 피기 시작했어요', '이제 여기선 안 피어요']],
  ['mise', ['벌써 닫았어요', '아직 열려 있어요', '지금 쉬는 시간이에요', '방금 열었어요', '이제 포장은 안 해요']],
  ['bus', ['벌써 끝났어요', '아직 안 왔어요', '지금 타고 있어요', '방금 떠났어요', '이제 여기 안 서요']],
  ['hyo', ['벌써 다 나갔어요', '아직 자리 있어요', '지금 알아보고 있어요', '방금 취소됐어요', '이제 종이 표 안 써요']],
  ['meshi', ['벌써 다 먹었어요', '아직 먹고 있어요', '지금 만들고 있어요', '방금 시켰어요', '이제 안 먹어요']],
  ['hito', ['벌써 집에 갔어요', '아직 자고 있어요', '지금 전화하고 있어요', '방금 도착했어요', '이제 여기 안 살아요']],
  ['matsuri', ['벌써 끝났어요', '아직 시작 안 했어요', '지금 춤추고 있어요', '방금 시작했어요', '이제 안 열어요']],
];
const sceneOf = (k) => YET_SCENES.find(([x]) => x === k);

const YET = ['마다', 'まだ', '아직'], NOW = ['이마', '今', '지금'], JUST = ['삭끼', 'さっき', '방금'];
/** [장면, 상태, 대화(말하는 얼굴), 일본어, 한글, 뜻, [들려야 하는 말, 가나, 뜻], 반말이면 1]. 장면마다 다섯 줄 */
export const YET_LINES = [
  ['pan', 'done', 'krpan', 'クロワッサン、もう売り切れました', '쿠로왓상, 모- 우리끼레마시따', '크루아상은 벌써 다 팔렸어요', ['모- 우리끼레마시따', 'もううりきれました', '벌써 다 팔렸다']],
  ['pan', 'yet', 'krpan', 'あんパンは、まだありますよ', '암팡와, 마다 아리마스요', '단팥빵은 아직 있어요', YET],
  ['pan', 'now', 'mxpan', '今、焼いてるところです', '이마, 야이떼루 토꼬로데스', '지금 굽고 있어요', NOW],
  ['pan', 'just', 'krpan', 'さっき出ました！あつあつですよ', '삭끼 데마시따! 아쯔아쯔데스요', '방금 나왔어요! 따끈따끈해요', JUST],
  ['pan', 'stop', 'mxpan', 'メロンパンは、もう作ってないですよ', '메롬팡와, 모- 쯔꿋떼나이데스요', '멜론빵은 이제 안 만들어요', ['모- 쯔꿋떼나이', 'もうつくってない', '이제 안 만든다']],

  ['hana', 'done', 'park', '桜？もう散りましたよ', '사꾸라? 모- 찌리마시따요', '벚꽃? 벌써 다 졌어요', ['모- 찌리마시따', 'もうちりました', '벌써 졌다']],
  ['hana', 'yet', 'sakura', '桜はね、まだ咲いてないのよ', '사꾸라와네, 마다 사이떼나이노요', '벚꽃은 아직 안 피었어', YET, 1],
  ['hana', 'now', 'park', '桜、今が見ごろだよ', '사꾸라, 이마가 미고로다요', '벚꽃은 지금이 한창이야', NOW, 1],
  ['hana', 'just', 'sakura', '咲いたばかりですよ。きれいでしょ', '사이따 바까리데스요. 키레-데쇼', '막 피었어요. 예쁘죠', ['바까리', 'ばかり', '막, 방금']],
  ['hana', 'stop', 'yozakura', 'ここの桜、もう咲かないですよ', '코꼬노 사꾸라, 모- 사까나이데스요', '여기 벚꽃은 이제 안 피어요', ['모- 사까나이', 'もうさかない', '이제 안 핀다']],

  ['mise', 'done', 'michi', 'あの店、もう閉まりましたよ', '아노 미세, 모- 시마리마시따요', '저 가게는 벌써 닫았어요', ['모- 시마리마시따', 'もうしまりました', '벌써 닫혔다']],
  ['mise', 'yet', 'rckawa', '大丈夫、まだあいてるよ', '다이죠-부, 마다 아이떼루요', '괜찮아, 아직 열려 있어', YET, 1],
  ['mise', 'now', 'omiyage', '今、休憩中なんです', '이마, 큐-께-쮸-난데스', '지금 쉬는 시간이에요', NOW],
  ['mise', 'just', 'krpan', 'さっきあきました。どうぞ！', '삭끼 아끼마시따. 도-조!', '방금 열었어요. 들어오세요!', JUST],
  ['mise', 'stop', 'yakiniku', 'お持ち帰りは、もうやってないですよ', '오모찌까에리와, 모- 얏떼나이데스요', '포장은 이제 안 해요', ['모- 얏떼나이', 'もうやってない', '이제 안 한다']],

  ['bus', 'done', 'busstop', '今日のバスは、もう終わりましたよ', '쿄-노 바스와, 모- 오와리마시따요', '오늘 버스는 벌써 끝났어요', ['모- 오와리마시따', 'もうおわりました', '벌써 끝났다']],
  ['bus', 'yet', 'lwbus', 'バスなら、まだ来てないよ', '바스나라, 마다 키떼나이요', '버스라면 아직 안 왔어', YET, 1],
  ['bus', 'now', 'airbus', '今、みんな乗ってますよ。急いで！', '이마, 민나 놋떼마스요. 이소이데!', '지금 다들 타고 있어요. 서둘러요!', NOW],
  ['bus', 'just', 'chbus', 'さっき出たよ。残念！', '삭끼 데따요. 잔넨!', '방금 떠났어. 아깝다!', JUST, 1],
  ['bus', 'stop', 'snowbus', 'ここには、もう止まらないですよ', '코꼬니와, 모- 토마라나이데스요', '여기에는 이제 안 서요', ['모- 토마라나이', 'もうとまらない', '이제 안 선다']],

  ['hyo', 'done', 'airbus', 'チケット、もうなくなりました', '치껫또, 모- 나꾸나리마시따', '표가 벌써 다 나갔어요', ['모- 나꾸나리마시따', 'もうなくなりました', '벌써 다 없어졌다']],
  ['hyo', 'yet', 'madoguchi', '席、まだありますよ', '세끼, 마다 아리마스요', '자리, 아직 있어요', YET],
  ['hyo', 'now', 'madoguchi', '今、調べてるところです', '이마, 시라베떼루 토꼬로데스', '지금 알아보고 있어요', NOW],
  ['hyo', 'just', 'kpop', 'ライブ、さっき中止になりました', '라이부, 삭끼 츄-시니 나리마시따', '공연이 방금 취소됐어요', JUST],
  ['hyo', 'stop', 'madoguchi', '紙の切符は、もう使ってないですよ', '카미노 킵뿌와, 모- 쯔깟떼나이데스요', '종이 표는 이제 안 써요', ['모- 쯔깟떼나이', 'もうつかってない', '이제 안 쓴다']],

  ['meshi', 'done', 'cafe', 'お昼、もう食べました', '오히루, 모- 타베마시따', '점심은 벌써 먹었어요', ['모- 타베마시따', 'もうたべました', '벌써 먹었다']],
  ['meshi', 'yet', 'guesthouse', 'まだ食べてるの。待ってて', '마다 타베떼루노. 맛떼떼', '아직 먹고 있어. 기다려', YET, 1],
  ['meshi', 'now', 'farewell', '今、作ってますよ。いいにおいでしょ', '이마, 쯔꿋떼마스요. 이- 니오이데쇼', '지금 만들고 있어요. 냄새 좋죠?', NOW],
  ['meshi', 'just', 'okonomiyaki', 'さっき頼んだよ。お水飲む？', '삭끼 타논다요. 오미즈 노무?', '방금 시켰어. 물 마실래?', JUST, 1],
  ['meshi', 'stop', 'guesthouse3', 'おなかいっぱい。もう食べない', '오나까 입빠이. 모- 타베나이', '배불러. 이제 안 먹어', ['모- 타베나이', 'もうたべない', '이제 안 먹는다'], 1],

  ['hito', 'done', 'nomikai', '田中さん、もう帰りましたよ', '타나까상, 모- 카에리마시따요', '다나카 씨는 벌써 집에 갔어요', ['모- 카에리마시따', 'もうかえりました', '벌써 돌아갔다']],
  ['hito', 'yet', 'guesthouse2', '弟？まだ寝てるよ', '오또-또? 마다 네떼루요', '동생? 아직 자고 있어', YET, 1],
  ['hito', 'now', 'hotel', '田中さん、今、電話してます', '타나까상, 이마, 뎅와시떼마스', '다나카 씨는 지금 전화하고 있어요', NOW],
  ['hito', 'just', 'izakaya3', '友達、さっき着いたよ', '토모다찌, 삭끼 쯔이따요', '친구가 방금 도착했어', JUST, 1],
  ['hito', 'stop', 'michi', '田中さん、もう住んでないのよ', '타나까상, 모- 슨데나이노요', '다나카 씨는 이제 안 살아', ['모- 슨데나이', 'もうすんでない', '이제 안 산다'], 1],

  ['matsuri', 'done', 'hanabi', '花火、もう終わったのよ', '하나비, 모- 오왓따노요', '불꽃놀이는 벌써 끝났어', ['모- 오왓따', 'もうおわった', '벌써 끝났다'], 1],
  ['matsuri', 'yet', 'festival', 'お祭り、まだ始まってないですよ', '오마쯔리, 마다 하지맛떼나이데스요', '축제는 아직 시작 안 했어요', YET],
  ['matsuri', 'now', 'sanja', '今、みんな踊ってますよ', '이마, 민나 오돗떼마스요', '지금 다들 춤추고 있어요', NOW],
  ['matsuri', 'just', 'dashi', 'さっき始まったよ。行こう！', '삭끼 하지맛따요. 이꼬-!', '방금 시작했어. 가자!', JUST, 1],
  ['matsuri', 'stop', 'gomatsuri', 'このお祭り、もうやらないですよ', '코노 오마쯔리, 모- 야라나이데스요', '이 축제는 이제 안 열어요', ['모- 야라나이', 'もうやらない', '이제 안 연다']],
];

export const YET_MIN = 5;

function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = (h >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const shuffleR = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 튕긴 보기는 같은 장면에서 그 말이 어떻게 들리는지로 바뀌어요 (concept 11-153) */
const tellOf = (scene, options) => hearMap(options.map((o, i) => { const l = YET_LINES.find((x) => x[0] === scene && x[1] === YET_KINDS[i].key); return [o, l[6][1], l[6][0]]; }));

export function yetQuestion([scene, kind, talk, ja, ko, mean, word, casual]) {
  const options = sceneOf(scene)[1];
  return {
    kind, pic: scene, talk, ja, say: ja, ko, mean, casual: !!casual,
    word: { ko: word[0], say: word[1] === '今' ? 'いま' : word[1], mean: word[2] },
    options, answer: options[YET_KINDS.findIndex((k) => k.key === kind)], tell: tellOf(scene, options),
  };
}

/** 같은 상태 · 같은 장면이 붙어 나오지 않게 섞어요 (안 되면 같은 상태만 피해요) */
function weave(list, r) {
  const left = shuffleR(list, r); const out = [];
  while (left.length) {
    const last = out[out.length - 1];
    const n = (l) => left.filter((x) => x[1] === l[1]).length;
    const by = [...left].sort((a, b) => n(b) - n(a));
    const x = by.find((l) => !last || (l[1] !== last[1] && l[0] !== last[0])) || by.find((l) => l[1] !== last[1]) || by[0];
    left.splice(left.indexOf(x), 1); out.push(x);
  }
  return out;
}

/** 한 판 10문제: 다섯 상태를 둘씩. "한 판 더"를 네 번 하면 마흔 줄을 다 만나요 */
export function yetRound(day, n = 0) {
  const list = YET_KINDS.flatMap((k) => shuffleR(YET_LINES.filter((l) => l[1] === k.key), rng(`yet:${day}:${k.key}`)).slice((n % 4) * 2, (n % 4) * 2 + 2));
  return weave(list, rng(`yet:${day}:${n}`)).map(yetQuestion);
}

/** 놓친 말만 한 판: 다섯 ~ 여덟 문제 */
export function yetAgain(kinds, day, n = 0) {
  const r = rng(`yet2:${day}:${n}:${kinds.join()}`);
  const same = kinds.flatMap((k) => shuffleR(YET_LINES.filter((l) => l[1] === k), r).slice(0, kinds.length < 2 ? 4 : 2)).slice(0, 7);
  const rest = shuffleR(YET_LINES.filter((l) => !kinds.includes(l[1])), r);
  return weave([...same, ...rest.slice(0, Math.max(1, YET_MIN - same.length))], r).map(yetQuestion);
}

/** 놓친 문제 → 복습 단어 */
export const yetWords = (qs) => [...new Map(qs.map((q) => ['yet:' + q.word.say, { key: 'yet:' + q.word.say, ko: q.word.ko, mean: q.word.mean, say: q.word.say }])).values()];
export const missedYet = (qs, marks) => [...new Set(qs.filter((_, i) => marks[i] === 'miss').map((q) => q.kind))];
