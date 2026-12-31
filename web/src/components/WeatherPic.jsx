// 날씨 귀의 그림 다섯 (시안 50 B, concept 11-162): 맑음 · 비 · 바람 · 더위 · 추위. 색은 styles.css의 색 이름만
const W = 'var(--pic-white, #fff)', SKIN = '#f6d2b4';
const cloud = (x, y, s = 1, c = W) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M8 20c-9 0-9-12 0-12 1-9 15-10 17-2 9-2 11 14 1 14z" fill={c} />;
const PIC = {
  sun: <><circle cx="30" cy="20" r="10" fill="var(--yellow)" /><path d="M30 3v4M30 33v4M13 20h4M43 20h4M18 8l3 3M42 8l-3 3M18 32l3-3M42 32l-3-3" fill="none" strokeWidth="2.6" /><path d="M2 43c12-7 44-7 56 0z" fill="var(--art-leaf)" /></>,
  rain: <>{cloud(12, 0, 1.05, 'var(--stone)')}<path d="M18 26l-3 7M28 26l-3 7M38 26l-3 7M23 35l-3 7M33 35l-3 7M43 35l-3 7" fill="none" stroke="var(--wea-line)" strokeWidth="3" /></>,
  wind: <><path d="M4 14h27c8 0 8-10 1-10-4 0-5 3-4 5M4 23h43c9 0 9-12 1-12-4 0-5 3-4 5M4 32h22c7 0 7 10 0 10-3 0-5-2-4-5" fill="none" stroke="var(--wea-line)" strokeWidth="3.4" /><path d="M40 33c5-5 10-3 13-7 1 8-6 12-13 7z" fill="var(--art-leaf)" /></>,
  hot: <><circle cx="46" cy="10" r="8" fill="var(--coral)" /><path d="M46 21v3M36 14l-3 1M38 4l-2-2" fill="none" strokeWidth="2.2" /><path d="M10 44c0-12 26-12 26 0z" fill="var(--mint)" /><circle cx="23" cy="23" r="10" fill={SKIN} /><path d="M13 21c0-13 20-13 20 0-6-4-14-4-20 0z" fill="var(--navy)" /><path d="M19 28c2-2 6-2 8 0M19 24v.1M27 24v.1" fill="none" /><path d="M8 24c-3 5 3 6 2 1zM36 28c-3 5 3 6 2 1z" fill="var(--sky)" strokeWidth="1.2" /></>,
  cold: <><path d="M8 44c0-13 28-13 28 0z" fill="var(--sky)" /><circle cx="22" cy="21" r="10" fill={SKIN} /><path d="M12 19c0-14 20-14 20 0z" fill="var(--red)" /><circle cx="22" cy="6" r="3" fill={W} /><path d="M12 31c5 4 15 4 20 0v5c-5 3-15 3-20 0z" fill="var(--red)" /><path d="M18 22v.1M26 22v.1M20 27h4" fill="none" /><path d="M46 6v12M41 9l10 6M51 9l-10 6M50 27v10M46 29l8 6M54 29l-8 6" fill="none" stroke="var(--wea-line)" strokeWidth="2" /></>,
};
export default function WeatherPic({ kind, width = 52 }) {
  return <svg className="wea-pic" viewBox="0 0 60 46" width={width} height={width * 46 / 60} aria-hidden="true" stroke="var(--art-line, var(--navy))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{PIC[kind]}</svg>;
}
