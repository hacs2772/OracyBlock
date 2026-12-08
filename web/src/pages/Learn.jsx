// 학습: 대화 고르기(레벨 + 장소 판). 오늘 할 일은 홈으로 옮겼어요 (concept 11-16)
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { talksAtLevel, talkById, READY_LEVELS, ALL_LEVELS, LEVEL_DESC, LEVEL_SCALE } from '../content/build.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { countCorrect, tooHard, latestByTalk, parseBricks, freshFixes, nextTalk } from '../lib/progress.js';
import { arcLocked } from '../lib/arcs.js';
import { localDay } from '../lib/day.js';
import Brick from '../components/Brick.jsx';
import { TopBar, Question, Sheet, Tabs } from '../components/ui.jsx';
import ArtPic, { artFor } from '../components/Art.jsx';
import { artCells } from '../content/art.js';
import { loadResume, resumeIds } from '../lib/resume.js';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { Guide } from '../components/Guides.jsx';
import { TALK_SLIDES } from '../components/LandingSlides.jsx';
import { markStep } from '../lib/steps.js';
import { usePC } from '../lib/pc.js';
import { SpotBoard } from '../components/PcBoard.jsx';

const LV_TONE = ['#29B6A5', '#FF7967', '#FFC857', '#6BB8E8', '#A792E0'];

