// 단어 하나 들여다보기 (시안 47 C, concept 11-159): 이 단어를 말한 사람들. 만난 사람은 그 말 그대로 한 줄씩, 못 만난 사람은 몇 명인지만
//  - 상대가 한 말만 세요. 상대 말에 안 나오고 내 대답에만 쓰는 단어는 "내가 하는 말"로
//  - 소리가 같아도 뜻이 다른 말(비 아메 / 사탕 아메)은 따로 모아요 (SPLIT)
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { GAME_TALKS, SEASON_TALKS, talkById } from '../content/build.js';
import { latestByTalk } from './progress.js';
import { personKey } from './people.js';

/** 소리는 같고 뜻이 다른 말: 열쇠 → 뜻 묶음들. 새 대화에서 뜻이 늘면 check-core가 알려 줘요 */
export const SPLIT = {
  いる: [['있다'], ['필요해']], いつか: [['5일'], ['언젠가']], きょう: [['오늘'], ['흉']], あじ: [['맛'], ['멋']], あめ: [['비'], ['사탕']],
  びん: [['항공편'], ['병']], きって: [['잘라', '잘라서'], ['우표']], すぎ: [['너무'], ['삼나무']], よって: [['들러'], ['취해서']], おもち: [['가지고 계심'], ['떡']],
  まち: [['기다림'], ['마을', '도시']], ついた: [['도착했다'], ['켜졌다']], かぜ: [['바람'], ['감기']], かわ: [['강'], ['껍질']], うん: [['운'], ['응']],
  つゆ: [['국물'], ['장마']], ふく: [['옷'], ['복']], あいた: [['열렸다'], ['비었다']], あきました: [['비었어요'], ['열렸어요']], なし: [['배'], ['없이']],
  かみ: [['머리카락', '머리'], ['종이']], じしん: [['지진'], ['자신감']], あう: [['만나다'], ['어울리다']], とし: [['해'], ['나이']], おかし: [['과자'], ['빌려 드림']],
  はやい: [['이르다'], ['빠르다']], はやかった: [['일렀다'], ['빨랐다']], はやく: [['일찍'], ['빨리']], もう: [['벌써', '이제'], ['더']], かって: [['키워서', '키워'], ['사서']],
  ひいて: [['뽑아'], ['끌어']], おして: [['눌러'], ['밀어']], だし: [['국물'], ['축제 수레']], とって: [['찍어'], ['집어', '떼어', '따', '잡아', '꺼내']], とれた: [['찍혔다'], ['뽑혔다', '잡혔다']],
  いっぱい: [['잔뜩', '많이', '가득'], ['한 잔']], きいて: [['들어'], ['물어']], かきます: [['써요', '쓸게요'], ['그려요']], とまって: [['멈춰서'], ['묵고']], きります: [['자를게요'], ['끊을게요']],
  まよいます: [['헤매요'], ['고민돼요']], まえ: [['전'], ['앞']], たかい: [['비싸다'], ['높다, 크다']], うまい: [['맛있다'], ['잘하다', '잘해']], どちら: [['어디'], ['어느 쪽']], おゆ: [['온천물', '목욕물'], ['뜨거운 물', '따뜻한 물']],
};

/** 단어 열쇠와 뜻 → 뜻 묶음 번호 (나뉘지 않는 말은 0, 어느 뜻인지 모르면 -1) */
export const senseOf = (key, mean) => (SPLIT[key] ? SPLIT[key].findIndex((g) => g.includes((mean || '').trim())) : 0);
/** 연습에서 온 단어(may:いい · two:あめ2)는 앞의 연습 이름과 뒤의 번호를 떼요 */
export const plainKey = (key) => String(key || '').replace(/^[a-z]+:/, '').replace(/[1-9]$/, '');

let index = null;
/** 열쇠#묶음 → { them: [{ talk, idx, who, ja, ko, mean, word }], me: [같은 모양] }. 처음 쓸 때 한 번만 만들어요 */
function table() {
  if (index) return index;
  index = new Map();
  const put = (side, w, row) => {
    const k = w.key + '#' + senseOf(w.key, w.mean);
    if (!index.has(k)) index.set(k, { them: [], me: [] });
    const list = index.get(k)[side];
    if (!list.some((x) => x.talk === row.talk && x.idx === row.idx)) list.push({ ...row, word: w.ko });
  };
  for (const t of GAME_TALKS) for (const s of t.steps) {
    if (s.type === 'them') {
      for (const l of [{ ...s.line, keys: s.keys }, ...s.alts]) for (const w of l.keys) put('them', w, { talk: t.id, idx: s.idx, who: s.who || 1, ja: l.ja, ko: l.ko, mean: l.mean });
    } else if (!s.kr) for (const o of s.options) for (const w of o.words) put('me', w, { talk: t.id, idx: s.idx, who: 0, ja: o.natural.ja, ko: o.natural.ko, mean: o.natural.mean });
  }
  return index;
}

const entry = (w) => { const key = plainKey(w?.key); return key ? table().get(key + '#' + senseOf(key, w.mean)) || null : null; };
/** 이 단어로 보여 줄 말이 있는지 (없으면 창을 열지 않고 소리만) */
export const wordKnown = (w) => !!entry(w);

const personOf = (row) => personKey(talkById(row.talk)) + '#' + row.who;

/**
 * { met: 만난 사람 [{ key, talk, who, ja, ko, mean, word }] 최근에 만난 순서, more: 아직 못 만난 사람 수, go: 만나러 갈 대화 또는 null, mine: 내가 하는 말(만난 사람도 못 만난 사람도 없을 때만) }
 * plays: 끝낸 대화들, now: 방금 끝낸 대화 id (기록이 아직 안 왔을 때도 세요)
 */
export function wordWho(w, plays, { now = null, level = 1, month = 1 } = {}) {
  const e = entry(w);
  if (!e) return { met: [], more: 0, go: null, mine: [] };
  const order = [...latestByTalk(plays || []).keys()];
  const ids = now ? [now, ...order.filter((id) => id !== now)] : order;
  const rank = new Map(ids.map((id, i) => [id, i]));
  const met = new Map();
  for (const x of e.them.filter((r) => rank.has(r.talk)).sort((a, b) => rank.get(a.talk) - rank.get(b.talk) || a.idx - b.idx)) if (!met.has(personOf(x))) met.set(personOf(x), { key: personOf(x), ...x });
  const rest = e.them.filter((r) => !rank.has(r.talk) && !met.has(personOf(r)));
  const can = [...new Set(rest.map((r) => r.talk))].map(talkById).filter((t) => t.level <= level && !(t.day > 1) && !t.ride && !t.meet && (!SEASON_TALKS[t.id] || SEASON_TALKS[t.id].includes(month)));
  can.sort((a, b) => b.level - a.level);
  return { met: [...met.values()], more: new Set(rest.map(personOf)).size, go: can[0] || null, mine: e.them.length ? [] : e.me.sort((a, b) => (rank.get(a.talk) ?? 1e6) - (rank.get(b.talk) ?? 1e6)).slice(0, 2) };
}

/** 한글 줄을 [앞, 그 단어, 뒤]로 (단어가 안 보이면 줄 그대로) */
export function markWord(ko, word) {
  const i = word ? ko.indexOf(word) : -1;
  return i < 0 ? [ko, '', ''] : [ko.slice(0, i), word, ko.slice(i + word.length)];
}
