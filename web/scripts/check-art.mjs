// 브릭 작품 검사 (concept 11-78): node scripts/check-art.mjs (npm run check에 들어 있어요)
// 대화마다 그림이 있고, 그 그림을 대화 칸 수만큼 정확히 나눌 수 있는지 (덩어리가 너무 많거나, 나눌 브릭이 모자라면 걸려요)
import { GAME_TALKS } from '../src/content/build.js';
import { DESIGNS, BUILDS, placeArt, artSize, artPieces, designRuns, artCells, ART_TONE } from '../src/content/art.js';

const bad = [];
for (const [k, d] of Object.entries(DESIGNS)) {
  for (const line of d.rows) for (const ch of line) if (ch !== '.' && !ART_TONE[ch]) bad.push(`${k}: 모르는 글자 ${ch}`);
}
for (const [k, d] of Object.entries(BUILDS)) {
  const seen = new Map();
  d.parts.forEach((bs, pi) => bs.forEach(([x, y, w, h, code]) => {
    if (!ART_TONE[code[0]]) bad.push(`${k}: 모르는 글자 ${code}`);
    if (x < 0 || y < 0 || x + w > d.w || y + h > d.h) bad.push(`${k}: 부품 ${pi} 밖으로 나감`);
    if (code.includes('.')) return;
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
      const c = (x + i) + ',' + (y + j);
      if (seen.has(c)) bad.push(`${k}: 칸 ${c} 겹침 (부품 ${seen.get(c)}, ${pi})`);
      seen.set(c, pi);
    }
  }));
}
const used = new Set();
for (const t of GAME_TALKS) {
  const { key, swap } = placeArt(t.id);
  if (!DESIGNS[key] && !BUILDS[key]) { bad.push(`${t.id}: 그림 ${key} 없음`); continue; }
  used.add(key);
  const n = artSize(t);
  const runs = DESIGNS[key] ? designRuns(DESIGNS[key], swap).length : 0;
  const a = artPieces(key, n, swap);
  if (runs > n) bad.push(`${t.id}(${key}): 덩어리 ${runs}개 > 칸 ${n}개`);
  else if (a.pieces.length !== n) bad.push(`${t.id}(${key}): ${n}칸으로 못 나눔 (${a.pieces.length})`);
  for (const p of a.pieces) for (const [s, v] of Object.entries(swap)) if (!ART_TONE[v] || !ART_TONE[s]) bad.push(`${t.id}: 바꿀 글자 ${s}→${v}`);
  // 다 맞히고 끝낸 판 = 빈 칸 없이 꽉 참
  const full = Array.from({ length: t.steps.length + 1 }, () => ({}));
  const c = artCells(t, full);
  if (c.cells.length !== n || c.cells.some((x) => x !== 'ok' && x !== 'auto')) bad.push(`${t.id}: 다 맞힌 판이 꽉 차지 않음 ${c.cells.join(',')}`);
}
const unused = [...Object.keys(DESIGNS), ...Object.keys(BUILDS)].filter((k) => !used.has(k));
if (bad.length) {
  console.log('✗ ' + bad.join('\n✗ '));
  process.exit(1);
}
console.log(`브릭 작품: 대화 ${GAME_TALKS.length}개 · 그림 ${used.size}개 문제 없음${unused.length ? ` (안 쓰는 그림: ${unused.join(', ')})` : ''}`);
