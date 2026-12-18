// 오늘 10분 (concept 11-140): 홈 큰 버튼 하나로 대화 하나 → 놓친 단어 → 연습 하나가 저절로 이어져요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요. 진행 상황은 store.today10에 두고 이 파일은 계산만 해요
import { todayPick, DRILL_PAGE } from './shelf.js';

/** 한 번에 복습하는 놓친 단어 수 */
export const T10_WORDS = 5;
/** 점수가 없거나 따로 고르는 연습은 오늘 10분에 넣지 않아요 (그럴 땐 숫자 귀) */
const NO_COURSE = new Set(['listen', 'warm', 'phrases', 'intro']);
export const T10_FALLBACK = 'numbers';

/** 오늘 10분에 넣을 연습 하나: 복습 탭 "오늘은 이거"와 같은 것 */
export function courseDrill(last, { today, trip = null } = {}) {
  const p = todayPick(last, { today, trip });
  return p && DRILL_PAGE[p.key] && !NO_COURSE.has(p.key) ? p.key : T10_FALLBACK;
}

/** 오늘 볼 놓친 단어 (복습 날이 된 것, 가장 많이 놓친 것 먼저) */
export function courseWords(words, today) {
  return (words || []).filter((w) => w.dueDay && w.dueDay <= today).sort((a, b) => (b.missed || 0) - (a.missed || 0)).slice(0, T10_WORDS);
}

/** 새 오늘 10분. talk = 대화 id, words = 놓친 단어 수, floor0 = 시작할 때 탑 층 */
export function planCourse({ day, talk, words = 0, drill, floor0 = 0, last = {} }) {
  return { day, talk, words: Math.min(words, T10_WORDS), drill, floor0, step: 'talk', before: last[drill] || null, res: {} };
}

/** 오늘 것만 (날이 바뀌면 없던 것으로) */
export const courseOf = (c, today) => (c && c.day === today ? c : null);
/** 오늘 10분을 끝냈는지 (홈은 다시 평소처럼) */
export const courseDone = (c, today) => courseOf(c, today)?.step === 'done';

/** 대화를 끝냈을 때: 놓친 단어가 있으면 단어, 없으면 연습으로 */
export function afterTalk(c, wordsNow) {
  const n = Math.min(wordsNow, T10_WORDS);
  return { ...c, step: n > 0 ? 'words' : 'drill', words: n, res: { ...c.res, talk: true } };
}
/** 단어 복습을 끝냈을 때 */
export const afterWords = (c, ok, total) => ({ ...c, step: 'drill', res: { ...c.res, words: [ok, total] } });

/** 연습을 끝냈는지: 오늘 날짜로 새 기록이 생겼으면 (시작할 때 기록과 달라졌으면) */
export function drillFinished(c, last, today) {
  const l = (last || {})[c.drill];
  return !!l && l.day === today && JSON.stringify(l) !== JSON.stringify(c.before);
}
export const afterDrill = (c, l) => ({ ...c, step: 'done', res: { ...c.res, drill: [l.ok, l.total] } });

/** 순서 한 줄: [{ k, label, state: 'done' | 'now' | '' }]. 놓친 단어가 없으면 그 칸은 빠져요 */
export function courseLine(c, talkName = '대화') {
  const order = ['talk', 'words', 'drill'];
  const at = c.step === 'done' ? 3 : order.indexOf(c.step);
  const all = [
    ['talk', talkName],
    ['words', `놓친 단어 ${c.words}`],
    ['drill', DRILL_PAGE[c.drill]?.[0] || '연습'],
  ];
  return all
    .filter(([k]) => k !== 'words' || c.words > 0 || c.res?.words)
    .map(([k, label]) => ({ k, label, state: order.indexOf(k) < at ? 'done' : order.indexOf(k) === at ? 'now' : '' }));
}

/** 다음 칸 이름 (대화 끝 카드 "다음은 …") */
export function nextLabel(c) {
  if (c.step === 'words') return `놓친 단어 ${c.words}개`;
  if (c.step === 'drill') return DRILL_PAGE[c.drill]?.[0] || '연습';
  return '';
}
/** 다음 칸 주소 */
export function stepPath(c) {
  if (c.step === 'words') return '/review?course=1';
  if (c.step === 'drill') return (DRILL_PAGE[c.drill]?.[1] || '/numbers') + '?course=1';
  if (c.step === 'done') return '/today';
  return '/';
}
