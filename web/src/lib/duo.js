// 둘이 한 휴대폰으로 (시안 34 A, concept 11-145): 상대가 말할 때마다 나 · 옆 사람이 번갈아 맞히고 탑 하나를 같이 쌓아요
// 한 사람이 틀리면 옆 사람이 구해 줘요. 겨루지 않아요. 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

/** 이름은 짧게 (한 줄에 "옆 사람이 구해 줄 차례"가 들어가게). 비었으면 "친구" */
export const DUO_NAME_MAX = 6;
export const duoNameOf = (v) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, DUO_NAME_MAX) || '친구';
/** 사람마다 브릭 색: 0 = 나, 1 = 옆 사람 */
export const DUO_TONES = ['coral', 'sky'];

/** 새 판 { name, who: { 차례 번호: 0 | 1 | -1(둘 다 놓침) }, saves: [내가 구해 준 수, 옆 사람이 구해 준 수] } */
export const newDuo = (name) => ({ name: duoNameOf(name), who: {}, saves: [0, 0] });

/** 이번 문제를 풀 사람. wrong: 이번 차례에 튕긴 수 (한 번 튕기면 옆 사람 차례) */
export const duoTurn = (d, wrong = 0) => (Object.keys(d.who).length + (wrong ? 1 : 0)) % 2;

/** 맞혔을 때: 누가 끼웠고, 구해 준 것인지 */
export function duoPlace(d, idx, wrong = 0) {
  if (idx in d.who) return d;
  const p = duoTurn(d, wrong);
  return { ...d, who: { ...d.who, [idx]: p }, saves: wrong ? d.saves.map((n, i) => n + (i === p ? 1 : 0)) : d.saves };
}
/** 둘 다 튕겼을 때 */
export const duoSkip = (d, idx) => (idx in d.who ? d : { ...d, who: { ...d.who, [idx]: -1 } });

/** 내가 놓쳤는지 (복습에는 내가 놓친 것만). 첫 번째로 튕긴 사람이 나이거나 둘 다 튕겼을 때 */
export const duoIMissed = (d, wrong) => wrong >= 2 || (wrong === 1 && duoTurn(d, 0) === 0);

/** 사람마다 끼운 브릭 수 [나, 옆 사람] */
export const duoCount = (d) => [0, 1].map((p) => Object.values(d.who).filter((x) => x === p).length);

/** 차례 번호 → 브릭 색. 저절로 나간 내 대답은 바로 앞에 맞힌 사람 색 */
export function duoTone(d, idx) {
  for (let i = idx; i >= 0; i--) if (i in d.who) return d.who[i] < 0 ? null : DUO_TONES[d.who[i]];
  return null;
}

const COUNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
export const times = (n) => `${COUNT[n] || n} 번`;
/** 끝 화면 한 줄. i(이름, 받침 있을 때, 없을 때) = josa */
export function duoLine(d, josa) {
  const [me, you] = d.saves;
  const nm = d.name + josa(d.name, '이', '가');
  if (me && you) return `서로 ${times(me + you)} 구해 줬어요`;
  if (you) return `${nm} ${times(you)} 구해 줬어요`;
  if (me) return `내가 ${times(me)} 구해 줬어요`;
  return Object.values(d.who).some((x) => x < 0) ? '둘이 끝까지 해냈어요' : '둘 다 한 번도 안 튕겼어요';
}
