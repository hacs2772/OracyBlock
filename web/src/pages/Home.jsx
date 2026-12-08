// 홈 (시안 B, concept 11-16): 지금 할 것 하나만 크게
// 큰 칸 = 다음 대화 + [대화 시작] · 작은 한 줄 = 오늘 탑 n층 · 복습 단어 · 고칠 곳 · 미션 보상 · 작은 내 탑 + 이번 주 순위 · 사용 방법 / 내 탑과 순위
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { freshFixes, nextTalk, dayTone, dueMeets, talkModeFor, MODE_NAME } from '../lib/progress.js';
import { talkWords } from '../content/build.js';
import { speedOf } from '../lib/speed.js';
import { loadResume, resumeIds } from '../lib/resume.js';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { TopBar, Question, Stack, Tabs, Meets } from '../components/ui.jsx';
import Face, { FACE_OF } from '../components/Face.jsx';
import TowerAlert from '../components/TowerAlert.jsx';
import { Guide } from '../components/Guides.jsx';
import { TALK_SLIDES, TOWER_SLIDES, REVIEW_SLIDES } from '../components/LandingSlides.jsx';
import { HelpBricks } from './Landing.jsx';
import { buildTower } from '../lib/tower.js';
import { josa } from './Talk.jsx';
import { seasonPick } from '../lib/season.js';
import { localDay } from '../lib/day.js';
import { usePC } from '../lib/pc.js';
import { HomeBoard } from '../components/PcBoard.jsx';
import { tripState, mustPlaces, AREA_NAME, dayLabel } from '../lib/trip.js';
import { TripMemoAsk, TripMemoDone } from '../components/TripMemo.jsx';
import TripSheet from '../components/TripSheet.jsx';
import MixCard from '../components/MixCard.jsx';
import { unlock } from '../lib/speech.js';
import ArtPic, { artFor } from '../components/Art.jsx';
import { artCells } from '../content/art.js';
import { latestByTalk, parseBricks } from '../lib/progress.js';
import { arcRows, DAY_NAME } from '../lib/arcs.js';
import { ArcDays } from '../components/ArcEnd.jsx';

const MINI = { studs: 4, pitch: 9, h: 11, depth: 6, studH: 3 };

/** 이 대화에서 놓친 단어 (복습 기록에서 가장 많이 놓친 것). 없으면 첫 핵심 단어 */
function missedWord(talk, words) {
  const keys = new Map(talkWords(talk).map((w) => [w.key, w]));
  const hit = (words || []).filter((w) => keys.has(w.key) && w.missed > 0).sort((a, b) => b.missed - a.missed)[0];
  return hit ? { w: keys.get(hit.key), missed: true } : { w: talkWords(talk)[0], missed: false };
}

