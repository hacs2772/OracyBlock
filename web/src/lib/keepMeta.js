// 서버와 맞춰 둔 표시 (concept 11-147): 누구 것인지(owner) · 서버 판 번호(rev) · 마지막으로 같이 저장한 것(base) · 그때(at)
const KEY = 'oracy.keep';

// 탭을 둘 열어 둬도 탭마다 자기가 마지막으로 맞춘 것을 기억해요 (다른 탭이 고친 것을 "내가 되돌렸다"로 잘못 알지 않게)
let meta = load();
function load() {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || 'null');
    return m && typeof m.owner === 'string' ? m : null;
  } catch {
    return null;
  }
}
export const readMeta = () => meta;
export function writeMeta(m) {
  meta = m;
  try {
    if (m) localStorage.setItem(KEY, JSON.stringify(m));
    else localStorage.removeItem(KEY);
  } catch {
    /* 저장 못 하면 다음에 열 때 다시 맞춰요 */
  }
}
