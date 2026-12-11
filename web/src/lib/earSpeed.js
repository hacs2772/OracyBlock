// 내 귀에 맞춘 말 빠르기 (시안 24 C, concept 11-135)
// 대화 하나를 안 튕기고 끝내면 다음 대화부터 상대 말을 조금 빠르게, 두 판 연달아 3번 넘게 튕기면 조금 천천히.
// 레벨 빠르기에 곱하는 배수(f)만 정해요. 웹 · 앱이 같이 써요 (브라우저 기능 없음, check-core)

export const EAR_MIN = 0.8;
export const EAR_MAX = 1.15;
export const EAR_STEP = 0.05;
export const EAR_HARD = 3; // 이만큼 넘게 튕기면 "어려웠던 판"
export const EAR_START = { f: 1, hist: [] };

const round = (x) => Math.round(x * 100) / 100;
const clamp = (x) => Math.min(EAR_MAX, Math.max(EAR_MIN, round(x)));

/** 저장된 값을 믿을 수 있게 다듬어요 (모자라거나 이상한 값은 처음으로) */
export function earState(raw) {
  const f = Number(raw?.f);
  const hist = Array.isArray(raw?.hist) ? raw.hist.filter((n) => Number.isFinite(n) && n >= 0).slice(-3) : [];
  return { f: Number.isFinite(f) ? clamp(f) : 1, hist };
}

/**
 * 대화 하나를 끝낸 뒤 다음 배수. bounces = 이번 판 튕김 수 (되묻기는 안 셈)
 * @returns {{ f: number, hist: number[], change: 'up'|'down'|null }}
 */
export function nextEar(raw, bounces) {
  const s = earState(raw);
  const b = Math.max(0, Math.floor(Number(bounces) || 0));
  const hist = [...s.hist, b].slice(-3);
  if (b === 0 && s.f < EAR_MAX) return { f: clamp(s.f + EAR_STEP), hist, change: 'up' };
  const last2 = hist.slice(-2);
  if (last2.length === 2 && last2.every((n) => n >= EAR_HARD) && s.f > EAR_MIN) {
    // 내린 뒤엔 다시 두 판을 봐요 (한 판 더 어려웠다고 바로 또 내리지 않게)
    return { f: clamp(s.f - EAR_STEP), hist: [], change: 'down' };
  }
  return { f: s.f, hist, change: null };
}

/** 대화에서 쓰는 빠르기: 레벨 빠르기 × 내 귀 배수 (끄면 레벨 빠르기 그대로) */
export function earRate(levelRate, raw, on = true) {
  return on ? round(levelRate * earState(raw).f) : levelRate;
}

/** 작은 막대 칸 (0~100): 가장 느림 0, 가장 빠름 100 */
export const earBar = (raw) => Math.round(((earState(raw).f - EAR_MIN) / (EAR_MAX - EAR_MIN)) * 100);

/** "1.05배" 같은 글자 */
export const earLabel = (raw) => `${earState(raw).f.toFixed(2).replace(/0$/, '')}배`;

/** 대화 끝 한 줄 (바뀔 때만) */
export function earNote(change) {
  if (change === 'up') return '한 번도 안 튕겼어요. 다음 대화부터 말이 조금 빨라져요';
  if (change === 'down') return '두 판 연달아 어려웠어요. 다음 대화부터 말을 조금 천천히 할게요';
  return '';
}
