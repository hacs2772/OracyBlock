// 벌써 · 아직 귀의 그림 마흔 장 (시안 49 B, concept 11-161): 장면 여덟 × 벌써 · 아직 · 지금 · 방금 · 이제 안
const W = 'var(--pic-white, #fff)', WOOD = 'var(--art-wood)', LEAF = 'var(--art-leaf)', PINK = 'var(--sakura)', GRAY = 'var(--stone)', SKIN = '#f6d2b4';
const L = { className: 'pb-l', fill: 'none' };
/** 끝났다는 표시(체크) · 이제 안 한다는 표시(빨간 가위표) */
const DONE = <><circle cx="49" cy="10" r="8.5" fill="var(--mint)" /><path d="M45 10l3 3.5 5-6" fill="none" stroke={W} strokeWidth="2.4" /></>;
const NO = <><circle cx="49" cy="10" r="8.5" fill="var(--red)" /><path d="M46 7l6 6M52 7l-6 6" fill="none" stroke={W} strokeWidth="2.4" /></>;
const MOON = <path d="M14 4C6 6 6 18 14 19c3 0 5-1 6-3-6 0-9-7-6-12z" fill="var(--yellow)" />;
/** 사람 하나 (가운데 x, 발 y) */
const man = (x, y, c, k) => <g key={k}><path d={`M${x - 5} ${y}v-8c0-6 10-6 10 0v8z`} fill={c} /><circle cx={x} cy={y - 16} r="4.6" fill={SKIN} /><path d={`M${x - 4.6} ${y - 17}c0-6 9.200-6 9.200 0-3-2-6-2-9.200 0z`} fill="var(--navy)" /></g>;

const TRAY = <path d="M5 34h50l-4 7H9z" fill={WOOD} />;
const loaf = (x, c = 'var(--yellow)') => <><path d={`M${x} 34c-2-12 18-12 16 0z`} fill={c} /><path d={`M${x + 4} 28l3 3M${x + 9} 27l2 3`} fill="none" /></>;
const TRUNK = <path d="M27 44l1.500-15L15 17M28.500 29L30 12M31 30l14-14M33 44l-2-15" stroke={WOOD} strokeWidth="3.400" fill="none" />;
const bloom = (x, y) => <circle key={x + '-' + y} cx={x} cy={y} r="4.200" fill={PINK} />;
const bud = (x, y) => <circle key={x + '-' + y} cx={x} cy={y} r="2.300" fill={LEAF} strokeWidth="1.200" />;
/** 가게 앞: 차양 + 벽, 안은 장면마다 */
const shop = (inside) => <><path d="M9 15h42v28H9z" fill={W} />{inside}<path d="M6 6h48l2 9H4z" fill="var(--coral)" /><path d="M18 6l-1 9M30 6v9M42 6l1 9" fill="none" /></>;
const BUS = <><path d="M4 11h40c4 0 6 3 6 7v19H4z" fill="var(--sky)" /><path d="M8 16h9v9H8zM20 16h9v9h-9z" fill={W} /><circle cx="14" cy="38" r="4.500" fill={GRAY} /><circle cx="40" cy="38" r="4.500" fill={GRAY} /></>;
const pole = (x, c = 'var(--red)') => <><path d={`M${x} 18v25`} {...L} strokeWidth="2.600" /><circle cx={x} cy="12" r="8" fill={c} /><path d={`M${x - 4} 10h8v5h-8z`} fill={W} strokeWidth="1.200" /></>;
const ticket = (x, y, c) => <><path d={`M${x} ${y}h28v6a3 3 0 0 0 0 6v6H${x}v-6a3 3 0 0 0 0-6z`} fill={c} /><path d={`M${x + 19} ${y + 2}v14`} fill="none" strokeDasharray="2 3" /></>;
const bowl = (c) => <path d="M9 22h34c0 13-6 20-17 20S9 35 9 22z" fill={c} />;
const HOUSE = <><path d="M10 21h34v22H10z" fill={W} /><path d="M5 23L27 5l22 18z" fill="var(--coral)" /></>;
const lantern = (x, y, c) => <g key={x}><path d={`M${x} ${y - 4}v4M${x} ${y + 15}v4`} {...L} /><ellipse cx={x} cy={y + 7.5} rx="7" ry="8" fill={c} /><path d={`M${x - 6} ${y + 5}h12M${x - 6} ${y + 10}h12`} fill="none" strokeWidth="1.100" /></g>;

