// 단어 맞히기: 소리를 듣고 뜻 4개 중 고르기. 맞히면 복습 탑에 그 단어 브릭이 쌓여요
// 복습 탭과 "대화 전에 단어 3개"에서 같이 써요
import { useEffect, useMemo, useRef, useState } from 'react';
import { wordChoices } from '../content/build.js';
import { quiet } from '../lib/api.js';
import { speak, sfx } from '../lib/speech.js';
import { dayTone } from '../lib/progress.js';
import Brick from './Brick.jsx';
import { Play, Ja } from './ui.jsx';
import Shadow from './Shadow.jsx';
import { MissWho } from './WordSheet.jsx';
import { useStore } from '../lib/store.js';
import useAutoNext from '../lib/useAutoNext.js';
import { twoScene } from '../lib/twomean.js';

const STEPS_DAYS = [1, 3, 7, 14, 30];
export const WORD_BRICK = { studs: 4, pitch: 22, h: 22, depth: 10, studH: 5 };

export function BigWordRow({ w }) {
  return (
    <div className="word-big">
      <button className="icon-btn" style={{ width: 46, height: 46 }} onClick={() => speak(w.say, 0.8)} aria-label={`${w.ko} 들어 보기`}>
        <span className="play-dot" style={{ width: 40, height: 40 }}><Play size={14} /></span>
      </button>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span className="w">{w.ko}</span>
          <Ja>{w.say}</Ja>
        </div>
        <div style={{ fontSize: 15, fontWeight: 700 }}>{w.mean}</div>
      </div>
    </div>
  );
}

