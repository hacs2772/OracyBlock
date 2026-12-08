// 내 귀 지도 (concept 11-113): 대화 기록을 장소 여섯 판으로 모아 어디 말이 잘 들리는지 브릭 10칸으로
// 웹·앱이 같이 쓰는 규칙 파일이라 브라우저 기능을 쓰지 않아요
import { PLACE_BOARDS, boardTalks } from './place.js';
import { latestByTalk, parseBricks } from './progress.js';

export const EAR_CELLS = 10;
/** 이만큼 안 들은 판은 막대가 흐려져요 */
export const EAR_FADE = 14;
/** 판 안에서 알아들은 비율이 이보다 낮으면 "약해요" */
export const EAR_WEAK = 0.8;

const dayNum = (d) => Math.round(new Date(d + 'T00:00:00Z').getTime() / 864e5);

/**
 * 대화 한 번(가장 최근 기록)의 상대 말: { heard, missed: [차례 번호], tested }
 * 브릭 하나 = 차례 하나 (마지막은 꼭대기). 상대 차례 브릭이 빠졌거나(gone) 한 번 튕겼거나(missing) 힌트를 봤으면(tilt) 놓친 말.
 * 대답하기 판에서 저절로 넘어간 차례(path)는 듣기를 안 한 것으로 쳐요
 */
export function talkEar(talk, play) {
  const out = { heard: 0, missed: [], tested: 0 };
  if (!talk || !play) return out;
  const bricks = parseBricks(play.bricks);
  if (bricks.length !== talk.steps.length + 1) return out; // 대사가 바뀌기 전 기록
  talk.steps.forEach((s, i) => {
    if (s.type !== 'them') return;
    const b = bricks[i];
    if (!b || b.path) return;
    out.tested++;
    if (b.gone || b.missing || b.tilt) out.missed.push(s.idx);
    else out.heard++;
  });
  return out;
}

/** 대화 하나의 점수 0~1: 들은 차례가 있으면 알아들은 비율, 없으면(대답하기만) 바르게 끝냈는지 */
const talkScore = (e, play) => (e.tested ? e.heard / e.tested : play.crooked ? 0.5 : 1);

/**
 * 판마다: { board, name, cells(0~10), played, total, acc(들은 대화 안에서 알아들은 비율 또는 null), last(마지막 날), faded, talks: [...] }
 * talks: { talk, state: 'ok' | 'miss' | 'no', missed: [차례], line: 놓친 첫 말 }
 */
export function earMap(plays, today) {
  const latest = latestByTalk(plays || []);
  return PLACE_BOARDS.map(([board, name]) => {
    const talks = boardTalks(board);
    let sum = 0, played = 0, last = '';
    const rows = talks.map((talk) => {
      const p = latest.get(talk.id);
      if (!p) return { talk, state: 'no', missed: [], line: null };
      played++;
      if (p.day && p.day > last) last = p.day;
      const e = talkEar(talk, p);
      sum += talkScore(e, p);
      const missed = e.missed;
      const step = missed.length ? talk.steps.find((s) => s.idx === missed[0]) : null;
      return { talk, state: missed.length ? 'miss' : 'ok', missed, line: step ? step.line : null };
    });
    const order = { miss: 0, ok: 1, no: 2 };
    rows.sort((a, b) => order[a.state] - order[b.state]);
    return {
      board, name, total: talks.length, played,
      cells: played ? Math.max(1, Math.round((EAR_CELLS * sum) / talks.length)) : 0,
      acc: played ? sum / played : null,
      last,
      faded: !!last && !!today && dayNum(today) - dayNum(last) >= EAR_FADE,
      talks: rows,
    };
  });
}

/** 약한 판: 들어 본 판 중 알아들은 비율이 가장 낮고 EAR_WEAK보다 낮은 판 (없으면 null) */
export function weakBoard(map) {
  const w = map.filter((m) => m.acc != null && m.acc < EAR_WEAK).sort((a, b) => a.acc - b.acc)[0];
  return w ? w.board : null;
}

/** 다음에 할 판: 약한 판, 없으면 막대가 가장 짧은 판 (같으면 앞쪽) */
export function nextBoard(map) {
  return weakBoard(map) || [...map].sort((a, b) => a.cells - b.cells)[0].board;
}

/** 판 안에서 놓친 상대 말 [{ talkId, idx }] (최근 기록 기준) */
export function boardMissed(board, plays) {
  const row = earMap(plays).find((m) => m.board === board);
  return row ? row.talks.flatMap((r) => r.missed.map((idx) => ({ talkId: r.talk.id, idx }))) : [];
}
