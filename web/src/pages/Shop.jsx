// 상점·미션 (시안 B, concept 11-21): 위에 모은 브릭, [미션] [상점] 바꿔 보기
// 미션을 다 하면 [받기] → 브릭. 브릭으로 방어권 · 쉬어가기권 · 꾸미기를 사요
// 시안 14 B (concept 11-125): 줄을 누르면 하러 가요(빨간 "하러 가기" 글씨 없음) · 받을 것만 노란 줄 · 도전은 가까운 둘만
import { useOpen } from '../lib/useOpen.js';
import { openMissions } from '../lib/openup.js';
import OpenHint from '../components/OpenHint.jsx';
import { josa } from './Talk.jsx';
import { useEffect, useRef, useState } from 'react';
import { quiet, api } from '../lib/api.js';
import { TopBar, Tabs, Sheet, toast, Question } from '../components/ui.jsx';
import { store, useStore } from '../lib/store.js';
import { Guide } from '../components/Guides.jsx';
import { SHOP_SLIDES } from '../components/LandingSlides.jsx';
import Brick from '../components/Brick.jsx';
import { BrickCoin, ItemArt } from '../components/Looks.jsx';
import { useNavigate } from 'react-router-dom';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { nextTalk, dueMeets, meetPlan } from '../lib/progress.js';
import { localDay } from '../lib/day.js';
import { resumeIds } from '../lib/resume.js';

const N = '#24324A';
const TONE = { talk: '#FF7967', review: '#FFC857', straight: '#29B6A5', newplace: '#A792E0', fix: '#F49AC1', meet: '#7FC46A', week5: '#6BB8E8', reply: 'var(--sky)', hear: 'var(--mint)', review10: 'var(--yellow)', weektalk: 'var(--coral)', weekplace: 'var(--art-violet)', 'c-talk': 'var(--coral)', 'c-place': 'var(--art-violet)', 'c-day': 'var(--sky)', 'c-meet': 'var(--art-leaf)', 'c-fix': 'var(--sakura)', 'c-word': 'var(--yellow)', drill: 'var(--sky)', numbers: 'var(--yellow)', nobounce: 'var(--mint)', weekdrill: 'var(--sky)', 'c-drill': 'var(--sky)', 'c-art': 'var(--art-violet)', 'c-ear': 'var(--mint)' };
// 미션을 누르면 바로 그 일을 하러 가요 (concept 11-84)
const GO = { talk: 'talk', hear: 'hear', straight: 'talk', week5: 'talk', weektalk: 'talk', 'c-talk': 'talk', 'c-day': 'talk', reply: 'reply', review: 'review', review10: 'review', 'c-word': 'review', newplace: 'place', weekplace: 'place', 'c-place': 'place', fix: 'fix', 'c-fix': 'fix', meet: 'meet', 'c-meet': 'meet', drill: 'drill', weekdrill: 'drill', 'c-drill': 'drill', numbers: 'numbers', nobounce: 'talk', 'c-art': 'talk', 'c-ear': 'talk' };
const GO_LABEL = { talk: '대화하러 가기', hear: '알아듣기로 대화하기', reply: '대답하기로 대화하기', review: '복습하러 가기', place: '장소 고르러 가기', fix: '고치러 가기', meet: '만나러 가기' };
const WEEK_NAME = ['일', '월', '화', '수', '목', '금', '토'];
/** 도전 미션은 처음에 이만큼만 보여요 */
const CH_PEEK = 2;

/** 진행 표시: 막대 대신 작은 브릭이 채워져요 (5칸이 넘으면 5칸에 나눠서) */
function Fill({ n, of, tone }) {
  const len = Math.min(of, 5);
  const on = of <= 5 ? n : Math.floor((n / of) * 5);
  return (
    <span className="sp-fill" aria-hidden="true">
      {Array.from({ length: len }, (_, i) => <i key={i} style={i < on ? { background: tone } : null} />)}
    </span>
  );
}

/** 상점 칸: 쓰는 물건 · 꼭대기 · 받침판 · 배경 · 내 얼굴 · 작품 액자 (꾸미기는 자리마다 하나만, concept 11-38 · 11-129) */
const SECTIONS = [
  [null, '쓰는 물건', '탑을 지켜 줘요'],
  ['top', '꼭대기 장식', '하나만 달 수 있어요'],
  ['base', '받침판', '하나만 깔 수 있어요'],
  ['bg', '배경', '하나만 깔 수 있어요'],
  ['face', '내 얼굴 꾸미기', '대화할 때 내 얼굴에 하나만'],
  ['frame', '작품 액자', '작품 모음 · 자랑하기 그림 테두리'],
];
/** 꾸미기 자리마다 버튼 말 · 알림 말 */
const PUT = { top: ['달기', '내 탑에 달았어요'], base: ['깔기', '내 탑에 깔았어요'], bg: ['깔기', '내 탑에 깔았어요'], face: ['쓰기', '대화할 때 내 얼굴에 써요'], frame: ['끼우기', '작품에 액자를 끼웠어요'] };

