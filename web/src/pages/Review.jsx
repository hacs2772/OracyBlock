// 복습 탭: 오늘 복습할 단어 + 복습 탑(맞힌 단어마다 단어가 적힌 브릭) + 내 단어
import { useEffect, useState } from 'react';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { speedOf } from '../lib/speed.js';
import { dayTone } from '../lib/progress.js';
import { dailyCognate, talkPhrases, phraseByKey } from '../content/build.js';
import { useNavigate } from 'react-router-dom';
import { usePhraseStars } from '../components/Phrases.jsx';
import { finishedTalks } from './Phrases.jsx';
import { listenQueue, listenMinutes } from '../lib/listen.js';
import { KANSAI_WORDS, kansaiOn } from '../content/kansai.js';
import { tripState } from '../lib/trip.js';
import { SHELVES, todayPick, shelfPeek } from '../lib/shelf.js';
import { PLACE_NAME } from '../lib/place.js';
import { speak, unlock, stopSpeaking } from '../lib/speech.js';
import Brick, { brickBox } from '../components/Brick.jsx';
import WordQuiz, { WORD_BRICK } from '../components/WordQuiz.jsx';
import { TopBar, Tabs, Play, Back, Sheet, Question } from '../components/ui.jsx';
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

export default function Review() {
  const st = useStore();
  // 처음 들어오면 복습 방법 팝업
  const [help, setHelp] = useState(() => !st.seenHelp?.review);
  const closeHelp = () => {
    setHelp(false);
    store.set({ seenHelp: { ...(store.s.seenHelp || {}), review: true } });
  };
  const [words, setWords] = useState(null);
  const [tower, setTower] = useState({ bricks: [], total: 0 });
  const [prog, setProg] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [done, setDone] = useState(null);
  const [list, setList] = useState(false);
  const [ksOpen, setKsOpen] = useState(false);
  const last = st.lastDrill || {}; // 연습마다 지난번 결과 (이 기기)
  const lastOf = (k) => (last[k] ? `지난번 ${last[k].ok}/${last[k].total}` : '아직 안 해 봤어요');
  const stars = usePhraseStars();
  const nav = useNavigate();
  const load = () => {
    quiet('/words').then((w) => setWords(w || []));
    quiet('/review-tower').then((t) => t && setTower(t));
    quiet('/progress').then(setProg);
  };
  useEffect(load, [st.user?.id]);
  useEffect(() => () => stopSpeaking(), []); // 복습에서 나가면 읽던 소리를 멈춰요

  const sp = speedOf(prog?.speed);
  const today = new Date().toLocaleDateString('sv-SE');
  const due = (words || []).filter((w) => w.dueDay <= today);
  const leftToday = Math.max(0, sp.review - (prog?.answersToday || 0));
  const batch = due.slice(0, leftToday || Math.min(5, due.length));
  const cog = dailyCognate();
  // 바로 쓰기 (concept 11-71): 남긴 문장 먼저, 없으면 가장 최근에 끝낸 대화의 내 대답
  const doneTalks = finishedTalks(prog?.plays);
  const phraseTotal = doneTalks.reduce((n, t) => n + talkPhrases(t).length, 0);
  const starred = stars.keys.map(phraseByKey).filter(Boolean);
  const listenLines = listenQueue(doneTalks).length;
  const trip = tripState(st.trip);
  const kansai = kansaiOn(st.settings.kansai, trip?.area);
  // 연습장 타일: [이름, 아래 작은 글씨, 갈 곳] (갈 곳이 없으면 오사카 말 창)
  const TILE = {
    listen: ['소리로 듣기', listenLines > 0 ? `끝낸 대화 ${doneTalks.length}개 · 약 ${listenMinutes(listenLines)}분` : '대화를 끝내면 열려요', '/listen'],
    plc: ['장소 한 판', lastOf('plc'), '/place'],
    sty: ['이야기 귀', lastOf('sty'), '/story'],
    loan: ['외래어 귀', lastOf('loan'), '/loan'],
    one: ['단어 하나로 다시', lastOf('one'), '/oneword'],
    fast: ['빠른 말 귀', lastOf('fast'), '/fast'],
    gap: ['빈칸 귀', lastOf('gap'), '/gap'],
    name: ['이름 귀', lastOf('name'), '/names'],
    where: ['어디서 들었을까', lastOf('where'), '/where'],
    numbers: ['숫자 귀', lastOf('numbers'), '/numbers'],
    ann: ['안내 방송 귀', lastOf('ann'), '/announce'],
    intro: ['내 소개', st.settings.intro || last.intro ? lastOf('intro') : '나를 골라 두기', '/intro'],
    aiz: ['맞장구', lastOf('aiz'), '/aizuchi'],
    road: ['길 귀', lastOf('road'), '/road'],
    clk: ['점원 말 귀', lastOf('clk'), '/clerk'],
    menu: ['메뉴 귀', lastOf('menu'), '/menu'],
    cas: ['반말 귀', lastOf('cas'), '/casual'],
    fol: ['이어 묻기', lastOf('fol'), '/follow'],
    prs: ['받아넘기기', lastOf('prs'), '/praise'],
    bye: ['헤어질 때', lastOf('bye'), '/bye'],
    mix: ['섞어서', lastOf('mix'), '/mix'],
    phrases: ['바로 쓰기', starred.length ? `남긴 문장 ${starred.length}개` : `내 문장 ${phraseTotal}개`, '/phrases'],
    kansai: ['오사카 말', st.settings.kansai === 'on' ? '늘 켜 둠' : '여행지가 오사카라서', null],
  };
  const shelves = SHELVES.map(([k, name, keys]) => [k, name, k === 'style' && kansai ? [...keys, 'kansai'] : keys]);
  const pick = todayPick(last, { today, trip, listenOpen: listenLines > 0 });
  const go = (k) => { unlock(); if (TILE[k][2]) nav(TILE[k][2]); else setKsOpen(true); };
  const tile = (k) => (
    <button key={k} className={'rv-tile' + (k === 'kansai' ? ' ks' : '')} onClick={() => go(k)}>
      <b>{TILE[k][0]}</b>
      <small>{TILE[k][1]}</small>
    </button>
  );

  if (quiz) {
    return (
      <div className="page">
        <div className="talk-top">
          <button className="icon-btn" onClick={() => { setQuiz(null); load(); }} aria-label="복습 그만하기"><Back /></button>
          <div className="ttl">단어 복습</div>
          <span style={{ width: 44 }} />
        </div>
        {done ? (
          <div className="result" style={{ marginTop: 20 }}>
            <h3>복습 끝!</h3>
            <p className="small muted">{done.ok.length + done.wrong.length}개 중 {done.ok.length}개를 맞혀서 복습 탑에 {done.ok.length}층이 쌓였어요.{done.wrong.length ? ' 틀린 단어는 내일 다시 나와요.' : ''}</p>
            <button className="ob-btn coral" onClick={() => { setQuiz(null); setDone(null); load(); }}><span className="t">복습 탑 보기</span></button>
          </div>
        ) : (
          <WordQuiz words={quiz} onDone={setDone} shadow />
        )}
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
        <span className="small muted">맞힌 단어 {tower.total}개</span>
      </div>

      <div className="card strong">
        <h2 style={{ fontSize: 21 }}>오늘 복습할 단어 {due.length}개</h2>
        <p className="small muted" style={{ marginTop: 2 }}>
          쌓는 속도 {sp.label}: 하루 {sp.review}개 · 오늘 {Math.min(prog?.answersToday || 0, 999)}개 했어요
        </p>
        {due.length > 0 ? (
          <button className="ob-btn coral wide" onClick={() => { unlock(); setDone(null); setQuiz(batch); }}>
            <span className="t">{leftToday ? `복습 시작 (${batch.length}개)` : `더 하기 (${batch.length}개)`}</span>
            {!leftToday && <span className="s">오늘 몫은 다 했어요. 더 해도 좋아요</span>}
          </button>
        ) : (
          <p className="small" style={{ marginTop: 8 }}>{(words || []).length ? '오늘 복습은 다 했어요. 내일 또 만나요.' : '대화를 하나 끝내면 단어가 여기에 쌓여요.'}</p>
        )}
      </div>

      {/* 연습장 (concept 11-101 · 11-112): 맨 위에 "오늘은 이거" 하나, 나머지는 선반 셋에 접어 둬요 */}
      <h2 className="rv-h">연습장</h2>
      {pick && TILE[pick.key] && (
        <button className="rv-today" onClick={() => go(pick.key)}>
          <small>오늘은 이거</small>
          <b>{TILE[pick.key][0]}{pick.key === 'plc' && PLACE_NAME[st.settings.plcBoard] ? ` · ${PLACE_NAME[st.settings.plcBoard]}` : ''}</b>
          <small>{pick.why}</small>
        </button>
      )}
      {shelves.map(([sk, name, keys]) => {
        const open = st.settings.rvShelf === sk;
        const peek = shelfPeek(keys, pick?.key);
        const more = keys.length - peek.length;
        return (
          <div key={sk} className="rv-shelf">
            <button className="rv-shelf-h" onClick={() => store.setSettings({ rvShelf: open ? '' : sk })} aria-expanded={open}>
              <b>{name}</b>
              <small>{open ? '접기' : `${keys.length}개`}</small>
            </button>
            {open ? (
              <div className="rv-tiles">{keys.map(tile)}</div>
            ) : (
              <div className="rv-peek">
                {peek.map(tile)}
                {more > 0 && <button className="rv-tile rv-more" onClick={() => store.setSettings({ rvShelf: sk })}>더 보기 {more}</button>}
              </div>
            )}
          </div>
        );
      })}

      <h2 style={{ fontSize: 20, marginTop: 4 }}>복습 탑</h2>
      <WordTower bricks={tower.bricks} total={tower.total} />

      <div className="home-cards">
        <button className="mini-card" onClick={() => setList(true)} disabled={!(words || []).length}>
          <span style={{ fontFamily: 'var(--display)', fontSize: 17 }}>내 단어</span>
          <span className="small">{(words || []).length}개 · 눌러서 모두 보기</span>
        </button>
        <button className="mini-card" onClick={() => { unlock(); speak(cog.say, 0.85); }} >
          <span style={{ fontFamily: 'var(--display)', fontSize: 17 }}>오늘의 닮은 단어</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontFamily: 'var(--display)', fontSize: 21, lineHeight: 1.1 }}>{cog.ko}</span>
              <span className="small">≈ {cog.like}</span>
            </span>
            <span className="play-dot"><Play size={13} /></span>
            <span className="sr-only">들어 보기</span>
          </span>
        </button>
      </div>

      <Tabs />
      {ksOpen && (
        <Sheet title="오사카 말" onClose={() => setKsOpen(false)} labelId="ks-title">
          <p className="small" style={{ margin: '6px 0 8px' }}>오사카 · 교토에서 자주 듣는 말이에요. 눌러서 들어 보세요.</p>
          <div className="ks-words">
            {KANSAI_WORDS.map((w) => (
              <button key={w.ja} className="ks-word" onClick={() => { unlock(); speak(w.ja.replace('～', ''), 0.85); }} aria-label={`${w.ko}, ${w.mean}, 들어 보기`}>
                <b>{w.ko}</b>
                <small>{w.mean}</small>
                <small className="ks-word-std">도쿄 말 {w.stdKo}</small>
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {list && (
        <Sheet title={`내 단어 ${(words || []).length}개`} onClose={() => setList(false)} labelId="words-title">
          <div className="word-row" style={{ marginTop: 14 }}>
            {(words || []).map((w) => (
              <button key={w.key} className="word-chip" onClick={() => speak(w.say, 0.85)} >
                <span className="play-dot sm"><Play size={10} /></span>
                <span style={{ minWidth: 0 }}>
                  <span className="w">{w.ko}</span>
                  <span className="m">{w.mean}{w.dueDay <= today ? ' · 오늘' : ''}</span>
                </span>
                <span className="sr-only">들어 보기</span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
