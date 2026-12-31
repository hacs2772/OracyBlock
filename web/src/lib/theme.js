// 화면 밝기 (concept 11-80): auto = 휴대폰 설정 따라, light = 밝게, dark = 어둡게
const BAR = { light: '#FFF9F0', dark: '#1D1A17' };

export function applyTheme(t) {
  const root = document.documentElement;
  if (t === 'light' || t === 'dark') root.setAttribute('data-theme', t);
  else root.removeAttribute('data-theme');
  // 휴대폰 맨 위 줄 색: 고정했으면 그 색, 아니면 휴대폰 설정대로 (index.html의 두 줄)
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
    const mode = m.dataset.mode;
    m.setAttribute('content', t === 'light' || t === 'dark' ? BAR[t] : BAR[mode] || BAR.light);
  }
}

/** 자기 전 5분 (concept 11-161): 휴대폰 맨 위 줄도 까맣게. 끝나면 applyTheme으로 돌려 놔요 */
export function nightBar() {
  const c = getComputedStyle(document.documentElement).getPropertyValue('--nt-bg').trim();
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.setAttribute('content', c);
}

// 글자 크기 (concept 11-131): big이면 <html data-text="big"> → styles.css 맨 아래 규칙이 한글 발음 · 보기 · 단어를 1.25배로
// auto = 휴대폰(브라우저) 글자 크기를 키워 둔 사람(기본 16px의 120% 이상)이면 크게
export function bigTextFromPhone() {
  try {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;font-size:medium';
    document.body.appendChild(probe);
    const px = parseFloat(getComputedStyle(probe).fontSize) || 16;
    probe.remove();
    return px >= 19;
  } catch { return false; }
}
export function textIsBig(t) {
  if (t === 'big') return true;
  if (t === 'normal') return false;
  return bigTextFromPhone();
}
export function applyText(t) {
  const root = document.documentElement;
  if (textIsBig(t)) root.setAttribute('data-text', 'big');
  else root.removeAttribute('data-text');
}
