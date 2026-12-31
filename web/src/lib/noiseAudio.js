// 주변 소리 만들기 (concept 11-90): 소리 파일 없이 그때그때 만들어요 (0원, 앱 크기 그대로)
// 바탕 = 걸러 낸 잡음 한 줄기 + 천천히 커졌다 작아지기, 그 위에 가끔 나는 소리(잔·안내음·새·물방울)
import { audioCtx } from './speech.js';

const VOL = [0, 0.05, 0.13]; // 끄기 · 조금 · 많이 (말소리를 덮지 않을 만큼)

function noiseBuffer(a, brown) {
  const len = a.sampleRate * 3;
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  return buf;
}

/** 걸러 낸 잡음 줄기: type·freq·q, 세기 g, 천천히 흔들기(lfo 빠르기, 깊이) */
function bed(a, out, { buf, type, freq, q = 0.7, g, lfo = 0, depth = 0, sweep = 0 }) {
  const src = a.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.loopStart = Math.random();
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const v = a.createGain();
  v.gain.value = g;
  src.connect(f).connect(v).connect(out);
  const nodes = [src];
  if (lfo) {
    const o = a.createOscillator();
    o.frequency.value = lfo;
    const og = a.createGain();
    og.gain.value = g * depth;
    o.connect(og).connect(v.gain);
    o.start();
    nodes.push(o);
  }
  if (sweep) {
    const o = a.createOscillator();
    o.frequency.value = sweep;
    const og = a.createGain();
    og.gain.value = freq * 0.5;
    o.connect(og).connect(f.frequency);
    o.start();
    nodes.push(o);
  }
  src.start(0, src.loopStart);
  return nodes;
}

/** 짧은 소리 하나 (잔·새·물방울·안내음) */
function ping(a, out, { f1, f2 = f1, dur, g, type = 'sine', at = 0 }) {
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const v = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(g, t + 0.008);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(v).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const R = (lo, hi) => lo + Math.random() * (hi - lo);

// 종류마다: 바탕 줄기들 + 0.25초마다 한 번씩 가끔 나는 소리
const KINDS = {
  shop: {
    beds: (w, b) => [
      { buf: w, type: 'bandpass', freq: 520, q: 0.9, g: 0.55, lfo: 0.37, depth: 0.5 },
      { buf: w, type: 'bandpass', freq: 1150, q: 1.2, g: 0.3, lfo: 0.61, depth: 0.6 },
      { buf: b, type: 'lowpass', freq: 260, g: 0.5 },
    ],
    tick: (a, out) => {
      if (Math.random() < 0.05) { const f = R(2400, 3600); ping(a, out, { f1: f, dur: 0.25, g: 0.18, type: 'triangle' }); ping(a, out, { f1: f * 1.51, dur: 0.18, g: 0.08, at: 0.01 }); }
      if (Math.random() < 0.03) ping(a, out, { f1: R(180, 260), f2: R(140, 200), dur: 0.12, g: 0.25, type: 'triangle' }); // 그릇 놓는 소리
    },
  },
  crowd: {
    beds: (w, b) => [
      { buf: w, type: 'bandpass', freq: 650, q: 0.8, g: 0.6, lfo: 0.23, depth: 0.4 },
      { buf: w, type: 'bandpass', freq: 1500, q: 1, g: 0.25, lfo: 0.41, depth: 0.5 },
      { buf: b, type: 'lowpass', freq: 200, g: 0.6 },
    ],
    tick: (a, out) => {
      if (Math.random() < 0.06) ping(a, out, { f1: R(90, 140), f2: 70, dur: 0.09, g: 0.2, type: 'triangle' }); // 발소리
    },
  },
  station: {
    beds: (w, b) => [
      { buf: b, type: 'lowpass', freq: 160, g: 1, lfo: 0.07, depth: 0.5 },
      { buf: w, type: 'highpass', freq: 3500, g: 0.08, lfo: 0.05, depth: 0.8 },
      { buf: w, type: 'bandpass', freq: 700, q: 0.8, g: 0.25, lfo: 0.3, depth: 0.5 },
    ],
    tick: (a, out) => {
      if (Math.random() < 0.006) [659, 523, 587, 392].forEach((f, i) => ping(a, out, { f1: f, dur: 0.6, g: 0.12, at: i * 0.32 })); // 안내 차임
    },
  },
  engine: {
    beds: (w, b) => [
      { buf: b, type: 'lowpass', freq: 320, g: 1.1 },
      { buf: w, type: 'bandpass', freq: 900, q: 0.5, g: 0.12, lfo: 0.09, depth: 0.6, sweep: 0.05 },
    ],
    tick: () => {},
  },
  rain: {
    beds: (w) => [
      { buf: w, type: 'highpass', freq: 1800, g: 0.35, lfo: 0.11, depth: 0.2 },
      { buf: w, type: 'bandpass', freq: 5200, q: 0.6, g: 0.2 },
    ],
    tick: (a, out) => {
      if (Math.random() < 0.35) ping(a, out, { f1: R(1500, 3200), f2: R(500, 900), dur: 0.04, g: R(0.05, 0.14) });
    },
  },
  outdoor: {
    beds: (w, b) => [
      { buf: b, type: 'lowpass', freq: 420, g: 0.6, lfo: 0.08, depth: 0.7, sweep: 0.06 },
      { buf: w, type: 'bandpass', freq: 1800, q: 0.4, g: 0.06, lfo: 0.13, depth: 0.9 },
    ],
    tick: (a, out) => {
      if (Math.random() < 0.025) {
        const f = R(3000, 4600);
        const n = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) ping(a, out, { f1: f, f2: f * R(1.1, 1.35), dur: 0.09, g: 0.07, at: i * 0.13 });
      }
    },
  },
  water: {
    beds: (w, b) => [
      { buf: w, type: 'lowpass', freq: 900, g: 0.45, lfo: 0.12, depth: 0.8 },
      { buf: b, type: 'lowpass', freq: 300, g: 0.5, lfo: 0.09, depth: 0.6 },
    ],
    tick: (a, out) => {
      if (Math.random() < 0.08) ping(a, out, { f1: R(700, 1400), f2: R(1600, 2600), dur: 0.05, g: 0.07 }); // 물 튀는 소리
    },
  },
  // 전화 (concept 11-141): 좁은 대역의 선 지직거림 + 가끔 딸깍
  phone: {
    beds: (w) => [
      { buf: w, type: 'bandpass', freq: 1700, q: 1.4, g: 0.32, lfo: 0.5, depth: 0.3 },
      { buf: w, type: 'highpass', freq: 3200, g: 0.06, lfo: 2.3, depth: 0.6 },
    ],
    tick: (a, out) => {
      if (Math.random() < 0.02) ping(a, out, { f1: R(1800, 2600), f2: R(900, 1300), dur: 0.03, g: 0.1, type: 'square' });
    },
  },
  room: {
    beds: (w, b) => [
      { buf: b, type: 'lowpass', freq: 220, g: 0.45 },
      { buf: w, type: 'bandpass', freq: 600, q: 1.1, g: 0.18, lfo: 0.19, depth: 0.7 },
    ],
    tick: (a, out) => {
      if (Math.random() < 0.012) ping(a, out, { f1: R(150, 220), f2: 110, dur: 0.1, g: 0.18, type: 'triangle' }); // 문·발소리
    },
  },
};

