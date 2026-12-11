// 잠금 화면 단어 카드 (concept 11-132 C): 놓친 단어 6개를 휴대폰 잠금 화면 그림으로
// 복습 › 내 단어 창 맨 아래 · 비행기 모드 준비 창에서 와요. 칸을 누르면 다른 단어, 밝게 / 어둡게
// 그림은 휴대폰 안에서 canvas로 그려요 (서버 없이). [사진에 저장] → 공유 창, 안 되면 내려받기
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { tripState } from '../lib/trip.js';
import { wallPool, firstCells, swapCell, wallNote, wallLayout, WALL_CELLS } from '../lib/wall.js';
import { Back, AskBtn } from '../components/ui.jsx';

const KO_FONT = '"Do Hyeon", "OracyBlock Fill", sans-serif';
const BODY_FONT = '"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "Hiragino Sans", system-ui, sans-serif';

/** 휴대폰 세로 화면 크기 (실제 픽셀) */
function screenSize() {
  const dpr = Math.min(3, window.devicePixelRatio || 2);
  let w = Math.round((window.screen?.width || 390) * dpr);
  let h = Math.round((window.screen?.height || 844) * dpr);
  if (w > h) [w, h] = [h, w];
  if (h / w < 1.6) { w = 1170; h = 2532; } // 컴퓨터에서 열면 휴대폰 크기로
  const k = w < 1080 ? 1080 / w : w > 1440 ? 1440 / w : 1;
  return [Math.round(w * k), Math.round(h * k)];
}

const tone = (theme) => {
  const css = getComputedStyle(document.documentElement);
  const v = (n) => css.getPropertyValue(`--wp-${theme}-${n}`).trim();
  return { bg: v('bg'), cell: v('cell'), line: v('line'), ink: v('ink'), sub: v('sub') };
};

function fitFont(ctx, text, size, maxW, family) {
  let s = size;
  ctx.font = `${s}px ${family}`;
  while (s > 10 && ctx.measureText(text).width > maxW) { s -= 2; ctx.font = `${s}px ${family}`; }
  return s;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** 그림 한 장 그리기 */
async function drawWall(words, theme) {
  const [W, H] = screenSize();
  const text = words.map((w) => `${w.ko}${w.mean}${w.ja}`).join('') + 'OracyBlock 내 단어';
  try { await Promise.all([document.fonts.load(`64px ${KO_FONT}`, text), document.fonts.load(`32px ${BODY_FONT}`, text)]); } catch { /* 글꼴이 없으면 기본 글꼴로 */ }
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const t = tone(theme);
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, W, H);
  const { cells, foot } = wallLayout(W, H);
  const lw = Math.max(3, Math.round(W * 0.004));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  cells.forEach((b, i) => {
    const w = words[i];
    if (!w) return;
    // 브릭 돌기 둘 (테두리 브릭 B)
    const sw = b.w * 0.16; const sh = Math.max(6, W * 0.012);
    for (const fx of [0.25, 0.75]) {
      roundRect(ctx, b.x + b.w * fx - sw / 2, b.y - sh + lw, sw, sh, sh * 0.4);
      ctx.fillStyle = t.cell; ctx.fill();
      ctx.lineWidth = lw; ctx.strokeStyle = t.line; ctx.stroke();
    }
    roundRect(ctx, b.x, b.y, b.w, b.h, W * 0.025);
    ctx.fillStyle = t.cell; ctx.fill();
    ctx.lineWidth = lw; ctx.strokeStyle = t.line; ctx.stroke();
    const maxW = b.w * 0.86;
    ctx.fillStyle = t.ink;
    fitFont(ctx, w.ko, Math.round(b.h * 0.34), maxW, KO_FONT);
    ctx.fillText(w.ko, b.x + b.w / 2, b.y + b.h * 0.38);
    ctx.fillStyle = t.sub;
    fitFont(ctx, w.mean, Math.round(b.h * 0.15), maxW, BODY_FONT);
    ctx.fillText(w.mean, b.x + b.w / 2, b.y + b.h * 0.65);
    if (w.ja) {
      ctx.globalAlpha = 0.7;
      fitFont(ctx, w.ja, Math.round(b.h * 0.12), maxW, BODY_FONT);
      ctx.fillText(w.ja, b.x + b.w / 2, b.y + b.h * 0.84);
      ctx.globalAlpha = 1;
    }
  });
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = t.ink;
  ctx.font = `${Math.round(W * 0.028)}px ${BODY_FONT}`;
  ctx.fillText('OracyBlock 내 단어', W / 2, foot);
  ctx.globalAlpha = 1;
  return c;
}

export default function Wallpaper() {
  const st = useStore();
  const [words, setWords] = useState(null);
  const [prog, setProg] = useState(null);
  const [cells, setCells] = useState(null);
  const [theme, setTheme] = useState('dark');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    quiet('/words').then((w) => setWords(w || []));
    quiet('/progress').then((p) => setProg(p || {}));
  }, [st.user?.id]);
  const trip = tripState(st.trip);
  const ready = words !== null && prog !== null;
  const pool = useMemo(() => (ready ? wallPool(words, trip, st.level || 1, prog.plays) : []), [ready, words, prog, st.level, st.trip]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready) setCells(firstCells(pool)); }, [ready, pool]);
  const picked = (cells || []).map((i) => pool[i]).filter(Boolean);

  const save = async () => {
    if (busy || !picked.length) return;
    setBusy(true); setMsg('');
    try {
      const canvas = await drawWall(picked, theme);
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
      const file = new File([blob], 'oracyblock-words.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          setMsg('휴대폰 설정 › 배경 화면에서 이 사진을 골라요');
        } catch (e) {
          if (e?.name !== 'AbortError') throw e;
        }
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = file.name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setMsg('내려받았어요. 휴대폰 설정 › 배경 화면에서 골라요');
      }
    } catch {
      setMsg('그림을 만들지 못했어요. 다시 눌러 주세요');
    }
    setBusy(false);
  };

  return (
    <div className="page wp-page">
      <div className="talk-top">
        <Link className="icon-btn" to="/review" aria-label="복습으로"><Back /></Link>
        <div className="ttl">잠금 화면 그림</div>
        <AskBtn />
      </div>
      {!ready ? (
        <p className="small muted">단어를 모으는 중</p>
      ) : (
        <>
          <p className="small muted wp-note">{wallNote(pool, cells || [])}. 칸을 누르면 다른 단어로 바뀌어요.</p>
          <div className={'wp-frame ' + theme}>
            <div className="wp-grid">
              {Array.from({ length: WALL_CELLS }, (_, i) => {
                const w = picked[i];
                if (!w) return <span key={i} className="wp-cell empty" aria-hidden="true" />;
                return (
                  <button key={i} className="wp-cell" onClick={() => setCells((c) => swapCell(c, i, pool.length))} aria-label={`${w.ko} ${w.mean}, 다른 단어로 바꾸기`}>
                    <b>{w.ko}</b>
                    <span>{w.mean}</span>
                    {w.ja && <small>{w.ja}</small>}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="wp-seg" role="group" aria-label="바탕">
            <button aria-pressed={theme === 'light'} onClick={() => setTheme('light')}>밝게</button>
            <button aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}>어둡게</button>
          </div>
          <button className="ob-btn coral wide" disabled={busy || !picked.length} onClick={save}>
            <span className="t">{busy ? '그리는 중' : '사진에 저장'}</span>
          </button>
          <p className="small muted wp-msg" role="status">{msg || '저장한 다음 휴대폰 설정에서 배경 화면으로 골라요'}</p>
        </>
      )}
    </div>
  );
}
