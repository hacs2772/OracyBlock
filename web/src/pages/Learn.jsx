// 학습: 대화 고르기(레벨 + 장소 판). 오늘 할 일은 홈으로 옮겼어요 (concept 11-16)
// 시안 39 C (concept 11-150): 장소로 = 동네 한 장. 건물 여섯이 끝낸 만큼 지어지고, 누르면 안으로 (?in=food). ?in=all 은 모든 장소를 그림 판으로
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { talksAtLevel, talkById, READY_LEVELS, ALL_LEVELS, LEVEL_DESC, LEVEL_SCALE } from '../content/build.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { countCorrect, tooHard, latestByTalk, parseBricks, freshFixes, nextTalk } from '../lib/progress.js';
import { arcLocked } from '../lib/arcs.js';
import { localDay } from '../lib/day.js';
import Brick from '../components/Brick.jsx';
import { TopBar, Question, Sheet, Tabs, Chevron, Back } from '../components/ui.jsx';
import ArtPic, { artFor, artByKey } from '../components/Art.jsx';
import { artCells } from '../content/art.js';
import { loadResume, resumeIds } from '../lib/resume.js';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { Guide } from '../components/Guides.jsx';
import { TALK_SLIDES } from '../components/LandingSlides.jsx';
import { markStep } from '../lib/steps.js';
import { usePC } from '../lib/pc.js';
import { SpotBoard } from '../components/PcBoard.jsx';
import { boardOf } from '../lib/place.js';
import { townOf, townCells, townOrder } from '../lib/town.js';
import { rideOf, rideLine, RIDE_NAME, STATIONS } from '../lib/ride.js';
import { TOPICS, talkTopic } from '../lib/topics.js';
import { useOpen } from '../lib/useOpen.js';
import { firstTalks } from '../lib/openup.js';
import OpenHint from '../components/OpenHint.jsx';
import { dayOf, dayTitle, dayLine, DAY_SLOTS } from '../lib/daytrip.js';
import { lastCheck, daysSinceCheck, LC_AGAIN_DAYS } from '../lib/levelcheck.js';

/** 대화에 붙는 작은 표시 */
const TAGS = [['trouble', '곤란할 때'], ['arrive', '도착 날'], ['hobby', '좋아하는 것'], ['phone', '전화'], ['kid', '아이'], ['invite', '같이 가요'], ['favor', '부탁'], ['meet', '또 만남'],
  ['rule', '살짝 알려 줌'], ['startle', '깜짝 놀랐을 때'], ['sorry', '미안할 때'], ['mixup', '말이 엇갈렸을 때'], ['cheer', '기쁘거나 속상할 때'], ['olds', '옛날 얘기 들을 때'], ['krs', '한국말 가르쳐 줄 때'], ['secs', '비밀 얘기 들을 때'], ['lost', '말이 안 떠오를 때'], ['picks', '골라 달라고 할 때'], ['joke', '농담할 때'], ['reco', '추천해 줄 때'], ['how', '차례 알려 줄 때'], ['guess', '맞혀 볼래요'], ['photo', '사진 보여 줄 때'], ['asks', '내가 물어봐요']];
