// 브릭 작품 그리기 (concept 11-78, 11-82, 11-85). 살짝 위 · 오른쪽에서 본 입체 브릭(C3): 앞면 · 윗면 · 옆면 · 원통 돌기, 남색 테두리
// 돌기는 끼우는 방향을 따라 위 · 아래 · 옆, 눈 · 단추 · 불빛은 정면 돌기, 큰 덩어리는 실제 브릭 크기(2 · 4칸) 줄눈
// 부품 하나 = 브릭 여러 개일 수 있어요 (머리 + 눈처럼). 끼울 때는 실제로 끼우는 방향(위 · 아래 · 옆)에서 날아와 꾹 눌려요
// 놓친 단어가 있는 칸은 몸통 가운데에 구멍 · 돌기는 위가 비어 있을 때만 보여요 · 옆에서 끼우는 자리에는 옆 돌기
// 색은 styles.css :root 의 토큰만 써요 (var(--…))
import { createContext, useContext } from 'react';
import { artPieces, placeArt, artSize, BUILDS } from '../content/art.js';

const VAR = { coral: '--coral', red: '--red', mint: '--mint', sky: '--sky', yellow: '--yellow', white: '--art-white', stone: '--stone', navy: '--art-navy', wood: '--art-wood', leaf: '--art-leaf', sakura: '--sakura', violet: '--art-violet' };
const U = 12; // 돌기 한 칸 너비
const FAR = 60; // 날아오기 시작하는 거리
const FROM = { D: [0, -FAR], U: [0, FAR], L: [-FAR, 0], R: [FAR, 0] };
const ANIM = { 'b-drop': 'art-in', 'b-tilt': 'art-tiltin', 'b-stand': 'art-stand', 'b-pop': 'art-pop' };
const SOLID = new Set(['ok', 'tilt', 'miss', 'auto']);

/** 대화 id → 그 대화 칸 수만큼 나눈 작품 */
export function artFor(talk, studs) {
  const { key, swap } = placeArt(talk.id);
  return artPieces(key, artSize(talk), swap, studs);
}

/** 대화가 아닌 곳에 쓰는 그림 (신칸센 도착 화면, concept 11-149) */
export const artByKey = (key) => artPieces(key, BUILDS[key].parts.length);

/** 색 이름 → 그 색 토큰 (작은 그림이 같이 써요) */
export const toneVar = (tone) => fillOf(tone);
const fillOf = (tone) => `var(${VAR[tone] || '--coral'})`;

/**
 * 그리는 느낌 (concept 11-85): 'flat' 납작 · 'solid' 입체 돌기 + 빛 · 'real' 입체 + 실제 브릭 크기로 나눈 줄눈 + 레고 비율(조금 더 높은 브릭)
 */
export const LookCtx = createContext('cube');
const BH_OF = { flat: 11, solid: 11, real: 13, cube: 13 };
/** 'cube': 살짝 위 · 오른쪽에서 본 입체 (윗면 · 옆면이 보이고 돌기는 원통) */
const DX = 5;
const DY = -4.5;

/** 입체 브릭의 뒤쪽(윗면 · 옆면 · 위 돌기). 앞면보다 먼저 그려서, 다른 브릭 앞면이 가리면 가려지게 */
function Depth({ b, BH, fill }) {
  const x = b.x * U;
  const y = b.y * BH;
  const w = b.w * U;
  const h = b.h * BH;
  if (b.round) {
    if (Math.min(b.w, b.h) < 2) return null; // 작은 둥근 브릭(귀 · 연기)은 정면 원만
    const r = Math.min(w, h) / 2 - 0.5;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const L = Math.hypot(DX, DY);
    const px = (-DY / L) * r;
    const py = (DX / L) * r;
    return (
      <g>
        <circle className="art-body" cx={cx + DX} cy={cy + DY} r={r} fill={fill} />
        <polygon className="art-face" points={`${cx + px},${cy + py} ${cx + px + DX},${cy + py + DY} ${cx - px + DX},${cy - py + DY} ${cx - px},${cy - py}`} fill={fill} />
        <polygon className="art-sideshade" points={`${cx + px},${cy + py} ${cx + px + DX},${cy + py + DY} ${cx - px + DX},${cy - py + DY} ${cx - px},${cy - py}`} />
      </g>
    );
  }
  const top = `${x},${y} ${x + w},${y} ${x + w + DX},${y + DY} ${x + DX},${y + DY}`;
  const side = `${x + w},${y} ${x + w + DX},${y + DY} ${x + w + DX},${y + h + DY} ${x + w},${y + h}`;
  const studs = [];
  if ((b.face || 'u') === 'u') {
    const rx = U * 0.3;
    const ry = rx * 0.42;
    const sh = U * 0.3;
    for (let i = 0; i < b.w; i++) {
      const cx = x + (i + 0.5) * U + DX / 2;
      const cy = y + DY / 2;
      studs.push(
        <g key={i}>
          <path className="art-stud" d={`M ${cx - rx} ${cy - sh} L ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy} L ${cx + rx} ${cy - sh} Z`} fill={fill} />
          <ellipse className="art-stud" cx={cx} cy={cy - sh} rx={rx} ry={ry} fill={fill} />
          <ellipse className="art-studtop" cx={cx} cy={cy - sh} rx={rx} ry={ry} />
        </g>,
      );
    }
  }
  return (
    <g>
      <polygon className="art-face" points={side} fill={fill} />
      <polygon className="art-sideshade" points={side} />
      <polygon className="art-face" points={top} fill={fill} />
      <polygon className="art-topshade" points={top} />
      {studs}
    </g>
  );
}

