// 맞히면 저절로 다음으로 (concept 11-129 · 11-130): 연습장 · 숫자 귀 · 단어 복습이 같이 써요
// ready가 참이 되고 wait ms 뒤, 들려주는 말이 끝나면(8초까지 기다림) go()를 한 번 불러요. key가 바뀌면 다시
import { useEffect, useRef } from 'react';

export default function useAutoNext(ready, key, go, wait = 1300) {
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    if (!ready) return undefined;
    const t0 = Date.now(); let tm = 0;
    const tick = () => {
      const sy = typeof window !== 'undefined' ? window.speechSynthesis : null;
      if (sy && (sy.speaking || sy.pending) && Date.now() - t0 < 8000) { tm = setTimeout(tick, 250); return; }
      goRef.current();
    };
    tm = setTimeout(tick, wait);
    return () => clearTimeout(tm);
  }, [ready, key, wait]);
}
