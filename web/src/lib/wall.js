// 잠금 화면 단어 카드 (concept 11-132 C): 어떤 단어 6개를 넣을지 · 칸 자리
// 놓친 단어 먼저(많이 놓친 것부터), 모자라면 꼭 만날 곳 대화의 핵심 단어, 그다음 내 단어
// 웹과 앱(Expo)이 같이 써요 (브라우저 기능 없이, scripts/check-core.mjs). 그리기는 pages/Wallpaper.jsx
import { mustPlaces, tripMust } from './trip.js';

export const WALL_CELLS = 6;

/** 'かんこく|韓国' → '韓国' (글자가 있으면 글자, 없으면 그대로) */
const jaOf = (key) => {
  const parts = String(key || '').split('|');
  return parts[parts.length - 1];
};

/** 대화 첫 상대 말의 핵심 단어 [{ ko, mean, ja, from }] */
function talkWords(talk) {
  const out = [];
  for (const step of talk.steps || []) {
    if (step.type !== 'them') continue;
    for (const k of step.keys || []) {
      if (Array.isArray(k)) out.push({ ko: k[1], mean: k[2], ja: jaOf(k[0]), from: 'place' });
      else if (k?.ko) out.push({ ko: k.ko, mean: k.mean, ja: (k.variants || []).at(-1) || k.say || '', from: 'place' });
    }
    if (out.length >= 2) break;
  }
  return out;
}

/**
 * 고를 수 있는 단어 줄 (앞에서부터 6개가 처음 그림)
 * words: /words 결과 [{ key, ko, mean, say, missed }], trip: tripState 결과(없으면 null)
 */
export function wallPool(words, trip, level, plays) {
  const seen = new Set();
  const out = [];
  const add = (w) => {
    const k = String(w.ko || '').trim();
    if (!k || seen.has(k) || k.length > 9 || /^~|^(까지|에서)$/.test(String(w.mean || '').trim())) return; // 조사(~까지)는 빼요
    seen.add(k);
    out.push(w);
  };
  const mine = (words || []).map((w) => ({ ko: w.ko, mean: w.mean, ja: w.say || '', missed: w.missed || 0, from: 'mine' }));
  for (const w of [...mine].filter((w) => w.missed > 0).sort((a, b) => b.missed - a.missed)) add({ ...w, from: 'missed' });
  for (const p of (trip?.areas ? tripMust(trip, level || 1, plays) : mustPlaces(trip?.area, level || 1, plays, trip?.month))) for (const w of talkWords(p.talk)) add(w);
  for (const w of mine) add(w);
  return out;
}

/** 처음 6칸: 줄 앞에서부터 */
export const firstCells = (pool) => pool.slice(0, WALL_CELLS).map((_, i) => i);

/** 칸 하나를 다음 단어로 (지금 다른 칸에 있는 단어는 건너뛰어요) */
export function swapCell(cells, i, poolSize) {
  if (poolSize <= cells.length) return cells;
  const used = new Set(cells);
  let n = cells[i];
  for (let step = 0; step < poolSize; step++) {
    n = (n + 1) % poolSize;
    if (!used.has(n)) break;
  }
  return cells.map((c, k) => (k === i ? n : c));
}

/** 놓친 단어 몇 개 · 꼭 만날 곳 단어 몇 개 (한 줄 설명) */
export function wallNote(pool, cells) {
  const picked = cells.map((i) => pool[i]).filter(Boolean);
  const missed = picked.filter((w) => w.from === 'missed').length;
  const place = picked.filter((w) => w.from === 'place').length;
  const parts = [];
  if (missed) parts.push(`놓친 단어 ${missed}`);
  if (place) parts.push(`꼭 만날 곳 단어 ${place}`);
  const rest = picked.length - missed - place;
  if (rest) parts.push(`내 단어 ${rest}`);
  return parts.join(' + ');
}

/**
 * 그림 위 칸 자리 (그림 폭 w · 높이 h, 픽셀)
 * 위쪽 절반은 시계 자리라 비우고, 맨 아래는 손전등 · 카메라 단추 자리라 비워요. 2줄 × 3칸
 */
export function wallLayout(w, h) {
  const side = Math.round(w * 0.06);
  const gap = Math.round(w * 0.03);
  const top = Math.round(h * 0.5);
  const bottom = Math.round(h * 0.85);
  const cw = (w - side * 2 - gap) / 2;
  const ch = (bottom - top - gap * 2) / 3;
  const cells = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) cells.push({ x: side + c * (cw + gap), y: top + r * (ch + gap), w: cw, h: ch });
  return { cells, foot: Math.round(h * 0.88) };
}
