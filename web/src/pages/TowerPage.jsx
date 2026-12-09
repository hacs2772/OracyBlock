// 내 탑: 대화 하나 = 브릭 1개 (하루 최대는 쌓는 속도만큼). 순위는 공부한 날 수
// 쉬는 날이 이어지면 꼭대기 브릭에 금이 가고, 오래 쉬면 떨어져요. 빨리 쌓을수록 빨리 흔들려요 (lib/speed.js)
// 대화나 복습을 하나만 해도 금은 모두 사라져요
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { speedOf, crackRule, SPEEDS, SPEED_KEYS, MAX_FALL } from '../lib/speed.js';
import { buildTower } from '../lib/tower.js';

export { buildTower };
import TowerAlert from '../components/TowerAlert.jsx';
import { WEEK_TONE, WEEK_NAME } from '../lib/progress.js';
import Brick from '../components/Brick.jsx';
import { TopBar, Sheet, Tabs, Question } from '../components/ui.jsx';
import { pickLooks, Backdrop } from '../components/Looks.jsx';
import IsoTower from '../components/IsoTower.jsx';
import { Guide } from '../components/Guides.jsx';
import { TOWER_SLIDES } from '../components/LandingSlides.jsx';
import ShareSheet from '../components/ShareCard.jsx';
import { nameFont } from '../lib/font.js';
import ArtShelf, { artWorks } from '../components/ArtShelf.jsx';
import { TripBoard } from '../components/TripMemo.jsx';
import EarMap from '../components/EarMap.jsx';
import WeekEar from '../components/WeekEar.jsx';
import { weekSummary } from '../lib/week.js';
import { localDay } from '../lib/day.js';

// 배경 꾸미기 위 높이 표시 글자색 (밤은 밝게, 노을·꽃잎은 어두운 화면에서도 진하게)
const BG_INK = { night: 'var(--star)', sunset: 'var(--on-bright)', petals: 'var(--on-bright)' };

