// 상대 말의 한글 발음 (시안 48 C, concept 11-160): 소리가 지나가는 만큼 칠해지고, 조각을 누르면 그 조각만 천천히 다시. 맞힌 뒤에는 핵심 단어가 노랑 + 아래에 뜻
import { useEffect, useMemo, useRef } from 'react';
import { fillOf, keyMarks, learnRatio, lineSecs, pieces } from '../lib/karaoke.js';
import { speechNow } from '../lib/speech.js';

// 이 휴대폰 목소리가 셈보다 얼마나 느린지. 말이 끝날 때마다 배워요
const RATIO = 'oracy.sing';
let ratio = 1;
try { const r = Number(localStorage.getItem(RATIO)); if (r > 0.3 && r < 3) ratio = r; } catch { /* 무시 */ }
const learn = (ko, rate, secs) => {
  const r = learnRatio(ratio, ko, rate, secs);
  if (r === ratio) return;
  ratio = r;
  try { localStorage.setItem(RATIO, String(r)); } catch { /* 무시 */ }
};

/** asked: 따옴표 안을 노랗게. live: 지금 상대가 말하는 중, keys: 맞힌 뒤의 핵심 단어(없으면 null), onPiece(조각): 그 조각만 다시 */
export default function SungKo({ ko, ja, live, keys, onPiece, asked = false }) {
  const ps = useMemo(() => pieces(ja, ko), [ja, ko]);
  const marks = useMemo(() => (keys ? keyMarks(ps, keys) : null), [ps, keys]);
  // 따옴표 안의 묻는 단어 (한국말 가르쳐 줄 때, concept 11-161)
  const inQuote = useMemo(() => { let on = false; return ps.map((p) => { const n = (p.ko.match(/'/g) || []).length; const hit = asked && (on || n > 0); if (n % 2) on = !on; return hit; }); }, [ps, asked]);
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (!live || !el) return undefined;
    const spans = [...el.querySelectorAll('.sk-p')];
    const paint = (fs) => spans.forEach((s, i) => s.style.setProperty('--f', `${Math.round((fs ? fs[i] : 0) * 100)}%`));
    let raf = 0;
    const tick = () => {
      const now = speechNow();
      raf = requestAnimationFrame(tick);
      if (!now.at || now.end) return;
      const gone = (performance.now() - now.at) / 1000;
      const only = now.text === ja ? -1 : ps.findIndex((p) => p.say === now.text);
      if (only >= 0) return paint(ps.map((p, i) => (i === only ? Math.min(1, gone / lineSecs(p.ko, now.rate, ratio)) : 0)));
      if (!now.text.endsWith(ja)) return;
      const pre = (now.text.length - ja.length) * 0.16 * ratio / now.rate; // 되묻기는 "네, 한 번 더요" 뒤에 이 말이 와요
      paint(fillOf(ps, Math.max(0, gone - pre) / lineSecs(ko, now.rate, ratio)));
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      paint(null);
      const now = speechNow();
      if (now.at && now.end && now.ok && now.text === ja) learn(ko, now.rate, (now.end - now.at) / 1000);
    };
  }, [live, ps, ja, ko]);
  return (
    <span ref={box} className="sk">
      {ps.map((p, i) => {
        const go = () => onPiece(p);
        return (
          <span key={i}>
            {i > 0 && ' '}
            <span className={'sk-p' + (inQuote[i] ? ' ask' : '') + (marks?.[i] ? ' key' : '')} data-m={marks?.[i] || undefined} role="button" tabIndex={0} aria-label={`${p.ko} 이 부분만 천천히`}
              onClick={go} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }}>{p.ko}</span>
          </span>
        );
      })}
    </span>
  );
}
