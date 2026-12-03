// 내 탑 (concept 11-81, 시안 B+C): 입체 브릭으로 쌓는 오층탑 + 옆에 높이 표시(집·나무·구름·비행기·달·별)
// 브릭 5개마다 지붕이 한 겹 얹히고, 위로 갈수록 몸통이 좁아져요. 지붕 다섯 겹을 넘으면 꼭대기에 금색 장식
// 다음 지붕 자리는 점선으로 보여 줘요. 쉬어서 금 간 꼭대기 브릭은 금이 그려지고 흔들려요
import { dayTone } from '../lib/progress.js';
import { pickLooks, TopDecorSvg } from './Looks.jsx';

const INK = '#24324A';
const C30 = Math.cos(Math.PI / 6);
const ROOF = '#3A4A66';
const EAVE = '#9A6A4C';
const SPIRE = '#E9B949';
export const PER_ROOF = 5;
/** 높이 표시: [층, 이름] */
export const MARKS = [[3, '집'], [8, '나무'], [20, '구름'], [50, '비행기'], [100, '달'], [200, '별']];
const BRICK_H = 0.75;
const ROOF_H = 0.83; // 처마 + 지붕이 더하는 높이
const BASE_H = 0.9;
/** n층 윗면의 높이 (아직 안 쌓은 층도 같은 규칙으로) */
const zAt = (n) => BASE_H + n * BRICK_H + Math.floor(n / PER_ROOF) * ROOF_H;
const sideOf = (k) => Math.max(2, 4 - k * 0.4);

function hx(h) {
  const s = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}