const tagsOf = (t) => [...(t.day === 1 ? ['사흘 이야기'] : []), ...TAGS.filter(([k]) => t[k]).map(([, name]) => name)];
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
  const day = dayOf(st.dayTrip);
  const legsDone = rideOf(st.ride).done.length;
  const opened = useOpen(prog); // 처음 며칠은 조금씩 (concept 11-152)
  const byTopic = opened.stage > 1 && st.settings.learnBy === 'topic'; // 장소로 / 얘깃거리로 (concept 11-149)

  useEffect(() => {
    quiet('/progress').then((p) => p && setProg(p));
    quiet('/fixes').then((f) => f && setFixes(freshFixes(f)));
  }, [st.user?.id]);

  const plays = prog?.plays || [];
  const today = localDay();
  const talks = talksAtLevel(level).filter((t) => !arcLocked(t.id, plays, today) && !t.ride); // 사흘 이야기 뒷날은 열린 다음에 (concept 11-117)
  const latest = latestByTalk(plays.filter((p) => p.level === level));
  const correct = countCorrect(plays, level);
  const hard = tooHard(plays, level);
  const maxReady = Math.max(...READY_LEVELS);
  const resumable = new Set(resumeIds());
  const next = nextTalk(level, plays, [...resumable]);
  // 동네 (concept 11-150): 주소에 어느 건물 안인지 적어서, 휴대폰 뒤로 가기로 동네에 돌아와요
  const [sp] = useSearchParams();
  const doneIds = talks.filter((t) => latest.has(t.id)).map((t) => t.id);
  const town = townOf(talks, doneIds);
  const inKey = sp.get('in') || '';
  const inside = byTopic ? null : town.find((b) => b.key === inKey) || null;
  const allView = !byTopic && inKey === 'all';
  const nextNew = next && !latest.has(next.id) ? next.id : null;
  const flagAt = next && (nextNew || resumable.has(next.id)) ? boardOf(next.id) : null;
  const toTown = () => (window.history.state?.idx > 0 && inKey ? nav(-1) : nav('/learn', { replace: true }));
  const { start: startTalk, overlays } = useStartTalk(prog);
  // 사용 방법은 물음표 버튼으로 (concept 11-152). 다 보면 대화 시작 전 게임 방법은 건너뛰어요
  const [help, setHelp] = useState(false);
  const closeHelp = () => {
    setHelp(false);
    store.set({ seenGame: true });
    markStep('guide');
  };
  const fixCount = new Map();
  for (const g of fixes) fixCount.set(g.talkId, (fixCount.get(g.talkId) || 0) + g.items.length);
  const doneCount = doneIds.length;
  const rec = hard && level > 1 ? level - 1 : correct >= 3 && level < maxReady ? level + 1 : null;

  const progressText = `올바른 탑 ${Math.min(correct, 3)}/3`;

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
    // "아직"은 쓰지 않아요: 안 한 곳은 흐린 그림만 (시안 14 A)
    const status = resumable.has(t.id) ? '하던 대화' : p ? (p.crooked ? '완성' : '올바른 탑') : now ? '다음 차례' : '';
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
        {opened.stage > 0
          ? <span className="small muted">완성 {doneCount}/{talks.length}곳</span>
          : <button className="link-btn small" onClick={() => setLvOpen(true)}>Lv{level} 바꾸기</button>}
      </div>

      {/* 하루 여행 (시안 33 A, concept 11-144) */}
      {opened.stage > 1 && <div className="lr-doors">
      <button className="dt-door" onClick={() => nav('/day')}>
        <span className="dt-mini" aria-hidden="true">{DAY_SLOTS.map(([k], n) => <i key={k} className={k + (day?.done.includes(n) ? ' on' : '')} />)}</span>
        <span className="dt-door-t"><b>{day ? dayTitle(day.area) : '하루 여행'}</b><small>{day ? dayLine(day) : '아침부터 밤까지'}</small></span>
      </button>
      {/* 신칸센 긴 대화 (시안 38 C, concept 11-149) */}
      <button className="dt-door rd-door" onClick={() => nav('/ride')}>
        <span className="dt-mini" aria-hidden="true">{STATIONS.map((x, n) => <i key={x} className={legsDone && n <= legsDone ? 'on' : ''} />)}</span>
        <span className="dt-door-t"><b>{RIDE_NAME}</b><small>{rideLine(st.ride)}</small></span>
      </button>
      </div>}

      {opened.stage > 0 && <div className="card strong lv-card">
        <b className="lv-now">Lv{level}</b>
        <span className="lv-prog small">{progressText}</span>
        <button className="ob-btn sm lv-btn" onClick={() => setLvOpen(true)}><span style={{ fontSize: 13, fontWeight: 700 }}>Lv 변경</span></button>
      </div>}
      {rec && (
        <button className="note" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setLvOpen(true)}>
          {rec < level ? '최근 튕겨 나간 브릭이 많아요. 한 단계 내려가 볼까요?' : `Lv${rec} 해 볼래요?`} <u>레벨 고르기</u>
        </button>
      )}

      {opened.stage > 1 && <div className="segs lr-by" role="group" aria-label="대화 찾는 방법">
        {[['place', '장소로'], ['topic', '얘깃거리로']].map(([k, name]) => (
          <button key={k} className={'seg' + (byTopic === (k === 'topic') ? ' on' : '')} aria-pressed={byTopic === (k === 'topic')} onClick={() => store.setSettings({ learnBy: k })}>{name}</button>
        ))}
      </div>}
      {byTopic ? (
        <div className="lr-topics">
          <h2>무슨 얘기 해 볼까요?</h2>
          {TOPICS.map((t) => (
            <button key={t.key} onClick={() => nav('/topic/' + t.key)}><b>{t.name}</b><small>{t.about}</small></button>
          ))}
        </div>
      ) : inside ? (
        <InTown b={inside} level={level} onBack={toTown}>
          {townOrder(talks.filter((t) => boardOf(t.id) === inside.key), doneIds, [...resumable], nextNew).map((t) => {
            const { p, saved, ac, now, status, color } = spotInfo(t);
            const tag = tagsOf(t)[0];
            const picked = shown && t.id === shown.id;
            const st2 = saved ? '하던 대화' : now ? '다음 차례' : status; // 만들던 탑이 있으면 그것부터
            return (
              <button key={t.id} className={'tn-row' + (picked ? ' picked' : '')} onClick={() => tapSpot(t.id)} aria-pressed={pc ? picked : undefined}>
                <span className="tn-pic"><ArtPic art={artFor(t)} cells={ac.cells} next={now || saved ? ac.next : -1} height="100%" width="100%" label={`${t.place} 그림`} /></span>
                <span className="tn-row-t"><b>{t.place}</b><small>{t.partner}{tag ? ` · ${tag}` : ''}</small></span>
                {fixCount.get(t.id) > 0 && !saved ? <i className="fix">고칠 곳 {fixCount.get(t.id)}</i> : st2 && <i style={{ color: p && !saved ? color : 'var(--coral-ink)' }}>{st2}</i>}
              </button>
            );
          })}
        </InTown>
      ) : allView ? (<>
      <div className="tn-allh"><button className="icon-btn" onClick={toTown} aria-label="동네로 돌아가기"><Back /></button><h2>모든 장소</h2></div>
      <div className="plate">
        <div className="spots">
          {talks.map((t) => {
            const { p, saved, ac, now, status, color } = spotInfo(t);
            const picked = shown && t.id === shown.id;
            return (
              <button key={t.id} className={'spot' + (now ? ' now' : '') + (picked ? ' picked' : '') + (!p && !saved && !now ? ' fresh' : '')} onClick={() => tapSpot(t.id)} aria-pressed={pc ? picked : undefined}>
                <span className="spot-art"><ArtPic art={artFor(t)} cells={ac.cells} next={now || saved ? ac.next : -1} height="100%" width="100%" label={`${t.place} 그림`} /></span>
                <span className="spot-name">{t.place}</span>
                {status && <span className="spot-st" style={{ color, fontWeight: 700 }}>{status}</span>}
                {tagsOf(t).map((x) => <span key={x} className="lr-arc">{x}</span>)}
                {fixCount.get(t.id) > 0 && <span className="chip" style={{ fontSize: 11, padding: '0 6px', background: 'var(--pink-bg)', borderColor: 'var(--coral)' }}>고칠 곳 {fixCount.get(t.id)}</span>}
              </button>
            );
          })}
        </div>
      </div>
      </>) : !opened.stage ? (<>
      <p className="op-lead">어디든 먼저 가도 돼요</p>
      <div className="card tn-list">
        {firstTalks(talks, doneIds, next?.id, (t) => !tagsOf(t).length).map((t) => {
          const { saved, ac, now } = spotInfo(t);
          const picked = shown && t.id === shown.id;
          const topic = talkTopic(t.id);
          return (
            <button key={t.id} className={'tn-row' + (picked ? ' picked' : '')} onClick={() => tapSpot(t.id)} aria-pressed={pc ? picked : undefined}>
              <span className="tn-pic"><ArtPic art={artFor(t)} cells={ac.cells} next={now || saved ? ac.next : -1} height="100%" width="100%" label={`${t.place} 그림`} /></span>
              <span className="tn-row-t"><b>{t.place}</b><small>{t.partner}{topic ? ` · ${topic.name}` : ''}</small></span>
              {saved && <i style={{ color: 'var(--coral-ink)' }}>하던 대화</i>}
            </button>
          );
        })}
      </div>
      <OpenHint name="동네" what="건물 여섯이 열려요" count={opened.count} />
      </>) : (<>
      <Town town={town} flagAt={flagAt} onOpen={(k) => nav('/learn?in=' + k)} />
      <button className="link-btn tn-all" onClick={() => nav('/learn?in=all')}>모든 장소 한 번에 보기</button>
      </>)}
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
          <button className="lv-row lv-find" onClick={() => nav('/levelcheck')}>
            <span style={{ flex: 1, minWidth: 0 }}>
              <b>2분 듣고 찾기</b>
              <span className="small muted" style={{ display: 'block' }}>{lvFindNote(st.levelChecks)}</span>
            </span>
          </button>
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