/** 정면 돌기 하나 (앞에서 본 둥근 돌기). 입체면 둥근 지붕처럼 빛이 왼쪽 위에 */
function FrontStud({ cx, cy, r, fill, line, deep }) {
  return (
    <g>
      {deep && !line && <circle className="art-fshadow" cx={cx + r * 0.12} cy={cy + r * 0.16} r={r} />}
      <circle className="art-fstud" cx={cx} cy={cy} r={r} fill={fill} />
      {!line && (deep ? <ellipse className="art-fhi" cx={cx - r * 0.3} cy={cy - r * 0.32} rx={r * 0.34} ry={r * 0.24} /> : <circle className="art-fring" cx={cx} cy={cy} r={r * 0.55} />)}
    </g>
  );
}

/** 위 · 아래 돌기 하나: 입체면 원통처럼 왼쪽에 빛, 오른쪽에 그늘 */
function Stud({ x, y, w, h, fill, deep, line }) {
  return (
    <g>
      <rect className="art-stud" x={x} y={y} width={w} height={h} rx="1.2" fill={fill} />
      {deep && !line && <rect className="art-studhi" x={x + w * 0.16} y={y + 1} width={w * 0.2} height={Math.max(0, h - 2)} rx="0.6" />}
      {deep && !line && <rect className="art-studsh" x={x + w * 0.7} y={y + 1} width={w * 0.16} height={Math.max(0, h - 2)} rx="0.6" />}
    </g>
  );
}

/** 큰 부품을 실제 브릭 크기(1 · 2 · 3 · 4 칸)로 나눈 줄눈: 줄마다 엇갈리게 */
function seamsOf(b) {
  const out = [];
  for (let j = 0; j < b.h; j++) {
    const cuts = [];
    let at = (b.x + b.y + j) % 2 ? 2 : 4; // 줄마다 엇갈림
    if (b.w <= 4) at = b.w; // 짧은 줄은 한 덩어리
    while (at < b.w) {
      if (b.w - at >= 2 || b.w <= 2) cuts.push(at);
      at += 4;
    }
    out.push(cuts);
  }
  return out;
}

