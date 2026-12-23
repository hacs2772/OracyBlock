// 연습장 정리 (concept 11-112 · 11-124): 연습을 선반 셋에 나누고, 맨 위에 "오늘은 이거" 하나만 권해요. 선반은 문 하나 → 누르면 한 줄 목록
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

/** [선반 키, 이름, 연습들]. 연습 키는 lastDrill · /drill game 이름과 같아요 (listen · phrases · warm은 점수 없는 연습) */
export const SHELVES = [
  ['ear', '귀 열기', ['plc', 'ovh', 'where', 'sty', 'gap', 'name', 'myn', 'lng', 'tak', 'snd', 'pic', 'loan', 'fast', 'listen', 'warm', 'ann', 'numbers', 'menu', 'clk']],
  ['reply', '대답하기', ['aiz', 'prs', 'fol', 'one', 'bye', 'intro']],
  ['style', '말투 · 길', ['end', 'whn', 'two', 'hnt', 'cas', 'road', 'mix', 'phrases']],
];
/** 연습마다 [짧은 이름, 화면 주소] (오늘 10분이 순서 줄 · 이어 가기에 써요, concept 11-140) */
export const DRILL_PAGE = {
  ovh: ['옆 테이블 엿듣기', '/overhear'], lng: ['긴 말 잡기', '/long'], plc: ['장소 한 판', '/place'], where: ['어디서 들었을까', '/where'], sty: ['이야기 귀', '/story'],
  gap: ['빈칸 귀', '/gap'], name: ['이름 귀', '/names'], myn: ['내 이름 귀', '/myname'], tak: ['들리면 탁', '/catch'],
  snd: ['닮은 소리 귀', '/soundalike'], pic: ['그림으로 듣기', '/pictures'], loan: ['외래어 귀', '/loan'], fast: ['빠른 말 귀', '/fast'],
  listen: ['소리로 듣기', '/listen'], warm: ['들어가기 전 1분', '/warm'], ann: ['안내 방송 귀', '/announce'], numbers: ['숫자 귀', '/numbers'],
  menu: ['메뉴 귀', '/menu'], clk: ['점원 말 귀', '/clerk'], aiz: ['맞장구', '/aizuchi'], prs: ['받아넘기기', '/praise'],
  fol: ['이어 묻기', '/follow'], one: ['단어 하나로 다시', '/oneword'], bye: ['헤어질 때', '/bye'], intro: ['내 소개', '/intro'],
  end: ['말끝 귀', '/ending'], whn: ['언제 귀', '/when'], two: ['한 말 두 뜻', '/twomean'], hnt: ['속뜻 귀', '/hint'], cas: ['반말 귀', '/casual'], road: ['길 귀', '/road'], mix: ['섞어서', '/mix'], phrases: ['바로 쓰기', '/phrases'],
};
/** 점수가 이보다 낮으면 "많이 놓친 것"으로 권해요 */
export const WEAK = 0.8;
const NO_SCORE = new Set(['listen', 'phrases', 'warm']);

const dayNum = (d) => Math.round(new Date(d + 'T00:00:00Z').getTime() / 864e5);

/**
 * 오늘은 이거: { key, why } 또는 null (오늘 다 했으면)
 * last: lastDrill { 키: { ok, total, day } }, today: 'YYYY-MM-DD'
 * trip: tripState() 결과 또는 null, listenOpen: 소리로 듣기가 열렸는지 (끝낸 대화가 있는지)
 * 순서: 출발 3일 전부터 섞어서 → 여행 14일 전부터 장소 한 판 → 지난번 점수가 가장 낮은 것 → 오래 안 한 것 → 아직 안 해 본 것
 */
export function todayPick(last, { today, trip = null, listenOpen = false } = {}) {
  const L = last || {};
  const doneToday = (k) => L[k]?.day === today;
  if (trip && !trip.during && trip.days <= 3 && !doneToday('mix')) return { key: 'mix', why: trip.days > 0 ? `출발 ${trip.days}일 전, 섞어서 한 판` : '오늘 출발, 섞어서 한 판' };
  if (trip && !trip.during && trip.days <= 14 && !doneToday('plc')) return { key: 'plc', why: `여행까지 ${trip.days}일, 그곳 말 미리 듣기` };
  const order = SHELVES.flatMap(([, , ks]) => ks).filter((k) => !NO_SCORE.has(k));
  const played = order.filter((k) => L[k] && L[k].total > 0 && !doneToday(k));
  const ratio = (k) => L[k].ok / L[k].total;
  const weak = played.filter((k) => ratio(k) < WEAK).sort((a, b) => ratio(a) - ratio(b) || order.indexOf(a) - order.indexOf(b))[0];
  if (weak) return { key: weak, why: `지난번 ${L[weak].ok}/${L[weak].total}, 가장 많이 놓쳤어요` };
  const fresh = order.find((k) => !L[k]);
  const old = played.filter((k) => !L[k].day || dayNum(today) - dayNum(L[k].day) >= 3).sort((a, b) => (L[a].day || '') < (L[b].day || '') ? -1 : 1)[0];
  if (old) return { key: old, why: L[old].day ? `안 한 지 ${dayNum(today) - dayNum(L[old].day)}일 됐어요` : '한동안 안 했어요' };
  if (fresh) return { key: fresh, why: '처음 해 봐요' };
  if (listenOpen && !doneToday('listen')) return { key: 'listen', why: '끝낸 대화를 소리로 다시' };
  return null;
}