function MissionRow({ m, onClaim, busy, onGo }) {
  const done = m.n >= m.target;
  const tone = TONE[m.id] || '#FFC857';
  const go = !done && !m.claimed && GO[m.id];
  const unit = m.kind === 'week' && m.id === 'week5' ? '일' : m.unit || '';
  const body = (
    <>
      <span className="sp-ic" style={{ background: done || m.claimed ? '#29B6A5' : tone }}>
        {done || m.claimed ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={N} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        ) : (
          <Brick tone="white" studs={2} pitch={9} h={8} depth={4} studH={3} />
        )}
      </span>
      <span className="sp-txt">
        <b>{m.title}</b>
        <span className="small sp-meta">
          <span><Fill n={m.n} of={m.target} tone={tone} /> {m.n}/{m.target}{unit}</span>
          {m.steps > 1 && <span className="muted">{m.step}/{m.steps}단계</span>}
        </span>
      </span>
    </>
  );
  if (go) {
    return (
      <button className="sp-row sp-go" onClick={() => onGo(go)} aria-label={`${m.title}, ${m.n}/${m.target}${unit}, 보상 브릭 ${m.reward}개, ${GO_LABEL[go]}`}>
        {body}
        <span className="sp-reward" aria-label={`보상 브릭 ${m.reward}개`}><BrickCoin size={14} /> +{m.reward}</span>
        <span className="sp-chev" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg></span>
      </button>
    );
  }
  return (
    <div className={'sp-row' + (done && !m.claimed ? ' ready' : '')}>
      {body}
      {m.claimed ? (
        <span className="small muted sp-got">{m.kind === 'challenge' ? '다 했어요' : '받았어요'}</span>
      ) : done ? (
        <button className="ob-btn sm coral sp-get" disabled={busy} onClick={() => onClaim(m)}><span className="t"><BrickCoin size={14} /> +{m.reward} 받기</span></button>
      ) : (
        <span className="sp-reward" aria-label={`보상 브릭 ${m.reward}개`}><BrickCoin size={14} /> +{m.reward}</span>
      )}
    </div>
  );
}

