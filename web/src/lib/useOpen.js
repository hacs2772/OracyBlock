// 지금 화면이 몇 칸까지 열렸는지 (concept 11-152, 규칙은 lib/openup.js)
import { useEffect } from 'react';
import { store, useStore } from './store.js';
import { tripState } from './trip.js';
import { openStage, openWhy, usedBefore } from './openup.js';

/** prog: /progress 결과 (받기 전에는 이 휴대폰이 지난번에 본 수로) → { stage, why, count } */
export function useOpen(prog) {
  const st = useStore();
  const who = st.user?.id || st.visitorId;
  const kept = st.openCount?.who === who ? st.openCount.n : 0;
  const count = Math.max(kept, prog?.finishedTotal || 0, prog?.plays?.length || 0);
  useEffect(() => { if (count > kept) store.set({ openCount: { who, n: count } }); }, [count, kept, who]);
  const why = openWhy({ all: st.settings.openAll, before: usedBefore(st.seenHelp), trip: tripState(st.trip) });
  // 한번 열린 화면은 여행이 끝나거나 날짜를 지워도 다시 닫지 않아요
  useEffect(() => { if (why === 'trip') store.setSettings({ openAll: true }); }, [why]);
  return { stage: openStage(count, why), why, count };
}
