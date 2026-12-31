// 연습장 정리 (concept 11-112 · 11-124 · 11-148): 연습 43개를 "무엇이 어려운지"로 여섯 칸에 나누고, 맨 위에 "오늘은 이거" 하나만 권해요
// 칸을 누르면 한 줄 목록 (많아야 여덟 줄) + 맨 위 [섞어서 한 판]
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

/** [칸 키, 이름, 연습들, 한 줄 설명]. 연습 키는 lastDrill · /drill game 이름과 같아요 (listen · phrases · warm은 점수 없는 연습) */
export const SHELVES = [
  ['sound', '소리', ['fast', 'lng', 'gap', 'snd', 'tak', 'loan', 'mim', 'pic'], '빠르고 뭉개진 말'],
  ['mean', '뜻', ['two', 'wch', 'gve', 'hnt', 'end', 'cas', 'tst', 'wea'], '헷갈리는 뜻'],
  ['num', '숫자 · 이름', ['numbers', 'who', 'cnt', 'amt', 'whn', 'yet', 'name', 'myn'], '가격 · 개수 · 시간'],
  ['place', '가게 · 역', ['plc', 'clk', 'may', 'menu', 'pos', 'ann', 'road', 'warm'], '거기 가면 듣는 말'],
  ['reply', '대답', ['aiz', 'prs', 'fol', 'abk', 'one', 'bye', 'intro', 'phrases'], '짧게 받아 주기'],
  ['long', '길게 듣기', ['sty', 'ovh', 'where', 'listen', 'mix'], '이야기 따라가기'],
];
/** 연습이 들어 있는 칸 */
export const shelfOf = (key) => SHELVES.find(([, , ks]) => ks.includes(key))?.[0] || null;
/** 처음 권하는 순서: 쉬운 것부터, 칸을 돌아가며 */
const FIRST = ['plc', 'numbers', 'aiz', 'snd', 'cas', 'where', 'clk', 'who', 'whn', 'cnt', 'tst', 'wea', 'mim', 'yet', 'amt', 'bye', 'gap', 'two', 'wch', 'ovh', 'gve', 'pos', 'may', 'menu', 'name', 'prs', 'loan', 'end', 'sty', 'ann', 'myn', 'abk', 'intro', 'tak', 'pic', 'mix', 'road', 'one', 'fast', 'hnt', 'fol', 'lng'];
/** 한 번도 안 간 칸은 열흘 안 간 것으로 쳐요 */
const NEVER = 10;
/** 섞어서 한 판 기록 이름 (lastDrill) */
export const shelfMixKey = (shelf) => 'sh:' + shelf;

/** 연습마다 [짧은 이름, 화면 주소] (오늘 10분이 순서 줄 · 이어 가기에 써요, concept 11-140) */
export const DRILL_PAGE = {
  ovh: ['옆 테이블 엿듣기', '/overhear'], lng: ['긴 말 잡기', '/long'], plc: ['장소 한 판', '/place'], where: ['어디서 들었을까', '/where'], sty: ['이야기 귀', '/story'],
  gap: ['빈칸 귀', '/gap'], name: ['이름 귀', '/names'], myn: ['내 이름 귀', '/myname'], tak: ['들리면 탁', '/catch'],
  snd: ['닮은 소리 귀', '/soundalike'], pic: ['그림으로 듣기', '/pictures'], loan: ['외래어 귀', '/loan'], fast: ['빠른 말 귀', '/fast'],
  listen: ['소리로 듣기', '/listen'], warm: ['들어가기 전 1분', '/warm'], ann: ['안내 방송 귀', '/announce'], numbers: ['숫자 귀', '/numbers'],
  menu: ['메뉴 귀', '/menu'], clk: ['점원 말 귀', '/clerk'], aiz: ['맞장구', '/aizuchi'], prs: ['받아넘기기', '/praise'],
  fol: ['이어 묻기', '/follow'], one: ['단어 하나로 다시', '/oneword'], bye: ['헤어질 때', '/bye'], intro: ['내 소개', '/intro'],
  abk: ['못 들은 데만 되묻기', '/askback'], end: ['말끝 귀', '/ending'], whn: ['언제 귀', '/when'], cnt: ['세는 말 귀', '/count'], amt: ['얼마나 귀', '/amount'], who: ['누구 귀', '/who'], wch: ['어느 쪽 귀', '/which'], gve: ['누가 줬나 귀', '/gave'], may: ['해도 되나 귀', '/may'], pos: ['어디에 있나 귀', '/position'], tst: ['맛 귀', '/taste'], mim: ['흉내말 귀', '/mimic'], yet: ['벌써 · 아직 귀', '/yet'], wea: ['날씨 귀', '/weather'], two: ['한 말 두 뜻', '/twomean'], hnt: ['속뜻 귀', '/hint'], cas: ['반말 귀', '/casual'], road: ['길 귀', '/road'], mix: ['섞어서', '/mix'], phrases: ['바로 쓰기', '/phrases'],
};
/** 점수가 이보다 낮으면 "많이 놓친 것"으로 권해요 */
export const WEAK = 0.8;
export const NO_SCORE = new Set(['listen', 'phrases', 'warm']);

