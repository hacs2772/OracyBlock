// 맛 귀의 그림 (시안 47 B, concept 11-159): 사탕 · 고추 · 소금통 · 레몬 · 커피
const W = 'var(--pic-white, #fff)';
const PIC = {
  sweet: <><path d="M9 17l9 6-9 7zM51 17l-9 6 9 7z" fill="var(--sakura)" /><circle cx="30" cy="23.5" r="12" fill="var(--sakura)" /><path d="M23 18c5-4 11-2 13 3" fill="none" stroke={W} /></>,
  hot: <><path d="M15 12c2 15 12 25 32 27-7 5-32 5-39-20z" fill="var(--red)" /><path d="M8 19c0-6 3-9 9-9l1 6c-3 1-6 2-10 3z" fill="var(--art-leaf)" /><path d="M12 10c-1-3 0-6 3-7" className="pb-l" fill="none" /></>,
  salty: <><path d="M20 15h20l4 28H16z" fill={W} /><path d="M20 15c0-15 20-15 20 0z" fill="var(--stone)" /><path d="M26 9v.1M30 7v.1M34 9v.1" strokeWidth="2.4" /><path d="M24 26h12v9H24z" fill="var(--sky)" /></>,
  sour: <><path d="M7 23c2-3 5-3 7-6 7-11 25-11 32 0 2 3 5 3 7 6-2 3-5 3-7 6-7 11-25 11-32 0-2-3-5-3-7-6z" fill="var(--yellow)" /><path d="M21 17c4-4 9-5 14-4" fill="none" stroke={W} /></>,
  bitter: <><path d="M12 15h30v14c0 14-30 14-30 0z" fill={W} /><path d="M42 18c10-1 10 12-1 12" className="pb-l" fill="none" /><ellipse cx="27" cy="15" rx="15" ry="4.5" fill="var(--art-wood)" /><path d="M22 8c-2-2 2-3 0-6M31 8c-2-2 2-3 0-6" className="pb-l" fill="none" /></>,
};
export default function TastePic({ kind, width = 52 }) {
  return (
    <svg className="tst-pic" viewBox="0 0 60 46" width={width} aria-hidden="true">
      <g stroke="var(--art-line, var(--navy))" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">{PIC[kind]}</g>
    </svg>
  );
}