export default function Shop() {
  const st = useStore();
  const [d, setD] = useState(null);
  const [seg, setSeg] = useState('mission');
  const [chAll, setChAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [buying, setBuying] = useState(null); // 살 물건 확인
  const [resting, setResting] = useState(false); // 쉬어가기권 날짜 고르기
  const [help, setHelp] = useState(false); // 상점·미션 안내는 물음표 버튼으로 (concept 11-33 · 11-152)
  const closeHelp = () => setHelp(false);

  const [prog, setProg] = useState(null);
  const load = () => quiet('/shop').then((x) => {
    if (!x) return;
    setD(x);
    store.set({ looks: (x.items || []).filter((it) => it.look && it.equipped).map((it) => it.id) }); // 대화 화면 내 얼굴 · 작품 액자에 써요
  });
  useEffect(() => {
    load();
    quiet('/progress').then((p) => p && setProg(p));
  }, [st.user?.id]);
  const nav = useNavigate();
  const { start, overlays } = useStartTalk(prog);
  /** 미션 바로 가기 (concept 11-84) */
  const goDo = (kind) => {
    if (kind === 'review') return nav('/review');
    if (kind === 'place') return nav('/learn');
    if (kind === 'fix') return nav('/fix');
    if (kind === 'drill') return nav('/review'); // 복습 탭 맨 위 "오늘은 이거"
    if (kind === 'numbers') return nav('/numbers');
    if (!prog) return toast('잠깐만요, 기록을 불러오고 있어요');
    if (kind === 'meet') {
      const due = dueMeets(prog.plays);
      if (due.length) return start(due[0].talk.id, due[0].meets + 1);
      // 날짜가 된 사람이 없으면, 예전에 만난 사람 중 가장 오래된 사람
      const today = localDay();
      const old = [...meetPlan(prog.plays).entries()].filter(([, m]) => m.last < today).sort((a, b) => (a[1].last < b[1].last ? -1 : 1))[0];
      if (old) return start(old[0], old[1].meets + 1);
      return toast('아직 만난 사람이 없어요. 대화를 끝내면 다음 날부터 다시 만날 수 있어요');
    }
    const next = nextTalk(store.s.level, prog.plays, resumeIds());
    if (!next) return nav('/learn');
    return start(next.id, 0, kind === 'reply' || kind === 'hear' ? kind : undefined);
  };

  const inFlight = useRef(false); // 두 번 눌러도 한 번만 (사기·받기가 두 번 가지 않게)
  const run = async (path, body, msg) => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setBusy(true);
    try {
      const x = await api('/shop/' + path, { method: 'POST', body });
      setD(x);
      if (msg) toast(msg);
      return true;
    } catch (e) {
      toast(e.message);
      return false;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const opened = useOpen(prog); // 처음 며칠은 조금씩 (concept 11-152)
  const missions = openMissions(d?.missions || [], opened.stage);
  const daily = missions.filter((m) => m.kind === 'day');
  const weekly = missions.filter((m) => m.kind === 'week');
  const challenges = missions.filter((m) => m.kind === 'challenge');
  const items = d?.items || [];
  const readyN = missions.filter((m) => !m.claimed && m.n >= m.target).length;
  // 도전: 받을 것 → 다 가까운 것 순서로 둘만, 나머지는 모두 보기 (다 끝낸 도전은 맨 뒤)
  const near = (m) => (m.claimed ? -1 : m.n >= m.target ? 2 : m.n / m.target);
  const chSorted = [...challenges].sort((a, b) => near(b) - near(a));
  const chShown = chAll ? chSorted : chSorted.slice(0, CH_PEEK);
  const restDays = (d?.guardDays || []).filter((g) => g.kind === 'rest' && g.day >= (d?.today || ''));
  const shieldDays = (d?.guardDays || []).filter((g) => g.kind === 'shield');
  const nextDays = Array.from({ length: 8 }, (_, i) => {
    const t = new Date(Date.now() + i * 864e5);
    return { day: t.toLocaleDateString('sv-SE'), label: i === 0 ? '오늘' : i === 1 ? '내일' : `${t.getMonth() + 1}/${t.getDate()} (${WEEK_NAME[t.getDay()]})` };
  });

  return (
    <div className="page has-tabs">
      <TopBar>
        <button className="icon-btn" onClick={() => setHelp(true)} aria-label="상점·미션 안내 보기"><Question /></button>
      </TopBar>
      {help && <Guide slides={SHOP_SLIDES} label="상점·미션" doneLabel="알겠어요" skipLabel="닫기" onDone={closeHelp} />}
      <h1 className="learn-h1">상점·미션</h1>

      <div className="card strong sp-wallet">
        <BrickCoin size={28} />
        <span className="sp-wl">모은 브릭</span>
        <b className="sp-num">{d ? d.bricks : '-'}</b>
      </div>

      {opened.stage > 0 && <div className="segs" role="group" aria-label="보기">
        <button className={'seg' + (seg === 'mission' ? ' on' : '')} aria-pressed={seg === 'mission'} onClick={() => setSeg('mission')}>
          미션{readyN > 0 && <span className="sp-dot" aria-label={`받을 보상 ${readyN}개`}>{readyN}</span>}
        </button>
        <button className={'seg' + (seg === 'shop' ? ' on' : '')} aria-pressed={seg === 'shop'} onClick={() => setSeg('shop')}>상점</button>
      </div>}

      {seg === 'mission' ? (
        <>
          <div className="sp-h"><h2>오늘</h2><span className="small muted">자정에 바뀌어요</span></div>
          <div className="card sp-list">{daily.map((m) => <MissionRow key={m.id} m={m} busy={busy} onGo={goDo} onClaim={(x) => run('claim', { id: x.id }, `브릭 ${x.reward}개를 받았어요`)} />)}</div>
          {weekly.length > 0 && <><div className="sp-h"><h2>이번 주</h2><span className="small muted">월요일마다 새로</span></div>
          <div className="card sp-list">{weekly.map((m) => <MissionRow key={m.id} m={m} busy={busy} onGo={goDo} onClaim={(x) => run('claim', { id: x.id }, `브릭 ${x.reward}개를 받았어요`)} />)}</div>
          </>}
          {challenges.length > 0 && (
            <>
              <div className="sp-h"><h2>도전 {challenges.length}개</h2><span className="small muted">다 하면 다음 단계</span></div>
              <div className="card sp-list">{chShown.map((m) => <MissionRow key={m.id} m={m} busy={busy} onGo={goDo} onClaim={(x) => run('claim', { id: x.id }, `브릭 ${x.reward}개를 받았어요`)} />)}
                {challenges.length > CH_PEEK && <button className="sp-more" onClick={() => setChAll(!chAll)} aria-expanded={chAll}>{chAll ? '접기' : `도전 ${challenges.length - CH_PEEK}개 더 보기`}</button>}
              </div>
            </>
          )}
          {opened.stage < 2 && <OpenHint name={opened.stage ? '이번 주 미션 · 도전' : '상점'} what={opened.stage ? '더 많이 모을 수 있어요' : '모은 브릭으로 탑을 꾸며요'} stage={opened.stage + 1} count={opened.count} />}
          {!st.user && opened.stage > 0 && <p className="small muted">가입하지 않아도 모을 수 있어요. 가입하면 모은 브릭과 물건이 계정으로 옮겨져요.</p>}
        </>
      ) : (
        <>
          <div className="sp-h"><h2>상점</h2><span className="small muted">모은 꾸미기 {items.filter((x) => x.look && x.qty > 0).length}/{items.filter((x) => x.look).length}</span></div>
          {SECTIONS.map(([slot, title, hint]) => {
            const list = items.filter((it) => (it.slot || null) === slot);
            if (!list.length) return null;
            return (
              <section key={slot || 'use'} className="sp-sec">
                <div className="sp-h sm"><h3>{title}</h3><span className="small muted">{hint}</span></div>
                <div className="sp-grid">
                  {list.map((it) => (
                    <div key={it.id} className="card sp-item">
                      <div className="sp-art"><ItemArt id={it.id} /></div>
                      <b>{it.name}</b>
                      <span className="small muted">{it.desc}</span>
                      {!it.look && it.qty > 0 && <span className="chip done" style={{ alignSelf: 'flex-start' }}>가지고 있어요 {it.qty}개</span>}
                      {it.id === 'rest' && it.qty > 0 && <button className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => setResting(true)}>쉬는 날 고르기</button>}
                      {it.id === 'rest' && restDays.length > 0 && <span className="small">쉬는 날: {restDays.map((g) => g.day.slice(5).replace('-', '/')).join(', ')}</span>}
                      {it.id === 'shield' && shieldDays.length > 0 && <span className="small">지켜 준 날 {shieldDays.length}일</span>}
                      {it.look && it.qty > 0 ? (
                        <button className={'ob-btn sm sp-buy' + (it.equipped ? ' on' : '')} disabled={busy} onClick={() => run('equip', { id: it.id, on: !it.equipped }, it.equipped ? '뺐어요' : (PUT[it.slot] || PUT.base)[1])}>
                          <span className="t">{it.equipped ? '쓰는 중' : (PUT[it.slot] || PUT.base)[0]}</span>
                        </button>
                      ) : (
                        <button className="ob-btn sm sp-buy" disabled={busy || (d && d.bricks < it.price)} onClick={() => setBuying(it)} aria-label={`${it.name}, 브릭 ${it.price}개로 사기`}>
                          <span className="t"><BrickCoin size={14} /> {it.price}</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
          <p className="small muted">베타 동안 가격은 바뀔 수 있어요.</p>
        </>
      )}

      {buying && (
        <Sheet title={buying.name} onClose={() => setBuying(null)} labelId="buy-title">
          <div className="sp-art" style={{ marginTop: 6 }}><ItemArt id={buying.id} /></div>
          <p style={{ fontSize: 14, lineHeight: 1.6, marginTop: 8 }}>{buying.desc}</p>
          <p className="small muted">브릭 {buying.price}개를 써요. 남는 브릭 {Math.max(0, (d?.bricks || 0) - buying.price)}개</p>
          <button className="ob-btn coral wide" style={{ marginTop: 12 }} disabled={busy} onClick={async () => { if (await run('buy', { id: buying.id }, `${buying.name}${josa(buying.name, '을', '를')} 샀어요`)) setBuying(null); }}>
            <span className="t">브릭 {buying.price}개로 사기</span>
          </button>
        </Sheet>
      )}
      {resting && (
        <Sheet title="쉬는 날 고르기" onClose={() => setResting(false)} labelId="rest-title">
          <p className="small muted" style={{ marginTop: 4 }}>고른 날은 공부하지 않아도 탑에 금이 가지 않아요. 쉬어가기권 1장을 써요.</p>
          <div className="sp-days">
            {nextDays.map((x) => {
              const taken = (d?.guardDays || []).some((g) => g.day === x.day);
              return (
                <button key={x.day} className="ob-btn sm" disabled={busy || taken} onClick={async () => { if (await run('rest', { day: x.day }, `${x.label}: 쉬어 가는 날로 정했어요`)) setResting(false); }}>
                  <span className="t">{taken ? `${x.label} 쉼` : x.label}</span>
                </button>
              );
            })}
          </div>
        </Sheet>
      )}
      {overlays}
      <Tabs />
    </div>
  );
}
