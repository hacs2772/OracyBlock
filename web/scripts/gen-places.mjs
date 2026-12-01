// 소개 화면(/about)의 장소 이름 칩용 작은 목록: src/lib/place-names.json
// 소개 화면이 대사 묶음 전체(약 600KB)를 받지 않아도 되게 이름만 따로 둬요. npm run build 앞에서 저절로 돌아요
// npm run check(check-core)가 대사와 맞는지 확인해요
import { writeFileSync } from 'node:fs';
import { GAME_TALKS } from '../src/content/build.js';

export const placeNames = () => [...new Set(GAME_TALKS.map((t) => t.place))];
if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync(new URL('../src/lib/place-names.json', import.meta.url), JSON.stringify(placeNames()) + '\n');
  console.log(`장소 이름 ${placeNames().length}개 → src/lib/place-names.json`);
}
