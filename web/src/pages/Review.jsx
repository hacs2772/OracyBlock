// 복습 탭 (시안 13 B, concept 11-124 · 11-148): 오늘 복습 · 오늘은 이거 · 연습장 여섯 칸 · 내 단어 한 줄
// 칸을 누르면 [섞어서 한 판]과 그 칸만 한 줄 목록 (?shelf=). 복습 탑 · 닮은 단어는 내 단어 창 안에
import { useOpen } from '../lib/useOpen.js';
import { openNews } from '../lib/openup.js';
import OpenHint from '../components/OpenHint.jsx';
import { useEffect, useState } from 'react';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { syncBadge } from '../lib/badge.js';
import { speedOf } from '../lib/speed.js';
import { byMissed, spreadRows, spreadWords } from '../lib/comeback.js';
import { dayTone } from '../lib/progress.js';
import { dailyCognate, talkPhrases, phraseByKey } from '../content/build.js';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePhraseStars } from '../components/Phrases.jsx';
import { finishedTalks } from './Phrases.jsx';
import { listenQueue, listenMinutes } from '../lib/listen.js';
import { DIALECT_NAME, DIALECT_WORDS, dialectList } from '../content/dialect.js';
import { tripState, dialectAreas } from '../lib/trip.js';
import { SHELVES, todayPick, shelfWeak, shelfMixKey } from '../lib/shelf.js';
import { courseOf, courseWords, afterWords, stepPath } from '../lib/today10.js';
import { CourseNext } from '../components/CourseLine.jsx';
import { PLACE_NAME } from '../lib/place.js';
import { speak, unlock, stopSpeaking } from '../lib/speech.js';
import Brick, { brickBox } from '../components/Brick.jsx';
import { useWordSheet } from '../components/WordSheet.jsx';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import WordQuiz, { WORD_BRICK } from '../components/WordQuiz.jsx';
import { TopBar, Tabs, Play, Back, Sheet, Question, AskBtn, Chevron } from '../components/ui.jsx';
import { Guide } from '../components/Guides.jsx';
import { REVIEW_SLIDES } from '../components/LandingSlides.jsx';

function WordTower({ bricks, total }) {
  const show = bricks.slice(-10);
  const box = brickBox(WORD_BRICK);
  const height = Math.max(110, show.length * WORD_BRICK.h + box.lift + 20);
  return (
    <div className="plate" style={{ boxShadow: 'none' }}>
      {show.length === 0 ? (
        <p className="small" style={{ padding: '24px 0', textAlign: 'center' }}>단어를 맞히면 그 단어가 적힌 브릭이 여기에 쌓여요.</p>
      ) : (
        <div style={{ position: 'relative', height }} role="img" aria-label={`복습 탑, 맞힌 단어 ${total}개`}>
          <div style={{ position: 'absolute', left: '50%', bottom: 4, width: 150, height: 10, marginLeft: -75, borderRadius: 3, background: 'var(--plate-base)', border: '2px solid var(--navy)' }} />
          {show.map((b, i) => (
            <div key={i} style={{ position: 'absolute', left: `calc(50% - ${box.w / 2}px)`, top: height - 14 - i * WORD_BRICK.h - box.lift }}>
              <Brick tone={dayTone(b.day)} label={b.ko} {...WORD_BRICK} />
            </div>
          ))}
        </div>
      )}
      {total > show.length && <p className="small muted" style={{ textAlign: 'center', marginTop: 6 }}>위쪽 10개만 보여요 · 모두 {total}개</p>}
    </div>
  );
}

