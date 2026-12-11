// 비행기 모드 준비 (concept 11-132): 빌드한 다음 휴대폰에 받아 둘 파일 목록을 dist/offline.json으로
// 화면 코드(.js · .css) · 한글 글꼴 조각(.woff2) · 아이콘. 옛 .woff는 빼요 (요즘 휴대폰은 .woff2만 써요)
import { readdirSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const assets = readdirSync(join(dist, 'assets')).filter((f) => /\.(js|css|woff2)$/.test(f)).sort().map((f) => '/assets/' + f);
const icons = readdirSync(join(dist, 'icons')).filter((f) => /\.(png|svg)$/.test(f)).sort().map((f) => '/icons/' + f);
const files = [...assets, ...icons];
const bytes = files.reduce((n, f) => n + statSync(join(dist, f)).size, 0);
const id = createHash('sha1').update(files.join('\n')).digest('hex').slice(0, 10);
writeFileSync(join(dist, 'offline.json'), JSON.stringify({ id, bytes, files }));
console.log(`비행기 모드 준비 파일 ${files.length}개 · ${(bytes / 1048576).toFixed(1)}MB (${id})`);
