// 소리로 듣기 (concept 11-89): 끝낸 대화를 라디오처럼 이어서 들려줘요
// 한 줄 = 상대 말 → 잠깐 쉼(속으로 뜻 떠올리기) → 한국어 뜻 → 내 대답
// 웹과 앱(Expo)이 같이 쓰는 규칙 묶음이라 브라우저 기능을 쓰지 않아요 (scripts/check-core.mjs)

export const LISTEN_PAUSE = 3000; // 상대 말 뒤 쉼 (ms)
export const LISTEN_SEC = 12; // 한 줄에 걸리는 시간 (대충, 남은 시간 보여 줄 때)

/**
 * 대화 하나 → 들을 줄 [{ talkId, turn, lead?: {ja, ko, mean}, them: {ja, ko, mean}, me: {ja, ko, mean} | null }]
 * 갈림길 차례(when)는 빼고 큰길만, 내 대답은 첫째 대답
 */
export function listenLines(talk) {
  const out = [];
  const steps = (talk?.steps || []).filter((s) => !s.when);
  // 먼저 말 걸기 (concept 11-92): 내 첫마디(lead)를 첫 줄 상대 말 앞에 붙여요
  // 내가 물어보는 대화 (concept 11-150): 줄마다 내 질문(lead)이 먼저, 대답만 들어요
  if (talk?.asks) {
    return steps.filter((s) => s.type === 'them').map((s) => {
      const q = steps.find((x) => x.idx === s.idx - 1).options[0].natural;
      return { talkId: talk.id, turn: s.idx, them: { ja: s.line.ja, ko: s.line.ko, mean: s.line.mean }, who: 1, me: null, lead: { ja: q.ja, ko: q.ko, mean: q.mean } };
    });
  }
  const open = steps[0]?.opener ? steps[0].options[0]?.natural : null;
  steps.forEach((s, i) => {
    if (s.type !== 'them') return;
    const next = steps[i + 1];
    const me = next?.type === 'me' ? next.options[0]?.natural : null;
    const line = { talkId: talk.id, turn: s.idx, them: { ja: s.line.ja, ko: s.line.ko, mean: s.line.mean }, who: s.who || 1, me: me ? { ja: me.ja, ko: me.ko, mean: me.mean, ...(next.kr ? { kr: true } : {}) } : null };
    if (open && !out.length) line.lead = { ja: open.ja, ko: open.ko, mean: open.mean };
    out.push(line);
  });
  return out;
}

/** 여러 대화를 이어서: 줄마다 몇째 대화인지(talkNo) 붙여요 */
export function listenQueue(talks) {
  return (talks || []).flatMap((t, n) => listenLines(t).map((l) => ({ ...l, talkNo: n })));
}

/** 대충 몇 분 (1분 아래는 1분) */
export const listenMinutes = (lines) => Math.max(1, Math.round((lines * LISTEN_SEC) / 60));
