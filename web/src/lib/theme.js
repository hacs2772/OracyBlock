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
