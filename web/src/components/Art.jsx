// 브릭 작품 그리기 (concept 11-78). 정면에서 본 브릭: 몸통 · 아래 띠 · 위 돌기, 남색 테두리 (브릭 모양 B와 같은 느낌)
// 색은 styles.css :root 의 토큰만 써요 (var(--…))
import { artPieces, placeArt, artSize } from '../content/art.js';

const VAR = { coral: '--coral', red: '--red', mint: '--mint', sky: '--sky', yellow: '--yellow', white: '--art-white', stone: '--stone', navy: '--art-navy', wood: '--art-wood', leaf: '--art-leaf', sakura: '--sakura', violet: '--art-violet' };
const U = 12; // 돌기 한 칸 너비
const BH = 11; // 브릭 높이
const ANIM = { 'b-drop': 'art-drop', 'b-tilt': 'art-tiltin', 'b-stand': 'art-stand', 'b-pop': 'art-pop' };

/** 대화 id → 그 대화 칸 수만큼 나눈 작품 */
export function artFor(talk) {
  const { key, swap } = placeArt(talk.id);
  return artPieces(key, artSize(talk), swap);
}

function Piece({ p, h, state, anim, bounce }) {
  const x = p.x * U;
  const y = (h - 1 - p.row) * BH;
  const w = p.w * U;
  const fill = `var(${VAR[p.tone] || '--coral'})`;
  const cls = ['art-p', 'art-' + state, anim ? ANIM[anim] || '' : '', bounce ? 'art-bounce' : ''].filter(Boolean).join(' ');
  const line = state === 'empty' || state === 'todo' || state === 'next';
  const studs = [];
  for (let i = 0; i < p.w; i++) {
    const hollow = state === 'miss' && i === Math.floor(p.w / 2);
    studs.push(<rect key={i} className={hollow ? 'art-hole' : 'art-stud'} x={x + i * U + U * 0.2} y={y - U * 0.26} width={U * 0.6} height={U * 0.32} rx="1" fill={line || hollow ? undefined : fill} />);
  }
  return (
    <g className={cls}>
      {studs}
      <rect className="art-body" x={x} y={y} width={w} height={BH} rx="2" fill={line ? undefined : fill} />
      {!line && <rect className="art-band" x={x + 1.6} y={y + BH * 0.72} width={Math.max(0, w - 3.2)} height={BH * 0.28 - 1.6} />}
      {!line && <rect className="art-shine" x={x + 1.6} y={y - U * 0.26} width={Math.max(0, w - 3.2)} height={U * 0.32} />}
    </g>
  );
}

/**
 * art: artFor(talk) 결과, cells: 칸마다 모습 (content/art.js artCells), next: 다음에 끼울 칸 (깜박여요)
 * anims: 칸마다 움직임 (대화 중 브릭의 cls), bounce: 바뀌면 다음 칸이 튕겨요 (틀렸을 때)
 */
export default function ArtPic({ art, cells, next = -1, anims = [], bounce = 0, height, width, label, className = '' }) {
  const W = art.w * U + 8;
  const H = art.h * BH + U * 0.5 + 8;
  return (
    <svg className={'art-pic ' + className} viewBox={`-4 ${-U * 0.5 - 4} ${W} ${H}`} style={{ height, width, maxWidth: '100%' }} preserveAspectRatio="xMidYMax meet" role="img" aria-label={label || art.name}>
      {art.pieces.map((p, i) => {
        const st = cells?.[i] || 'ok';
        const state = i === next && st === 'todo' ? 'next' : st;
        return <Piece key={i + ':' + (state === 'next' ? 'n' + bounce : state)} p={p} h={art.h} state={state} anim={anims[i]} bounce={state === 'next' && bounce > 0} />;
      })}
    </svg>
  );
}
