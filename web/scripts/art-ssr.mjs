// 장소 그림(입체 브릭 작품)을 노드에서 SVG 글자로 그려요. 장소 페이지(places-pages)와 공유 그림(og-places)이 같이 써요
import { readFileSync, writeFileSync } from 'node:fs';
import { build as esbuild } from 'esbuild';

// 장소 그림(입체 브릭 작품, concept 11-85)을 앱과 똑같이 그려서 페이지에 넣어요 (스크립트 없는 SVG)
// Art.jsx는 JSX라서 esbuild로 묶어 불러요
const artBundle = await esbuild({
  stdin: { contents: "import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; import ArtPic, { artFor } from './src/components/Art.jsx'; export const artSvg = (talk) => { const art = artFor(talk); return renderToStaticMarkup(createElement(ArtPic, { art, cells: art.pieces.map(() => 'ok'), label: art.name })); };", resolveDir: new URL('..', import.meta.url).pathname, loader: 'jsx' },
  bundle: true, platform: 'node', format: 'esm', write: false, jsx: 'automatic', logLevel: 'error',
  external: ['react', 'react-dom', 'react/*', 'react-dom/*'],
});
// react는 node_modules에서 불러야 해서 web/ 안 임시 파일로 써서 불러요
const artTmp = new URL('../node_modules/.art-ssr.mjs', import.meta.url);
writeFileSync(artTmp, artBundle.outputFiles[0].text);
const { artSvg } = await import(artTmp.href);
// 작품 색 · 모양은 styles.css에서 그대로 (밝은 화면 :root 값 + .art- 규칙, 움직임은 빼요)
const appCss = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const rootAt = appCss.indexOf('\n:root');
const rootBlock = appCss.slice(rootAt, appCss.indexOf('}', rootAt));
export const ART_VARS = (rootBlock.match(/--(?:navy|cream|coral|coral-ink|red|mint|sky|yellow|stone|sakura|art-[a-z]+):\s*[^;]+;/g) || []).join('');
/** 작품 SVG에 필요한 .art- 규칙 (움직임 · 고치기 표시는 빼요) */
export const ART_RULES = appCss.split('\n').filter((l) => /^\.art-/.test(l) && !/animation|@keyframes|art-next|art-todo|art-empty|art-focus/.test(l)).join('');
export { artSvg };