export default function Learn() {
  const st = useStore();
  const nav = useNavigate();
  const pc = usePC();
  const [pick, setPick] = useState(null); // PC: 오른쪽 판에 크게 볼 장소
  const [prog, setProg] = useState(null);
  const [lvOpen, setLvOpen] = useState(false);
  const [fixes, setFixes] = useState([]);
  const [spotSheet, setSpotSheet] = useState(null); // 고칠 곳이 있는 장소를 눌렀을 때
  const level = st.level;

  useEffect(() => {
    quiet('/progress').then((p) => p && setProg(p));
    quiet('/fixes').then((f) => f && setFixes(freshFixes(f)));
  }, [st.user?.id]);

  const plays = prog?.plays || [];
  const today = localDay();
  const talks = talksAtLevel(level).filter((t) => !arcLocked(t.id, plays, today)); // 사흘 이야기 뒷날은 열린 다음에 (concept 11-117)
  const latest = latestByTalk(plays.filter((p) => p.level === level));
  const correct = countCorrect(plays, level);
  const hard = tooHard(plays, level);
  const maxReady = Math.max(...READY_LEVELS);
  const resumable = new Set(resumeIds());
  const next = nextTalk(level, plays, [...resumable]);
  const { start: startTalk, overlays } = useStartTalk(prog);
  // 처음 들어오면 사용 방법 팝업 (다 보면 대화 시작 전 게임 방법은 건너뛰어요)
  const [help, setHelp] = useState(() => !st.seenHelp?.learn);
  const closeHelp = () => {
    setHelp(false);
    store.set({ seenHelp: { ...(store.s.seenHelp || {}), learn: true }, seenGame: true });
    markStep('guide');
  };
  const fixCount = new Map();
  for (const g of fixes) fixCount.set(g.talkId, (fixCount.get(g.talkId) || 0) + g.items.length);
  const doneCount = talks.filter((t) => latest.has(t.id)).length;
  const rec = hard && level > 1 ? level - 1 : correct >= 3 && level < maxReady ? level + 1 : null;

  const progressText = correct >= 3
    ? (level < maxReady ? `올바른 탑 3개 완성 · 다음은 Lv${level + 1} 추천` : '올바른 탑 3개 완성 · 다음 레벨은 준비 중이에요')
    : level < maxReady ? `올바른 탑 ${correct}/3 · ${3 - correct}개 더 쌓으면 Lv${level + 1} 추천` : `올바른 탑 ${correct}/3`;

  const start = (id) => {
    setSpotSheet(null);
    startTalk(id);
  };
  const tapSpot = (id) => {
    if (pc) { setPick(id); return; } // PC는 오른쪽 판에서 크게 보고 시작해요
    if (fixCount.get(id)) setSpotSheet(id);
    else start(id);
  };
  /** 장소 칸 하나의 상태: 장소 그림 (concept 11-78): 안 한 곳은 테두리만, 하던 곳은 끼운 데까지, 끝낸 곳은 가장 최근 작품 */
  const spotInfo = (t) => {
    const p = latest.get(t.id);
    const saved = resumable.has(t.id) ? loadResume(t.id) : null;
    const ac = artCells(t, saved ? saved.bricks : p ? parseBricks(p.bricks) : [], saved?.stats?.tags || null);
    const now = !!(next && t.id === next.id && (!p || resumable.has(t.id)));
    const status = resumable.has(t.id) ? '대화 중' : p ? (p.crooked ? '완성' : '완성 · 올바른 탑') : now ? '다음 차례' : '아직';
    const color = saved ? 'var(--coral-ink)' : p ? (p.crooked ? 'var(--amber-ink)' : 'var(--mint-ink)') : now ? 'var(--coral-ink)' : 'var(--ink2)';
    return { p, saved, ac, now, status, color };
  };
  const shown = pc ? talks.find((t) => t.id === pick) || talks.find((t) => t.id === next?.id) || talks[0] : null;
  const shownInfo = shown ? spotInfo(shown) : null;

  const setLevel = (n) => {
    store.set({ level: n });
    if (st.user) quiet('/me', { method: 'PUT', body: { level: n } });
    setLvOpen(false);
  };

  return (
    <div className="page has-tabs pc-wide">
      <TopBar>
        <button className="icon-btn" onClick={() => setHelp(true)} aria-label="사용 방법 보기"><Question /></button>
      </TopBar>
      {/* PC는 두 칸: 왼쪽 = 레벨 + 장소 판, 오른쪽 = 고른 장소 크게 (concept 11-86) */}
      <div className="pc-split">
      <div className="pc-main">
      <div className="title-row">
        <h1 className="learn-h1">학습</h1>
        <span className="small muted">완성 {doneCount}곳 · 남은 곳 {talks.length - doneCount}곳</span>
      </div>

      <div className="card strong lv-card">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 52 }}>
          <span className="small muted" style={{ fontSize: 11 }}>지금 레벨</span>
          <span style={{ fontFamily: 'var(--display)', fontSize: 28, lineHeight: 1 }}>Lv{level}</span>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 5 }} aria-label={`올바르게 쌓은 탑 ${Math.min(correct, 3)}개 중 3개`} role="img">
            {[0, 1, 2].map((i) => {
              const on = i < correct;
              const sw = { strokeWidth: 1.6, strokeDasharray: on ? undefined : '3 2' };
              const s = on ? '#24324A' : '#9AA3B2';
              return (
                <svg key={i} width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
                  <rect x="5" y="2" width="5" height="4" rx="1" fill={on ? '#FF7967' : 'none'} stroke={s} style={sw} />
                  <rect x="14" y="2" width="5" height="4" rx="1" fill={on ? '#FF7967' : 'none'} stroke={s} style={sw} />
                  <rect x="2" y="6" width="20" height="9" rx="2" fill={on ? '#FF7967' : 'none'} stroke={s} style={sw} />
                  <rect x="2" y="15" width="20" height="9" rx="2" fill={on ? '#29B6A5' : 'none'} stroke={s} style={sw} />
                </svg>
              );
            })}
          </div>
          <div style={{ fontSize: 12, lineHeight: 1.35, marginTop: 2 }}>{progressText}</div>
        </div>
        <button className="ob-btn sm" onClick={() => setLvOpen(true)}><span style={{ fontSize: 13, fontWeight: 700 }}>Lv 변경</span></button>
      </div>
      {rec && (
        <button className="note" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setLvOpen(true)}>
          {rec < level ? '최근 튕겨 나간 브릭이 많아요. 한 단계 내려가 볼까요?' : `Lv${rec} 해 볼래요?`} <u>레벨 고르기</u>
        </button>
      )}

      <p className="small muted">대화할 곳을 골라요.{next && (!latest.has(next.id) || resumable.has(next.id)) ? ' 처음이면 점선 칸부터 해 보세요.' : ''}</p>
      <div className="plate">
        <div className="spots">
          {talks.map((t) => {
            const { p, saved, ac, now, status, color } = spotInfo(t);
            const picked = shown && t.id === shown.id;
            return (
              <button key={t.id} className={'spot' + (now ? ' now' : '') + (picked ? ' picked' : '')} onClick={() => tapSpot(t.id)} aria-pressed={pc ? picked : undefined}>
                <span className="spot-art"><ArtPic art={artFor(t)} cells={ac.cells} next={now || saved ? ac.next : -1} height="100%" width="100%" label={`${t.place} 그림`} /></span>
                <span className="spot-name">{t.place}</span>
                <span className="spot-st" style={{ color, fontWeight: p || now ? 700 : 400 }}>{status}</span>
                {t.day === 1 && <span className="lr-arc">사흘 이야기</span>}
                {fixCount.get(t.id) > 0 && <span className="chip" style={{ fontSize: 11, padding: '0 6px', background: 'var(--pink-bg)', borderColor: 'var(--coral)' }}>고칠 곳 {fixCount.get(t.id)}</span>}
              </button>
            );
          })}
        </div>
      </div>
      </div>
      {shown && (
        <SpotBoard
          talk={shown}
          ac={shownInfo.ac}
          status={shownInfo.status}
          fixN={fixCount.get(shown.id) || 0}
          resuming={!!shownInfo.saved}
          done={!!shownInfo.p && !shownInfo.saved}
          onStart={() => start(shown.id)}
          onFix={() => nav('/fix?talk=' + shown.id)}
        />
      )}
      </div>

      {lvOpen && (
        <Sheet title="레벨 고르기" onClose={() => setLvOpen(false)} labelId="lv-title">
          <p className={'note' + (hard ? ' warn' : '')} style={{ marginTop: 6 }}>
            {hard ? '최근 튕겨 나간 브릭이 많아요. 한 단계 내려가서 탑을 다시 단단하게 쌓아 볼까요?' : `Lv${level}에서 비뚤어진 브릭 없이 탑을 3개 쌓으면 다음 레벨(Lv${level + 1})을 추천해 드려요.`}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            {ALL_LEVELS.map((n) => {
              const ready = READY_LEVELS.includes(n);
              const k = LEVEL_SCALE[n];
              const isNow = n === level;
              const tag = isNow ? '지금' : n === rec ? '추천' : !ready ? '준비 중' : '';
              return (
                <button key={n} className={'lv-row' + (isNow ? ' on' : '')} disabled={!ready} onClick={() => setLevel(n)} aria-pressed={isNow}>
                  <span style={{ width: 56, height: 40, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', flexShrink: 0 }}>
                    <Brick tone={LV_TONE[n - 1]} studs={4} pitch={12 * k} h={13 * k} depth={7 * k} studH={3} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <b style={{ fontFamily: 'var(--display)', fontWeight: 400, fontSize: 19 }}>Lv{n}</b>
                    <span className="small muted" style={{ display: 'block' }}>{LEVEL_DESC[n]}</span>
                  </span>
                  {tag && <span className={'chip' + (isNow ? ' dark' : '')}>{tag}</span>}
                </button>
              );
            })}
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>레벨이 오를수록 말이 빨라지고 문장이 길어져요. 브릭은 얇아져요. 언제든 바꿀 수 있어요.</p>
        </Sheet>
      )}
      <Tabs />
      {spotSheet && (
        <Sheet title={talkById(spotSheet)?.place} onClose={() => setSpotSheet(null)} labelId="spot-title">
          <p className="small muted" style={{ marginTop: 4 }}>이 대화에 고칠 곳이 {fixCount.get(spotSheet)}개 있어요.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
            <button className="ob-btn coral" onClick={() => nav('/fix?talk=' + spotSheet)}><span className="t">고치기</span></button>
            <button className="ob-btn" onClick={() => start(spotSheet)}><span className="t">대화 다시 하기</span></button>
          </div>
        </Sheet>
      )}
      {overlays}
      {help && <Guide slides={TALK_SLIDES} label="사용 방법" doneLabel="알겠어요" skipLabel="닫기" onDone={closeHelp} />}
    </div>
  );
}
