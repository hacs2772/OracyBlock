// PC 화면 (concept 11-86): 폭 1024px 이상이면 아래 탭이 머리줄 가운데로 올라가고, 홈 · 학습은 두 칸이 돼요
// 휴대폰 · 태블릿은 그대로예요
import { useEffect, useState } from 'react';

const QUERY = '(min-width: 1024px)';
/** PC 모양을 쓰는 화면 (아래 탭이 있는 화면) */
export const PC_PAGES = ['/', '/learn', '/review', '/tower', '/shop', '/me'];
const media = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(QUERY) : null);

/** 지금 PC 폭인지. 창 크기를 바꾸면 따라 바뀌어요 */
export function usePC() {
  const [on, setOn] = useState(() => !!media()?.matches);
  useEffect(() => {
    const m = media();
    if (!m) return undefined;
    const f = () => setOn(m.matches);
    f();
    m.addEventListener?.('change', f);
    return () => m.removeEventListener?.('change', f);
  }, []);
  return on;
}
