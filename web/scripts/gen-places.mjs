// 소개 화면(/about)의 장소 여섯 묶음용 작은 목록: src/lib/place-boards.json (concept 11-127)
// 소개 화면이 대사 묶음 전체(약 600KB)를 받지 않아도 되게 묶음 이름 · 곳 수 · 예시 셋만 따로 둬요. npm run build 앞에서 저절로 돌아요
// npm run check(check-core)가 대사와 맞는지 확인해요
import { writeFileSync } from 'node:fs';
import { GAME_TALKS } from '../src/content/build.js';
import { PLACE_BOARDS, boardOf } from '../src/lib/place.js';

export const placeNames = () => [...new Set(GAME_TALKS.map((t) => t.place))];
/** { total: 곳 수, boards: [[키, 이름, 곳 수, [예시 셋]]] } */
export const placeBoards = () => ({
  total: placeNames().length,
  boards: PLACE_BOARDS.map(([b, name]) => {
    const ps = [...new Set(GAME_TALKS.filter((t) => boardOf(t.id) === b).map((t) => t.place))];
    return [b, name, ps.length, ps.slice(0, 3)];
  }),
});
if (import.meta.url === `file://${process.argv[1]}`) {
  const d = placeBoards();
  writeFileSync(new URL('../src/lib/place-boards.json', import.meta.url), JSON.stringify(d) + '\n');
  console.log(`장소 ${d.total}곳 · 묶음 ${d.boards.length}개 → src/lib/place-boards.json`);
}