function Brick({ b, line, filled, hole, pass = 'front' }) {
  const look = useContext(LookCtx);
  const BH = BH_OF[look] || 13;
  const deep = look !== 'flat';
  const cube = look === 'cube';
  if (pass === 'back') return cube && !line && !b.deco ? <Depth b={b} BH={BH} fill={fillOf(b.tone)} /> : null;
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
      for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) out.push(<FrontStud key={i + ':' + j} cx={x + (i + 0.5) * U} cy={y + (j + 0.5) * BH} r={Math.min(U, BH) * 0.36} fill={fill} deep={deep} />);
      return <g className="art-deco-f">{out}</g>;
    }
    return <rect className="art-deco" x={x + 1} y={y + 1} width={w - 2} height={h - 2} rx="1.5" fill={fill} />;
  }
  if (b.round) {
    const r = Math.min(w, h) / 2 - 0.5;
    const cx = x + w / 2;
    const cy = y + h / 2;
    return (
      <g>
        {deep ? <circle className="art-body" cx={cx} cy={cy} r={r} fill={fill} /> : <ellipse className="art-body" cx={cx} cy={cy} rx={w / 2 - 0.5} ry={h / 2 - 0.5} fill={fill} />}
        {deep && !line && <path className="art-rhi" d={`M ${cx - r * 0.72} ${cy - r * 0.05} A ${r * 0.72} ${r * 0.72} 0 0 1 ${cx + r * 0.1} ${cy - r * 0.7}`} />}
        {!line && (b.face === 'f' ? <FrontStud cx={cx} cy={cy} r={r * 0.6} fill={fill} deep={deep} /> : <circle className="art-hub" cx={cx} cy={cy} r={r * 0.36} />)}
      </g>
    );
  }
  const face = b.face || 'u';
  const studs = [];
  const sw = U * 0.62; // 돌기 너비 (위 · 아래)
  const sh = deep ? U * 0.36 : U * 0.32; // 돌기 높이
  if (face === 'u' && !cube) {
    for (let i = 0; i < b.w; i++) if (free(b.x + i, b.y - 1)) studs.push(<Stud key={'u' + i} x={x + i * U + U * 0.19} y={y - sh + U * 0.06} w={sw} h={sh} fill={fill} deep={deep} line={line} />);
  } else if (face === 'v') {
    for (let i = 0; i < b.w; i++) if (free(b.x + i, b.y + b.h)) studs.push(<Stud key={'v' + i} x={x + i * U + U * 0.19} y={y + h - U * 0.06} w={sw} h={sh} fill={fill} deep={deep} line={line} />);
  } else if (face === '<' || face === '>') {
    for (let j = 0; j < b.h; j++) {
      const nx = face === '<' ? b.x - 1 : b.x + b.w;
      if (!free(nx, b.y + j)) continue;
      studs.push(<rect key={'s' + j} className="art-stud" x={face === '<' ? x - sh + U * 0.06 : x + w - U * 0.06} y={y + j * BH + BH * 0.19} width={sh} height={BH * 0.62} rx="1.2" fill={fill} />);
    }
  }
  const fronts = [];
  if (face === 'f') for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) fronts.push(<FrontStud key={'f' + i + ':' + j} cx={x + (i + 0.5) * U} cy={y + j * BH + BH * 0.46} r={BH * 0.3} fill={fill} line={line} deep={deep} />);
  // 줄눈 (실제 브릭 크기) · 줄마다 아래 그늘 띠
  const seams = [];
  if ((look === 'real' || cube) && !line) {
    seamsOf(b).forEach((cuts, j) => {
      const ry = y + j * BH;
      if (j > 0) seams.push(<line key={'h' + j} className="art-seam" x1={x + 1} y1={ry} x2={x + w - 1} y2={ry} />);
      cuts.forEach((c) => seams.push(<line key={'v' + j + ':' + c} className="art-seam" x1={x + c * U} y1={ry + 0.8} x2={x + c * U} y2={ry + BH - 0.8} />));
      if (j < b.h - 1) seams.push(<rect key={'b' + j} className="art-band" x={x + 1.6} y={ry + BH * 0.74} width={Math.max(0, w - 3.2)} height={BH * 0.26 - 0.6} />);
    });
  }
  return (
    <g>
      {studs}
      <rect className="art-body" x={x} y={y} width={w} height={h} rx="2" fill={fill} />
      {!line && <rect className="art-band" x={x + 1.6} y={y + h - BH * 0.28} width={Math.max(0, w - 3.2)} height={BH * 0.28 - 1.6} />}
      {deep && !line && <rect className="art-lit" x={x + 1.8} y={y + 1.8} width={Math.max(0, w - 3.6)} height={1.6} rx="0.8" />}
      {deep && !cube && !line && <rect className="art-dark" x={x + w - 3.2} y={y + 2} width={1.6} height={Math.max(0, h - 4)} rx="0.8" />}
      {seams}
      {fronts}
      {hole && <rect className="art-hole" x={x + Math.floor(b.w / 2) * U + U * 0.18} y={y + (h - BH) / 2 + BH * 0.16} width={U * 0.64} height={BH * 0.5} rx="1.5" />}
      {!line && !deep && face === 'u' && studs.length > 0 && <rect className="art-shine" x={x + 1.6} y={y - U * 0.26} width={Math.max(0, w - 3.2)} height={U * 0.32} />}
    </g>
  );
}