function mix(a, b, t) {
  const x = hx(a);
  const y = hx(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const BASES = {
  stone: ['#B8B1A4', '#D6CFC2'],
  gold: ['#C99A2E', '#E9B949'],
  sakuraplate: ['#E7A3B8', '#F6C3D2'],
  tatami: ['#B8C27A', '#C9D18F'],
};

/** 그릴 것 목록 (화면 없이 계산): 다각형·선·둥근 돌기 + 다 쓴 점들 (보이는 칸 계산용) */
function scene(stack, cracks, lk) {
  const out = [];
  const pts = [];
  const P = (x, y, z) => {
    const p = [(x - y) * C30, (x + y) * 0.5 - z];
    pts.push(p);
    return p;
  };
  const f = (n) => Math.round(n * 100) / 100;
  const poly = (arr, fill, extra = {}) => out.push({ t: 'poly', d: arr.map((p) => f(p[0]) + ',' + f(p[1])).join(' '), fill, ...extra });
  let group = null; // 금 간 브릭은 따로 묶어서 흔들어요
  const push = (o) => (group ? group.items.push(o) : out.push(o));
  const box = (x, y, z, dx, dy, dz, col, o = {}) => {
    const zt = z + dz;
    const face = (arr, fill) => push({ t: 'poly', d: arr.map((p) => f(p[0]) + ',' + f(p[1])).join(' '), fill, dash: o.dash });
    face([P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, zt), P(x, y + dy, zt)], o.dash ? 'none' : col);
    face([P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, zt), P(x + dx, y, zt)], o.dash ? 'none' : mix(col, '#000000', 0.2));
    face([P(x, y, zt), P(x + dx, y, zt), P(x + dx, y + dy, zt), P(x, y + dy, zt)], o.dash ? 'none' : mix(col, '#FFFFFF', 0.3));
    if (o.dash) return;
    if (dz > 0.5) {
      const a = P(x + 0.15, y + dy, zt - 0.12);
      const b = P(x + dx - 0.15, y + dy, zt - 0.12);
      push({ t: 'shine', d: [a, b].map((p) => p.map(f)) });
    }
    if (o.crack) {
      const a = P(x + dx * 0.55, y + dy, zt);
      const b = P(x + dx * 0.42, y + dy, zt - dz * 0.5);
      const c = P(x + dx * 0.6, y + dy, z + dz * 0.15);
      push({ t: 'crack', d: [a, b, c].map((p) => p.map(f).join(',')).join(' ') });
    }
    if (o.studs) {
      const n = Math.round(dx);
      const m = Math.round(dy);
      const list = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) list.push([x + (dx - n) / 2 + i + 0.5, y + (dy - m) / 2 + j + 0.5]);
      list.sort((u, v) => u[0] + u[1] - (v[0] + v[1]));
      for (const [cx, cy] of list) {
        const lo = P(cx, cy, zt);
        const hi = P(cx, cy, zt + 0.2);
        push({ t: 'stud', lo: lo.map(f), hi: hi.map(f), side: mix(col, '#000000', 0.12), top: mix(col, '#FFFFFF', 0.38) });
      }
    }
  };
  const frustum = (z, s0, s1, h, col) => {
    const a = s0 / 2;
    const b = s1 / 2;
    const zt = z + h;
    const B = (sx, sy) => P(sx * a, sy * a, z);
    const T = (sx, sy) => P(sx * b, sy * b, zt);
    poly([B(-1, 1), B(1, 1), T(1, 1), T(-1, 1)], col);
    poly([B(1, -1), B(1, 1), T(1, 1), T(1, -1)], mix(col, '#000000', 0.22));
    poly([T(-1, -1), T(1, -1), T(1, 1), T(-1, 1)], mix(col, '#FFFFFF', 0.2));
  };

  // 받침 (상점 받침 꾸미기면 그 색)
  const [b0, b1] = BASES[lk.base] || BASES.stone;
  box(-5, -5, 0, 10, 10, 0.45, b0);
  box(-4, -4, 0.45, 8, 8, 0.45, b1);
  const n = stack.length;
  let z = BASE_H;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(i / PER_ROOF);
    const s = sideOf(k);
    const cracked = i >= n - cracks;
    if (cracked && !group) {
      group = { t: 'wobble', items: [] };
      out.push(group);
    }
    box(-s / 2, -s / 2, z, s, s, BRICK_H, dayTone(stack[i].day), { studs: i === n - 1, crack: cracked });
    z += BRICK_H;
    if ((i + 1) % PER_ROOF === 0) {
      const r = s + 2.8;
      box(-r / 2, -r / 2, z, r, r, 0.28, EAVE);
      frustum(z + 0.28, r + 0.2, s * 0.55, 0.95, ROOF);
      z += ROOF_H;
    }
  }
  group = null;
  const roofs = Math.floor(n / PER_ROOF);
  let top = z;
  if (n % PER_ROOF) {
    // 다음 지붕까지 남은 자리 (점선)
    const s = sideOf(roofs);
    const left = PER_ROOF - (n % PER_ROOF);
    box(-s / 2, -s / 2, z, s, s, left * BRICK_H, '#9AA3B2', { dash: true });
  }
  const tip = P(0, 0, top);
  if (lk.top) out.push({ t: 'top', id: lk.top, x: tip[0], y: tip[1] });
  else if (roofs >= 5 && n % PER_ROOF === 0) {
    box(-0.2, -0.2, z, 0.4, 0.4, 3.2, SPIRE);
    for (let r = 0; r < 4; r++) box(-0.55, -0.55, z + 0.6 + r * 0.55, 1.1, 1.1, 0.14, SPIRE);
    top = z + 3.2;
  }
  if (lk.top) {
    // 꼭대기 장식이 들어갈 자리
    pts.push([tip[0] - 2.4, tip[1] - 4.6], [tip[0] + 2.4, tip[1] - 4.6]);
  }

  return { out, pts };
}

