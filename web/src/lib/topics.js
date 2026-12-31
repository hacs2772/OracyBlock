// 얘깃거리로 대화 찾기 (시안 38 A, concept 11-149): 있는 대화를 "무슨 얘기를 하는지"로 여덟 묶음에 나눠 담아요
//  - 한 대화가 두 얘깃거리에 들어갈 수 있어요. 대화 끝 "하나 더"는 먼저 나온 자리의 얘깃거리로
//  - 얘깃거리마다 자주 나오는 단어 넷: 그 넷만 알아도 따라갈 수 있게. 정말 여러 대화에 나오는지는 check-core가 지켜요
//  - 사흘 이야기 뒷날 · 두 번째 만남 · 신칸센 긴 대화는 차례가 있어서 넣지 않아요
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { talkById, talkWords, isReviewWord } from '../content/build.js';

/** [열쇠, 이름, 무슨 얘기, 자주 나오는 단어 넷 [한글 발음, 뜻], 대화] */
export const TOPICS = [
  ['food', '먹는 얘기', '라멘 · 초밥 · 고기', [['오이시-', '맛있다'], ['카라이', '맵다'], ['오스스메', '추천'], ['스끼', '좋아하다']],
    'izakaya hsbar hsfish hwunagi hwmonja rckoro rcsoba okisoba ramen udon asaichi jingisukan motsunabe makishi bento gyouretsu takoline sokasa sushi yakiniku okonomiyaki tonari kushikatsu ekiben osaka'],
  ['weather', '날씨 얘기', '비 · 눈 · 더위', [['아메', '비'], ['유끼', '눈'], ['아쯔이', '덥다'], ['사무이', '춥다']],
    'snowbus kasa kakigori himawari yukimatsuri elevator rain ajisai taifu umemi phyuki guesthouse2 fvcar fukubukuro yuki skilift'],
  ['animal', '동물 얘기', '강아지 · 사슴 · 물고기', [['이누', '개'], ['난사이', '몇 살'], ['나마에', '이름'], ['카와이-', '귀엽다']],
    'phinu pkdog lwpark chcat inu nara panda kidaqua park shisa catcafe phsakana aquarium hwkingyo'],
  ['family', '가족 얘기', '아이 · 손주 · 부부', [['마고', '손주'], ['카조꾸', '가족'], ['코도모', '아이'], ['오이와이', '축하']],
    'phmago pktoy hstrain hsryokan lwpark chpark hahanohi hinamatsuri shichigosan koinobori ichigo fvroad ryokanfufu ramenfufu onsen2 phshinkon shinkansenfufu qskimono'],
  ['music', '노래 · 드라마', '콘서트 · 음반 · 배우', [['우따', '노래'], ['닝끼', '인기'], ['도라마', '드라마'], ['아이도루', '아이돌']],
    'karaoke2 kpop kdrama seichi shinkansen record minyo karaoke baseball qsshami'],
  ['old', '옛날 얘기', '어릴 때 · 추억', [['무까시', '옛날'], ['와까이', '젊다'], ['고쥬-넹', '50년'], ['타비', '여행']],
    'kissa odkissa odryokan oddensha odsento odkome phshinkon record dashi hotaru flea sento yuushoku kakueki kodo sakagura ashiyu'],
  ['work', '일 얘기', '회사 · 출장 · 퇴근', [['시고또', '일'], ['카이샤잉', '회사원'], ['타이헨', '힘들다'], ['야스미', '쉬는 날']],
    'plane chbar onsen bashotori izakaya2 shinkansen2 bar2 park2 rltrain planework guesthouse3 yatai nomikai qsmise'],
  ['korea', '한국 얘기', '서울 · 음식 · 한글', [['캉코꾸', '한국'], ['소-루', '서울'], ['푸산', '부산'], ['캉코꾸고', '한국어']],
    'hanguru krkushi krsake krbus krryokan krpan lwguest lwyatai guesthouse cafe karaoke2 kpop panda kankoku kdrama koban yakiniku illumi rltrain phshinkon birthday osaka'],
].map(([key, name, about, words, ids]) => ({ key, name, about, words, ids: ids.split(' ') }));

export const topicOf = (key) => TOPICS.find((t) => t.key === key) || null;
/** 이 대화의 얘깃거리 (여러 개면 목록에서 더 앞에 있는 쪽). 없으면 null */
export function talkTopic(talkId) {
  const hit = TOPICS.map((t) => [t, t.ids.indexOf(talkId)]).filter(([, i]) => i >= 0);
  return hit.sort((a, b) => a[1] - b[1])[0]?.[0] || null;
}

/** 자주 나오는 단어 넷: { ko, mean, say } (들어 볼 수 있게 대화에서 일본어를 찾아요) */
export function topicWords(topic) {
  const all = topic.ids.flatMap((id) => talkWords(talkById(id)));
  return topic.words.map(([ko, mean]) => {
    const w = all.find((x) => x.ko === ko && x.mean === mean);
    return { ko, mean, say: w?.say || '', key: w?.key || '' };
  });
}

const near = (t, level) => Math.abs(t.level - level) + (t.level > level ? 0.5 : 0);
const doneIds = (plays) => new Set((plays || []).map((p) => p.talkId));
/** 얘깃거리의 대화 목록: 안 해 본 것 먼저, 내 레벨에 가까운 순서 [{ talk, done }] */
export function topicTalks(topic, level, plays) {
  const done = doneIds(plays);
  return topic.ids.map((id, i) => ({ talk: talkById(id), done: done.has(id), i }))
    .sort((a, b) => a.done - b.done || near(a.talk, level) - near(b.talk, level) || a.i - b.i)
    .map(({ talk, done: d }) => ({ talk, done: d }));
}

/** 대화 끝 "동물 얘기 하나 더": 같은 얘깃거리에서 단어가 가장 많이 겹치는 대화 둘. 내 레벨 한 칸 안에서, 안 해 본 것 먼저. 없으면 null */
export function topicMore(talkId, level, plays) {
  const topic = talkTopic(talkId);
  if (!topic) return null;
  const mine = new Set(talkWords(talkById(talkId)).filter(isReviewWord).map((w) => w.key));
  const done = doneIds(plays);
  const list = topic.ids.filter((id) => id !== talkId).map((id) => {
    const talk = talkById(id);
    const same = talkWords(talk).filter((w) => isReviewWord(w) && mine.has(w.key)).length;
    return { talk, same, done: done.has(id), far: Math.max(0, near(talk, level) - 1.5) };
  }).sort((a, b) => a.done - b.done || a.far - b.far || b.same - a.same);
  return { topic, talks: list.slice(0, 2).map((x) => x.talk) };
}

/** 내 탑 › 기록 "내가 해 본 얘기": 얘깃거리마다 만난 사람 수, 많은 것부터 [{ topic, n }] */
export function topicCounts(plays) {
  const done = doneIds(plays);
  return TOPICS.map((topic, i) => ({ topic, n: topic.ids.filter((id) => done.has(id)).length, i })).sort((a, b) => b.n - a.n || a.i - b.i);
}
