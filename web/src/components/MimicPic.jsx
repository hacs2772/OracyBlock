// 흉내말 귀의 그림 스무 장 (시안 48 B, concept 11-160)
const W = 'var(--pic-white, #fff)';
const L = { className: 'pb-l', fill: 'none' };
const CLOUD = <path d="M15 21c-9 0-9-11 0-11 2-9 17-9 19-2 11-3 16 13 5 13z" fill="var(--stone)" />;
const PIC = {
  saku: <><path d="M7 27c2-14 38-22 46-8 4 12-8 19-22 19S6 38 7 27z" fill="var(--yellow)" /><path d="M16 25l4 3M26 20l4 4M37 19l3 4M24 32l5-1M39 30l5-2" {...L} /><path d="M47 8l4-5M54 12l5-3M40 7V1" {...L} /></>,
  fuwa: <><path d="M8 40c-6-14 0-22 8-22 2-12 26-12 28 0 9 0 14 9 8 22z" fill="var(--yellow-bg)" /><path d="M17 27c1-4 5-5 8-3M34 25c3-3 8-1 8 3M25 34h10" {...L} /></>,
  mochi: <><path d="M8 40c-6-9 2-15 12-15 6 0 7-7 10-15 3 8 4 15 10 15 10 0 18 6 12 15z" fill={W} /><path d="M25 12L42 1M31 14L50 6" stroke="var(--art-wood)" strokeWidth="3" fill="none" /></>,
  toro: <><path d="M9 6h42v13H9z" fill="var(--art-wood)" /><path d="M9 11h42v8c0 9-7 9-7 0 0 17-9 17-9 2 0 26-10 26-10 0 0 9-7 9-7 0 0 12-9 12-9-2z" fill="var(--yellow)" /></>,
  atsu: <><path d="M9 25h42c0 12-8 18-21 18S9 37 9 25z" fill="var(--coral)" /><path d="M9 25h42" {...L} /><path d="M19 20c-4-5 4-8 0-15M30 20c-4-5 4-8 0-15M41 20c-4-5 4-8 0-15" stroke="var(--red)" strokeWidth="2.6" fill="none" /></>,
  zaa: <>{CLOUD}<path d="M14 26l-4 14M23 26l-4 15M32 26l-4 14M41 26l-4 15M49 26l-4 12" stroke="var(--sky)" strokeWidth="3" fill="none" /></>,
  shito: <>{CLOUD}{[[14, 28], [27, 28], [40, 28], [20, 38], [33, 38]].map(([x, y]) => <path key={x} d={`M${x} ${y}c3 4 3 6 0 6s-3-2 0-6z`} fill="var(--sky)" strokeWidth="1.2" />)}</>,
  poka: <><path d="M30 3v5M30 38v5M10 23h5M45 23h5M16 9l3 3M41 34l3 3M44 9l-3 3M19 34l-3 3" {...L} /><circle cx="30" cy="23" r="12" fill="var(--yellow)" /><path d="M25 21v.1M35 21v.1M25 26c3 4 7 4 10 0" {...L} /></>,
  mushi: <><path d="M19 7c0-6 10-6 10 0v18c7 4 4 17-5 17s-12-13-5-17z" fill={W} /><path d="M24 13v17" stroke="var(--red)" strokeWidth="4" /><circle cx="24" cy="33" r="5" fill="var(--red)" /><path d="M39 9c4 4-4 7 0 12s-4 7 0 12M50 9c4 4-4 7 0 12s-4 7 0 12" {...L} /></>,
  kira: <><path d="M27 4l5 11 12 2-9 8 2 12-10-6-11 6 3-12-9-8 12-2z" fill="var(--yellow)" /><path d="M50 5v8M46 9h8M53 30v7M49.5 33.5h7" {...L} /></>,
  peko: <><path d="M9 21h42c0 13-8 20-21 20S9 34 9 21z" fill="var(--sky)" /><ellipse cx="30" cy="21" rx="21" ry="6" fill={W} /><path d="M36 12L55 3M38 15L57 8" stroke="var(--art-wood)" strokeWidth="2.6" fill="none" /></>,
  kuta: <><path d="M5 11h44v24H5z" fill={W} /><path d="M49 18h6v10h-6z" fill="var(--stone)" /><path d="M9 15h8v16H9z" fill="var(--red)" /><path d="M25 30l6-6M25 24l6 6M38 24l6 6M38 30l6-6" {...L} /></>,
  gussuri: <><path d="M29 5C9 6 7 36 28 41c7 1 12-2 15-6-17 0-23-17-14-30z" fill="var(--yellow)" /><path d="M36 17h8l-8 9h8M48 5h7l-7 7h7" {...L} /></>,
  kara: <><path d="M15 6h28l-4 36H19z" fill={W} /><path d="M18 34h22l-1 8H19z" fill="var(--stone)" /><path d="M29 15c5 6 4 10 0 10s-5-4 0-10z" fill="var(--sky)" /><path d="M36 6l8-5" {...L} /></>,
  fura: <><circle cx="30" cy="24" r="18" fill="var(--mint)" /><path d="M30 24c0-3 5-3 5 1 0 6-11 6-11-1 0-9 17-9 17 1 0 12-22 12-22-1" {...L} /><path d="M6 6l3 4M54 6l-3 4M4 40l4-3M56 40l-4-3" {...L} /></>,
  doki: <><path d="M30 41C6 25 11 6 22 8c5 0 8 5 8 7 0-2 3-7 8-7 11-2 16 17-8 33z" fill="var(--coral)" /><path d="M4 15c-3 5-3 11 0 16M56 15c3 5 3 11 0 16" {...L} /></>,
  waku: <><path d="M8 42l12-24 13 13z" fill="var(--coral)" /><path d="M15 28l9 8" {...L} /><path d="M29 18c0-6 4-9 9-9M35 24c6-4 11-3 15 0" {...L} /><path d="M27 5h4v4h-4zM45 5h5v5h-5z" fill="var(--yellow)" /><path d="M42 14h4v4h-4zM51 30h4v4h-4zM42 34h4v4h-4z" fill="var(--sky)" /></>,
  niko: <><circle cx="30" cy="23" r="19" fill="var(--yellow)" /><path d="M19 20c1-4 6-4 7 0M34 20c1-4 6-4 7 0M19 27c4 11 18 11 22 0z" {...L} /></>,
  ira: <><circle cx="28" cy="25" r="18" fill="var(--red)" /><path d="M18 17l8 4M38 17l-8 4M21 25v.1M35 25v.1M21 35c4-5 10-5 14 0" {...L} /><path d="M46 3v6h-6M50 3v6h7M46 17v-5h-6M50 17v-5h7" {...L} /></>,
  pera: <><path d="M4 5h30v17H17l-7 7v-7H4z" fill="var(--mint)" /><path d="M10 11h18M10 16h12" {...L} /><path d="M27 21h29v15h-6v7l-8-7H27z" fill={W} /><path d="M33 26h17M33 31h11" {...L} /></>,
};
export default function MimicPic({ kind, width = 52 }) {
  return (
    <svg className="mim-pic" viewBox="0 0 60 46" width={width} aria-hidden="true">
      <g stroke="var(--art-line, var(--navy))" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">{PIC[kind]}</g>
    </svg>
  );
}
