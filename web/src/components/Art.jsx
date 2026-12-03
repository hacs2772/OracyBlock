// 브릭 작품 그리기 (concept 11-78, 11-82). 정면에서 본 브릭: 몸통 · 아래 띠 · 위 돌기, 남색 테두리 (브릭 모양 B와 같은 느낌)
// 부품 하나 = 브릭 여러 개일 수 있어요 (머리 + 눈처럼). 끼울 때는 실제로 끼우는 방향(위 · 아래 · 옆)에서 날아와 꾹 눌려요
// 놓친 단어가 있는 칸은 몸통 가운데에 구멍 · 돌기는 위가 비어 있을 때만 보여요 · 옆에서 끼우는 자리에는 옆 돌기
// 색은 styles.css :root 의 토큰만 써요 (var(--…))
import { artPieces, placeArt, artSize } from '../content/art.js';

const VAR = { coral: '--coral', red: '--red', mint: '--mint', sky: '--sky', yellow: '--yellow', white: '--art-white', stone: '--stone', navy: '--art-navy', wood: '--art-wood', leaf: '--art-leaf', sakura: '--sakura', violet: '--art-violet' };
const U = 12; // 돌기 한 칸 너비
const BH = 11; // 브릭 높이
const FAR = 60; // 날아오기 시작하는 거리
const FROM = { D: [0, -FAR], U: [0, FAR], L: [-FAR, 0], R: [FAR, 0] };
const ANIM = { 'b-drop': 'art-in', 'b-tilt': 'art-tiltin', 'b-stand': 'art-stand', 'b-pop': 'art-pop' };
const SOLID = new Set(['ok', 'tilt', 'miss', 'auto']);

/** 대화 id → 그 대화 칸 수만큼 나눈 작품 */
export function artFor(talk, studs) {
  const { key, swap } = placeArt(talk.id);
  return artPieces(key, artSize(talk), swap, studs);
}

const fillOf = (tone) => `var(${VAR[tone] || '--coral'})`;

/** 정면 돌기 하나 (앞에서 본 둥근 돌기: 바깥 원 + 안쪽 고리) */
function FrontStud({ cx, cy, r, fill, line }) {
  return (
    <g>
      <circle className="art-fstud" cx={cx} cy={cy} r={r} fill={fill} />
      {!line && <circle className="art-fring" cx={cx} cy={cy} r={r * 0.55} />}
    </g>
  );
}

function Brick({ b, line, filled, hole }) {
  const x = b.x * U;
  const y = b.y * BH;
  const w = b.w * U;
  const h = b.h * BH;
  const fill = line ? undefined : fillOf(b.tone);
  const free = (cx, cy) => !filled.has(cx + ',' + cy);
  if (b.deco) {
    if (line) return null;
    // 정면 돌기 무늬 (눈 · 단추 · 불빛): 칸마다 둥근 돌기
    if (b.face === 'f') {
      const out = [];
      for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) out.push(<FrontStud key={i + ':' + j} cx={x + (i + 0.5) * U} cy={y + (j + 0.5) * BH} r={Math.min(U, BH) * 0.36} fill={fill} />);
      return <g className="art-deco-f">{out}</g>;
    }
    return <rect className="art-deco" x={x + 1} y={y + 1} width={w - 2} height={h - 2} rx="1.5" fill={fill} />;
  }
  if (b.round) {
    const r = Math.min(w, h) / 2 - 0.5;
    return (
      <g>
        <ellipse className="art-body" cx={x + w / 2} cy={y + h / 2} rx={w / 2 - 0.5} ry={h / 2 - 0.5} fill={fill} />
        {!line && (b.face === 'f' ? <FrontStud cx={x + w / 2} cy={y + h / 2} r={r * 0.6} fill={fill} /> : <circle className="art-hub" cx={x + w / 2} cy={y + h / 2} r={r * 0.36} />)}
      </g>
    );
  }
  const face = b.face || 'u';
  const studs = [];
  const sw = U * 0.6; // 돌기 너비 (위 · 아래)
  const sh = U * 0.32; // 돌기 높이
  if (face === 'u') {
    for (let i = 0; i < b.w; i++) if (free(b.x + i, b.y - 1)) studs.push(<rect key={'u' + i} className="art-stud" x={x + i * U + U * 0.2} y={y - U * 0.26} width={sw} height={sh} rx="1" fill={fill} />);
  } else if (face === 'v') {
    for (let i = 0; i < b.w; i++) if (free(b.x + i, b.y + b.h)) studs.push(<rect key={'v' + i} className="art-stud" x={x + i * U + U * 0.2} y={y + h - U * 0.06} width={sw} height={sh} rx="1" fill={fill} />);
  } else if (face === '<' || face === '>') {
    for (let j = 0; j < b.h; j++) {
      const nx = face === '<' ? b.x - 1 : b.x + b.w;
      if (!free(nx, b.y + j)) continue;
      studs.push(<rect key={'s' + j} className="art-stud" x={face === '<' ? x - U * 0.26 : x + w - U * 0.06} y={y + j * BH + BH * 0.2} width={sh} height={BH * 0.6} rx="1" fill={fill} />);
    }
  }
  const fronts = [];
  if (face === 'f') for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) fronts.push(<FrontStud key={'f' + i + ':' + j} cx={x + (i + 0.5) * U} cy={y + j * BH + BH * 0.44} r={BH * 0.3} fill={fill} line={line} />);
  return (
    <g>
      {studs}
      <rect className="art-body" x={x} y={y} width={w} height={h} rx="2" fill={fill} />
      {!line && <rect className="art-band" x={x + 1.6} y={y + h - BH * 0.28} width={Math.max(0, w - 3.2)} height={BH * 0.28 - 1.6} />}
      {fronts}
      {hole && <rect className="art-hole" x={x + Math.floor(b.w / 2) * U + U * 0.18} y={y + (h - BH) / 2 + BH * 0.16} width={U * 0.64} height={BH * 0.5} rx="1.5" />}
      {!line && face === 'u' && studs.length > 0 && <rect className="art-shine" x={x + 1.6} y={y - U * 0.26} width={Math.max(0, w - 3.2)} height={U * 0.32} />}
    </g>
  );
}