const PIC = {
  pan: [
    <>{TRAY}<path d="M12 29h32" {...L} strokeDasharray="3 4" />{DONE}</>,
    <>{TRAY}{loaf(12)}{loaf(31)}</>,
    <><rect x="8" y="5" width="44" height="37" rx="4" fill={GRAY} /><rect x="13" y="16" width="34" height="21" rx="2" fill="var(--coral)" /><path d="M22 34c-2-12 18-12 16 0z" fill="var(--yellow)" /><path d="M26 28l3 3M31 27l2 3" fill="none" /><path d="M16 10.500v.1M23 10.500v.1" strokeWidth="3.600" /></>,
    <>{TRAY}{loaf(12)}{loaf(31)}<path d="M18 17c-4-5 4-6 0-12M30 15c-4-5 4-6 0-12M42 17c-4-5 4-6 0-12" fill="none" stroke="var(--coral)" strokeWidth="2.400" /></>,
    <>{TRAY}{loaf(20, GRAY)}{NO}</>,
  ],
  hana: [
    <>{TRUNK}{[[10, 41], [18, 43], [41, 42], [49, 40], [53, 44], [5, 44]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="2.800" ry="1.700" fill={PINK} strokeWidth="1" />)}</>,
    <>{TRUNK}{[[14, 15], [21, 20], [30, 9], [38, 21], [46, 14], [30, 19]].map(([x, y]) => bud(x, y))}</>,
    <><path d="M27 44l1.500-14h3L33 44z" fill={WOOD} /><path d="M13 32c-11-1-11-14-1-15 1-15 34-18 37-2 11 2 9 17-2 17z" fill={PINK} /><path d="M19 22v.1M30 15v.1M40 22v.1M30 26v.1M22 13v.1M46 27v.1" stroke={W} strokeWidth="3.400" /></>,
    <>{TRUNK}{bloom(15, 15)}{bloom(45, 15)}{[[21, 21], [30, 9], [38, 22]].map(([x, y]) => bud(x, y))}</>,
    <><path d="M17 40c4-1 5-6 5-15h16c0 9 1 14 5 15z" fill={WOOD} /><ellipse cx="30" cy="25" rx="8" ry="3" fill="var(--yellow)" /><path d="M4 41h52" {...L} />{NO}</>,
  ],
  mise: [
    <>{shop(<path d="M15 19h30v24H15zM15 25h30M15 31h30M15 37h30" fill={GRAY} />)}</>,
    <>{shop(<><path d="M15 20h30v23H15z" fill="var(--yellow)" />{man(30, 43, 'var(--mint)')}</>)}</>,
    <><path d="M12 19h28v12c0 14-28 14-28 0z" fill={W} /><path d="M40 22c10-1 10 11-1 11" {...L} /><path d="M20 14c-4-5 4-6 0-11M30 14c-4-5 4-6 0-11" {...L} /><path d="M7 43h38" {...L} /></>,
    <>{shop(<><path d="M16 20h13v23H16z" fill="var(--yellow)" /><path d="M29 20l10 3v20H29z" fill={WOOD} /><path d="M36 32v.1" strokeWidth="3" /></>)}<path d="M52 23l5-3M53 30h6M52 37l5 3" stroke="var(--coral)" strokeWidth="2.400" fill="none" /></>,
    <><path d="M10 21h34l-4 21H14z" fill={GRAY} /><path d="M7 15h40v6H7z" fill={W} /><path d="M19 15c0-9 16-9 16 0" {...L} />{NO}</>,
  ],
  bus: [
    <><path d="M2 2h56v42H2z" fill="var(--navy)" />{MOON}<path d="M42 18v26" stroke={GRAY} strokeWidth="2.600" /><circle cx="42" cy="14" r="7" fill="var(--red)" /><path d="M39 12h6v4h-6z" fill={W} /></>,
    <>{pole(14)}{man(29, 43, 'var(--mint)')}{man(43, 43, 'var(--yellow)')}<path d="M36 7v.1M42 7v.1M48 7v.1" className="pb-l" strokeWidth="3.600" /></>,
    <>{BUS}<path d="M33 16h9v21h-9z" fill="var(--yellow)" />{man(42, 43, 'var(--coral)')}{man(54, 43, 'var(--mint)')}</>,
    <><g transform="translate(20 7) scale(.76)">{BUS}</g><path d="M2 18h13M5 26h10M1 34h14" {...L} strokeWidth="2.400" /></>,
    <>{pole(24, GRAY)}<path d="M10 43h28" {...L} />{NO}</>,
  ],
  hyo: [
    <><path d="M6 23h46v19H6z" fill={WOOD} /><path d="M13 23h30v7H13z" fill="var(--navy)" /><path d="M14 16h26" {...L} strokeDasharray="3 4" />{DONE}</>,
    <>{[[5, GRAY], [23, 'var(--mint)'], [41, GRAY]].map(([x, c]) => <g key={x}><path d={`M${x} 12c0-5 14-5 14 0v16h-14z`} fill={c} /><path d={`M${x - 2} 28h18v8h-18z`} fill={c} /><path d={`M${x + 1} 36v6M${x + 13} 36v6`} {...L} /></g>)}</>,
    <>{ticket(5, 9, 'var(--yellow)')}<circle cx="35" cy="26" r="10" fill="var(--sky)" fillOpacity=".75" /><path d="M42 33l10 10" {...L} strokeWidth="4" /></>,
    <><path d="M12 3h34v40H12z" fill="var(--yellow)" /><path d="M29 11a4 4 0 0 1 4 4v5a4 4 0 0 1-8 0v-5a4 4 0 0 1 4-4zM22 20c0 10 14 10 14 0M29 28v7M24 35h10" fill="none" /><path d="M5 30L50 10l3 8L8 38z" fill="var(--red)" /></>,
    <><rect x="7" y="6" width="19" height="37" rx="3" fill="var(--navy)" /><path d="M10 11h13v26H10z" fill={W} /><path d="M13 16h3v3h-3zM18 16h2v3h-2zM13 22h2v3h-2zM17 23h3v3h-3zM13 29h7" fill="var(--navy)" strokeWidth=".8" /><path d="M31 25h24v14H31z" fill={GRAY} /><path d="M47 27v10" fill="none" strokeDasharray="2 3" />{NO}</>,
  ],
  meshi: [
    <>{bowl(W)}<ellipse cx="26" cy="22" rx="17" ry="5" fill={GRAY} /><path d="M3 15l28-5M4 11l27-3" stroke={WOOD} strokeWidth="2.200" />{DONE}</>,
    <>{bowl('var(--coral)')}<ellipse cx="26" cy="22" rx="17" ry="5" fill="var(--yellow)" /><path d="M23 22V8M27 22V8M31 22V8" stroke="var(--yellow)" strokeWidth="2.600" fill="none" /><path d="M18 9l38-5M19 13l38-2" stroke={WOOD} strokeWidth="2.200" /></>,
    <><path d="M8 19h34c0 9-3 12-8 12H16c-5 0-8-3-8-12z" fill="var(--navy)" /><path d="M42 21l15-4" stroke={WOOD} strokeWidth="4" /><path d="M14 19c2-7 20-7 23 0z" fill="var(--yellow)" /><path d="M17 43c-3-5 2-5 1-10 5 2 6 7 3 10zM29 43c-3-5 2-5 1-10 5 2 6 7 3 10z" fill="var(--coral)" /><path d="M20 9c-3-3 3-4 0-7M31 9c-3-3 3-4 0-7" {...L} /></>,
    <><path d="M11 4h28v39H11z" fill={W} /><path d="M16 12h18M16 19h18M16 26h11" fill="none" /><path d="M31 37l-3 5 6-2 17-17-4-4z" fill="var(--yellow)" /></>,
    <><circle cx="25" cy="24" r="19" fill={SKIN} /><path d="M14 20c1-3 6-3 7 0M29 20c1-3 6-3 7 0" fill="none" /><path d="M19 30c3 3 9 3 12 0" fill="none" /><path d="M10 27h5M35 27h5" stroke="var(--coral)" strokeWidth="3" />{NO}</>,
  ],
  hito: [
    <>{HOUSE}<path d="M19 27h16v16H19z" fill="var(--yellow)" />{man(27, 43, 'var(--mint)')}{DONE}</>,
    <><path d="M4 18v25M4 37h52v-9" stroke={WOOD} strokeWidth="3.600" fill="none" /><path d="M20 28c12-7 28-5 35 0v8H20z" fill="var(--sky)" /><circle cx="13" cy="28" r="6" fill={SKIN} /><path d="M7 27c0-8 12-8 12 0-4-2-8-2-12 0z" fill="var(--navy)" /><path d="M11 30h4" fill="none" /><path d="M27 12h7l-7 8h7M40 3h9l-9 10h9" {...L} strokeWidth="2.200" /></>,
    <><path d="M12 44c0-12 28-12 28 0z" fill="var(--mint)" /><circle cx="26" cy="21" r="12" fill={SKIN} /><path d="M14 20c-1-16 25-16 24 0-7-5-17-6-24 0z" fill="var(--navy)" /><path d="M22 24v.1M30 24v.1" strokeWidth="2.600" /><rect x="37" y="14" width="7" height="16" rx="2" fill="var(--coral)" /><path d="M49 14c3 5 3 10 0 15M54 10c5 8 5 15 0 23" {...L} /></>,
    <><path d="M34 4h20v39H34z" fill={WOOD} /><path d="M38 24v.1" strokeWidth="3" />{man(23, 43, 'var(--coral)')}<path d="M7 31h9v11H7z" fill="var(--yellow)" /><path d="M9 31v-6h5v6" {...L} /><path d="M8 9h13M17 5l5 4-5 4" stroke="var(--coral)" strokeWidth="2.600" fill="none" /></>,
    <>{HOUSE}<path d="M20 29h14v14H20z" fill={GRAY} /><path d="M20 29l14 14M34 29L20 43" fill="none" />{NO}</>,
  ],
  matsuri: [
    <><path d="M2 2h56v42H2z" fill="var(--navy)" />{MOON}<path d="M26 38c-2-6 4-7 1-13M36 38c-2-6 4-7 1-13" stroke={GRAY} strokeWidth="2.200" fill="none" /><path d="M2 38h56v6H2z" fill={WOOD} />{DONE}</>,
    <><path d="M3 5c18 6 36 6 54 0" {...L} />{lantern(14, 12, GRAY)}{lantern(30, 14, GRAY)}{lantern(46, 12, GRAY)}<path d="M9 42h42" {...L} strokeDasharray="3 4" /></>,
    <><path d="M3 3c18 5 36 5 54 0" {...L} />{[12, 30, 48].map((x) => <circle key={x} cx={x} cy="9" r="4" fill="var(--red)" />)}{[[15, 'var(--sky)'], [43, 'var(--coral)']].map(([x, c]) => <g key={x}>{man(x, 43, c)}<path d={`M${x - 5} 34l-6-8M${x + 5} 34l6-8`} stroke={SKIN} strokeWidth="3.400" /></g>)}</>,
    <><path d="M12 17h32v19H12z" fill="var(--red)" /><ellipse cx="28" cy="17" rx="16" ry="5.500" fill={W} /><path d="M12 36c4 7 28 7 32 0" fill="var(--red)" /><path d="M8 3l14 12M48 3L34 15" stroke={WOOD} strokeWidth="3" /><path d="M50 18l6-2M51 25h7M3 18l4 2M2 26h6" stroke="var(--coral)" strokeWidth="2.400" fill="none" /></>,
    <>{lantern(26, 12, GRAY)}<path d="M12 43h28" {...L} />{NO}</>,
  ],
};
const AT = ['done', 'yet', 'now', 'just', 'stop'];
/** kind: done · yet · now · just · stop */
export default function YetPic({ scene, kind, width = 56 }) {
  return (
    <svg className="yet-pic" viewBox="0 0 60 46" width={width} aria-hidden="true">
      <g stroke="var(--art-line, var(--navy))" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">{PIC[scene][AT.indexOf(kind)]}</g>
    </svg>
  );
}
