// 맞혀 보라고 할 때 (시안 44 A, concept 11-156): 아무거나 부르면 힌트가 오고, 힌트에 맞게 다시 불러요. 힌트 둘, 세 번째에 맞아요
// 답은 미리 정해 두지 않아요. 부른 것이 답이 아니게 되는 힌트를 골라서, 힌트를 알아들은 사람은 언제나 세 번째에 맞혀요
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요

export const GUESS_CALLS = 3;
export const newGuess = () => ({ calls: [], hints: [], cand: [0, 1, 2, 3, 4] });

/**
 * i를 부른 다음에 할 수 있는 힌트들 [{ h: 힌트, keep: 남는 것 }]
 * G.lo · G.hi = 부른 것보다 앞 · 뒤 (더 아래 · 더 위), G.hints = [{ line, keep }] (그 말에 맞는 것 전부)
 */
function hintsAfter(G, cand, i, used) {
  const out = [];
  if (G.lo) out.push({ h: G.lo, keep: cand.filter((c) => c < i) }, { h: G.hi, keep: cand.filter((c) => c > i) });
  for (const x of G.hints || []) if (!used.includes(x.line.ja) && !x.keep.includes(i)) out.push({ h: x.line, keep: cand.filter((c) => x.keep.includes(c)) });
  return out.filter((x) => x.keep.length);
}

/** 이번 힌트: 첫 힌트는 넉넉하게 남기되 다음 힌트까지 이어질 수 있는 것, 둘째 힌트는 하나로 좁혀지는 것부터 */
export function pickHint(G, g, i, r = Math.random) {
  const used = g.hints.map((x) => x.line.ja);
  let list = hintsAfter(G, g.cand, i, used);
  if (!g.hints.length) {
    list = list.filter((x) => x.keep.length > 1 && x.keep.every((j) => hintsAfter(G, x.keep, j, [...used, x.h.ja]).length));
    const most = Math.max(...list.map((x) => x.keep.length));
    list = list.filter((x) => x.keep.length >= Math.min(most, 3));
  } else {
    const least = Math.min(...list.map((x) => x.keep.length));
    list = list.filter((x) => x.keep.length === least);
  }
  return list[Math.floor(r() * list.length)] || null;
}

/**
 * 하나 부르기 → { kind: 'hit' 맞음 | 'hint' 힌트가 하나 더 | 'miss' 힌트와 안 맞음, g: 다음 상태, line: 어긴 힌트 }
 * 이미 부른 것은 그때 받은 힌트와 안 맞아요
 */
export function callGuess(G, g, i, r = Math.random) {
  if (!g.cand.includes(i)) {
    const at = g.calls.indexOf(i);
    const line = at >= 0 ? g.hints[at].line : (g.hints.find((x) => !x.keep.includes(i)) || g.hints[g.hints.length - 1]).line;
    return { kind: 'miss', g, line };
  }
  const calls = [...g.calls, i];
  if (calls.length >= GUESS_CALLS) return { kind: 'hit', g: { ...g, calls } };
  const x = pickHint(G, g, i, r);
  if (!x) return { kind: 'hit', g: { ...g, calls } };
  return { kind: 'hint', g: { calls, hints: [...g.hints, { line: x.h, keep: x.keep }], cand: x.keep } };
}

/** 졌다고 하면(코-산) 남은 것 중 하나가 답이에요 */
export const giveUp = (g, r = Math.random) => g.cand[Math.floor(r() * g.cand.length)];

/** 맞히기 놀이에서 쓰는 말 */
export const GUESS_WORDS = [['あてて', '아떼떼', '맞혀 봐'], ['おしい', '오시이', '아깝다'], ['あたり', '아따리', '정답']];