const dayNum = (d) => Math.round(new Date(d + 'T00:00:00Z').getTime() / 864e5);

/** 이 칸에 많이 놓친 연습이 있는지 ("놓침" 표시). 그 뒤에 섞어서 한 판을 잘했으면 안 보여요 */
export function shelfWeak(last, shelf) {
  const L = last || {};
  const m = L[shelfMixKey(shelf)];
  const good = m && m.total > 0 && m.ok / m.total >= WEAK ? m.day || '' : '';
  if (m && m.total > 0 && m.ok / m.total < WEAK) return true;
  const ks = SHELVES.find(([k]) => k === shelf)?.[2] || [];
  return ks.some((k) => !NO_SCORE.has(k) && L[k]?.total > 0 && L[k].ok / L[k].total < WEAK && !(good && good >= (L[k].day || '')));
}

/**
 * 오늘은 이거: { key, why } 또는 null (오늘 다 했으면)
 * last: lastDrill { 키: { ok, total, day } }, today: 'YYYY-MM-DD'
 * trip: tripState() 결과 또는 null, listenOpen: 소리로 듣기가 열렸는지 (끝낸 대화가 있는지)
 * 순서: 출발 3일 전부터 섞어서 → 여행 14일 전부터 장소 한 판 → 가장 오래 안 간 칸에서 (많이 놓친 연습이 있는 칸은 5일 앞당겨요)
 * 칸 안에서는 많이 놓친 것 → 아직 안 해 본 것 → 오래 안 한 것. 어제 · 오늘 한 칸은 쉬어서 며칠 동안 같은 칸만 나오지 않아요
 */
export function todayPick(last, { today, trip = null, listenOpen = false } = {}) {
  const L = last || {};
  const doneToday = (k) => L[k]?.day === today;
  if (trip && !trip.during && trip.days <= 3 && !doneToday('mix')) return { key: 'mix', why: trip.days > 0 ? `출발 ${trip.days}일 전, 섞어서 한 판` : '오늘 출발, 섞어서 한 판' };
  if (trip && !trip.during && trip.days <= 14 && !doneToday('plc')) return { key: 'plc', why: `여행까지 ${trip.days}일, 그곳 말 미리 듣기` };
  const gap = (d) => dayNum(today) - dayNum(d);
  const ratio = (k) => L[k].ok / L[k].total;
  /** 칸 하나에서 권할 것 */
  const from = (order) => {
    const played = order.filter((k) => L[k] && L[k].total > 0 && !doneToday(k));
    const weak = played.filter((k) => ratio(k) < WEAK).sort((a, b) => ratio(a) - ratio(b) || order.indexOf(a) - order.indexOf(b))[0];
    if (weak) return { key: weak, why: `지난번 ${L[weak].ok}/${L[weak].total}, 많이 놓쳤어요`, weak: ratio(weak) };
    const fresh = order.find((k) => !L[k]);
    if (fresh) return { key: fresh, why: '처음 해 봐요' };
    const old = played.filter((k) => !L[k].day || gap(L[k].day) >= 3).sort((a, b) => ((L[a].day || '') < (L[b].day || '') ? -1 : 1))[0];
    return old ? { key: old, why: L[old].day ? `안 한 지 ${gap(L[old].day)}일 됐어요` : '한동안 안 했어요' } : null;
  };
  const rows = SHELVES.map(([sk, , ks]) => {
    const days = [...ks, shelfMixKey(sk)].filter((k) => L[k]).map((k) => (L[k].day ? gap(L[k].day) : NEVER));
    const since = days.length ? Math.min(...days) : NEVER; // 이 칸에 마지막으로 간 지 며칠
    const got = from(FIRST.filter((k) => ks.includes(k)));
    return got && { ...got, rest: since <= 1, rank: since + (got.weak != null ? 5 : 0), at: FIRST.indexOf(got.key) };
  }).filter(Boolean);
  rows.sort((a, b) => a.rest - b.rest || b.rank - a.rank || (a.weak ?? 1) - (b.weak ?? 1) || a.at - b.at);
  if (rows.length) return { key: rows[0].key, why: rows[0].why };
  if (listenOpen && !doneToday('listen')) return { key: 'listen', why: '끝낸 대화를 소리로 다시' };
  return null;
}
