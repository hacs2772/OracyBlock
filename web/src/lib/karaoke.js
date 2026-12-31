// 소리 따라 발음이 칠해지기 (시안 48 C, concept 11-160): 상대 말의 한글 발음을 띄어쓰기로 나눠, 소리가 지나가는 만큼 칠해요
// 브라우저 음성은 "지금 어디를 읽는지"를 잘 안 알려 줘서, 한 글자 = 한 박(받침 · 긴소리 · 쉼표도 한 박)으로 셈해요. 걸린 시간은 끝날 때마다 배워요
// 조각 하나만 다시 들려줄 때는 그 조각에 맞는 일본어를 찾아 읽어요 (못 찾으면 한글 발음을 가나로 옮겨 읽어요)
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { beats } from './catch.js';

/** 한 박에 걸리는 시간(초), 빠르기 1일 때. 휴대폰 목소리마다 달라서 learnRatio로 맞춰 가요 */
export const BEAT = 0.14;

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const V = { ㅏ: 0, ㅣ: 1, ㅜ: 2, ㅡ: 2, ㅔ: 3, ㅐ: 3, ㅗ: 4, ㅑ: 5, ㅠ: 6, ㅛ: 7, ㅘ: 8, ㅟ: 9, ㅞ: 10, ㅙ: 10, ㅝ: 11, ㅖ: 12 };
const ROW = (s) => s.split(' ');
const K = ROW('か き く け こ きゃ きゅ きょ くゎ くぃ くぇ くぉ きぇ'), S = ROW('さ し す せ そ しゃ しゅ しょ すゎ すぃ すぇ すぉ しぇ');
const T = ROW('た てぃ つ て と ちゃ ちゅ ちょ とゎ てぃ てぇ とぉ ちぇ'), C = ROW('ちゃ ち つ ちぇ ちょ ちゃ ちゅ ちょ ちゃ ち ちぇ ちょ ちぇ'), P = ROW('ぱ ぴ ぷ ぺ ぽ ぴゃ ぴゅ ぴょ ぷゎ ぷぃ ぷぇ ぷぉ ぴぇ');
const KANA = {
  ㅇ: ROW('あ い う え お や ゆ よ わ うぃ うぇ うぉ いぇ'), ㅋ: K, ㄲ: K, ㄱ: ROW('が ぎ ぐ げ ご ぎゃ ぎゅ ぎょ ぐゎ ぐぃ ぐぇ ぐぉ ぎぇ'),
  ㅅ: S, ㅆ: S, ㅈ: ROW('ざ じ ず ぜ ぞ じゃ じゅ じょ ざ じ ぜ ぞ じぇ'), ㅌ: T, ㄸ: T, ㅊ: C, ㅉ: C, ㄷ: ROW('だ でぃ どぅ で ど ぢゃ でゅ ぢょ どゎ でぃ でぇ どぉ ぢぇ'),
  ㄴ: ROW('な に ぬ ね の にゃ にゅ にょ ぬゎ ぬぃ ぬぇ ぬぉ にぇ'), ㅎ: ROW('は ひ ふ へ ほ ひゃ ひゅ ひょ ふぁ ふぃ ふぇ ふぉ ひぇ'), ㅍ: P, ㅃ: P,
  ㅂ: ROW('ば び ぶ べ ぼ びゃ びゅ びょ ぶゎ ぶぃ ぶぇ ぶぉ びぇ'), ㅁ: ROW('ま み む め も みゃ みゅ みょ むゎ むぃ むぇ むぉ みぇ'), ㄹ: ROW('ら り る れ ろ りゃ りゅ りょ るゎ るぃ るぇ るぉ りぇ'),
};
/** 한글 발음 → 가나 ("무까시와" → "むかしわ"). 못 옮기는 글자는 지나쳐요 */
export function kanaOf(ko) {
  let out = '';
  for (const ch of String(ko || '')) {
    if (ch === '-') { out += 'ー'; continue; }
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c >= 11172) continue;
    const col = V[JUNG[Math.floor((c % 588) / 28)]];
    if (col !== undefined) out += KANA[CHO[Math.floor(c / 588)]][col];
    const last = c % 28;
    if (last) out += [4, 16, 21].includes(last) ? 'ん' : last === 8 ? 'る' : 'っ';
  }
  return out;
}

const hira = (c) => (c >= 'ァ' && c <= 'ヶ' ? String.fromCharCode(c.charCodeAt(0) - 0x60) : c);
const isKana = (c) => /[ぁ-んァ-ヶー〜～]/.test(c);
const isOpen = (c) => /[一-龯々〆0-9０-９a-zA-Zａ-ｚＡ-Ｚ]/.test(c); // 몇 박인지 모르는 글자 (한자 · 숫자)
const SAME = { は: 'わ', へ: 'え', を: 'お', づ: 'ず', ぢ: 'じ' };
/** 일본어 가나 한 글자와 한글에서 옮긴 가나 한 글자가 다른 정도 */
function off(j, k) {
  const a = /[〜～]/.test(j) ? 'ー' : hira(j);
  if (a === 'じ' && k === 'ぜ') return 0.3; // ジェ를 한글로 "제"라고 적어요
  if (/[ぁぃぅぇぉ]/.test(a)) return 1;
  if (a === k || SAME[a] === k || (k === 'ー' && /[あいうえおー]/.test(a)) || (a === 'ー' && /[あいうえお]/.test(k))) return 0;
  return 1.5;
}