let cur = null;

/** 주변 소리 켜기. 이미 켜져 있으면 바꿔 켜요. 켜졌으면 true */
export function startNoise(kind, level) {
  stopNoise();
  const v = VOL[level] || 0;
  if (!v) return false;
  const a = audioCtx();
  if (!a) return false;
  try {
    const K = KINDS[kind] || KINDS.room;
    const out = a.createGain();
    out.gain.setValueAtTime(0.0001, a.currentTime);
    out.gain.exponentialRampToValueAtTime(v, a.currentTime + 1.2); // 천천히 들어와요
    out.connect(a.destination);
    const w = noiseBuffer(a, false);
    const b = noiseBuffer(a, true);
    const nodes = K.beds(w, b).flatMap((o) => bed(a, out, o));
    const timer = setInterval(() => { try { K.tick(a, out); } catch { /* 무시 */ } }, 250);
    cur = { a, out, nodes, timer, v };
    return true;
  } catch {
    cur = null;
    return false;
  }
}

/** 주변 소리 끄기 (살짝 줄이고 멈춰요) */
export function stopNoise() {
  if (!cur) return;
  const { a, out, nodes, timer } = cur;
  cur = null;
  clearInterval(timer);
  try {
    out.gain.cancelScheduledValues(a.currentTime);
    out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), a.currentTime);
    out.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.3);
    setTimeout(() => {
      nodes.forEach((n) => { try { n.stop(); } catch { /* 이미 멈춤 */ } });
      out.disconnect();
    }, 400);
  } catch {
    /* 무시 */
  }
}

/** 켜 둔 소리를 k배로 천천히 (자기 전 5분에서 점점 작게, concept 11-161) */
export function fadeNoise(k, sec = 4) {
  if (!cur) return;
  try {
    const { a, out, v } = cur;
    out.gain.cancelScheduledValues(a.currentTime);
    out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), a.currentTime);
    out.gain.exponentialRampToValueAtTime(Math.max(v * k, 0.0001), a.currentTime + sec);
  } catch {
    /* 무시 */
  }
}

export const noiseOn = () => !!cur;