function Mark({ m }) {
  const { x, y, k, name, done } = m;
  const s = (v) => v * k;
  let art = null;
  if (name === '집') {
    art = <g><rect x={x} y={y} width={s(3)} height={s(2.6)} fill="#FFF6EA" stroke={INK} strokeWidth={s(0.1)} /><polygon points={`${x - s(0.5)},${y} ${x + s(1.5)},${y - s(1.6)} ${x + s(3.5)},${y}`} fill="#FF7967" stroke={INK} strokeWidth={s(0.1)} strokeLinejoin="round" /></g>;
  } else if (name === '나무') {
    art = <g><rect x={x + s(1.2)} y={y + s(2.6)} width={s(0.6)} height={s(2)} fill="#9A6A4C" stroke={INK} strokeWidth={s(0.1)} /><circle cx={x + s(1.5)} cy={y + s(1.3)} r={s(1.6)} fill="#7FC46A" stroke={INK} strokeWidth={s(0.1)} /></g>;
  } else if (name === '구름') {
    art = <g fill="#FFFFFF" stroke={INK} strokeWidth={s(0.1)}><circle cx={x + s(0.6)} cy={y + s(0.4)} r={s(1)} /><circle cx={x + s(2)} cy={y} r={s(1.4)} /><circle cx={x + s(3.4)} cy={y + s(0.4)} r={s(1)} /></g>;
  } else if (name === '비행기') {
    art = <g fill="#FFFFFF" stroke={INK} strokeWidth={s(0.12)} strokeLinejoin="round"><path d={`M${x} ${y} h${s(4.4)} q${s(0.8)} 0 ${s(0.8)} ${s(0.5)} t${-s(0.8)} ${s(0.5)} h${-s(4.4)} z`} /><path d={`M${x + s(1.8)} ${y + s(0.5)} l${-s(0.9)} ${s(1.8)} h${s(0.8)} l${s(1.6)} ${-s(1.8)} z`} /><path d={`M${x + s(0.2)} ${y} l${-s(0.4)} ${-s(1)} h${s(0.6)} l${s(0.8)} ${s(1)} z`} /></g>;
  } else if (name === '달') {
    art = <circle cx={x + s(1.5)} cy={y} r={s(1.5)} fill="#FFE9A8" stroke={INK} strokeWidth={s(0.1)} />;
  } else {
    art = <polygon points={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const r = s(i % 2 ? 0.7 : 1.6); const a = -Math.PI / 2 + (i * Math.PI) / 5; return `${x + s(1.5) + r * Math.cos(a)},${y + r * Math.sin(a)}`; }).join(' ')} fill="#FFE9A8" stroke={INK} strokeWidth={s(0.1)} strokeLinejoin="round" />;
  }
  const { label } = m;
  return (
    <g opacity={done ? 0.55 : 1}>
      <line x1={-3} y1={y} x2={x - 0.4} y2={y} stroke="currentColor" strokeOpacity="0.45" strokeWidth={s(0.08)} strokeDasharray={`${s(0.4)} ${s(0.35)}`} />
      {art}
      <text x={x + s(4.4)} y={y + s(0.45)} fontSize={s(done ? 1.05 : 1.3)} fontWeight="700" fill="currentColor">{label}</text>
    </g>
  );
}

function Items({ items }) {
  return items.map((o, i) => {
    if (o.t === 'poly') return <polygon key={i} points={o.d} fill={o.fill} stroke={o.dash ? 'var(--faint-line)' : INK} strokeWidth={o.dash ? 0.08 : 0.09} strokeDasharray={o.dash ? '0.25 0.2' : undefined} strokeLinejoin="round" />;
    if (o.t === 'shine') return <line key={i} x1={o.d[0][0]} y1={o.d[0][1]} x2={o.d[1][0]} y2={o.d[1][1]} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="0.09" strokeLinecap="round" />;
    if (o.t === 'crack') return <polyline key={i} points={o.d} fill="none" stroke={INK} strokeWidth="0.08" />;
    if (o.t === 'stud') {
      const rx = 0.37;
      const ry = 0.21;
      return (
        <g key={i}>
          <path d={`M${o.lo[0] - rx},${o.lo[1]} A${rx} ${ry} 0 0 0 ${o.lo[0] + rx},${o.lo[1]} L${o.hi[0] + rx},${o.hi[1]} L${o.hi[0] - rx},${o.hi[1]} Z`} fill={o.side} stroke={INK} strokeWidth="0.07" />
          <ellipse cx={o.hi[0]} cy={o.hi[1]} rx={rx} ry={ry} fill={o.top} stroke={INK} strokeWidth="0.07" />
        </g>
      );
    }
    if (o.t === 'wobble') return <g key={i} className="iso-wobble"><Items items={o.items} /></g>;
    if (o.t === 'top') return <TopDecorSvg key={i} id={o.id} x={o.x} y={o.y} k={0.11} />;
    if (o.t === 'mark') return <Mark key={i} m={o} />;
    if (o.t === 'far') return <text key={i} x={o.x} y={o.y} textAnchor="end" fontSize={1.2 * o.k} fontWeight="700" fill="currentColor">{o.label}</text>;
    if (o.t === 'below') return <text key={i} x={o.x} y={o.y} fontSize={1.05 * o.k} fontWeight="700" fill="currentColor" opacity="0.7"><tspan x={o.x}>{o.label[0]}</tspan><tspan x={o.x} dy={1.3 * o.k}>{o.label[1]}</tspan></text>;
    return null;
  });
}