/** 가나 자리(cuts) → 일본어 자리. 확실하지 않으면 -1 */
function align(ja, kana, cuts) {
  const J = [...ja], n = J.length, m = kana.length, W = m + 1;
  const D = new Float64Array((n + 1) * W).fill(1e9), from = new Int32Array((n + 1) * W);
  D[0] = 0;
  const go = (at, to, cost) => { const d = D[at] + cost; if (d < D[to]) { D[to] = d; from[to] = at; } };
  for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) {
    const at = i * W + k;
    if (D[at] >= 1e9) continue;
    if (k < m) go(at, at + 1, 1.5);
    if (i === n) continue;
    const c = J[i];
    if (isOpen(c)) for (let x = 0; x <= 5 && k + x <= m; x++) go(at, at + W + x, x ? 0.03 * Math.abs(x - 2) : 1);
    else if (!isKana(c)) go(at, at + W, 0);
    else { go(at, at + W, /[ぁぃぅぇぉァィゥェォ]/.test(c) ? 0.2 : 1.5); if (k < m) go(at, at + W + 1, off(c, kana[k])); }
  }
  const hit = new Map();
  for (let at = n * W + m; ; at = from[at]) { hit.set(at % W, Math.floor(at / W)); if (!at) break; } // 같은 가나 자리면 앞쪽 일본어 자리
  return cuts.map((k) => {
    let i = hit.get(k);
    if (i === undefined) return -1;
    if (i > 0 && i < n && isOpen(J[i - 1]) && isOpen(J[i])) return -1; // 한자 둘 사이는 어디서 나뉘는지 몰라요
    while (i < n && !isKana(J[i]) && !isOpen(J[i])) i++; // 쉼표 · 마침표는 앞 조각에
    return i;
  });
}

/** 혼자 떼어 읽으면 다르게 읽는 글자 (方 카따/호-, 辺 헨/아따리, 日 히/니찌). 이런 조각은 가나로 읽어요 */
const ALONE = /^[^一-龯]*[方辺日後土何人上下中間行市角家](?![一-龯])[^一-龯]*$/;

const cache = new Map();
/** 상대 말 → 조각들 [{ ko, say, from, to }] : from · to는 소리 전체에서 그 조각이 지나가는 자리 (0~1) */
export function pieces(ja, ko) {
  const id = ja + '|' + ko;
  if (cache.has(id)) return cache.get(id);
  const words = String(ko || '').split(' ').filter(Boolean);
  const kana = words.map(kanaOf);
  const ends = []; let sum = 0;
  for (const k of kana) ends.push((sum += k.length));
  const at = [0, ...align(ja, kana.join(''), ends.slice(0, -1)), [...ja].length];
  const J = [...ja];
  const all = beats(String(ko).replace(/[,.!?~]+$/, '')) || 1; // 말끝 부호 뒤는 소리가 없어요
  let b = 0;
  const out = words.map((w, i) => {
    const pure = beats(w.replace(/[,.!?~]+$/, ''));
    const from = b / all, to = Math.min(1, (b + pure) / all);
    b += beats(w);
    const cut = at[i] >= 0 && at[i + 1] > at[i] ? J.slice(at[i], at[i + 1]).join('') : '';
    return { ko: w, say: cut && !ALONE.test(cut) ? cut : kana[i], from, to };
  });
  cache.set(id, out);
  return out;
}

/** 이 말이 다 들릴 때까지 걸릴 시간(초). ratio: 이 휴대폰 목소리가 셈보다 얼마나 느린지 */
export const lineSecs = (ko, rate = 1, ratio = 1) => Math.max(0.35, (beats(String(ko).replace(/[,.!?~]+$/, '')) * BEAT * ratio) / (rate || 1));
/** 말이 끝날 때마다 걸린 시간으로 비율을 조금씩 맞춰요. 이상하게 짧거나 긴 값(끊긴 말)은 안 배워요 */
export function learnRatio(ratio, ko, rate, secs) {
  const now = secs / lineSecs(ko, rate, 1);
  return now > 0.4 && now < 2.6 && beats(ko) >= 5 ? Math.round((ratio * 0.6 + now * 0.4) * 1000) / 1000 : ratio;
}
/** 지금 칠할 만큼: 조각마다 0~1. at: 소리 전체에서 지금 자리 (0~1) */
export const fillOf = (ps, at) => ps.map((p) => (at >= p.to ? 1 : at <= p.from ? 0 : (at - p.from) / (p.to - p.from)));

/** 맞힌 뒤 노랗게 할 조각: 핵심 단어가 들어 있는 조각에 그 뜻 [뜻 또는 ''] */
export function keyMarks(ps, keys = []) {
  const plain = (s) => s.replace(/[\s,.!?~]/g, '');
  const text = ps.map((p) => plain(p.ko));
  const line = text.join('');
  const out = ps.map(() => '');
  for (const k of keys) {
    const w = plain(k.ko);
    let i = line.indexOf(w);
    if (i < 0 && w.length > 2) i = line.indexOf(w.slice(0, -1)); // 스루 → 스룬다처럼 끝 글자가 바뀐 말
    if (i < 0) continue;
    let sum = 0;
    // 단어가 조각 둘에 걸치면 시작하는 조각에 뜻을
    ps.some((_, n) => { sum += text[n].length; if (i < sum) { if (!out[n]) out[n] = k.mean; return true; } return false; });
  }
  return out;
}