/** words: [{ key, ko, mean, say, stage }], onDone({ ok: [...], wrong: [...] }) */
export default function WordQuiz({ words, onDone, lastLabel = '복습 마치기', shadow = false }) {
  const [i, setI] = useState(0);
  const [st, setSt] = useState({ picked: null, ok: false, n: 0 });
  const [result, setResult] = useState({ ok: [], wrong: [] });
  const w = words[i];
  const choices = useMemo(() => (w ? wordChoices({ ...w, variants: [w.say] }, ':' + i) : []), [w, i]);
  const sc = w ? twoScene(w.key) : null; // 한 말 두 뜻에서 놓친 말은 장면과 함께 (concept 11-147)
  const heard = sc ? sc.say : w?.say;
  useEffect(() => {
    if (!w) return undefined;
    const t = setTimeout(() => speak(heard, 0.85), 250);
    return () => clearTimeout(t);
  }, [w]);
  // 고른 뒤: 결과가 보기 아래에 붙어서 "다음 단어" 버튼이 화면 밖일 수 있어요 (아이폰 SE). 버튼이 보일 만큼 살살 내려가요
  // (대화 전 단어 맞히기는 아래에서 올라오는 창 안이라 그 창을 움직여요)
  const nextRef = useRef(null);
  const topRef = useRef(null);
  const pickedAt = useRef(-1);
  const movedFrom = useRef(-1);
  const shownAt = useRef(0);
  const box = (el) => el?.closest('.sheet');
  useEffect(() => {
    if (!st.picked) return undefined;
    const sheet = box(nextRef.current);
    const posY = () => (sheet ? sheet.scrollTop : window.scrollY);
    const y0 = posY();
    const t = setTimeout(() => {
      const btn = nextRef.current;
      if (!btn || Math.abs(posY() - y0) > 40) return; // 그새 직접 움직였으면 그대로
      const floor = sheet ? sheet.getBoundingClientRect().bottom - 12 : window.innerHeight - 12;
      const gap = btn.getBoundingClientRect().bottom - floor;
      if (gap > 0) (sheet || window).scrollBy({ top: gap, behavior: 'smooth' });
    }, 600);
    return () => clearTimeout(t);
  }, [st.picked]);
  // 다음 단어: 다시 맨 위(단어 카드)부터
  useEffect(() => {
    if (i === 0) return;
    const sheet = box(topRef.current);
    if (sheet) sheet.scrollTo(0, 0);
    else window.scrollTo(0, 0);
  }, [i]);
  // 맞히면 저절로 다음 단어로 (concept 11-130, 대화와 같은 스위치). 틀린 단어 · 결과 카드를 누르면(따라 말하기) 버튼으로
  const auto = useStore().settings.autoNext !== false;
  const [hold, setHold] = useState(-1);
  const goNext = useRef(() => {});
  useAutoNext(auto && hold !== i && !!st.picked && st.ok, i, () => goNext.current());
  if (!w) return null;

  // 빠르게 두 번 누르면: 같은 단어를 두 번 기록하거나, "다음 단어"를 누른 손가락이 새 단어의 보기를 바로 눌러 버리지 않게
  const pick = (m) => {
    if (st.picked || pickedAt.current === i || Date.now() - shownAt.current < 400) return;
    pickedAt.current = i;
    const ok = m === w.mean;
    sfx(ok ? 'snap' : 'thud', ok ? 0.25 : 0);
    quiet('/words/result', { method: 'POST', body: { key: w.key, ok } });
    setSt({ picked: m, ok, n: st.n + 1 });
    setResult((r) => ({ ok: ok ? [...r.ok, w] : r.ok, wrong: ok ? r.wrong : [...r.wrong, w] }));
    speak(heard, 0.85);
  };
  const next = () => {
    if (movedFrom.current === i) return;
    movedFrom.current = i;
    shownAt.current = Date.now();
    if (i + 1 >= words.length) {
      onDone(result);
      return;
    }
    setI(i + 1);
    setSt({ picked: null, ok: false, n: st.n });
  };
  goNext.current = next;
  const nextDays = STEPS_DAYS[Math.min(STEPS_DAYS.length - 1, (w.stage || 0) + 1)];
  const today = new Date().toLocaleDateString('sv-SE');

  return (
    <div ref={topRef} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="small muted" style={{ textAlign: 'right', fontWeight: 700 }}>{i + 1}/{words.length}</div>
      {sc && <div className="ow-scene"><b>{sc.place}</b><span>{sc.scene}</span></div>}
      <div className="card strong" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
        <button className="icon-btn" style={{ width: 56, height: 56 }} onClick={() => speak(heard, 0.85)} aria-label="다시 듣기">
          <span className="play-dot" style={{ width: 50, height: 50 }}><Play size={18} /></span>
        </button>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--display)', fontSize: sc && sc.ko.length > 8 ? 23 : 32, lineHeight: 1.05 }}>{sc ? sc.ko : w.ko}</div>
          <Ja>{sc ? (st.picked ? sc.full : sc.ja) : w.say}</Ja>
        </div>
      </div>
      <h2 style={{ fontSize: 21 }}>{sc ? '이 장면에서는 무슨 뜻일까요?' : '무슨 뜻일까요?'}</h2>
      <div className="opts">
        {choices.map((m) => {
          const mark = st.picked && (m === w.mean ? { background: 'var(--mint-bg)' } : m === st.picked ? { background: 'var(--pink-bg)' } : null);
          return (
            <button key={m} className={'opt' + (st.picked === m && !st.ok ? ' shake-' + (st.n % 2) : '')} style={mark || undefined} onClick={() => pick(m)} disabled={!!st.picked}>
              {m}
            </button>
          );
        })}
      </div>
      {st.picked && (
        <div className="result" onPointerDown={() => setHold(i)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {st.ok && (
              <div className="b-drop" aria-hidden="true">
                <Brick tone={dayTone(today)} label={w.ko} {...WORD_BRICK} />
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <h3>{st.ok ? '딸깍! 맞아요' : '아쉬워요'}</h3>
              {/* 단어는 위 카드에 크게 있으니 여기는 뜻 한 줄 (concept 11-127) */}
              <p className="wq-mean"><b>{w.ko}</b> = <b>{w.mean}</b></p>
              <p className="small muted">{st.ok ? `복습 탑에 쌓였어요 · ${nextDays}일 뒤에 한 번 더` : '내일 다시 들려 드려요'}</p>
            </div>
          </div>
          {!st.ok && <MissWho key={'w' + w.key} w={w} />}
          {shadow && <Shadow key={w.key} w={w} />}
          {(!auto || hold === i || !st.ok) && <button ref={nextRef} className="ob-btn coral" onClick={next}><span className="t">{i + 1 < words.length ? '다음 단어' : lastLabel}</span></button>}
        </div>
      )}
    </div>
  );
}