const VIEW = 35; // 높아지면 꼭대기 쪽 이만큼만 가까이 (아래는 "아래로 N층 더")

/**
 * stack = 쌓인 브릭 (아래부터, { day }), cracks = 꼭대기에서 금 간 수, looks = 상점 꾸미기
 * marks = 옆에 높이 표시를 할지 (자랑 카드처럼 좁은 칸은 끄고 탑만)
 */
export default function IsoTower({ stack, cracks = 0, looks = [], marks = true, className = '', style }) {
  const lk = pickLooks(looks);
  const n = stack.length;
  const { out, pts } = scene(stack, cracks, lk);
  // 보이는 높이: 낮으면 받침부터 전부, 높으면 꼭대기 쪽 VIEW층만
  const low = n > VIEW + 5 ? n - VIEW : 0;
  const yBottom = low ? -zAt(low) + 0.6 : Math.max(...pts.map((p) => p[1]));
  let yTop = Math.min(...pts.map((p) => p[1]));
  const next = MARKS.find(([h]) => h > n);
  const passed = [...MARKS].reverse().find(([h]) => h <= n && h >= low);
  // 다음 높이 표시가 가까우면(20층 안) 그 높이까지 보여 줘요
  const nextNear = next && next[0] - n <= 20;
  if (marks && nextNear) yTop = Math.min(yTop, -zAt(next[0]) - 2.2);
  if (yBottom - yTop < 12) yTop = yBottom - 12; // 처음 며칠은 가운데 작게
  const k = Math.max(1, (yBottom - yTop) / 26);
  const items = [...out];
  const seen = pts.filter((p) => p[1] >= yTop - 1 && p[1] <= yBottom + 1); // 보이는 높이 안의 점만으로 폭을 정해요
  let x0 = Math.min(...seen.map((p) => p[0]));
  let x1 = Math.max(...seen.map((p) => p[0]));
  if (marks) {
    const mx = 9.2;
    const list = [passed && { h: passed[0], name: passed[1], done: true }, nextNear && { h: next[0], name: next[1], done: false }].filter(Boolean);
    for (const m of list) {
      const label = m.done ? `${m.name} 넘음` : `${m.name}까지 ${m.h - n}층`;
      items.push({ t: 'mark', ...m, x: mx, y: -zAt(m.h), k, label });
      x1 = Math.max(x1, mx + 4.4 * k + label.length * (m.done ? 1.05 : 1.3) * k);
    }
    x0 = Math.min(x0, -9.5);
    if (next && !nextNear) items.push({ t: 'far', x: x1, y: yTop + 1.6 * k, k, label: `${next[1]}까지 ${next[0] - n}층` });
  }
  if (low && marks) {
    // 탑 왼쪽 아래 빈 곳에 두 줄로 (탑을 가리지 않게)
    const w = 4.6 * 1.05 * k;
    x0 = Math.min(x0, -4.6 - w);
    items.push({ t: 'below', x: x0 + 0.2, y: yBottom - 2.2 * k, k, label: ['아래로', `${low}층 더`] });
  }
  const pad = 0.8;
  const vb = `${(x0 - pad).toFixed(2)} ${(yTop - pad).toFixed(2)} ${(x1 - x0 + pad * 2).toFixed(2)} ${(yBottom - yTop + pad * 2).toFixed(2)}`;
  const label = `내 탑 ${n}층, 지붕 ${Math.floor(n / PER_ROOF)}겹${cracks ? `, 브릭 ${cracks}개에 금이 갔어요` : ''}${marks && next ? `, ${next[1]}까지 ${next[0] - n}층` : ''}`;
  return (
    <svg className={'iso-tower ' + className} style={style} viewBox={vb} preserveAspectRatio="xMidYMax meet" role="img" aria-label={label} fontFamily="var(--body)">
      <Items items={items} />
    </svg>
  );
}