function Piece({ p, state, anim, bounce, focus, filled }) {
  const cls = ['art-p', 'art-' + state, anim ? ANIM[anim] || '' : '', bounce ? 'art-bounce' : '', focus ? 'art-focus' : ''].filter(Boolean).join(' ');
  const line = state === 'empty' || state === 'todo' || state === 'next';
  const [ax, ay] = FROM[p.dir] || FROM.D;
  const style = { '--ax': ax + 'px', '--ay': ay + 'px' };
  // 구멍은 가장 큰 브릭에
  const big = p.bricks.reduce((m, b, i) => (!b.deco && !b.round && b.w * b.h > (m < 0 ? 0 : p.bricks[m].w * p.bricks[m].h) ? i : m), -1);
  const body = (
    <g className={cls} style={style}>
      {p.bricks.map((b, i) => <Brick key={i} b={b} line={line} filled={filled} hole={state === 'miss' && i === big} />)}
    </g>
  );
  // 틀렸을 때: 다음 부품이 끼우는 방향에서 날아와 부딪히고, 왔던 쪽으로 튕겨 나가요 (자리는 점선 그대로)
  if (state === 'next' && bounce) {
    return (
      <>
        {body}
        <g key={'r' + bounce} className="art-p art-ok art-reject" style={style} aria-hidden="true">
          {p.bricks.map((b, i) => <Brick key={i} b={b} line={false} filled={filled} />)}
        </g>
      </>
    );
  }
  // 못 맞혀서 빈 칸: 날아왔다가 튕겨 떨어지고 빨간 점선만 남아요
  if (state === 'empty' && anim === 'b-drop') {
    return (
      <>
        <g className="art-later">{body}</g>
        <g className="art-p art-ok art-fail" style={style} aria-hidden="true">
          {p.bricks.map((b, i) => <Brick key={i} b={b} line={false} filled={filled} />)}
        </g>
      </>
    );
  }
  return body;
}

/** 옆에서 끼우는 부품(L · R)이 아직 없으면, 받아 줄 부품 옆면에 옆 돌기를 그려요 */
function sideStuds(art, cells, filled) {
  const out = [];
  art.pieces.forEach((p, i) => {
    if (p.dir !== 'L' && p.dir !== 'R') return;
    if (SOLID.has(cells?.[i] || 'ok')) return;
    for (const b of p.bricks) {
      if (b.deco) continue;
      for (let j = 0; j < b.h; j++) {
        const y = b.y + j;
        const nx = p.dir === 'L' ? b.x + b.w : b.x - 1;
        if (!filled.has(nx + ',' + y)) continue;
        const edge = p.dir === 'L' ? nx * U : (nx + 1) * U;
        out.push(<rect key={i + ':' + j + ':' + b.x} className="art-side" x={p.dir === 'L' ? edge - U * 0.3 : edge - U * 0.02} y={y * BH + BH * 0.2} width={U * 0.32} height={BH * 0.6} rx="1" />);
      }
    }
  });
  return out;
}

/**
 * art: artFor(talk) 결과, cells: 칸마다 모습 (content/art.js artCells), next: 다음에 끼울 칸 (깜박여요)
 * focus: 고치기에서 고칠 칸 (깜박여요)
 * anims: 칸마다 움직임 (대화 중 브릭의 cls), bounce: 바뀌면 다음 칸이 튕겨요 (틀렸을 때)
 */
export default function ArtPic({ art, cells, next = -1, focus = -1, anims = [], bounce = 0, height, width, label, className = '' }) {
  const W = art.w * U + 8;
  const H = art.h * BH + U * 0.5 + 8;
  const filled = new Set();
  art.pieces.forEach((p, i) => {
    if (!SOLID.has(cells?.[i] || 'ok')) return;
    for (const b of p.bricks) if (!b.deco) for (let x = 0; x < b.w; x++) for (let y = 0; y < b.h; y++) filled.add(b.x + x + ',' + (b.y + y));
  });
  return (
    <svg className={'art-pic ' + className} viewBox={`-4 ${-U * 0.5 - 4} ${W} ${H}`} style={{ height, width, maxWidth: '100%' }} preserveAspectRatio="xMidYMax meet" role="img" aria-label={label || art.name}>
      {art.pieces.map((p, i) => {
        const st = cells?.[i] || 'ok';
        const state = i === next && st === 'todo' ? 'next' : st;
        return <Piece key={i + ':' + (state === 'next' ? 'n' + bounce : state)} p={p} state={state} anim={anims[i]} bounce={state === 'next' && bounce > 0} focus={i === focus} filled={filled} />;
      })}
      {sideStuds(art, cells, filled)}
    </svg>
  );
}
