// 홈 (시안 13 A, concept 11-16 · 11-124): 한 화면에 셋만
// 노란 상태 한 줄 → 다음 대화(장소 그림 + 큰 버튼 하나) → "오늘 더" 3줄 (사흘 이야기 · 다시 만날 사람 · 고칠 곳 · 계절 대화)
// 여행 날짜는 내 정보, 도움말은 위 ? 버튼, 탑은 내 탑 탭으로 옮겼어요
import { InstallCard } from '../components/InstallSheet.jsx';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { syncBadge } from '../lib/badge.js';
import { freshFixes, nextTalk, dueMeets, talkModeFor, MODE_NAME, latestByTalk, parseBricks } from '../lib/progress.js';
import { talkWords, talkById } from '../content/build.js';
import { speedOf } from '../lib/speed.js';
import { loadResume, resumeIds } from '../lib/resume.js';
import { upNext } from '../lib/upNext.js';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { TopBar, Question, Tabs, Sheet } from '../components/ui.jsx';
import Face, { FACE_OF } from '../components/Face.jsx';
import Brick from '../components/Brick.jsx';
import { towerWarn } from '../components/TowerAlert.jsx';
import { buildTower } from '../lib/tower.js';
import { josa } from './Talk.jsx';
import { seasonPick } from '../lib/season.js';
import { localDay } from '../lib/day.js';
import { usePC } from '../lib/pc.js';
import { HomeBoard } from '../components/PcBoard.jsx';
import { tripState, tripMust, AREA_NAME, areaShort, dayLabel, areaSlot } from '../lib/trip.js';
import { warmPlaces, warmOpen, warmArrive } from '../lib/warm.js';
import { offerCheck } from '../lib/levelcheck.js';
import { TripMemoAsk, TripMemoDone } from '../components/TripMemo.jsx';
import TripSheet from '../components/TripSheet.jsx';
import OfflineSheet, { usePackState } from '../components/OfflineSheet.jsx';
import { MIX_KINDS, mixKinds } from '../lib/mix.js';
import { unlock } from '../lib/speech.js';
import ArtPic, { artFor } from '../components/Art.jsx';
import { artCells } from '../content/art.js';
import { RIDE, RIDE_NAME, rideStarted, nextLeg, rideLine } from '../lib/ride.js';
import { arcRows, meetRows, DAY_NAME } from '../lib/arcs.js';
import { nextVoice, voiceSecs, voicePlace } from '../lib/voicemail.js';
import { PalLine, usePal } from '../components/Pal.jsx';
import { courseOf, courseDone, planCourse, courseDrill, courseWords, stepPath, nextLabel } from '../lib/today10.js';
import { useOpen } from '../lib/useOpen.js';
import { openNews } from '../lib/openup.js';
import CourseLine from '../components/CourseLine.jsx';
import { agoText, daysBetween, thenMaybe, thenPick, timesText } from '../lib/then.js';
import { isNight, morningAsk } from '../lib/night.js';
import MorningAsk from '../components/MorningAsk.jsx';
import { BACK_DAYS, comebackOf, spreadWords } from '../lib/comeback.js';
import { recapName, recapNow, recapReady } from '../lib/recap.js';

/** "오늘 더"에 처음 보이는 줄 수 (나머지는 "모두 보기") */
const MORE_PEEK = 3;
/** 처음 온 날(대화 0~2개)에도 보이는 줄: 내가 시작한 이야기를 이어 가는 것만 (concept 11-152) */
const FIRST_ROWS = ['ar-row', 'hm-ride', 'mt2-row'];

/** 이 대화에서 놓친 단어 (복습 기록에서 가장 많이 놓친 것). 없으면 첫 핵심 단어 */
function missedWord(talk, words) {
  const keys = new Map(talkWords(talk).map((w) => [w.key, w]));
  const hit = (words || []).filter((w) => keys.has(w.key) && w.missed > 0).sort((a, b) => b.missed - a.missed)[0];
  return hit ? { w: keys.get(hit.key), missed: true } : { w: talkWords(talk)[0], missed: false };
}

