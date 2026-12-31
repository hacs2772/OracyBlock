// 어디에 있나 귀의 그림 (시안 46 B, concept 11-158): 책상 · 상자 · 건물에 물건 하나. 뒤에 있는 물건은 크게, 가려진 데는 점선으로
const ITEM = {
  bag: <><path d="M5 8c0-7 10-7 10 0" className="pb-l" fill="none" /><rect x="1" y="7" width="18" height="13" rx="2.5" fill="var(--coral)" /></>,
  key: <><circle cx="6" cy="10" r="4.8" fill="var(--yellow)" /><path d="M10.8 10H19v4.4M15 10v3.4" className="pb-l" fill="none" /></>,
  umb: <><path d="M10 5v12c0 3 4 3 4 0" className="pb-l" fill="none" /><path d="M1 10c1-10 17-10 18 0z" fill="var(--sky)" /></>,
  cat: <><path d="M3 20v-9l-1-8 5 3h6l5-3-1 8v9z" fill="var(--pic-white, #fff)" /><path d="M7 11.5v.1M13 11.5v.1M9 15h2" fill="none" /></>,
  cup: <><path d="M15 9c5-1 5 7 0 6" className="pb-l" fill="none" /><path d="M2 7h13v7c0 4-3 6-6.5 6S2 18 2 14z" fill="var(--mint)" /></>,
  book: <><rect x="1.5" y="4" width="17" height="16" rx="1.5" fill="var(--mint)" /><path d="M6 4v16M9.5 9h5" fill="none" /></>,
  phone: <><rect x="4" y="1" width="12" height="19" rx="2.5" fill="var(--sky)" /><path d="M9 16.5h2" fill="none" /></>,
  hat: <><ellipse cx="10" cy="15.5" rx="9.5" ry="3" fill="var(--yellow)" /><path d="M4.5 15c0-12 11-12 11 0z" fill="var(--yellow)" /></>,
  wc: <><rect x="0.5" y="1" width="19" height="19" rx="2.5" fill="var(--pic-white, #fff)" /><circle cx="6" cy="6" r="1.7" fill="var(--sky)" /><path d="M4 10h4v6H4z" fill="var(--sky)" /><circle cx="14" cy="6" r="1.7" fill="var(--coral)" /><path d="M14 9.5l2.7 6.5h-5.4z" fill="var(--coral)" /></>,
  med: <><rect x="0.5" y="1" width="19" height="19" rx="2.5" fill="var(--pic-white, #fff)" /><path d="M8 4.5h4v4h4v4h-4v4H8v-4H4v-4h4z" fill="var(--coral)" /></>,
  bus: <><path d="M10 11v9M6 20h8" className="pb-l" fill="none" /><circle cx="10" cy="6" r="5.5" fill="var(--yellow)" /><path d="M7.5 6h5" fill="none" /></>,
};
const G = ({ item, x, y, s = 1, ghost }) => <g transform={`translate(${x} ${y}) scale(${s})`} strokeWidth={1.7 / s} className={ghost ? 'pb-ghost' : undefined}>{ITEM[item]}</g>;

const BASE = {
  desk: (k, item) => (
    <>
      <path d="M3 71h94" className="pb-floor" />
      {k === 'back' && <G item={item} x={29} y={3} s={1.75} />}
      <path d="M18 38h5v33h-5zM67 38h5v33h-5z" fill="var(--pic-wood)" />
      {k === 'in' ? <><rect x="18" y="29" width="54" height="16" fill="var(--pic-wood)" /><G item={item} x={36} y={26.5} s={0.95} /><rect x="12" y="22.5" width="66" height="5.5" fill="var(--pic-paper)" /><path d="M15 45h60v12H15z" fill="var(--pic-paper)" /><path d="M41 51h8" /></>
        : <><rect x="12" y="28" width="66" height="5.5" fill="var(--pic-paper)" /><rect x="18" y="33.5" width="54" height="10" fill="var(--pic-paper)" /><path d="M41 38.5h8" /></>}
      {k === 'up' && <G item={item} x={34} y={7} s={1.05} />}
      {k === 'under' && <G item={item} x={34} y={49} s={1.05} />}
      {k === 'side' && <G item={item} x={77} y={50} s={1.02} />}
      {k === 'back' && <G item={item} x={29} y={3} s={1.75} ghost />}
    </>
  ),
  box: (k, item) => (
    <>
      <path d="M3 71h94" className="pb-floor" />
      {k === 'back' && <G item={item} x={28} y={4} s={1.8} />}
      {k === 'in' ? (
        <><path d="M20 38l-9-11M70 38l9-11" /><path d="M20 38h50v33H20z" fill="var(--pic-wood)" /><G item={item} x={33} y={23} s={1.2} /><path d="M20 45h50v26H20z" fill="var(--pic-paper)" /></>
      ) : (
        <g transform={k === 'under' ? 'rotate(-13 70 71)' : undefined}><path d="M20 38h50v33H20z" fill="var(--pic-paper)" /><path d="M20 47h50M41 38v9h8v-9" fill="none" /></g>
      )}
      {k === 'up' && <G item={item} x={34} y={17} s={1.05} />}
      {k === 'under' && <G item={item} x={16} y={57} s={0.68} />}
      {k === 'side' && <G item={item} x={76} y={50} s={1.02} />}
      {k === 'back' && <G item={item} x={28} y={4} s={1.8} ghost />}
    </>
  ),
  shop: (k, item) => {
    const y = k === 'under' ? -6 : k === 'up' ? 8 : 2; // 아래층이면 건물을 올리고, 위층이면 내려서 자리를 만들어요
    return (
      <>
        {k === 'back' && <G item={item} x={52} y={0} s={1.75} />}
        <g transform={`translate(0 ${y})`}>
          <path d="M3 58h94" className="pb-floor" />
          {k === 'up' && <><path d="M22 0h46v24H22z" fill="var(--pic-white, #fff)" /><G item={item} x={34.5} y={1.5} s={1.05} /></>}
          <path d="M16 30h58v28H16z" fill="var(--pic-paper)" />
          <path d="M12 22h66v9H12z" fill="var(--coral)" />
          {k === 'in' ? <><path d="M30 34h30v24H30z" fill="var(--pic-white, #fff)" /><G item={item} x={34.5} y={36} s={1.03} /></> : <><path d="M37 38h16v20H37z" fill="var(--sky)" /><path d="M22 38h9v9h-9zM59 38h9v9h-9z" fill="var(--pic-white, #fff)" /></>}
        </g>
        {k === 'under' && <><path d="M22 52h46v23H22z" fill="var(--pic-white, #fff)" /><G item={item} x={34.5} y={53} s={1.02} /></>}
        {k === 'side' && <G item={item} x={79} y={39.5} s={1} />}
        {k === 'back' && <G item={item} x={52} y={0} s={1.75} ghost />}
      </>
    );
  },
};

export default function PosPic({ kind, base, item, width }) {
  return (
    <svg className="pb-pic" viewBox="7 -2 92 76" width={width} aria-hidden="true">
      <g stroke="var(--navy)" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" fill="none">{BASE[base](kind, item)}</g>
    </svg>
  );
}
