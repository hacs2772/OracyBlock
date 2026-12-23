// 신칸센 긴 대화 (시안 38 C, concept 11-149): 도쿄 → 신요코하마 → 나고야 → 교토, 한 사람과 세 구간
//  - 구간 하나가 대화 하나(talks.js의 ride: 1 · 2 · 3). 앞 구간을 끝내면 바로 다음 구간이 열려요 (다음 날 와도 그 역부터)
//  - 처음에 내가 한 대답(어디서 · 매운 것 · 교토)을 기억해 뒤 구간에서 다시 꺼내요 (대답의 go, 뒤 구간의 mem · when)
//  - 진행은 store.ride { done[끝낸 구간 번호], mem[기억한 대답], day, trips(몇 번 다 탔는지) }
// 웹 · 앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요 (check-core)
import { GAME_TALKS } from '../content/build.js';

export const RIDE = GAME_TALKS.filter((t) => t.ride).sort((a, b) => a.ride - b.ride);
export const RIDE_NAME = '신칸센 긴 대화';
export const STATIONS = ['도쿄', '신요코하마', '나고야', '교토'];
/** 구간마다 창밖에 보이는 것 · 무슨 얘기를 하는지 */
export const LEG_ABOUT = ['첫인사, 도시락 뭐 샀어?', '창밖 후지산, 내 얘기 기억하기', '교토에서 갈 곳, 헤어지는 인사'];
export const legName = (n) => `${STATIONS[n - 1]} → ${STATIONS[n]}`;

/** 기억하는 대답: 갈림길마다 하나 [대답 열쇠, 도착 화면 말, 어디서 다시 나왔는지] */
export const FORKS = [
  [['busan', '부산에서 왔어요'], ['seoul', '서울에서 왔어요']],
  [['spicy', '매운 걸 좋아해요'], ['mild', '매운 건 잘 못 먹어요']],
  [['first', '교토는 처음이에요'], ['again', '교토는 두 번째예요']],
];

/** 저장된 진행을 쓸 만한 모양으로 (없으면 처음) */
export function rideOf(r) {
  const ok = r && typeof r === 'object' && Array.isArray(r.done);
  const done = ok ? RIDE.map((t) => t.ride).filter((n) => r.done.includes(n)) : [];
  return { done, mem: ok && Array.isArray(r.mem) ? r.mem : [], day: (ok && r.day) || '', trips: (ok && r.trips) || 0 };
}
/** 탈 구간: 1~3, 다 탔으면 0. 뒤 구간만 끝난 기록은 앞부터 채워요 */
export function nextLeg(r0) {
  const r = rideOf(r0);
  return RIDE.find((t) => !r.done.includes(t.ride))?.ride || 0;
}
export const rideStarted = (r) => rideOf(r).done.length > 0;
export const rideFull = (r) => nextLeg(r) === 0;
/** 이 구간을 지금 할 수 있는지: 앞 구간을 다 끝냈으면 */
export function legOpen(r0, n) {
  const r = rideOf(r0);
  return RIDE.every((t) => t.ride >= n || r.done.includes(t.ride));
}
/** 기억한 대답, 갈림길마다 하나씩 (기록이 없으면 첫 번째로) */
export const rideMem = (r0) => {
  const { mem } = rideOf(r0);
  return FORKS.map((f) => (f.find(([k]) => mem.includes(k)) || f[0])[0]);
};
/** 도착 화면 "나카무라 씨가 기억한 나" */
export const rideFacts = (r) => rideMem(r).map((k) => FORKS.flat().find(([x]) => x === k)[1]);

/** 구간을 끝냈을 때의 새 진행. tags: 이번 판에서 한 대답의 go들 */
export function finishLeg(r0, n, tags, day) {
  const r = rideOf(r0);
  const mem = FORKS.map((f) => f.find(([k]) => (tags || []).includes(k))?.[0] || f.find(([k]) => r.mem.includes(k))?.[0]).filter(Boolean);
  const done = [...new Set([...r.done, n])].sort();
  const trips = rideFull(r) || !rideFull({ ...r, done }) ? r.trips : r.trips + 1;
  return { done, mem, day, trips };
}
/** 처음부터 다시 타기: 몇 번 탔는지만 남겨요 */
export const rideAgain = (r, day) => ({ done: [], mem: [], day, trips: rideOf(r).trips });

/** 학습 탭 · 홈 한 줄 */
export function rideLine(r) {
  const n = nextLeg(r);
  if (!n) return '교토에 도착했어요';
  return rideStarted(r) ? `${STATIONS[n - 1]}역부터` : '도쿄에서 교토까지';
}
