// 저녁 알림에 실을 한마디 표 (concept 11-155): src/lib/oneline.js → backend/src/main/resources/push-lines.json
// 대화를 더하거나 고친 뒤 node scripts/push-lines.mjs (npm run fixture 때도 같이 만들어요). check-core.mjs가 같은지 봐요
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pushTable } from '../src/lib/oneline.js';

const out = new URL('../../backend/src/main/resources/push-lines.json', import.meta.url);
const text = '{\n' + Object.entries(pushTable()).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n';
// 웹만 따로 만드는 곳(도커)에는 backend 폴더가 없어요
if (!existsSync(new URL('.', out))) console.log('알림 한마디 표: backend 폴더가 없어서 넘어가요');
else {
  if (!existsSync(out) || readFileSync(out, 'utf8') !== text) writeFileSync(out, text);
  console.log(`알림 한마디 표: 대화 ${Object.keys(pushTable()).length}개`);
}