/** 오늘 더 한 줄: 얼굴(또는 작은 브릭) · 이름 · 한 줄 설명 · 오른쪽 작은 버튼 */
function MoreRow({ cls = '', face, icon, title, sub, go, onClick, hidden }) {
  const body = (
    <>
      {face ? <Face kind={face} size={36} /> : <span className="hm-row-ic" aria-hidden="true">{icon}</span>}
      <span className="mt-row-t">
        <b>{title}</b>
        {hidden && <span className="sr-only">{hidden}</span>}
        <span className="small muted">{sub}</span>
      </span>
      {go && <span className="hm-go">{go}</span>}
    </>
  );
  return onClick ? <button className={'mt-row ' + cls} onClick={onClick}>{body}</button> : <div className={'mt-row ' + cls}>{body}</div>;
}

export default function Home() {
  const st = useStore();
  const nav = useNavigate();
  const pc = usePC();
  const [prog, setProg] = useState(null);
  const [thenRows, setThenRows] = useState([]);
  const [fixes, setFixes] = useState([]);
  const [tower, setTower] = useState(undefined); // 아직 못 받음 undefined · 받지 못했음 null
  const [shop, setShop] = useState(null);
  const [words, setWords] = useState(null);
  // 어젯밤에 들은 말 하나 (concept 11-161): 고른 뒤에도 이 화면을 나갈 때까지는 남아요
  const [morning, setMorning] = useState(() => { const q = morningAsk(st.night, localDay(), new Date().getHours()); return q && { q, night: st.night }; });
  const [tripOpen, setTripOpen] = useState(false);
  const [offOpen, setOffOpen] = useState(false);
  const [mustOpen, setMustOpen] = useState(false);
  const [allMore, setAllMore] = useState(false);
  const level = st.level;
  const opened = useOpen(prog); // 처음 며칠은 조금씩 (concept 11-152)
  const news = prog ? openNews(opened.stage, opened.why, st.settings.openSeen) : 0;

  useEffect(() => {
    quiet('/progress').then((p) => {
      if (!p) return;
      setProg(p);
      if (thenMaybe(p.plays, localDay())) quiet('/then').then((r) => setThenRows(r || [])); // 그때와 지금 (concept 11-157)
    });
    quiet('/fixes').then((f) => f && setFixes(freshFixes(f)));
    quiet('/tower').then((x) => { setTower(x); if (x?.looks) store.set({ looks: x.looks }); });
    quiet('/shop').then(setShop);
    quiet('/words').then((w) => { setWords(w || []); });
  }, [st.user?.id]);

  useEffect(() => { if (words && prog) syncBadge(words, prog); }, [words, prog]);

  const { start, showGuide, overlays } = useStartTalk(prog);
  // 여행 날짜가 있으면 (concept 11-87): 여행에서 꼭 만날 곳 6곳 중 아직 안 한 곳이 다음 대화 (하던 대화가 먼저)
  const trip = tripState(st.trip);
  const [pal] = usePal(); // 여행 짝 (concept 11-131)
  const pack = usePackState(!!trip && trip.days <= 3); // 비행기 모드 준비 (concept 11-132)
  const must = trip && prog ? tripMust(trip, level, prog.plays) : [];
  const mustDone = must.filter((m) => m.done).length;
  const next = prog ? upNext(level, prog.plays, st.trip) : nextTalk(level, undefined, resumeIds()); // 기록을 받기 전엔 꼭 만날 곳을 고르지 않아요 (깜박임)
  const mustNext = !!next && !loadResume(next.id) && must.some((m) => !m.done && m.talk.id === next.id);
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
  const meets = prog ? dueMeets(prog.plays, undefined, next ? [next.id] : []) : [];
  // 사흘 동안 같은 사람 (concept 11-117): 이어지는 이야기는 "오늘 더" 맨 위에
  const arcs = prog ? arcRows(prog.plays, localDay()) : [];
  const seconds = prog ? meetRows(prog.plays, localDay()) : []; // 또 만났네요 (concept 11-145)
  const ready = (shop?.missions || []).filter((m) => !m.claimed && m.n >= m.target).length;
  // 지금 계절 대화 (concept 11-62): 다음 대화 · 다시 만날 사람과 겹치지 않게. 여행 전이면 여행 달의 계절 대화
  const tripMonth = trip && !trip.during && trip.date.slice(0, 7) !== localDay().slice(0, 7);
  const season = prog ? seasonPick(level, prog.plays, tripMonth ? trip.date : undefined, [next?.id, ...meets.slice(0, MORE_PEEK).map((m) => m.talk.id), ...arcs.map((a) => a.talk.id), ...must.map((m) => m.talk.id)].filter(Boolean)) : null;
  const areaName = trip?.area ? AREA_NAME[trip.area] + ' ' : '';
  const warn = towerWarn(tower, prog?.speed);
  // 오랜만에 왔을 때 (concept 11-158): 일주일 넘게 쉬었으면 알아듣던 말로 귀부터
  const away = prog && comebackOf({ plays: prog.plays, activeDays: tower?.activeDays, lastDrill: st.lastDrill, comeback: st.comeback, today: localDay() });
  const comeback = tower ? away : null;
  const waitAway = !!away && tower === undefined; // 탑을 받는 잠깐은 비워 둬요 (다음 대화가 떴다가 바뀌지 않게)
  const spread = prog ? spreadWords(due, prog.speed, prog.answersToday || 0) : null;
  // 오늘 10분 (concept 11-140): 대화 → 놓친 단어 → 연습 하나. 끝내면 홈은 평소처럼, 중간에 나가면 이어서
  const today = localDay();
  const course = courseOf(st.today10, today);
  const showCourse = !!next && !!prog && words !== null && !courseDone(st.today10, today) && (opened.stage > 0 || !!course);
  const coursePlan = () => planCourse({ day: today, talk: next.id, words: courseWords(words, today).length, drill: courseDrill(st.lastDrill, { today, trip }), floor0: tower ? floors : null, last: st.lastDrill || {} });
  const courseNow = showCourse ? course || coursePlan() : null;
  const goCourse = () => {
    unlock();
    if (!course || course.step === 'talk') {
      store.set({ today10: { ...(course || coursePlan()), talk: next.id } });
      start(next.id, 0);
    } else nav(stepPath(course));
  };

  // 상태 한 줄: 왼쪽 굵은 글씨 = 여행까지 n일 또는 오늘 탑, 오른쪽 = 지금 가장 중요한 것 하나
  // 도시가 여럿이면 여행 중엔 "4일째 · 오늘은 교토" (concept 11-141, 320 폭에 한 줄로)
  const tripHead = trip && (trip.during ? (trip.legs && 1 - trip.days <= trip.legs.reduce((a, l) => a + l.days, 0) ? `${1 - trip.days}일째 · 오늘은 ${areaShort(trip.area)}` : `${areaName}여행 ${1 - trip.days}일째`) : trip.days === 0 ? '오늘 출발' : trip.days === 1 ? '내일 출발' : `여행까지 ${trip.days}일`);
  let stat;
  if (warn && (warn.kind === 'crack' || warn.kind === 'fall')) stat = { to: '/review', text: warn.text, tone: warn.kind === 'fall' ? 'red' : '' };
  else if (trip && must.length) stat = { open: true, text: mustDone === must.length ? '꼭 만날 곳 다 했어요' : `꼭 만날 곳 ${mustDone}/${must.length}` };
  else if (warn) stat = { to: '/tower', text: warn.text };
  else if (ready > 0) stat = { to: '/shop', text: `미션 보상 ${ready}개 받기`, tone: 'gift' };
  else if (due > 0 && !(spread && !spread.today)) stat = { to: '/review', text: `복습할 단어 ${spread ? spread.today : due}개` };
  else stat = { to: '/tower', text: left > 0 ? `오늘 ${left}층 더 쌓을 수 있어요` : '오늘 몫을 다 쌓았어요' };
  const statBody = (
    <>
      <i aria-hidden="true" />
      <b>{tripHead || `오늘 탑 ${fin}/${cap}층`}</b>
      <span>{stat.text}</span>
    </>
  );

  // 오늘 더: 출발 전 한 판 → 사흘 이야기 → 다시 만날 사람 → 고칠 곳 → 계절 대화 → 내일 열리는 사흘 이야기
  const rows = [];
  // 자기 전 5분 (concept 11-161): 밤 9시부터 새벽까지만 맨 위 한 줄
  if (prog?.plays?.length && isNight(new Date().getHours())) {
    rows.push(<MoreRow key="night" cls="hm-night" icon={<Brick tone="sky" studs={2} pitch={9} h={12} depth={5} studH={3} />} title={`자기 전 ${st.settings.nightMin}분`}
      sub="불 끄고 누워서 듣기만" go="듣기" onClick={() => { unlock(); nav('/night?go=1'); }} />);
  }
  // 비행기 모드 준비 (concept 11-132): 출발 3일 전부터 여행 중까지, 아직 안 받았거나 새 판이 나왔을 때만
  if (pack === 'none' || pack === 'old') {
    rows.push(<MoreRow key="offline" cls="hm-off" icon={<Brick tone="mint" studs={2} pitch={9} h={12} depth={5} studH={3} />} title="비행기 모드 준비"
      sub={pack === 'old' ? '새 대화가 생겼어요 · 한 번 더 받아 두기' : '인터넷 없이도 되게 받아 두기'} go="받기" onClick={() => setOffOpen(true)} />);
  }
  if (trip && !trip.during && trip.days <= 3) {
    const lm = st.lastDrill?.mix;
    rows.push(<MoreRow key="mix" cls="hm-mix" icon={<Brick tone="coral" studs={2} pitch={9} h={12} depth={5} studH={3} />} title="출발 전 한 판"
      sub={`${mixKinds(st.settings.intro).map((k) => MIX_KINDS[k].name).slice(0, 3).join(' · ')} 섞어서 10문제${lm ? ` · 지난번 ${lm.ok}/${lm.total}` : ''}`}
      go="시작" onClick={() => { unlock(); nav('/mix?go=home'); }} />);
  }
  // 밀린 단어 (concept 11-158): 오랜만에 온 뒤 며칠 동안, 오늘 할 만큼만
  if (spread?.today && st.comeback?.day && daysBetween(st.comeback.day, today) < BACK_DAYS) {
    rows.push(<MoreRow key="late" cls="hm-late" icon={<Brick tone="yellow" studs={2} pitch={9} h={12} depth={5} studH={3} />} title={`밀린 단어 ${spread.total}개`}
      sub={`오늘은 ${spread.today}개만 하면 돼요`} go="복습" onClick={() => nav('/review')} />);
  }
  // 한 해 · 지난달 돌아보기 (concept 11-156): 때가 되면 한 줄. 한 번 본 다음에는 맨 뒤로
  const recapId = prog ? recapNow(today) : null;
  const recapRow = recapId && recapReady((tower?.bricks || prog.plays).map((b) => b.day), recapId) ? (
    <MoreRow key="recap" cls="hm-recap" icon={<Brick tone="coral" studs={2} pitch={9} h={12} depth={5} studH={3} />} title={`${recapName(recapId, today)} 돌아보기`}
      sub={recapId.length === 4 ? '달마다 쌓은 층과 만난 사람' : '쌓은 층 · 만난 사람 · 자주 들은 말'} go="보기" onClick={() => { unlock(); nav('/recap?of=' + recapId); }} />
  ) : null;
  const recapOld = st.settings.recapSeen === recapId;
  if (recapRow && !recapOld) rows.push(recapRow);
  // 2분 듣고 내 레벨 찾기 (concept 11-137): 첫 대화를 끝낸 사람에게 (대화 5개까지), 한 번 재면 사라져요
  const played = new Set((prog?.plays || []).map((p) => p.talkId)).size;
  if (played <= 5 && offerCheck({ checks: st.levelChecks, finished: played, dismissed: st.levelCheckOffer === false })) {
    rows.push(<MoreRow key="lvc" cls="hm-lvc" icon={<Brick tone="sky" studs={2} pitch={9} h={12} depth={5} studH={3} />} title="내 레벨 찾기"
      sub={`2분 듣고 내 귀에 맞는 레벨 알아보기 · 지금 Lv${level}`} go="재 보기" onClick={() => { unlock(); nav('/levelcheck?from=home'); }} />);
  }
  arcs.filter((a) => !a.wait).forEach((a) => rows.push(
    <MoreRow key={a.arc} cls="ar-row" face={FACE_OF[a.talk.id]} title={a.talk.partner} hidden="사흘 이야기" sub={`${a.talk.partnerDesc} · ${DAY_NAME[a.day]} 열렸어요`} go="만나기" onClick={() => start(a.talk.id, 0)} />,
  ));
  // 신칸센 긴 대화 (concept 11-149): 타다가 역에서 쉬는 중이면 그 역부터
  const leg = rideStarted(st.ride) ? RIDE[nextLeg(st.ride) - 1] : null;
  if (leg) {
    rows.push(<MoreRow key="ride" cls="hm-ride" face={FACE_OF[leg.id]} title={RIDE_NAME} sub={`${rideLine(st.ride)} · ${leg.partner}`} go="타기" onClick={() => start(leg.id, 0)} />);
  }
  seconds.forEach((m) => rows.push(
    <MoreRow key={m.talk.id} cls="mt2-row" face={FACE_OF[m.talk.id]} title={m.talk.partner} hidden="두 번째 만남" sub={`${m.talk.place.split(',')[0]} · 나를 알아봐요`} go="만나기" onClick={() => start(m.talk.id, 0)} />,
  ));
  // 만난 사람이 보낸 음성 메시지 (concept 11-148): 이틀에 하나, 안 들어도 사라지지 않아요
  const voice = prog ? nextVoice(prog.plays, st.voices, today) : null;
  if (voice) {
    rows.push(<MoreRow key="voice" cls="hm-voice" face={FACE_OF[voice.talk]} title={`${talkById(voice.talk).partner}의 음성 메시지`}
      sub={`${voiceSecs(voice)}초 · ${voicePlace(voice)}`} go="듣기" onClick={() => { unlock(); nav('/voice'); }} />);
  }
  // 그때와 지금 (concept 11-157): 한 달 넘게 전에 많이 튕긴 사람. 일주일에 한 사람만
  const back = prog ? thenPick(thenRows, st.thenNow, today, prog.plays) : null;
  if (back) {
    rows.push(<MoreRow key="then" cls="hm-then" face={FACE_OF[back.id]} title={talkById(back.id).partner} hidden="그때와 지금"
      sub={`${agoText(back.day, today)} ${timesText(back.n)} 튕겼어요`} go="다시" onClick={() => { unlock(); nav('/then/' + back.id); }} />);
  }
  meets.filter((m) => m.talk.id !== back?.id).forEach((m) => {
    const mw = missedWord(m.talk, words);
    const mode = talkModeFor(st.settings.talkMode, m.meets + 1);
    rows.push(<MoreRow key={m.talk.id} face={FACE_OF[m.talk.id]} title={m.talk.place} hidden="다시 만나기"
      sub={`${m.ago}일 만에 다시 · ${mw.w ? `${mw.missed ? '놓친 단어' : '단어'} ${mw.w.ko}` : mode === 'reply' ? '이번엔 내가 대답해요' : MODE_NAME[mode]}`}
      go="만나기" onClick={() => start(m.talk.id, m.meets + 1)} />);
  });
  if (openFixes > 0) {
    rows.push(<MoreRow key="fix" cls="hm-fix" icon={<Brick tone="yellow" studs={2} pitch={9} h={12} depth={5} studH={3} crack />} title={`고칠 곳 ${openFixes}곳`} sub="튕긴 대답을 다시 끼워요" go="고치기" onClick={() => nav('/fix')} />);
  }
  if (season) {
    rows.push(<MoreRow key="season" face={FACE_OF[season.talk.id]} title={season.talk.place}
      sub={`${tripMonth ? '여행 달' : `${season.month}월`} 계절 대화 · ${season.talk.partnerDesc || season.talk.partner}`} go="해 보기" onClick={() => start(season.talk.id, 0)} />);
  }
  arcs.filter((a) => a.wait).forEach((a) => rows.push(
    <MoreRow key={a.arc} cls="ar-row ar-wait" face={FACE_OF[a.talk.id]} title={a.talk.partner} sub={`${DAY_NAME[a.day]}은 내일 열려요`} />,
  ));
  if (recapRow && recapOld) rows.push(recapRow);
  if (!opened.stage) rows.splice(0, rows.length, ...rows.filter((r) => FIRST_ROWS.includes(r.props.cls)));
  const shown = allMore ? rows : rows.slice(0, MORE_PEEK);

  return (
    <div className="page has-tabs pc-wide">
      <TopBar>
        <button className="icon-btn" onClick={showGuide} aria-label="게임 방법 보기"><Question /></button>
      </TopBar>
      {/* PC는 두 칸: 왼쪽 = 휴대폰과 같은 내용, 오른쪽 = 내 작품 판 (concept 11-86). 휴대폰에서는 틀이 없는 것과 같아요 */}
      <div className="pc-split">
      <div className="pc-main hm-main">
      <h1 className="sr-only">홈</h1>

      {news > 0 && (
        <button className="hm-stat op-news" onClick={() => { store.setSettings({ openSeen: news }); nav('/review'); }}>
          <i aria-hidden="true" /><b>{news === 1 ? '연습이 하나 열렸어요' : '연습장이 다 열렸어요'}</b><span>누르면 바로 가요</span>
        </button>
      )}
      {prog && tower && (opened.stage > 0 && !news || trip || warn) && (stat.open
        ? <button className={'hm-stat trip'} onClick={() => setMustOpen(true)}>{statBody}</button>
        : <Link className={'hm-stat ' + (stat.tone || '')} to={stat.to}>{statBody}</Link>)}
      <PalLine pal={pal} />
      {/* 로그인이 풀린 휴대폰: 쌓던 탑은 계정에 있어요 (concept 11-147) */}
      {!st.user && st.wasMember && prog && !prog.plays?.length && (
        <Link className="hm-stat hm-back" to="/login?tab=login"><i aria-hidden="true" /><b>쌓던 탑이 있어요</b><span>로그인하면 그대로 이어져요</span></Link>
      )}

      <TripMemoAsk plays={prog?.plays} />
      <TripMemoDone />

      {comeback && next && (
        <div className="card strong bk-card">
          <div className="bk-faces" aria-hidden="true">{[...new Set(comeback.lines.map((l) => FACE_OF[l.id]))].slice(0, 5).map((f) => <Face key={f} kind={f} size={46} />)}</div>
          <h2>{comeback.gap}일 만이에요</h2>
          <p>예전에 잘 알아듣던 말 {comeback.lines.length === 5 ? '다섯' : comeback.lines.length === 4 ? '네' : '세'} 개로 귀부터 풀어요.</p>
          <button className="ob-btn coral" onClick={() => { unlock(); nav('/back'); }}><span className="t">귀 풀기 1분</span></button>
          <button className="link-btn" onClick={() => { store.set({ comeback: { day: today, skip: true } }); start(next.id, 0); }}>바로 대화하기</button>
        </div>
      )}
      {morning && <MorningAsk q={morning.q} night={morning.night} onSkip={() => setMorning(null)} />}

      {next && !comeback && !waitAway && (() => {
        const ac = artCells(next, resuming ? resuming.bricks : [], resuming?.stats?.tags || null);
        return (
          <div className="card strong hm-next">
            <span className="hm-art"><ArtPic art={artFor(next)} cells={ac.cells} next={ac.next} height="100%" width="100%" label={`${next.place} 그림`} /></span>
            <div className="hm-who">
              <Face kind={FACE_OF[next.id]} size={48} />
              <div style={{ minWidth: 0 }}>
                <div className="hm-place">{next.place}</div>
                <div className="small muted hm-sub">
                  {resuming ? '하던 대화 · ' : mustNext ? '여행에서 꼭 · ' : ''}
                  {next.opener ? `내가 먼저 ${next.partner}에게` : `${next.partner}${josa(next.partner, '이', '가')} 말을 걸어요`}
                  {resuming ? '' : ` · ${MODE_NAME[talkModeFor(st.settings.talkMode, 0)]}`}
                </div>
              </div>
            </div>
            {courseNow ? (
              <>
                <CourseLine c={courseNow} cls="hm-course" />
                <button className="ob-btn coral wide hm-go-big hm-t10" onClick={goCourse}>
                  <span className="t">{!course ? '오늘 10분 시작' : course.step === 'talk' ? '오늘 10분 이어서' : `이어서 · ${nextLabel(course)}`}</span>
                </button>
                {(!course || course.step !== 'talk') && <button className="link-btn hm-t10-only" onClick={() => start(next.id, 0)}>{resuming ? '하던 대화만 하기' : '대화만 하기'}</button>}
              </>
            ) : (
              <button className="ob-btn coral wide hm-go-big" onClick={() => start(next.id, 0)}>
                <span className="t">{resuming ? '이어서 하기' : '대화 시작'}</span>
              </button>
            )}
          </div>
        );
      })()}

      <InstallCard plays={prog?.plays?.length} />

      {(rows.length > 0 || warmOpen(trip)) && (
        <div className="card hm-more mt-again">
          <div className="mt-again-h">
            <h2>오늘 더</h2>
            {rows.length > MORE_PEEK
              ? <button className="link-btn small" onClick={() => setAllMore(!allMore)} aria-expanded={allMore}>{allMore ? '접기' : `모두 보기 ${rows.length}`}</button>
              : rows.length > 0 && <span className="small muted">{rows.length}개</span>}
          </div>
          {warmArrive(trip) && (
            // 일본에 내리자마자 (concept 11-140): 출발 날 · 다음 날 맨 위 한 줄
            <MoreRow key="arrive" cls="hm-arrive" face="office2" title="도착하면 듣는 말"
              sub="입국 심사 · 짐 · 세관 · 교통카드 말 6개, 1분" go="듣기" onClick={() => { unlock(); nav('/warm?p=airport&go=home'); }} />
          )}
          {warmOpen(trip) && (
            // 방금 들은 말 찾기 (concept 11-146): 여행 중에만 홈에
            <MoreRow key="heard" cls="hm-heard" icon={<Brick tone="yellow" studs={2} pitch={9} h={12} depth={5} studH={3} />} title="방금 뭐라고 했지?"
              sub="들린 대로 적으면 찾아요" go="찾기" onClick={() => nav('/heard')} />
          )}
          {warmOpen(trip) && (
            // 들어가기 전 1분 (concept 11-136): 여행 중에만 맨 위에 장소 고르기 한 줄
            <div className="hm-warm">
              <div className="hm-warm-h"><b>지금 어디 들어가요?</b><span className="small muted">들어가기 전 1분, 그곳 말 6개</span></div>
              <div className="hm-warm-chips">
                {warmPlaces().map(([k, name]) => (
                  <button key={k} className="pill hm-warm-chip" onClick={() => { unlock(); nav(`/warm?p=${k}&go=home`); }}>{name}</button>
                ))}
              </div>
            </div>
          )}
          {shown}
          {(opened.stage > 0 && meets.length > 0 || seconds.length > 0) && <Link className="hm-met" to="/people">만난 사람 모두 보기</Link>}
        </div>
      )}
      </div>
      {pc && <HomeBoard next={next} resume={resuming} plays={prog?.plays} floors={floors} days={days} />}
      </div>

      <Tabs />
      {overlays}
      {mustOpen && trip && (
        <Sheet title={`${trip.area && !trip.legs ? areaSlot(trip.area, trip.month).name + ' ' : ''}여행에서 꼭 만날 곳`} onClose={() => setMustOpen(false)} labelId="hm-must-t">
          <p className="small muted" style={{ margin: '4px 0 0' }}>
            {dayLabel(trip.date)} 출발{trip.legs ? ` · ${trip.legs.map((l) => `${AREA_NAME[l.area]} ${l.days}일`).join(' → ')}` : ''} · {mustDone}/{must.length} 했어요 · {trip.days <= 1 ? <Link to="/phrases">써먹을 말 모아 보기</Link> : '다음 대화가 이 중에서 나와요'}
          </p>
          <div className="hm-must">
            {must.map((m) => {
              const p = latest.get(m.talk.id);
              const ac = artCells(m.talk, p ? parseBricks(p.bricks) : []);
              return (
                <button key={m.talk.id} className={'hm-must-c' + (m.done ? ' done' : '')} onClick={() => { setMustOpen(false); start(m.talk.id, m.done ? playsOf(m.talk.id) : 0); }}>
                  <span className="hm-must-art"><ArtPic art={artFor(m.talk)} cells={ac.cells} height="100%" width="100%" label={`${m.talk.place} 그림`} /></span>
                  <span className="hm-must-n">{m.talk.place}</span>
                  <span className="hm-must-s">{trip.legs && m.area ? AREA_NAME[m.area] + ' · ' : ''}{m.done ? '했어요' : `Lv${m.talk.level} · 아직`}</span>
                </button>
              );
            })}
          </div>
          <button className="ob-btn wide" onClick={() => { setMustOpen(false); setTripOpen(true); }}><span className="t">여행 날짜 바꾸기</span></button>
        </Sheet>
      )}
      {tripOpen && <TripSheet onClose={() => setTripOpen(false)} />}
      {offOpen && <OfflineSheet onClose={() => setOffOpen(false)} />}
    </div>
  );
}