/** 레벨 고르기 창 "2분 듣고 찾기" 아래 한 줄 (concept 11-137) */
function lvFindNote(checks) {
  const last = lastCheck(checks);
  if (!last) return '열 줄 듣고 뜻 고르기. 내 귀에 맞는 레벨을 알려 줘요';
  const days = daysSinceCheck(checks, localDay());
  const [, m, d] = last.day.split('-').map(Number);
  return `지난번 ${m}월 ${d}일 Lv${last.rec}` + (days >= LC_AGAIN_DAYS ? ' · 한 달이 지났어요. 다시 재 볼까요?' : ' · 다시 재 보기');
}

/** 동네 한 장: 돌길 위에 건물 여섯. 끝낸 만큼 지어져요 (concept 11-150) */
function Town({ town, flagAt, onOpen }) {
  return (
    <div className="tn-map">
      {town.map((b) => {
        const art = artByKey(b.art);
        return (
          <button key={b.key} className={'tn-lot tn-' + b.key} onClick={() => onOpen(b.key)} aria-label={`${b.name}, ${b.total}곳 중 ${b.done}곳 끝냄${flagAt === b.key ? ', 다음 대화가 여기 있어요' : ''}`}>
            <span className="tn-im"><ArtPic art={art} cells={townCells(art.pieces.length, b.done, b.total)} height="100%" width="100%" label={`${b.name} 건물`} /></span>
            <b>{b.name}</b>
            <small>{b.done === b.total ? `완성 ${b.total}곳` : `${b.done}/${b.total}`}</small>
            {flagAt === b.key && <em>다음</em>}
          </button>
        );
      })}
    </div>
  );
}

/** 건물 안: 지어진 모습 + 그 묶음의 장소 목록 */
function InTown({ b, level, onBack, children }) {
  const art = artByKey(b.art);
  // 휴대폰은 목록이 바로 보이게 건물 머리줄을 위로
  useEffect(() => { if (window.innerWidth < 1024) document.querySelector('.tn-in')?.scrollIntoView({ block: 'start' }); }, [b.key]);
  return (
    <div className="tn-in">
      <div className="tn-head">
        <button className="icon-btn" onClick={onBack} aria-label="동네로 돌아가기"><Back /></button>
        <span className="tn-hpic"><ArtPic art={art} cells={townCells(art.pieces.length, b.done, b.total)} height="100%" width="100%" label={`${b.name} 건물`} /></span>
        <span className="tn-ht"><b>{b.name}</b><small>{b.done === b.total ? `Lv${level} ${b.total}곳을 다 지었어요` : b.done ? `${b.done}곳 끝냈어요 · ${b.total - b.done}곳 더 하면 완성돼요` : `아직 빈 땅이에요 · ${b.total}곳이 있어요`}</small></span>
      </div>
      <div className="card tn-list">{children}</div>
    </div>
  );
}