function Piece({ p, state, anim, bounce, focus, filled, pass = 'front' }) {
  const cls = ['art-p', 'art-' + state, anim ? ANIM[anim] || '' : '', bounce ? 'art-bounce' : '', focus ? 'art-focus' : ''].filter(Boolean).join(' ');
  const line = state === 'empty' || state === 'todo' || state === 'next';
  const [ax, ay] = FROM[p.dir] || FROM.D;
  const style = { '--ax': ax + 'px', '--ay': ay + 'px' };
  // 입체에서는 앞면 묶음과 뒤쪽(윗면 · 옆면) 묶음이 같은 중심으로 돌고 커지게, 두 묶음에 같은 크기의 빈 상자를 넣어요
  const look = useContext(LookCtx);
  const BH = BH_OF[look] || 13;
  // 상자 = 부품의 모든 브릭(무늬 포함) + 옆 · 아래 돌기와 윗면이 들어갈 여유
  let box = null;
  if (look === 'cube') {
    const x0 = Math.min(...p.bricks.map((b) => b.x)) * U - U * 0.5;
    const y0 = Math.min(...p.bricks.map((b) => b.y)) * BH + DY - U * 0.5;
    const x1 = Math.max(...p.bricks.map((b) => b.x + b.w)) * U + DX + U * 0.5;
    const y1 = Math.max(...p.bricks.map((b) => b.y + b.h)) * BH + U * 0.5;
    box = <rect className="art-box" x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke="none" />;
  }
  // 구멍은 가장 큰 브릭에
  const big = p.bricks.reduce((m, b, i) => (!b.deco && !b.round && b.w * b.h > (m < 0 ? 0 : p.bricks[m].w * p.bricks[m].h) ? i : m), -1);
  const body = (
    <g className={cls} style={style}>
      {box}
      {p.bricks.map((b, i) => <Brick key={i} b={b} line={line} filled={filled} hole={state === 'miss' && i === big} pass={pass} />)}
    </g>
  );
  if (pass === 'back') return state === 'empty' && anim === 'b-drop' ? <g className="art-later">{body}</g> : body;
  const ghost = (b, i) => <g key={i}><Brick b={b} line={false} filled={filled} pass="back" /><Brick b={b} line={false} filled={filled} /></g>;
  // 틀렸을 때: 다음 부품이 끼우는 방향에서 날아와 부딪히고, 왔던 쪽으로 튕겨 나가요 (자리는 점선 그대로)
  if (state === 'next' && bounce) {
    return (
      <>
        {body}
        <g key={'r' + bounce} className="art-p art-ok art-reject" style={style} aria-hidden="true">
          {box}
          {p.bricks.map(ghost)}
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
          {box}
          {p.bricks.map(ghost)}
        </g>
      </>
    );
  }
  return body;
}

/** 옆에서 끼우는 부품(L · R)이 아직 없으면, 받아 줄 부품 옆면에 옆 돌기를 그려요 */
function sideStuds(art, cells, filled, BH) {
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
export default function ArtPic({ art: art0, tones = null, cells, next = -1, focus = -1, anims = [], bounce = 0, height, width, label, className = '', look }) {
  // tones: 부품마다 색을 바꿔요 (둘이 한 작품은 끼운 사람 색, concept 11-145). 덧붙인 무늬는 그대로
  const art = tones ? { ...art0, pieces: art0.pieces.map((p, i) => (tones[i] ? { ...p, bricks: p.bricks.map((b) => (b.deco ? b : { ...b, tone: tones[i] })) } : p)) } : art0;
  const ctxLook = useContext(LookCtx);
  const lk = look || ctxLook;
  const BH = BH_OF[lk] || 13;
  const cube = lk === 'cube';
  const W = art.w * U + 8 + (cube ? DX : 0);
  const H = art.h * BH + U * 0.5 + 8 + (cube ? -DY : 0);
  const filled = new Set();
  art.pieces.forEach((p, i) => {
    if (!SOLID.has(cells?.[i] || 'ok')) return;
    for (const b of p.bricks) if (!b.deco) for (let x = 0; x < b.w; x++) for (let y = 0; y < b.h; y++) filled.add(b.x + x + ',' + (b.y + y));
  });
  return (
    <LookCtx.Provider value={lk}>
    <svg className={'art-pic ' + className} viewBox={`-4 ${-U * 0.5 - 4 + (cube ? DY : 0)} ${W} ${H}`} style={{ height, width, maxWidth: '100%' }} preserveAspectRatio="xMidYMax meet" role="img" aria-label={label || art.name}>
      {cube && art.pieces.map((p, i) => {
        const st = cells?.[i] || 'ok';
        const state = i === next && st === 'todo' ? 'next' : st;
        return <Piece key={'d' + i + ':' + (state === 'next' ? 'n' + bounce : state)} p={p} state={state} anim={anims[i]} focus={i === focus} filled={filled} pass="back" />;
      })}
      {art.pieces.map((p, i) => {
        const st = cells?.[i] || 'ok';
        const state = i === next && st === 'todo' ? 'next' : st;
        return <Piece key={i + ':' + (state === 'next' ? 'n' + bounce : state)} p={p} state={state} anim={anims[i]} bounce={state === 'next' && bounce > 0} focus={i === focus} filled={filled} />;
      })}
      {sideStuds(art, cells, filled, BH)}
    </svg>
    </LookCtx.Provider>
  );
}
