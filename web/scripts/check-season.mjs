// 계절 대화 고르기(lib/season.js) 규칙 검사: node scripts/check-season.mjs (npm run check에 들어 있어요)
import { seasonPick, SEASON_DAYS } from '../src/lib/season.js';

const fail = [];
const pick = (level, plays, day, skip) => seasonPick(level, plays, day, skip)?.talk.id ?? null;
const expect = (what, got, want) => { if (got !== want) fail.push(`${what}: ${got} (기대 ${want})`); };

// 지금 달에 맞고 내 레벨 이하 중 레벨이 가장 높은 것
expect('11월 Lv1', pick(1, [], '2026-11-27'), 'yakiimo');
expect('11월 Lv3', pick(3, [], '2026-11-27'), 'illumi');
expect('4월 Lv1', pick(1, [], '2026-04-02'), 'sakura');

expect('1월 Lv5', pick(5, [], '2027-01-03'), 'hatsumode');
// 내 레벨보다 높은 계절 대화는 권하지 않아요
expect('8월 Lv1에 Lv4 불꽃놀이 없음', pick(1, [], '2026-08-10') === 'hanabi', false);
// 최근에 끝낸 건 SEASON_DAYS일 동안 빼요
expect('1주 전에 끝냄 → 다른 11월 Lv1 대화(군밤)', pick(1, [{ talkId: 'yakiimo', day: '2026-11-20' }], '2026-11-27'), 'kuri');
expect('둘 다 최근에 끝냄 → 햅쌀 주먹밥', pick(1, [{ talkId: 'yakiimo', day: '2026-11-20' }, { talkId: 'kuri', day: '2026-11-21' }], '2026-11-27'), 'shinmai');
expect('셋 다 최근에 끝냄 → 크리스마스 마켓 (11~12월)', pick(1, [{ talkId: 'yakiimo', day: '2026-11-20' }, { talkId: 'kuri', day: '2026-11-21' }, { talkId: 'shinmai', day: '2026-11-22' }], '2026-11-27'), 'xmasmarket');
expect('넷 다 최근에 끝냄', pick(1, [{ talkId: 'yakiimo', day: '2026-11-20' }, { talkId: 'kuri', day: '2026-11-21' }, { talkId: 'shinmai', day: '2026-11-22' }, { talkId: 'xmasmarket', day: '2026-11-23' }], '2026-11-27'), null);
// 12월 연말 대화 (concept 11-130): Lv2면 연말 대화 중 하나
expect('12월 Lv2는 연말 대화', ['xmascake', 'toshikoshi', 'joya'].includes(pick(2, [], '2026-12-20')), true);
expect('6월 Lv4, 반딧불이 끝냄 → 매실주', pick(4, [{ talkId: 'hotaru', day: '2026-06-01' }], '2026-06-10'), 'umeshu');
expect('1월 Lv3 (복주머니)', pick(3, [{ talkId: 'kotatsu', day: '2026-01-01' }], '2026-01-03'), 'fukubukuro');
const old = new Date(Date.parse('2026-11-27') - (SEASON_DAYS + 1) * 864e5).toISOString().slice(0, 10);
expect('한 계절 지나 다시', pick(1, [{ talkId: 'yakiimo', day: old }], '2026-11-27'), 'yakiimo');
// 홈에 이미 보이는 대화는 빼요
expect('다음 대화와 겹치면 다음 것', pick(1, [], '2026-12-05', ['yoiotoshi']), 'yakiimo');
expect('12월 Lv1은 연말 대화 먼저', pick(1, [], '2026-12-05'), 'yoiotoshi');
expect('1월 Lv1은 오세치', pick(1, [], '2027-01-02'), 'osechi');
expect('2월 Lv1은 눈 축제나 매화 신사', ['yukimatsuri', 'dazaifu'].includes(pick(1, [], '2027-02-05')), true);
expect('2월 Lv2는 겨울 대화', ['setsubun', 'valentine', 'umemi'].includes(pick(2, [], '2027-02-05')), true);
// 3월 봄 대화 (concept 11-132)
expect('3월 Lv1은 봄 대화', ['hinamatsuri', 'kafun'].includes(pick(1, [], '2027-03-05')), true);
expect('3월 Lv2는 봄 대화', ['whiteday', 'sotsugyo', 'bashotori', 'umemi'].includes(pick(2, [], '2027-03-05')), true);
// 5월 골든위크 대화 (concept 11-133): 5월에만 하는 대화가 먼저
expect('5월 Lv1은 5월 대화', ['kashiwamochi', 'hahanohi'].includes(pick(1, [], '2027-05-03')), true);
expect('5월 Lv2는 5월에만 하는 산자 마츠리', pick(2, [], '2027-05-03'), 'sanja');
expect('5월 Lv2, 산자 끝냄 → 봄 대화', ['gwjiyuseki', 'shiohigari', 'koinobori', 'ichigo'].includes(pick(2, [{ talkId: 'sanja', day: '2027-05-01' }], '2027-05-03')), true);
expect('7월 Lv1 라벤더나 빙수', ['lavender', 'kakigori'].includes(pick(1, [], '2026-07-10')), true);

console.log(fail.length ? `계절 대화 규칙 ✗ ${fail.join(' · ')}` : '계절 대화 규칙 문제 없음');
process.exit(fail.length ? 1 : 0);