export default function Home() {
  const st = useStore();
  const nav = useNavigate();
  const pc = usePC();
  const [prog, setProg] = useState(null);
  const [fixes, setFixes] = useState([]);
  const [tower, setTower] = useState(null);
  const [rank, setRank] = useState(null);
  const [shop, setShop] = useState(null);
  const [pop, setPop] = useState(null); // 'talk' | 'tower'
  const [words, setWords] = useState(null);
  const [tripOpen, setTripOpen] = useState(false);
  const level = st.level;

  useEffect(() => {
    quiet('/progress').then((p) => p && setProg(p));
    quiet('/fixes').then((f) => f && setFixes(freshFixes(f)));
    quiet('/tower').then(setTower);
    quiet('/shop').then(setShop);
    quiet('/words').then((w) => setWords(w || []));
    if (st.user) quiet('/ranking?scope=week').then(setRank);
  }, [st.user?.id]);

  const { start, showGuide, overlays } = useStartTalk(prog);
  // 여행 날짜가 있으면 (concept 11-87): 여행에서 꼭 만날 곳 6곳 중 아직 안 한 곳이 다음 대화 (하던 대화가 먼저)
  const trip = tripState(st.trip);
  const must = trip && prog ? mustPlaces(trip.area, level, prog.plays) : [];
  const mustDone = must.filter((m) => m.done).length;
  const base = nextTalk(level, prog?.plays, resumeIds());
  const mustNext = trip && !(base && loadResume(base.id)) ? must.find((m) => !m.done)?.talk : null;
  const next = mustNext || base;
  const resuming = next && loadResume(next.id);
  const latest = latestByTalk(prog?.plays);
  const playsOf = (id) => (prog?.plays || []).filter((p) => p.talkId === id).length;
  const sp = speedOf(prog?.speed);
  const cap = prog?.dayCap || sp.bricks || 1;
  const fin = Math.min(tower?.today ?? prog?.finishedToday ?? 0, cap);
  const due = prog?.wordsDue || 0;
  const openFixes = fixes.reduce((n, g) => n + g.items.length, 0);
  const t = tower ? buildTower(tower.bricks, tower.activeDays, tower.todayDate, prog?.speed, tower.guardDays) : null;
  const floors = t?.stack.length || 0;
  const days = tower?.activeDays?.length ?? 0;
  const left = Math.max(0, cap - fin);
  // 작은 탑: 위쪽 7층 + 오늘 더 쌓을 수 있는 만큼 점선
  const mini = [...(t?.stack || []).slice(-7).map((b, i, arr) => ({ tone: dayTone(b.day), key: i, crack: i >= arr.length - (t?.cracks || 0) })), ...Array.from({ length: left }, (_, i) => ({ tone: 'coral', ghost: true, key: 'g' + i }))];
  const myRank = rank?.rows?.find((r) => r.me) || rank?.mine;
  const meets = prog ? dueMeets(prog.plays, undefined, next ? [next.id] : []).slice(0, 3) : [];
  // 사흘 동안 같은 사람 (concept 11-117): 이어지는 이야기는 "다시 만날 사람" 맨 위에
  const arcs = prog ? arcRows(prog.plays, localDay()) : [];
  const ready = (shop?.missions || []).filter((m) => !m.claimed && m.n >= m.target).length;
  // 지금 계절 대화 (concept 11-62): 다음 대화 · 다시 만날 사람과 겹치지 않게
  // 여행 전이면 여행 달의 계절 대화
  const tripMonth = trip && !trip.during && trip.date.slice(0, 7) !== localDay().slice(0, 7);
  const season = prog ? seasonPick(level, prog.plays, tripMonth ? trip.date : undefined, [next?.id, ...meets.map((m) => m.talk.id), ...arcs.map((a) => a.talk.id), ...must.map((m) => m.talk.id)].filter(Boolean)) : null;
  const areaName = trip?.area ? AREA_NAME[trip.area] + ' ' : '';

  return (
    <div className="page has-tabs pc-wide">
      <TopBar>
        <button className="icon-btn" onClick={showGuide} aria-label="게임 방법 보기"><Question /></button>
      </TopBar>
      {/* PC는 두 칸: 왼쪽 = 휴대폰과 같은 내용, 오른쪽 = 내 작품 판 (concept 11-86). 휴대폰에서는 틀이 없는 것과 같아요 */}
      <div className="pc-split">
      <div className="pc-main">
      <TowerAlert tower={tower} speed={prog?.speed} />
      <h1 className="learn-h1">홈</h1>

      {trip && (
        <div className="hm-trip">
          <div className="hm-trip-d">{trip.during ? '여행 중' : trip.days === 0 ? '오늘' : trip.days === 1 ? '내일' : `${trip.days}일`}</div>
          <div className="hm-trip-t">
            <b>{areaName}{trip.during ? `여행 ${1 - trip.days}일째` : trip.days <= 1 ? '여행 출발' : '여행까지'}</b>
            <div>
              {trip.days >= 2
                ? `${dayLabel(trip.date)} 출발 · ${mustDone === must.length ? '꼭 만날 곳 다 했어요' : `꼭 만날 곳 ${mustDone}/${must.length}`}`
                : <Link to="/phrases">써먹을 말 모아 보기</Link>}
            </div>
          </div>
          <button className="hm-trip-edit" onClick={() => setTripOpen(true)}>바꾸기</button>
        </div>
      )}
      <TripMemoAsk plays={prog?.plays} />
      <TripMemoDone />
      {/* 출발 전 한 판 (concept 11-104): 출발 3일 전부터 출발 날까지 */}
      {trip && !trip.during && trip.days <= 3 && <MixCard saved={st.settings.intro} last={st.lastDrill?.mix} onStart={() => { unlock(); nav('/mix?go=home'); }} />}

      {next && (
        <div className="card strong hm-next">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Face kind={FACE_OF[next.id]} size={56} />
            <div style={{ minWidth: 0 }}>
              <div className="small muted">{resuming ? '하던 대화' : mustNext ? '여행에서 꼭' : '다음 대화'} · Lv{next.level}{resuming ? '' : ` · ${MODE_NAME[talkModeFor(st.settings.talkMode, 0)]}`}</div>
              <div className="hm-place">{next.place}</div>
              <div className="small">{next.opener ? `내가 먼저 ${next.partner}에게 말을 걸어요` : `${next.partner}${josa(next.partner, '이', '가')} 말을 걸어요`}</div>
            </div>
          </div>
          <button className="ob-btn coral wide" style={{ minHeight: 60, marginTop: 14 }} onClick={() => start(next.id, 0)}>
            <span className="t">{resuming ? '이어서 하기' : '대화 시작'}</span>
          </button>
        </div>
      )}

      {trip && must.length > 0 && (
        <div className="card hm-must-card">
          <div className="hm-must-h"><h2>여행에서 꼭 만날 곳</h2><span className="small muted">{mustDone}/{must.length}</span></div>
          <div className="hm-must">
            {must.map((m) => {
              const p = latest.get(m.talk.id);
              const ac = artCells(m.talk, p ? parseBricks(p.bricks) : []);
              return (
                <button key={m.talk.id} className={'hm-must-c' + (m.done ? ' done' : '')} onClick={() => start(m.talk.id, m.done ? playsOf(m.talk.id) : 0)}>
                  <span className="hm-must-art"><ArtPic art={artFor(m.talk)} cells={ac.cells} height="100%" width="100%" label={`${m.talk.place} 그림`} /></span>
                  <span className="hm-must-n">{m.talk.place}</span>
                  <span className="hm-must-s">{m.done ? '했어요' : `Lv${m.talk.level} · 아직`}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {!trip && prog && (
        <button className="hm-trip-add" onClick={() => setTripOpen(true)}>여행 날짜를 넣으면 여행에 맞춰 골라 드려요<b>넣기</b></button>
      )}

      {season && (
        <div className={'card hm-season hm-season-' + season.key}>
          <div className="hm-season-h"><h2>{tripMonth ? `여행 달(${season.month}월) 계절 대화` : '지금 계절 대화'}</h2><span className="small muted">{season.month}월</span></div>
          <button className="hm-season-row" onClick={() => start(season.talk.id, 0)}>
            <Face kind={FACE_OF[season.talk.id]} size={36} />
            <span className="hm-season-t">
              <b>{season.talk.place}</b>
              <span className="small muted">Lv{season.talk.level} · {season.talk.partnerDesc || season.talk.partner}</span>
            </span>
            <span className="hm-season-go">해 보기</span>
          </button>
        </div>
      )}

      {(meets.length > 0 || arcs.length > 0) && (
        <div className="card mt-again">
          <div className="mt-again-h"><h2>다시 만날 사람</h2><span className="small muted">오늘 {meets.length + arcs.filter((a) => !a.wait).length}명</span></div>
          {arcs.map((a) => (a.wait ? (
            <div key={a.arc} className="mt-row ar-row ar-wait">
              <Face kind={FACE_OF[a.talk.id]} size={36} />
              <span className="mt-row-t">
                <b>{a.talk.partner}</b>
                <span className="small muted">{DAY_NAME[a.day]}은 내일 열려요</span>
              </span>
              <ArcDays n={a.day - 1} />
            </div>
          ) : (
            <button key={a.arc} className="mt-row ar-row" onClick={() => start(a.talk.id, 0)}>
              <Face kind={FACE_OF[a.talk.id]} size={36} />
              <span className="mt-row-t">
                <b>{a.talk.partner}</b><span className="sr-only">사흘 이야기</span>
                <span className="small muted">{a.talk.partnerDesc} · {DAY_NAME[a.day]} 열렸어요</span>
              </span>
              <ArcDays n={a.day - 1} />
            </button>
          )))}
          {meets.map((m) => {
            const mw = missedWord(m.talk, words);
            return (
              <button key={m.talk.id} className="mt-row" onClick={() => start(m.talk.id, m.meets + 1)}>
                <Face kind={FACE_OF[m.talk.id]} size={36} />
                <span className="mt-row-t">
                  <b>{m.talk.place}</b><span className="sr-only">다시 만나기</span>
                  <span className="small muted">{m.ago}일 만 · {talkModeFor(st.settings.talkMode, m.meets + 1) === 'reply' ? '이번엔 내가 대답해요' : MODE_NAME[talkModeFor(st.settings.talkMode, m.meets + 1)]}{mw.w ? ` · ${mw.missed ? '놓친 단어' : '단어'} ${mw.w.ko}` : ''}</span>
                </span>
                <Meets n={m.meets} />
              </button>
            );
          })}
        </div>
      )}

      <div className="hm-line">
        <Link to="/tower">오늘 탑 <b>{fin}/{cap}층</b></Link>
        <span aria-hidden="true">·</span>
        <Link to="/review">복습 단어 <b>{due}개</b></Link>
        {openFixes > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <Link to="/fix">고칠 곳 <b>{openFixes}곳</b></Link>
          </>
        )}
        {ready > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <Link to="/shop" className="hm-ready">미션 보상 <b>{ready}개</b> 받기</Link>
          </>
        )}
      </div>

      <Link to="/tower" className="card hm-tower">
        <Stack bricks={mini.length ? mini : [{ tone: 'mint', ghost: true }]} size={MINI} x0={22} baseY={Math.max(70, mini.length * MINI.h + 22)} height={Math.max(76, mini.length * MINI.h + 26)} width={86} plate={6} />
        <div style={{ minWidth: 0 }}>
          <div className="hm-tower-t">내 탑 {floors}층</div>
          <div className="small">{left > 0 ? `오늘 ${left}개 더 쌓을 수 있어요 (점선)` : `오늘 몫 ${cap}개를 다 쌓았어요`}</div>
          <div className="small muted" style={{ marginTop: 4 }}>
            {st.user ? (myRank ? `이번 주 순위 ${myRank.rank}등 · 공부한 날 ${days}일` : `공부한 날 ${days}일`) : `공부한 날 ${days}일 · 가입하면 순위에 참여해요`}
          </div>
        </div>
      </Link>

      <HelpBricks onOpen={setPop} />
      </div>
      {pc && <HomeBoard next={next} resume={resuming} plays={prog?.plays} floors={floors} days={days} />}
      </div>

      <Tabs />
      {overlays}
      {tripOpen && <TripSheet onClose={() => setTripOpen(false)} />}
      {pop === 'talk' && <Guide slides={TALK_SLIDES} label="사용 방법" doneLabel="알겠어요" skipLabel="닫기" onDone={() => setPop(null)} />}
      {pop === 'review' && <Guide slides={REVIEW_SLIDES} label="복습 방법" doneLabel="알겠어요" skipLabel="닫기" onDone={() => setPop(null)} />}
      {pop === 'tower' && <Guide slides={TOWER_SLIDES} label="내 탑과 순위" doneLabel="알겠어요" skipLabel="닫기" onDone={() => setPop(null)} />}
    </div>
  );
}