// 동네 말 카드 (오사카 말 concept 11-94 · 하카타 말 · 홋카이도 말 11-139)
const DIALECT_WHERE = { kansai: '오사카 · 교토에서', hakata: '후쿠오카 · 하카타에서', hokkaido: '홋카이도에서', okinawa: '오키나와에서' };
function KansaiSheet({ k = 'kansai', onClose }) {
  return (
    <Sheet title={DIALECT_NAME[k]} onClose={onClose} labelId="ks-title">
      <p className="small" style={{ margin: '6px 0 8px' }}>{DIALECT_WHERE[k]} 자주 듣는 말이에요. 눌러서 들어 보세요.</p>
      <div className="ks-words">
        {DIALECT_WORDS[k].map((w) => (
          <button key={w.ja} className="ks-word" onClick={() => { unlock(); speak(w.ja.replace('～', ''), 0.85); }} aria-label={`${w.ko}, ${w.mean}, 들어 보기`}>
            <b>{w.ko}</b>
            <small>{w.mean}</small>
            <small className="ks-word-std">도쿄 말 {w.stdKo}</small>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

export default function Review() {
  const st = useStore();
  const [help, setHelp] = useState(false); // 복습 방법은 물음표 버튼으로 (concept 11-152)
  const closeHelp = () => setHelp(false);
  const [words, setWords] = useState(null);
  const [tower, setTower] = useState({ bricks: [], total: 0 });
  const [prog, setProg] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [done, setDone] = useState(null);
  const [list, setList] = useState(false);
  const [ksOpen, setKsOpen] = useState(false);
  const { start, overlays } = useStartTalk(prog);
  const { openWord, wordSheet, wordOpen } = useWordSheet({ plays: prog?.plays, start: (id) => { setList(false); start(id, 0); } }); // 단어 하나 들여다보기 (concept 11-159)
  const opened = useOpen(prog); // 처음 며칠은 조금씩 (concept 11-152)
  useEffect(() => { if (prog && openNews(opened.stage, opened.why, store.s.settings.openSeen)) store.setSettings({ openSeen: opened.stage }); }, [prog, opened.stage, opened.why]);
  const last = st.lastDrill || {}; // 연습마다 지난번 결과 (이 기기)
  const stars = usePhraseStars();
  const nav = useNavigate();
  const load = () => {
    quiet('/words').then((w) => { setWords(w || []); });
    quiet('/review-tower').then((t) => t && setTower(t));
    quiet('/progress').then(setProg);
  };
  useEffect(load, [st.user?.id]);
  useEffect(() => { if (words && prog) syncBadge(words, prog); }, [words, prog]);
  useEffect(() => () => stopSpeaking(), []); // 복습에서 나가면 읽던 소리를 멈춰요

  const sp = speedOf(prog?.speed);
  const today = new Date().toLocaleDateString('sv-SE');
  const due0 = (words || []).filter((w) => w.dueDay <= today);
  const leftToday = Math.max(0, sp.review - (prog?.answersToday || 0));
  // 하루 몫보다 많이 밀렸으면 며칠에 나눠요 (concept 11-158). 자주 놓치던 단어부터
  const spread = prog ? spreadWords(due0.length, prog.speed, prog.answersToday || 0) : null;
  const due = spread ? byMissed(due0) : due0;
  const batch = due.slice(0, spread ? spread.today || 5 : leftToday || Math.min(5, due.length));
  const cog = dailyCognate();
  // 바로 쓰기 (concept 11-71): 남긴 문장 먼저, 없으면 가장 최근에 끝낸 대화의 내 대답
  const doneTalks = finishedTalks(prog?.plays);
  const phraseTotal = doneTalks.reduce((n, t) => n + talkPhrases(t).length, 0);
  const starred = stars.keys.map(phraseByKey).filter(Boolean);
  const listenLines = listenQueue(doneTalks).length;
  const trip = tripState(st.trip);
  const dias = dialectList(st.settings, dialectAreas(trip)); // 켜진 동네 말 (여행지 말 먼저)
  // 연습장: [이름, 무엇을 하는지 한 줄, 갈 곳, 오른쪽 작은 글씨(없으면 지난번 점수)] (갈 곳이 없으면 오사카 말 창)
  const TILE = {
    ovh: ['옆 테이블 엿듣기', '두 사람끼리 하는 말, 무슨 얘기일까', '/overhear'],
    plc: ['장소 한 판', '그 장소 상대 말 10개', '/place'],
    where: ['어디서 들었을까', '들은 말로 장소 맞히기', '/where'],
    sty: ['이야기 귀', '긴 이야기 듣고 묻는 말에', '/story'],
    gap: ['빈칸 귀', '모르는 말이 섞여도 뜻 잡기', '/gap'],
    name: ['이름 귀', '처음 듣는 이름이 무슨 이름인지', '/names'],
    myn: ['내 이름 귀', '호텔 · 가게에서 부르는 내 이름', '/myname'],
    lng: ['긴 말 잡기', '긴 말에서 들린 단어 둘 고르기', '/long'],
    tak: ['들리면 탁', '정한 단어가 들리면 바로 누르기', '/catch'],
    snd: ['닮은 소리 귀', '비루 · 비-루처럼 한 박 차이 가려 듣기', '/soundalike'],
    pic: ['그림으로 듣기', '단어를 듣고 브릭 그림 다섯 중 고르기', '/pictures'],
    loan: ['외래어 귀', '영어에서 온 말 알아듣기', '/loan'],
    fast: ['빠른 말 귀', '친구끼리 줄여 하는 말', '/fast'],
    listen: ['소리로 듣기', listenLines > 0 ? `끝낸 대화 ${doneTalks.length}개를 이어 듣기` : '대화를 끝내면 열려요', '/listen', listenLines > 0 ? `${listenMinutes(listenLines)}분` : ''],
    ann: ['안내 방송 귀', '역 · 가게 안내 방송', '/announce'],
    numbers: ['숫자 귀', '가격 · 시간 · 번호 듣기', '/numbers'],
    menu: ['메뉴 귀', '메뉴 이름 알아듣기', '/menu'],
    clk: ['점원 말 귀', '점원이 묻는 정해진 말', '/clerk'],
    aiz: ['맞장구', '이야기 사이사이 한마디', '/aizuchi'],
    prs: ['받아넘기기', '칭찬 · 고마움에 한마디로', '/praise'],
    fol: ['이어 묻기', '듣고 나서 짧게 되묻기', '/follow'],
    one: ['단어 하나로 다시', '"에?" 하면 단어 하나만', '/oneword'],
    bye: ['헤어질 때', '헤어질 때 한마디', '/bye'],
    intro: ['내 소개', st.settings.intro || last.intro ? '내 소개 질문 알아듣기' : '먼저 나를 골라 두기', '/intro'],
    end: ['말끝 귀', '먹었어 · 먹자 · 먹고 싶어 가르기', '/ending'],
    cnt: ['세는 말 귀', '세 병, 두 장, 네 명. 듣고 개수 고르기', '/count'],
    amt: ['얼마나 귀', '전부, 거의, 반, 조금. 듣고 칸 고르기', '/amount'],
    tst: ['맛 귀', '짜대? 시대? 맛 다섯 가르기', '/taste'],
    mim: ['흉내말 귀', '페꼬페꼬, 도끼도끼 스무 마디', '/mimic'],
    yet: ['벌써 · 아직 귀', '다 팔렸대? 아직 있대? 마흔 마디', '/yet'],
    wea: ['날씨 귀', '비 온대? 덥대? 받아 주는 말까지', '/weather'],
    pos: ['어디에 있나 귀', '책상 위? 밑? 듣고 그림에서 찾기', '/position'],
    may: ['해도 되나 귀', '벗으래, 안 벗어도 된대? 말끝 다섯 가르기', '/may'],
    gve: ['누가 줬나 귀', '모랏따, 쿠레따, 아게루. 누가 누구에게?', '/gave'],
    wch: ['어느 쪽 귀', '라멘이 좋대, 우동이 좋대? 둘 중 고르기', '/which'],
    who: ['누구 귀', '딸이야, 남편이야? 가족 그림에서 고르기', '/who'],
    whn: ['언제 귀', '어제야, 내일이야? 시간 줄에서 고르기', '/when'],
    two: ['한 말 두 뜻', '다이죠-부, 괜찮다는 걸까 됐다는 걸까', '/twomean'],
    abk: ['못 들은 데만 되묻기', '안 들린 한 자리만 콕 집어', '/askback'],
    hnt: ['속뜻 귀', '돌려서 하는 말의 진짜 뜻', '/hint'],
    cas: ['반말 귀', '친구끼리 반말 알아듣기', '/casual'],
    road: ['길 귀', '길 안내 듣고 지도에서', '/road'],
    mix: ['섞어서', '여러 연습 섞어서 10문제', '/mix'],
    warm: ['들어가기 전 1분', '가게 문 앞에서 그곳 말 6개 듣기', '/warm', '6곳'],
    phrases: ['바로 쓰기', '내 대답 문장 모음', '/phrases', starred.length ? `남긴 ${starred.length}` : `${phraseTotal}문장`],
    kansai: ['오사카 말', st.settings.kansai === 'on' ? '늘 켜 둠 · 자주 듣는 말' : '여행지가 오사카라서', null, ''],
    hakata: ['하카타 말', st.settings.hakata === 'on' ? '늘 켜 둠 · 자주 듣는 말' : '여행지가 후쿠오카라서', null, ''],
    hokkaido: ['홋카이도 말', st.settings.hokkaido === 'on' ? '늘 켜 둠 · 자주 듣는 말' : '여행지가 홋카이도라서', null, ''],
    okinawa: ['오키나와 말', st.settings.okinawa === 'on' ? '늘 켜 둠 · 자주 듣는 말' : '여행지가 오키나와라서', null, ''],
  };
  const score = (k) => {
    if (TILE[k][3] != null) return [TILE[k][3], ''];
    const l = last[k];
    if (!l || !l.total) return ['', 'no']; // 안 해 본 건 비워 둬요 (해 본 것만 점수, concept 11-128)
    return [`${l.ok}/${l.total}`, l.ok / l.total >= 0.8 ? 'ok' : 'lo'];
  };
  const shelves = SHELVES.map(([k, name, keys, hint]) => [k, name, k === 'mean' ? [...keys, ...dias] : keys, hint]); // 동네 말은 뜻 칸에
  const pick = todayPick(last, { today, trip, listenOpen: listenLines > 0 });
  const go = (k) => { unlock(); if (TILE[k][2]) nav(TILE[k][2]); else setKsOpen(k); };
  const [params, setParams] = useSearchParams();
  const openShelf = shelves.find(([k]) => k === params.get('shelf'));
  useEffect(() => { if (openShelf) window.scrollTo(0, 0); }, [openShelf?.[0]]); // eslint-disable-line react-hooks/exhaustive-deps
  const drillCount = shelves.reduce((n, [, , keys]) => n + keys.length, 0);
  // 오늘 10분 (concept 11-140): ?course=1 이면 놓친 단어를 바로 시작, 끝나면 다음 칸 카드
  const c10 = params.get('course') ? courseOf(st.today10, today) : null;
  useEffect(() => {
    if (!c10 || c10.step !== 'words' || words === null || quiz) return;
    const cw = courseWords(words, today);
    if (cw.length) setQuiz(cw);
    else { const nc = { ...c10, step: 'drill' }; store.set({ today10: nc }); nav(stepPath(nc), { replace: true }); }
  }, [c10?.step, words]); // eslint-disable-line react-hooks/exhaustive-deps
  const quizDone = (d) => {
    setDone(d);
    if (c10 && c10.step === 'words') store.set({ today10: afterWords(c10, d.ok.length, d.ok.length + d.wrong.length) });
  };

  if (quiz) {
    return (
      <div className="page">
        <div className="talk-top">
          <button className="icon-btn" onClick={() => { if (c10) { nav('/'); return; } setQuiz(null); load(); }} aria-label="복습 그만하기"><Back /></button>
          <div className="ttl">단어 복습</div>
          <AskBtn />
        </div>
        {done && c10 && c10.step !== 'words' ? (
          <div className="rv-t10">
            <div className="result">
              <h3>놓친 단어 {done.ok.length + done.wrong.length}개 중 {done.ok.length}개</h3>
              <p className="small muted">{done.wrong.length ? '틀린 단어는 내일 다시 나와요.' : '복습 탑에 다 쌓였어요.'}</p>
            </div>
            <CourseNext c={c10} />
          </div>
        ) : done ? (
          <div className="result" style={{ marginTop: 20 }}>
            <h3>복습 끝!</h3>
            <p className="small muted">{done.ok.length + done.wrong.length}개 중 {done.ok.length}개를 맞혀서 복습 탑에 {done.ok.length}층이 쌓였어요.{done.wrong.length ? ' 틀린 단어는 내일 다시 나와요.' : ''}</p>
            <button className="ob-btn coral" onClick={() => { setQuiz(null); setDone(null); load(); }}><span className="t">복습 탑 보기</span></button>
          </div>
        ) : (
          <WordQuiz words={quiz} onDone={quizDone} shadow />
        )}
      </div>
    );
  }

  if (openShelf) {
    const [sk, name, keys, hint] = openShelf;
    const mixLast = last[shelfMixKey(sk)];
    return (
      <div className="page has-tabs">
        <div className="talk-top">
          <button className="icon-btn rv-back" onClick={() => setParams({}, { replace: true })} aria-label="연습장으로 돌아가기"><Back /></button>
          <div className="ttl">{name}<small className="rv-ttl-s">{hint}</small></div>
          <AskBtn />
        </div>
        <button className="ob-btn coral wide rv-mix" onClick={() => { unlock(); nav('/shelf/' + sk); }}>
          <span className="t">섞어서 한 판</span>
          <span className="s">{mixLast?.total ? `지난번 ${mixLast.ok}/${mixLast.total} · ` : ''}이 칸에서 골고루 10문제, 놓친 말 먼저</span>
        </button>
        <div className="card rv-list">
          {keys.map((k) => {
            const [sc, tone] = score(k);
            return (
              <button key={k} className={'rv-li' + (DIALECT_NAME[k] ? ' ks' : '')} onClick={() => go(k)}>
                <span className="rv-li-t"><b>{TILE[k][0]}</b><small>{TILE[k][1]}</small></span>
                {sc && <span className={'rv-sc ' + tone}>{sc}</span>}
              </button>
            );
          })}
        </div>
        <Tabs />
        {ksOpen && <KansaiSheet k={ksOpen} onClose={() => setKsOpen(false)} />}
      </div>
    );
  }

  return (
    <div className="page has-tabs">
      <TopBar>
        <button className="icon-btn" onClick={() => setHelp(true)} aria-label="복습 방법 보기"><Question /></button>
      </TopBar>
      {help && <Guide slides={REVIEW_SLIDES} label="복습 방법" doneLabel="알겠어요" skipLabel="닫기" onDone={closeHelp} />}
      <div className="title-row">
        <h1>복습</h1>
      </div>

      {spread ? (
        <div className="card strong bk-late">
          <h2 style={{ fontSize: 21 }}>밀린 단어 {spread.total}개</h2>
          <p className="small muted" style={{ margin: '2px 0 0' }}>{spread.today ? `오늘은 ${spread.today}개만 하면 돼요. 자주 놓치던 단어부터 나와요.` : '오늘 몫은 다 했어요. 나머지는 며칠에 나눠 뒀어요.'}</p>
          <ul className="bk-days">
            {spreadRows(spread.days).map(([name, n]) => <li key={name} className={name === '오늘' ? 'now' : ''}>{name}<span aria-hidden="true">{Array.from({ length: Math.min(n, 12) }, (_, k) => <i key={k} />)}</span><em>{n}개</em></li>)}
          </ul>
          <button className={'ob-btn wide' + (spread.today ? ' coral' : '')} onClick={() => { unlock(); setDone(null); setQuiz(batch); }}><span className="t">{spread.today ? `오늘 ${batch.length}개 하기` : `내일 것 ${batch.length}개 당겨 하기`}</span></button>
          <button className="link-btn bk-all" onClick={() => { unlock(); setDone(null); setQuiz(due); }}>한꺼번에 다 하기</button>
        </div>
      ) : <div className="card strong">
        <h2 style={{ fontSize: 21 }}>오늘 복습할 단어 {due.length}개</h2>
        <p className="small muted" style={{ marginTop: 2 }}>
          하루 {sp.review}개씩 · 오늘 {Math.min(prog?.answersToday || 0, 999)}개 했어요
        </p>
        {due.length > 0 ? (
          <button className="ob-btn coral wide" onClick={() => { unlock(); setDone(null); setQuiz(batch); }}>
            <span className="t">{leftToday ? `복습 시작 (${batch.length}개)` : `더 하기 (${batch.length}개)`}</span>
            {!leftToday && <span className="s">오늘 몫은 다 했어요. 더 해도 좋아요</span>}
          </button>
        ) : (
          <p className="small" style={{ marginTop: 8 }}>{(words || []).length ? '오늘 복습은 다 했어요. 내일 또 만나요.' : '대화를 하나 끝내면 단어가 여기에 쌓여요.'}</p>
        )}
      </div>}

      {/* 연습장 (concept 11-101 · 11-112 · 11-124): 맨 위에 "오늘은 이거" 하나, 나머지는 무엇이 어려운지로 나눈 여섯 칸 (concept 11-148) */}
      {opened.stage > 0 && <div className="title-row rv-h-row">
        <h2 className="rv-h">{opened.stage > 1 ? '연습장' : '오늘 연습'}</h2>
        {opened.stage > 1 && <span className="small muted">{drillCount}개</span>}
      </div>}
      {opened.stage > 0 && pick && TILE[pick.key] && (
        <button className="rv-today" onClick={() => go(pick.key)}>
          <small>오늘은 이거</small>
          <b>{TILE[pick.key][0]}{pick.key === 'plc' && PLACE_NAME[st.settings.plcBoard] ? ` · ${PLACE_NAME[st.settings.plcBoard]}` : ''}</b>
          <small>{pick.why}</small>
        </button>
      )}
      {opened.stage < 2 && <OpenHint name={opened.stage ? '나머지 연습' : '연습'} what={opened.stage ? '여섯 칸이 열려요' : '하나가 열려요'} stage={opened.stage + 1} count={opened.count} />}
      {opened.stage > 1 && <div className="rv-doors">
        {shelves.map(([sk, name, , hint]) => (
          <button key={sk} className="rv-door" data-k={sk} onClick={() => setParams({ shelf: sk })}>
            <b>{name}</b>
            <small>{hint}</small>
            {shelfWeak(last, sk) && <span className="rv-door-w">놓침</span>}
          </button>
        ))}
      </div>}

      {/* 방금 들은 말 찾기 (concept 11-146): 여행 중에는 홈에도 있어요 */}
      {opened.stage > 1 && <button className="card rv-heard" onClick={() => nav('/heard')}>
        <span><b>방금 뭐라고 했지?</b><small>들린 대로 적으면 찾아 줘요</small></span>
        {(st.heard || []).length > 0 && <span className="small muted">모은 말 {st.heard.length}개</span>}
        <Chevron />
      </button>}

      {/* 만난 사람과 끝말잇기 (concept 11-162) */}
      {opened.stage > 1 && <button className="card rv-heard rv-srt" onClick={() => nav('/shiritori')}>
        <span><b>끝말잇기</b><small>만난 사람과 단어를 이어요</small></span>
        <Chevron />
      </button>}

      {(opened.stage > 0 || (words || []).length > 0) && <button className="card rv-words" onClick={() => setList(true)}>
        <b>내 단어 {(words || []).length}개</b>
        <span className="small muted">복습 탑 {tower.total}층 · 모두 보기</span>
      </button>}

      <Tabs />
      {ksOpen && <KansaiSheet k={ksOpen} onClose={() => setKsOpen(false)} />}
      {list && (
        <Sheet title={`내 단어 ${(words || []).length}개`} onClose={() => { if (!wordOpen) setList(false); }} labelId="words-title">
          {(words || []).length > 0 && (
            <button className="rv-dw" onClick={() => nav('/drawer')}>
              <span><b>단어 서랍</b><small>장소 여섯 서랍에 모은 단어 · 빈 칸은 아직 못 들어 본 단어</small></span>
              <Chevron />
            </button>
          )}
          <button className="rv-cog" onClick={() => { unlock(); speak(cog.say, 0.85); }}>
            <span className="small muted">오늘의 닮은 단어</span>
            <b>{cog.ko}</b>
            <span className="small">≈ {cog.like}</span>
            <span className="play-dot"><Play size={13} /></span>
            <span className="sr-only">들어 보기</span>
          </button>
          <h3 className="rv-sub-h">복습 탑 {tower.total}층</h3>
          <WordTower bricks={tower.bricks} total={tower.total} />
          {(words || []).length === 0 && <p className="small" style={{ marginTop: 10 }}>대화를 하나 끝내면 단어가 여기에 쌓여요.</p>}
          <div className="word-row" style={{ marginTop: 14 }}>
            {(words || []).map((w) => (
              <button key={w.key} className="word-chip" onClick={() => openWord(w)}>
                <span className="play-dot sm"><Play size={10} /></span>
                <span style={{ minWidth: 0 }}>
                  <span className="w">{w.ko}</span>
                  <span className="m">{w.mean}{w.dueDay <= today ? ' · 오늘' : ''}</span>
                </span>
                <span className="sr-only">들어 보기</span>
              </button>
            ))}
          </div>
          {(words || []).length > 0 && (
            <button className="ob-btn wide rv-wall" onClick={() => nav('/wallpaper')}>
              <span className="t">잠금 화면 그림 만들기</span>
              <span className="s">놓친 단어 6개를 휴대폰 잠금 화면에</span>
            </button>
          )}
        </Sheet>
      )}
      {wordSheet}
      {overlays}
    </div>
  );
}