export default function TowerPage() {
  const st = useStore();
  // 처음 들어오면 내 탑과 순위 팝업
  const [help, setHelp] = useState(() => !st.seenHelp?.tower);
  const closeHelp = () => {
    setHelp(false);
    store.set({ seenHelp: { ...(store.s.seenHelp || {}), tower: true } });
  };
  const [tower, setTower] = useState(null);
  const [prog, setProg] = useState(null);
  const [scope, setScope] = useState('week');
  const [rank, setRank] = useState(null);
  const [info, setInfo] = useState(false);
  const [sharing, setSharing] = useState(false); // false · 'tower' · 'week'
  useEffect(() => {
    quiet('/tower').then(setTower);
    quiet('/progress').then(setProg);
  }, [st.user?.id]);
  // 홈 "여행 기념판 보러 가기"로 오면 기념판까지 내려가요
  useEffect(() => {
    if (prog && window.location.hash === '#trip-board') document.getElementById('trip-board')?.scrollIntoView({ block: 'start' });
  }, [prog]);
  useEffect(() => {
    if (!st.user) return;
    setRank(null);
    quiet('/ranking?scope=' + scope).then(setRank);
  }, [scope, st.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const sp = speedOf(prog?.speed);
  const t = tower ? buildTower(tower.bricks, tower.activeDays, tower.todayDate, prog?.speed, tower.guardDays) : { stack: [], fallen: 0, rest: 0, cracks: 0, fallIn: null };
  const days = tower?.activeDays?.length ?? 0;
  const week = useMemo(() => (prog ? weekSummary(prog.plays, localDay()) : null), [prog]);

  return (
    <div className="page has-tabs">
      <TopBar>
        <button className="icon-btn" onClick={() => setHelp(true)} aria-label="내 탑과 순위 보기"><Question /></button>
      </TopBar>
      {help && <Guide slides={TOWER_SLIDES} label="내 탑과 순위" doneLabel="알겠어요" skipLabel="닫기" onDone={closeHelp} />}
      <div className="card strong" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Brick tone="coral" shine studs={3} pitch={11} h={15} depth={7} studH={3} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...nameFont(st.user?.nickname), fontSize: 21, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{st.user ? st.user.nickname : '둘러보는 중'}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 4 }}>
            <span className="chip dark">Lv{st.level}</span>
            <span className="chip">쌓는 속도 {sp.label}</span>
            <span className="chip">공부한 날 {days}일</span>
          </div>
        </div>
      </div>

      <WeekEar week={week} onShare={() => setSharing('week')} />

      <div className="title-row" style={{ marginTop: 4 }}>
        <h1>내 탑 {t.stack.length}층</h1>
        <button className="link-btn" onClick={() => setInfo(true)}>? 쌓이는 방법</button>
      </div>
      <p className="small muted">오늘 {tower?.today ?? 0}/{sp.bricks}개 · 하루 최대 {sp.bricks}개 ({sp.label})</p>
      <TowerAlert tower={tower} speed={prog?.speed} />
      {t.cracks > 0 && (
        <p className="note warn">{t.rest}일 쉬어서 브릭 {t.cracks}개에 금이 갔어요. {t.fallIn === 1 ? '오늘 밤' : t.fallIn === 2 ? '내일 밤' : `${t.fallIn - 1}일 뒤 밤`}까지 공부하지 않으면 떨어져요. 대화나 복습 하나만 하면 다시 단단해져요.</p>
      )}
      <div className="plate tw-plate" style={{ boxShadow: 'none' }}>
        <Backdrop id={pickLooks(tower?.looks || []).bg} />
        {t.stack.length ? <IsoTower stack={t.stack} cracks={t.cracks} looks={tower?.looks || []} className="tw-iso" style={{ color: BG_INK[pickLooks(tower?.looks || []).bg] }} /> : <p className="small" style={{ padding: '30px 0', textAlign: 'center' }}>대화를 하나 끝내면 첫 브릭이 쌓여요.</p>}
      </div>
      {t.stack.length > 0 && (
        <button className="ob-btn wide" onClick={() => setSharing('tower')}><span className="t">내 탑 자랑하기</span></button>
      )}
      {t.fallen > 0 && <p className="small muted">쉬는 동안 브릭 {t.fallen}개가 떨어졌어요. 한 번 쉴 때 떨어지는 건 최대 {MAX_FALL}개까지예요.</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px' }} className="small muted" aria-label="요일마다 브릭 색">
        {[1, 2, 3, 4, 5, 6, 0].map((d) => (
          <span key={d} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: WEEK_TONE[d], border: '1.5px solid var(--navy)' }} />
            {WEEK_NAME[d]}
          </span>
        ))}
      </div>

      {prog && <EarMap plays={prog.plays} />}
      {prog && <TripBoard plays={prog.plays} />}
      {prog && <ArtShelf plays={prog.plays} />}

      <h2 style={{ fontSize: 21, marginTop: 8 }}>순위</h2>
      <p className="small muted">얼마나 꾸준히 했는지로 매겨요. 대화나 복습을 하나라도 한 날이 1일이에요.</p>
      {!st.user ? (
        <div className="card">
          <p style={{ fontSize: 14, lineHeight: 1.5 }}>순위는 가입하면 볼 수 있어요. 지금까지 쌓은 탑은 가입하면 그대로 옮겨 드려요.</p>
          <Link to="/login" className="ob-btn coral wide"><span className="t">로그인 · 회원가입</span></Link>
        </div>
      ) : (
        <>
          <div className="segs" role="group" aria-label="순위 기간">
            <button className={'seg' + (scope === 'week' ? ' on' : '')} aria-pressed={scope === 'week'} onClick={() => setScope('week')}>이번 주</button>
            <button className={'seg' + (scope === 'all' ? ' on' : '')} aria-pressed={scope === 'all'} onClick={() => setScope('all')}>전체</button>
          </div>
          {scope === 'week' && <p className="small muted">이번 주는 월요일마다 새로 시작해요 (최대 7일).</p>}
          <div className="card" style={{ padding: '4px 14px' }}>
            {(rank?.rows || []).length === 0 && <p className="small" style={{ padding: '10px 0' }}>아직 순위가 없어요. 첫 번째가 되어 보세요!</p>}
            {(rank?.rows || []).map((r, i) => (
              <div key={i} className="set-row" style={{ minHeight: 44, fontWeight: r.me ? 700 : 400, background: r.me ? 'var(--yellow-bg)' : undefined }}>
                <span style={{ width: 28, fontFamily: 'var(--display)', fontSize: 18 }}>{r.rank}</span>
                <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.nickname}{r.me ? ' (나)' : ''}</span>
                <span>{r.days}일</span>
              </div>
            ))}
          </div>
          {rank?.mine && !rank.rows.some((r) => r.me) && <p className="small">내 순위: {rank.mine.rank}위 · {rank.mine.days}일</p>}
        </>
      )}

      <Tabs />
      {sharing && (
        <ShareSheet
          onClose={() => setSharing(false)}
          stack={t.stack}
          looks={tower?.looks || []}
          days={days}
          talks={prog?.finishedTotal ?? (prog?.plays || []).length}
          works={artWorks(prog?.plays)}
          week={week}
          start={sharing}
          third={rank?.mine || rank?.rows?.find((r) => r.me) ? `${scope === 'week' ? '이번 주' : '전체'} ${(rank.rows.find((r) => r.me) || rank.mine).rank}등` : `Lv${st.level}`}
        />
      )}
      {info && (
        <Sheet title="탑은 이렇게 쌓여요" onClose={() => setInfo(false)} labelId="tw-info">
          <p style={{ fontSize: 14, lineHeight: 1.6, marginTop: 8 }}>대화 하나를 끝낼 때마다 브릭이 1개 쌓여요. 하루에 쌓을 수 있는 수는 쌓는 속도에 따라 달라요. 더 많이 하면 레벨이 높은 대화부터 쌓여요.</p>
          <p style={{ fontSize: 14, lineHeight: 1.6, marginTop: 8 }}>브릭 5개마다 지붕이 한 겹 얹혀요. 지붕 다섯 겹을 넘으면 꼭대기에 금색 장식이 올라가요. 탑 옆에는 집 · 나무 · 구름 · 비행기 · 달 · 별 높이가 있어서 다음 목표까지 몇 층 남았는지 보여요.</p>
          <p style={{ fontSize: 14, lineHeight: 1.6, marginTop: 8 }}>빨리 쌓은 탑은 빨리 흔들려요. 쉬는 날이 이어지면 꼭대기 브릭에 금이 가고, 그대로 두면 떨어져요. 대화나 복습을 하나만 해도 금은 모두 사라져요.</p>
          <div className="card" style={{ padding: '4px 12px', marginTop: 8 }}>
            {SPEED_KEYS.map((k) => (
              <div key={k} className="set-row" style={{ minHeight: 44, fontSize: 13 }}>
                <b style={{ minWidth: 58 }}>{SPEEDS[k].label}</b>
                <span style={{ flex: 1 }}>하루 {SPEEDS[k].bricks}개 · {crackRule(SPEEDS[k])}</span>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, marginTop: 8 }}>순위는 브릭 수가 아니라 공부한 날 수로 매겨요. 쌓는 속도가 달라도 공평하게요.</p>
          <Link to="/me" className="ob-btn wide"><span className="t">쌓는 속도 바꾸기</span></Link>
          <button className="ob-btn coral wide" onClick={() => setInfo(false)}><span className="t">알겠어요</span></button>
        </Sheet>
      )}
    </div>
  );
}
