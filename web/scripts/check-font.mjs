// 화면 큰 글씨(도현체)에 없는 한글 검사: node scripts/check-font.mjs (npm run check에 들어 있어요, concept 11-69)
// 대사·화면에 새 글자가 생겼는데 도현체에도 OracyBlock Fill에도 없으면, 그 글자만 다른 글꼴로 보여요.
// 걸리면: pip install fonttools brotli skia-pathops && python3 scripts/fill-font.py
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const have = new Set(readFileSync(join(WEB, 'scripts/display-chars.txt'), 'utf8').split('\n').filter((l) => !l.startsWith('#')).join(''));
const files = [];
const walk = (d) => readdirSync(d).forEach((n) => { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : /\.(js|jsx)$/.test(n) && files.push(p); });
walk(join(WEB, 'src'));
const miss = new Map();
for (const f of files) {
  const text = readFileSync(f, 'utf8').replace(/[가-힣]-[가-힣]/g, ''); // 정규식 범위(가-힣)는 빼요
  for (const ch of text.match(/[가-힣]/g) || []) if (!have.has(ch)) miss.set(ch, relative(WEB, f));
}
if (miss.size) {
  console.log(`✗ 도현체에 없는 한글 ${miss.size}자: ${[...miss.keys()].join('')} (${[...new Set(miss.values())].join(', ')})`);
  console.log('  pip install fonttools brotli skia-pathops && python3 scripts/fill-font.py 로 OracyBlock Fill에 더해요');
  process.exit(1);
}
console.log(`화면 큰 글씨 한글 ${have.size}자: 빠진 글자 없음`);
