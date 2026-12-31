// 튕겼을 때 내가 고른 말 알려 주기 (시안 42 C, concept 11-153): 뜻을 잘못 고르면 그 뜻의 말이 어떻게 들리는지, 대답을 잘못 고르면 그 말이 무슨 뜻인지
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요. 정답의 뜻은 여전히 맞힌 다음에만 보여 줘요
import { TALKS } from '../content/talks.js';
import { sceneOf } from '../content/build.js';

let byMean = null;
const table = () => {
  if (byMean) return byMean;
  byMean = new Map();
  for (const t of TALKS) for (const x of t.turns) {
    if (!x.them) continue;
    // 상대 말 + 쪽지 차례의 다른 말 넷(others, 추천해 줄 때 · 차례로 알려 줄 때)
    for (const [ja, ko, mean] of [[x.them.ja, x.them.ko, x.them.mean], ...(x.them.others || [])]) {
      const row = { talk: t.id, ja, ko };
      if (byMean.has(mean)) byMean.get(mean).push(row);
      else byMean.set(mean, [row]);
    }
  }
  return byMean;
};
/** 뜻 → 그 뜻으로 나오는 진짜 말 { kind: 'hear', ko, ja, mean }. 같은 대화 → 같은 장소 묶음 → 아무 데나. 소리가 없는 보기면 null */
export function meanLine(mean, talkId) {
  const list = table().get(mean);
  if (!list) return null;
  const x = list.find((l) => l.talk === talkId) || list.find((l) => sceneOf(l.talk) && sceneOf(l.talk) === sceneOf(talkId)) || list[0];
  return { kind: 'hear', ko: x.ko, ja: x.ja, mean };
}

/** 자리를 알아야 이해되는 인사말: 언제 하는 말인지 짧게 */
const WHEN = {
  '잘 먹겠습니다': '밥 먹기 전에', '잘 먹었습니다': '다 먹고 나서', '어서 오세요': '가게에서 손님에게', '안녕히 주무세요': '자기 전에', '잘 자요': '자기 전에',
  '다녀오겠습니다': '집을 나설 때', '다녀왔습니다': '집에 돌아와서', '처음 뵙겠습니다': '처음 만났을 때', '먼저 실례할게요': '먼저 자리를 뜰 때', '몸조리 잘하세요': '아픈 사람에게', '건배!': '잔을 부딪칠 때',
};
/** 대답 보기 { ja, ko, mean } → 알려 줄 것 { kind: 'mean', ko, ja, mean, when } */
export const sayMean = (o) => (o?.jko ? { kind: 'hear', ko: o.jko, ja: o.ja, mean: o.ko } // 틀린 한국말 (concept 11-161): 그 말은 일본어로 이렇게 들려요
  : o?.mean ? { kind: 'mean', ko: o.ko, ja: o.ja, mean: o.mean, when: WHEN[o.mean] || '' } : null);

/** 연습장 문제: 보기 글자 → 알려 줄 것. 보기가 뜻이면 소리를(rows = [뜻, 일본어, 한글]), 보기가 한글 발음이면 뜻을 */
export const hearMap = (rows) => Object.fromEntries(rows.map(([mean, ja, ko]) => [mean, { kind: 'hear', ko, ja, mean }]));
export const meanMap = (rows) => Object.fromEntries(rows.map((o) => [o.ko, sayMean(o)]));

/** 튕겼을 때 한 줄 */
export const TELL_FB = { hear: '퉁! 그 말은 이렇게 들려요.', mean: '퉁! 그건 이런 뜻이에요.' };
