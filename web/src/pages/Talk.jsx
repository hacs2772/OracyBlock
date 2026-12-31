// 대화 화면: 상대 말 뜻 맞히기 → 내 차례(고르기) → 대화 끝
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { talkById, mixMissed, trimOk, talkWords, isReviewWord, isCasual, LEVEL_RATE, RESCUE_LINES, ASK_AGAIN, READY_LEVELS, REPAIR } from '../content/build.js';
import { nameLine, myCall } from '../lib/myname.js';
import { earRate, nextEar, earNote, earBar, earLabel } from '../lib/earSpeed.js';
import { speak, speakAs, speakKo, stopSpeaking, stopListening, setLoud, sfx, unlock } from '../lib/speech.js';
import { api, quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { pickLooks } from '../lib/looks.js';
import AskFacts from '../components/AskFacts.jsx';
import ArtPic, { artFor } from '../components/Art.jsx';
import { artCells, artCount } from '../content/art.js';
import { Play, Close, Ja, Sheet, Question, Meets, toast, Chevron } from '../components/ui.jsx';
import { Guide, GAME } from '../components/Guides.jsx';
import { countCorrect, MEET_GAP, talkModeFor, MODE_NAME } from '../lib/progress.js';
import { pushState, enablePush, shouldAskPush } from '../lib/push.js';
import { loadResume, saveResume, clearResume } from '../lib/resume.js';
import { finishPlay } from '../lib/outbox.js';
import LineReport from '../components/LineReport.jsx';
import InstallSheet from '../components/InstallSheet.jsx';
import { MemoStrip, MemoCard } from '../components/Memo.jsx';
import FeelNow from '../components/FeelNow.jsx';
import { saidOf } from '../lib/people.js';
import { ToldIn, toldLabel, Mixed } from '../components/Told.jsx';
import { meanLine, sayMean, TELL_FB } from '../lib/tell.js';
import Face, { FACE_OF, faceFor } from '../components/Face.jsx';
import { PhraseRow, PhraseBig, usePhraseStars, pickUseful } from '../components/Phrases.jsx';
import { NOISE_KIND, noiseKind, noiseLevel } from '../lib/noise.js';
import { startNoise, stopNoise } from '../lib/noiseAudio.js';
import { newDuo, duoTurn, duoPlace, duoSkip, duoIMissed, duoCount, duoTone, duoLine } from '../lib/duo.js';
import { earActive, earSummary } from '../lib/earonly.js';
import { dialectList, DIALECT_NAME } from '../content/dialect.js';
import { tripState, dialectAreas } from '../lib/trip.js';
import { upNext } from '../lib/upNext.js';
import { useWordSheet } from '../components/WordSheet.jsx';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { ChallengeSend, ChallengeVs } from '../components/Challenge.jsx';
import ArcEnd from '../components/ArcEnd.jsx';
import { localDay } from '../lib/day.js';
import { courseOf, courseWords, afterTalk } from '../lib/today10.js';
import { rideMem, finishLeg, nextLeg, legName, RIDE, STATIONS } from '../lib/ride.js';
import { topicMore } from '../lib/topics.js';
import RideLine from '../components/RideLine.jsx';
import { fillDay, dayFull, daySlot, dayTitle, DAY_SLOTS } from '../lib/daytrip.js';
import { CourseNext } from '../components/CourseLine.jsx';
import { GuessPanel, GuessTrail } from '../components/Guess.jsx';
import { JokeTrail } from '../components/Joke.jsx';
import { PickStrip, PickTrail } from '../components/Pick.jsx';
import SungKo from '../components/SungKo.jsx';
import { oldNow, OldStrip, OldTrail } from '../components/Old.jsx';
import { KrStrip, KrTrail } from '../components/Kr.jsx';
import { SecStrip, SecTrail } from '../components/Secret.jsx';
import { lostNow, LostStrip, LostTrail } from '../components/Lost.jsx';
import { callGuess, giveUp, newGuess } from '../lib/guess.js';

/** 대화 끝 화면에 처음 보여 주는 단어 수 */
const END_WORDS = 4;

/** 받침에 맞게 "은/는", "이에요/예요" 고르기 */
const NX_NEXT = { hear: 'reply', reply: 'both', both: 'hear' }; // 다음 대화 카드에서 방식 바꾸기

export function josa(w, withB, withoutB) {
  const s = String(w || '').trim();
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  return c >= 0 && c <= 11171 && c % 28 ? withB : withoutB;
}

/** 두 번 튕긴 뒤: 가장 자연스러운 대답 하나 + 핵심 단어 하나. 다른 대답은 눌러서 (concept 11-127) */
function SkipAnswer({ step, ask }) {
  const [more, setMore] = useState(false);
  const [first, ...rest] = step.options;
  const key = first.words.find((w) => w.ko !== '하이') || first.words[0];
  const row = (op) => (
    <div key={op.natural.ko} className="skip-ans">
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700 }}>{op.natural.ko}</div>
        <Ja>{op.natural.ja}</Ja>
        {!step.kr && <div style={{ fontSize: 13 }}>{op.natural.mean}</div>}
      </div>
      <button className="icon-btn" onClick={() => (step.kr ? speakKo(op.natural.ko) : speak(op.natural.ja, 0.9))} aria-label={`${op.natural.ko} 들어 보기`}><span className="play-dot sm"><Play size={10} /></span></button>
    </div>
  );
  return (
    <>
      <div className="small" style={{ fontWeight: 700 }}>{ask ? '이렇게 물어보면 돼요' : step.kr ? '이렇게 알려 주면 돼요' : '이렇게 대답하면 돼요'}</div>
      {row(first)}
      {rest.length > 0 && (more ? rest.map(row) : <button className="link-btn tk-skip-more" onClick={() => setMore(true)}>다른 대답 {rest.length}개</button>)}
      {key && <BigWord w={key} />}
    </>
  );
}

function WordChip({ w, missed, onOpen }) {
  return (
    <button className="word-chip" onClick={() => onOpen(w)}>
      <span className="play-dot sm"><Play size={10} /></span>
      <span style={{ minWidth: 0 }}>
        <span className="w">{w.ko}</span>
        <span className="m">{w.mean}</span>
      </span>
      <span className="sr-only">들어 보기</span>
      {missed && <span className="miss-tag">놓친 단어</span>}
    </button>
  );
}

function BigWord({ w }) {
  return (
    <div className="word-big">
      <button className="icon-btn" style={{ width: 46, height: 46 }} onClick={() => speak(w.say, 0.8)} aria-label={`${w.ko} 들어 보기`}>
        <span className="play-dot" style={{ width: 40, height: 40 }}><Play size={14} /></span>
      </button>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span className="w">{w.ko}</span>
          <Ja>{w.variants?.[w.variants.length - 1] || w.say}</Ja>
        </div>
        <div style={{ fontSize: 15, fontWeight: 700 }}>{w.mean}</div>
      </div>
    </div>
  );
}

export default function Talk() {
  const { id } = useParams();
  const nav = useNavigate();
  const st = useStore();
  const talk = useMemo(() => talkById(id), [id]);
  const art = useMemo(() => (talk ? artFor(talk) : null), [talk]); // 이 대화로 만드는 브릭 작품 (concept 11-78)
  const qsLoc = new URLSearchParams(useLocation().search);
  const again = Number(qsLoc.get('again')) || 0; // 다시 만나기 몇 번째 (concept 11-23)
  const chCode = qsLoc.get('ch'); // 친구 도전장으로 온 대화 (concept 11-95)
  const [chVs, setChVs] = useState(null);
  const [missedKeys, setMissedKeys] = useState(null); // 내가 놓친 단어: 틀린 보기에 하나씩 섞어요
  const level = talk?.level || 1;
  // 내 귀에 맞춘 말 빠르기 (시안 24 C, concept 11-135): 레벨 빠르기 × 내 귀 배수. 대화 하나 동안은 그대로
  const earOn = st.settings.earAuto !== false;
  const rate = useMemo(() => earRate(LEVEL_RATE[level] || 1, store.s.ear, store.s.settings.earAuto !== false), [id, level]); // eslint-disable-line react-hooks/exhaustive-deps
  const earAt = useMemo(() => store.s.ear, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [earChange, setEarChange] = useState(null);

  const [si, setSi] = useState(0); // 몇 번째 차례
  const [bricks, setBricks] = useState([]);
  const [mover, setMover] = useState(null); // 튕겨 나가는 브릭
  const [ph, setPh] = useState({}); // 이번 차례 상태
  const [done, setDone] = useState(false);
  const stats = useRef({ bounces: 0, hints: 0, speakN: 0, writeN: 0, chooseN: 0, okN: 0, nearN: 0, rescueN: 0, missed: new Map(), fixes: [], answers: {}, variant: {}, tags: talk?.mem ? rideMem(store.s.ride) : [], path: [], turns: {} }); // 신칸센 뒤 구간은 앞에서 한 대답을 기억한 채로
  const playId = useRef(null);
  const timers = useRef([]);
  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms));
  const [levelUp, setLevelUp] = useState(null);
  const [capNote, setCapNote] = useState(null);
  const [endProg, setEndProg] = useState(null); // 끝낸 뒤 받은 기록: 다음 대화 카드 (concept 11-130)
  const [nxMode, setNxMode] = useState(null);
  const [dayEnd, setDayEnd] = useState(null); // 하루 여행: 방금 채운 하루 (concept 11-144)
  const [rideEnd, setRideEnd] = useState(null); // 신칸센 긴 대화: 방금 끝낸 구간까지의 진행 (concept 11-149)
  const [t10, setT10] = useState(null); // 오늘 10분 다음 칸 카드 { c, words } (concept 11-140)
  const { start: startTalk, startNow, overlays: startOverlays } = useStartTalk(endProg);
  const { openWord, wordSheet } = useWordSheet({ plays: endProg?.plays, now: id, start: startTalk }); // 단어 하나 들여다보기 (concept 11-159)
  const [arcPlays, setArcPlays] = useState(null); // 사흘 이야기 셋째 날 끝: 앞날 작품 (concept 11-117)
  const [askPush, setAskPush] = useState(() => shouldAskPush()); // 대화 끝 "알림 받기" (시안 B, concept 11-32)
  const [resumeAsk, setResumeAsk] = useState(() => loadResume(id)); // 중간에 나갔던 대화면 이어 할지 물어봐요
  // 대화 방식 (concept 11-72): hear 알아듣기 · reply 대답하기 · both 둘 다. 이어 하기는 하던 방식 그대로 (예전 기록은 둘 다)
  const modeQ = new URLSearchParams(useLocation().search).get('mode'); // 시작할 때 고른 방식 (concept 11-84)
  // 둘이 한 휴대폰으로 (concept 11-145): 늘 알아듣기 판. 이어 하기는 하던 그대로
  const twoQ = qsLoc.get('duo') === '1' && !talk?.ride && !talk?.asks && !talk?.mixup && !talk?.cheer && !talk?.guess && !talk?.joke && !talk?.picks && !talk?.lost && !talk?.olds && !talk?.krs && !talk?.secs; // 바로잡는 말은 내가 직접 골라야 해서 둘이 번갈아는 안 해요
  const [two, setTwo] = useState(() => { const r = loadResume(id); return r ? !!r.stats.duo : twoQ; });
  const freshMode = () => (talk?.asks ? 'both' : twoQ ? 'hear' : MODE_NAME[modeQ] ? modeQ : talkModeFor(store.s.settings.talkMode, again));
  const [mode, setMode] = useState(() => { const r = loadResume(id); return r ? r.stats.mode || 'both' : freshMode(); });
  // 주변 소리 (concept 11-90): 시작할 때 고른 세기. 이어 하기는 하던 그대로
  const [noise, setNoise] = useState(() => { const r = loadResume(id); return r ? noiseLevel(r.stats.noise) : noiseLevel(store.s.settings.noise); });
  // 귀로만 판 (concept 11-142): 상대 말 글자를 가리고 소리로만. 이어 하기는 하던 그대로
  const [ear, setEar] = useState(() => { const r = loadResume(id); return r ? !!r.stats.ear : earActive(store.s.settings.earOnly, freshMode()); });
  const [needTap, setNeedTap] = useState(false); // 아이폰처럼 소리가 저절로 안 나면 "눌러서 들어 보세요"
  // 내가 물어보는 대화 (concept 11-150): 궁금한 것 카드를 고르는 중인지. 카드 k = 차례 2k(내 질문) · 2k+1(대답)이고, 브릭은 고른 순서와 상관없이 제 차례 자리에 놓여요
  const asks = talk?.asks || null;
  const [picking, setPicking] = useState(!!talk?.asks);
  const [help, setHelp] = useState(false); // ? → 게임 방법 다시 보기
  const [talking, setTalking] = useState(false); // 상대가 말하는 중 (얼굴 입이 움직여요)
  const [talkWho, setTalkWho] = useState(1); // 두 사람 대화 (concept 11-136): 지금 말하는 사람 (그 얼굴만 입이 움직여요)
  const reacting = useRef(false); // 두 사람이 차례로 맞받는 중 (저절로 다음이 사이에 넘어가지 않게)
  const stars = usePhraseStars(done); // 대화 끝 "써먹을 말"의 ★ (concept 11-71)
  const [big, setBig] = useState(null);
  const [allW, setAllW] = useState(false); // 대화 끝 단어 모두 보기
  const [endSheet, setEndSheet] = useState(null); // 대화 끝 창: 'phr' 써먹을 말 · 'send' 친구에게
  const sayN = useRef(0);
  const telling = useRef(0); // 튕긴 말 들려주기(concept 11-153)를 그만둘 때 올려요
  // 휴대폰에서 빠르게 두 번 눌러도 깨지지 않게 (브릭 번호 = 차례 번호를 지켜요. 고치기가 이 번호를 써요)
  const placedAt = useRef(-1); // 이 차례 브릭을 이미 쌓았는지 (같은 차례에 두 번 쌓지 않게)
  const movedFrom = useRef(-1); // 이 차례에서 이미 다음으로 넘어갔는지
  const finishing = useRef(false);
  const lastWrong = useRef({ k: '', t: 0 });
  const resultAt = useRef(0); // 결과(딸깍/퉁)가 뜬 때. 바로 뒤 0.4초는 다음 버튼 누름을 안 받아요 (두 번 눌러 결과를 못 보고 지나가지 않게)
  const tooSoon = () => Date.now() - resultAt.current < 400;
  /** 같은 틀린 보기를 0.6초 안에 또 누른 건 한 번으로 (두 번 튕김으로 넘어가 버리지 않게) */
  const sameWrongTap = (k) => {
    const now = Date.now();
    const dup = lastWrong.current.k === k && now - lastWrong.current.t < 600;
    lastWrong.current = { k, t: now };
    return dup;
  };
  /** 비밀 얘기 (concept 11-162): 소곤소곤 하는 줄은 처음엔 작게, 다시 들을 땐 조금 더 크게. 나머지는 1 */
  const hushed = useRef('');
  const hushVol = (text) => {
    const l = talk?.secs && talk.steps.filter((s) => s.hush).flatMap((s) => [s.line, ...s.alts]).find((x) => text.includes(x.ja));
    if (!l) return 1;
    const first = hushed.current !== l.ja;
    hushed.current = l.ja;
    return first ? 0.5 : 0.8;
  };
  /** 상대 말은 얼굴마다 목소리로 (concept 11-123), 내 말(me)은 보통 목소리. who: 두 사람 대화에서 누가 하는 말인지 (concept 11-136) */
  const say = (text, r, me = false, who = 1) => {
    const n = ++sayN.current;
    setTalking(true);
    if (!me) setTalkWho(who);
    const vol = me ? 1 : hushVol(text);
    if (vol !== 1) setLoud(vol);
    const p = me ? speak(text, r) : speakAs(text, r, faceFor(talk, who));
    if (vol !== 1) setLoud(1);
    // 앞 말이 끊기고 새 말이 시작됐으면, 끊긴 말이 끝났다고 입을 멈추지 않아요
    return p.then((ok) => { if (n === sayN.current) setTalking(false); return ok; });
  };
  /** 내 대답에 상대가 맞받아요. 두 사람 대화는 둘이 차례로 (react → react2) */
  const sayReact = (o, prevWho) => {
    const w1 = reactWho(o, prevWho);
    const p = say(o.react.ja, rate, false, w1);
    if (!o.react2) return;
    const n = sayN.current;
    reacting.current = true;
    p.then(() => {
      if (sayN.current !== n) { reacting.current = false; return; } // 그새 다른 말을 시작했거나 넘어갔어요
      say(o.react2.ja, rate, false, o.react2.who || 3 - w1).then(() => { reacting.current = false; });
    });
  };
  // 되묻기 (concept 11-99): "모- 이찌도" · "육꾸리"를 누르면 내가 되묻고, 상대가 (천천히) 다시 말해요. 튕김으로 세지 않아요
  const [rep, setRep] = useState(null); // { kind, who: 'me' | 'them' }
  const repRun = useRef(0); // 차례가 바뀌면 하던 되묻기는 그만
  const doRepair = (kind) => {
    if (rep || !step || (step.type !== 'them' && !step.kr)) return;
    telling.current++;
    unlock(); setNeedTap(false);
    const R = REPAIR[kind];
    const from = step.kr && step.type === 'me' ? eff(talk.steps[si - 1]) : step;
    const line = from.line;
    const s = stats.current;
    s.repairs = { ...(s.repairs || {}), [kind]: ((s.repairs || {})[kind] || 0) + 1 };
    // 목소리가 없는 기기에서도 말풍선은 읽을 만큼 보여요
    const atLeast = (pr, ms) => Promise.all([pr, new Promise((r) => { later(ms, r); })]);
    const run = ++repRun.current;
    setRep({ kind, who: 'me' });
    const p = say(R.ja, 1, true);
    const n0 = sayN.current;
    atLeast(p, 1400).then(() => {
      if (run !== repRun.current) return null;
      if (sayN.current !== n0) return setRep(null); // 그 사이에 다른 말이 시작됐어요
      setRep({ kind, who: 'them' });
      const p2 = say(R.ack.ja + line.ja, kind === 'slow' ? rate * 0.7 : rate, false, from.who);
      const n1 = sayN.current;
      return atLeast(p2, 1600).then(() => { if (run === repRun.current && sayN.current === n1) setRep(null); });
    });
  };
  useEffect(() => { repRun.current++; setRep(null); }, [si]);

  const newPlay = (m = mode) => {
    playId.current = null;
    stats.current.again = again; // 이어 하기에서도 다시 만나기인 걸 기억해요
    stats.current.mode = m;
    stats.current.noise = noiseLevel(store.s.settings.noise);
    setNoise(stats.current.noise);
    stats.current.ear = earActive(store.s.settings.earOnly, m);
    stats.current.earN = 0; stats.current.earPeek = 0; stats.current.earAll = 0;
    setEar(stats.current.ear);
    stats.current.duo = twoQ ? newDuo(store.s.duoName) : null;
    setTwo(twoQ);
    api('/plays', { method: 'POST', body: { talkId: talk.id, level, mode: m } })
      .then((r) => { playId.current = r?.id || null; })
      .catch(() => {});
  };
  const resume = () => {
    const r = resumeAsk;
    // 그사이 대사가 바뀌어 차례가 없어졌거나, 기록이 어긋났으면(브릭 수 ≠ 지나온 차례 수) 처음부터 (고치기가 엉뚱한 곳을 가리키지 않게)
    if (r.si >= talk.steps.length || (!asks && r.bricks.length !== r.si)) return restart();
    playId.current = r.playId || null;
    stats.current = { ...r.stats, mix: undefined, missed: new Map((r.stats.missed || []).map((w) => [w.key, w])) };
    const back = []; // 물어보는 대화는 아직 안 물은 자리가 비어 있어요 (null)
    r.bricks.forEach((b, i) => { if (b) back[i] = { ...b, cls: '', key: i }; });
    setBricks(back);
    setPicking(!!r.pick);
    setMode(r.stats.mode || 'both');
    setNoise(noiseLevel(r.stats.noise));
    setEar(!!r.stats.ear);
    setTwo(!!r.stats.duo);
    setResumeAsk(null);
    setSi(r.si);
    if (!r.playId) { const d = r.stats.duo || null; newPlay(r.stats.mode || 'both'); stats.current.duo = d; setTwo(!!d); }
  };
  const restart = () => {
    clearResume(talk.id);
    setResumeAsk(null); // 첫 말은 "새 차례" 효과가 들려줘요 (여기서도 틀면 두 번 겹쳐 들려요)
    const m = freshMode();
    setMode(m);
    newPlay(m);
  };

  useEffect(() => {
    quiet('/words').then((w) => setMissedKeys(new Set((w || []).filter((x) => x.missed > 0 || x.stage === 0).map((x) => x.key))));
  }, []);
  useEffect(() => {
    if (!talk) return undefined;
    if (resumeAsk && qsLoc.get('go') === '1') resume(); // 소개 화면에서 두 마디를 하고 온 대화 (concept 11-151): 묻지 않고 바로 이어서
    if (!resumeAsk) newPlay();
    return () => {
      timers.current.forEach(clearTimeout);
      telling.current++;
      stopSpeaking();
      stopListening();
    };
  }, [talk, level]);

  // 변주: 상대 말마다 이번 판에 들려줄 말투를 하나 골라 기억해요 (0 = 기본, 1~ = alt)
  // 다시 만날 때는 지난번과 다르게 들리도록 다른 말투(alt)를 먼저 골라요
  const eff = (s0) => {
    if (!s0) return s0;
    // 놓친 단어 섞기는 그 차례를 처음 볼 때 정해서 끝까지 같게 (보기가 바뀌어 보이지 않게)
    const mmap = stats.current.mix || (stats.current.mix = {});
    if (!(s0.idx in mmap)) {
      // 말투를 먼저 고르고(다른 말투는 자기 뜻·뜻 보기를 가져요), 그다음 놓친 단어 섞기
      let s1 = s0;
      if (s0.type === 'them' && s0.alts?.length) {
        const vmap = stats.current.variant || (stats.current.variant = {});
        if (!(s0.idx in vmap)) vmap[s0.idx] = (stats.current.again || again) ? 1 + Math.floor(Math.random() * s0.alts.length) : Math.floor(Math.random() * (s0.alts.length + 1));
        const a = vmap[s0.idx] ? s0.alts[vmap[s0.idx] - 1] : null;
        if (a) s1 = { ...s0, line: { ...s0.line, ja: a.ja, ko: a.ko, mean: a.mean, ...(a.clues ? { clues: a.clues } : {}) }, keys: a.keys, casual: isCasual(a.ja), std: a.std || null, meanings: a.meanings || s0.meanings, spareMeanings: a.spareMeanings || s0.spareMeanings };
      }
      // 오사카 말 (concept 11-94): 켜져 있으면 보통 대화도 오사카 말 버전으로. 뜻 · 뜻 보기는 원래 줄 그대로
      if (s0.type === 'them') {
        // 하카타 말 · 홋카이도 말도 같은 방식 (concept 11-139). 여행지 말을 먼저 골라요
        if (!Array.isArray(stats.current.dia)) stats.current.dia = dialectList(store.s.settings, dialectAreas(tripState(store.s.trip)));
        const dk = stats.current.dia.find((d) => s0[d]);
        const k = dk && s0[dk];
        if (k) s1 = { ...s0, line: { ...s0.line, ja: k.ja, ko: k.ko }, keys: k.keys, casual: isCasual(k.ja), std: { ja: s0.line.ja, ko: s0.line.ko }, dialect: DIALECT_NAME[dk] };
        else if (s1.std) s1 = { ...s1, dialect: DIALECT_NAME.kansai };
        // 내 이름 (concept 11-133): 예약한 곳 · 친해진 사람은 "손님" 대신 내 이름을 불러요. 뜻 · 뜻 보기는 그대로
        const nm = nameLine(talk.id, s0.idx, myCall(store.s.myName));
        if (nm) s1 = { ...s1, line: { ...s1.line, ja: nm.ja + s1.line.ja, ko: nm.ko + s1.line.ko }, named: true };
      }
      // 맞는 대답은 Lv1~2 둘, Lv3부터 하나만 보기에 (판마다 다른 걸로, concept 11-129)
      if (s0.type === 'me') s1 = trimOk(s1, level);
      mmap[s0.idx] = mixMissed(s1, missedKeys);
    }
    return mmap[s0.idx];
  };
  // 가지: 고른 대답의 꼬리표(go)에 맞는 차례만 지나가요
  const nextIdx = (from, tags = stats.current.tags || []) => {
    const all = talk?.steps || [];
    for (let j = from + 1; j < all.length; j++) if (!all[j].when || tags.includes(all[j].when)) return j;
    return -1;
  };
  // 주변 소리: 대화하는 동안만. 다른 앱에 가 있는 동안은 멈춰요
  useEffect(() => {
    if (!talk || done || resumeAsk || !noise) return undefined;
    const on = () => (document.visibilityState === 'visible' ? startNoise(noiseKind(talk.id), noise) : stopNoise());
    on();
    document.addEventListener('visibilitychange', on);
    return () => { document.removeEventListener('visibilitychange', on); stopNoise(); };
  }, [talk, done, resumeAsk, noise]);
  // 귀로만을 중간에 끄면 이 대화는 글자를 보여 주고, 귀 도장은 붙지 않아요
  const earOff = () => {
    stats.current.ear = false;
    setEar(false);
    toast('귀로만을 껐어요. 이 대화는 글자를 보여 줘요');
  };
  /** 귀로만 판에서 막히면 그 차례만 글자 보기 (튕김으로 세지 않아요) */
  const peekText = () => {
    if (!ready() || ph.peek || ph.solved) return;
    stats.current.earPeek = (stats.current.earPeek || 0) + 1;
    setPh({ ...ph, peek: true });
  };
  const noiseOff = () => {
    stats.current.noise = 0; // 중간에 끄면 시끄러운 곳 표시는 붙지 않아요
    setNoise(0);
    toast('주변 소리를 껐어요. 내 정보에서 다시 켤 수 있어요');
  };
  useEffect(() => {
    if (talk) document.title = `${talk.place} · OracyBlock`;
  }, [talk]);
  const step = picking ? null : eff(talk?.steps[si]);
  const steps = talk?.steps || [];
  // 화면이 낮은 휴대폰(아이폰 SE 등)은 무대를 조금 낮게
  const bigText = typeof document !== 'undefined' && document.documentElement.dataset.text === 'big'; // 글자 크게 (concept 11-131): 무대를 낮춰 보기 5개가 한 화면에
  const stageH = (talk?.reco || talk?.how || talk?.picks || talk?.lost || talk?.olds || talk?.secs) && !done && typeof window !== 'undefined' && window.innerHeight < 600 ? 56 : typeof window === 'undefined' ? 200 : window.innerHeight < 600 ? (bigText ? 60 : 88) : window.innerHeight < 700 ? (bigText ? 84 : 118) : bigText ? 150 : 200; // 아주 낮은 화면(SE 1세대)은 탑 무대를 더 낮게
  const small = stageH < 200;

  // 차례가 바뀔 때마다 이 기기에 기억해 둬요 (나갔다 와도 이어 하기)
  useEffect(() => {
    if (!talk || done || resumeAsk || (picking ? !stats.current.asked?.length : si === 0 && !asks)) return; // 물어보는 대화는 다시 고르러 온 때도 기억해요
    if (bricks.every((b) => b.path)) return; // 대답하기 판에서 열기만 하고 나가면 "하던 대화"로 남기지 않아요
    const s = stats.current;
    if (playId.current && si > 0) quiet(`/plays/${playId.current}/at`, { method: 'POST', body: { i: si } }); // 어디서 멈췄는지 (concept 11-25)
    saveResume(talk.id, {
      playId: playId.current,
      si,
      ...(picking ? { pick: true } : {}),
      bricks: bricks.map((b) => ({ tone: b.tone, shine: b.shine, tilt: b.tilt, missing: b.missing, gone: b.gone, path: b.path })),
      // mix(차례마다 섞은 보기)는 크고, 대사가 바뀌면 낡아서 빼요. 이어 할 때 다시 만들어요
      stats: { ...s, mix: undefined, missed: [...s.missed.values()] },
    });
  }, [si, picking]); // eslint-disable-line react-hooks/exhaustive-deps

  // 새 차례: 맨 위(탑)부터 보이게. 낮은 화면은 머리줄을 넘겨 탑을 맨 위로 (탑 → 말풍선 → 문제 → 보기 5개가 한 화면에)
  const autoY = useRef(-1); // 마지막으로 앱이 맞춘 스크롤 위치 (사람이 움직였는지 보려고)
  const toTop = () => {
    const el = document.querySelector('.stage');
    window.scrollTo(0, small && el ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - 6) : 0);
    autoY.current = window.scrollY;
  };
  // 낮은 화면: 탑부터 맞춘 뒤에도 마지막 보기가 화면 밖이면 (글꼴이 큰 휴대폰, 긴 질문) 그만큼 더 내려가요.
  // 탑은 조금 가려져도 되지만 상대 말풍선은 가리지 않아요
  const fitOpts = (told) => {
    const all = document.querySelectorAll('.opts > *');
    const last = all[all.length - 1];
    if (!small || !last) return;
    const gap = last.getBoundingClientRect().bottom - (window.innerHeight - 8);
    const chat = document.querySelector('.tk-chat');
    const room = chat ? chat.getBoundingClientRect().top - 4 : 0;
    // 튕긴 보기가 두세 줄이면 말풍선 윗부분까지는 가려도 돼요 (방금 읽은 말이고, 소리가 이어서 다시 나와요)
    if (gap > 0 && (room > 0 || told)) window.scrollBy(0, told ? Math.min(gap, Math.max(0, room) + 48) : Math.min(gap, room));
    autoY.current = window.scrollY;
  };
  /** 새 차례 화면 맞추기. 사람이 그새 직접 움직였으면 그대로 둬요 */
  const settle = () => {
    if (autoY.current >= 0 && Math.abs(window.scrollY - autoY.current) > 40) return;
    toTop();
    fitOpts();
  };
  // 알아듣거나 대답한 뒤: 브릭이 탑에 떨어지는 걸 먼저 보고, 다음 버튼이 화면 밖이면 그 버튼까지 살살 내려가요 (아이폰 SE, concept 11-53)
  const resultKey = ph.solved ? 'them' : ph.result && ph.result.kind !== 'near' ? ph.result.kind + (ph.reacted ? 'r' : '') : '';
  const showNext = (y0, smooth = true) => {
    const btn = document.querySelector('.result .ob-btn.coral');
    if (!btn || Math.abs(window.scrollY - y0) > 40) return; // 그새 직접 움직였으면 그대로
    const gap = btn.getBoundingClientRect().bottom - (window.innerHeight - 12);
    if (gap > 0) window.scrollBy({ top: gap, behavior: smooth ? 'smooth' : 'auto' });
  };
  useEffect(() => {
    if (!resultKey) return;
    const y0 = window.scrollY;
    later(ph.reacted ? 350 : 900, () => showNext(y0));
  }, [resultKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // 맞히면 저절로 다음으로 (시안 18 A, concept 11-129): 고르는 것만 누르게. 단어 · 내 대답 소리가 끝나면 넘어가요.
  // 두 번 튕겨 답을 볼 때 · 어색한 대답은 읽을 게 있어서 지금처럼 버튼으로
  const autoOn = st.settings.autoNext !== false;
  // 둘이 할 때: 다음 문제로 가기 전에는 저절로 넘기지 않고 "민지에게 건네기" (폰을 건넨 뒤에 소리가 나게)
  const duoS = two ? stats.current.duo : null;
  const handOn = (() => {
    if (!duoS || done || step?.type !== 'me' || !ph.result?.placed || ph.at !== si) return false;
    const opt = ph.result.option != null ? step.options[ph.result.option] : null;
    if (opt?.react && !ph.reacted && ph.result.kind !== 'near' && ph.result.kind !== 'skip') return false;
    const go = opt?.go || step.options[0]?.go;
    return nextIdx(si, go ? [...(stats.current.tags || []), go] : undefined) !== -1;
  })();
  const autoKey = !autoOn || handOn || done || resumeAsk || !step || ph.at !== si ? ''
    : step.type === 'them' ? (ph.solved && !ph.skipped ? 'them' : '')
      : ph.result && (ph.result.kind === 'ok' || ph.result.kind === 'fixed' || ph.result.kind === 'also') ? ph.result.kind + (ph.reacted ? 'r' : '') : '';
  const autoRef = useRef({});
  useEffect(() => {
    if (!autoKey) return;
    const key = autoKey;
    const at = si;
    const t0 = Date.now();
    const tick = () => {
      const a = autoRef.current;
      if (a.key !== key || a.si !== at) return; // 그새 다른 걸 눌렀거나 차례가 바뀜
      const sy = typeof window !== 'undefined' ? window.speechSynthesis : null;
      if ((reacting.current || (sy && (sy.speaking || sy.pending))) && Date.now() - t0 < 8000) { later(250, tick); return; }
      if (a.them) a.advance(); else a.goNext();
    };
    // 이것도 통해요는 한 줄 더 읽게. 알아듣기 판은 맞힌 카드 · 내 대답을 조금 더 오래 (시안 23 A)
    const hearAuto = mode === 'hear' && (key === 'them' || ph.result?.auto);
    later((ph.told ? 1100 : 0) + (key === 'also' ? 2400 : hearAuto ? (key === 'them' ? 1700 : 2200) : key === 'them' || key === 'ok' || key === 'fixed' ? 1300 : 700), tick); // 헷갈린 말이 있으면 읽을 만큼 더
  }, [autoKey, si]); // eslint-disable-line react-hooks/exhaustive-deps
  // "소리가 안 나면…" 안내가 나오면 그만큼 아래가 밀려 내려가요. 낮은 화면은 다시 맞춰요 (빨리 맞혀서 결과가 먼저 나왔으면 다음 버튼을)
  useEffect(() => {
    if (!small || !needTap) return;
    if (!resultKey) settle();
    else later(1300, () => showNext(window.scrollY, false)); // 버튼이 화면 밖일 때만 내려가요
  }, [needTap]); // eslint-disable-line react-hooks/exhaustive-deps

  // 튕기면 "퉁!" 한 줄이 생기고, 튕긴 보기가 두세 줄로 바뀌면 그만큼 밀려요. 낮은 화면은 다섯째 보기가 보이게 다시 맞춰요 (concept 11-153)
  useEffect(() => {
    if (small && ph.n > 0 && !resultKey) { toTop(); fitOpts(true); }
  }, [ph.n]); // eslint-disable-line react-hooks/exhaustive-deps

  // 새 차례가 되면 상대 말을 들려줘요
  useEffect(() => {
    if (picking && !done && !resumeAsk) { setNeedTap(false); later(30, () => window.scrollTo(0, 0)); return; }
    if (!step || done || resumeAsk) return;
    setNeedTap(false);
    if (!(stats.current.path || []).includes(si)) stats.current.path = [...(stats.current.path || []), si];
    // 대답하기 판: 상대 말은 뜻까지 보여 주고 바로 내 차례로 (이 차례 브릭 자리는 안 보이는 빈자리). 한국말로 뭐냐고 묻는 줄(concept 11-161)은 어느 판이든 바로 내 차례
    if ((mode === 'reply' || step.kr) && step.type === 'them') {
      const nj = nextIdx(si);
      if (nj !== -1) {
        setBricks((b) => [...b, { tone: 'mint', gone: true, path: true, key: 'r' + si }]);
        setSi(nj);
        return;
      }
    }
    autoY.current = -1;
    later(30, toTop);
    // 낮은 화면: 처음엔 보기가 아직 안 그려져 페이지가 짧아서 끝까지 못 내려가요. 보기가 나온 뒤 한 번 더 (사용자가 그새 움직였으면 그대로)
    if (small) later(450, settle);
    if (step.type === 'them') {
      setPh({ at: si, set: 0, wrong: 0, hint: false, solved: false, fb: '', shake: -1, n: 0 });
      // 링크로 바로 들어와 아직 한 번도 누르지 않았으면 브라우저가 소리를 막아요 (크롬은 곧 아예 못 하게 해요). 그땐 바로 재생 버튼을 반짝
      const ua = typeof navigator !== 'undefined' ? navigator.userActivation : null;
      if (ua && !ua.hasBeenActive) later(350, () => setNeedTap(true));
      else later(two && si > 0 ? 1300 : 350, () => say(step.line.ja, rate, false, step.who)); // 둘이 할 때는 폰을 건네는 동안 잠깐 기다려요
      // 아이폰은 누르지 않으면 소리가 안 날 때가 있어요 → 듣기 버튼을 반짝
      later(two && si > 0 ? 1850 : 900, () => {
        const sy = window.speechSynthesis;
        if (sy && !sy.speaking && !sy.pending) setNeedTap(true);
      });
    } else if (mode === 'hear' && !step.mine) {
      // 알아듣기 판: 내 대답은 맞는 대답 중 하나로 저절로 (말풍선 + 소리). 이 차례 브릭 자리는 빈자리
      const oi = Math.floor(Math.random() * step.options.length);
      const o = step.options[oi];
      setBricks((b) => [...b, { tone: 'coral', gone: true, path: true, key: 'h' + si }]);
      // 바로 앞 차례에서 뜻을 맞혔으면 그 카드를 이어 써요 (시안 23 A): 제목은 그대로, 단어는 한 줄로 줄이고 내 대답 단어를 아래에
      const heard = ph.at === si - 1 && ph.solved ? (two ? duoTitle(stats.current.duo, si - 1, ph.wrong) : themTitle(ph)) : null;
      setPh({ at: si, result: { kind: 'ok', option: oi, picked: o.natural.ko, placed: true, auto: true, heard }, told: heard ? ph.told : null, fb: '', shake: -1, n: 0, wrong: 0 });
      later(400, () => speak(o.natural.ja, rate));
    } else {
      // 알아듣고 대답하기 판 (시안 24 A): 맞힌 카드 제목 · 단어 한 줄을 남기고 그 아래에 대답 보기
      const heard = (mode === 'both' || mode === 'hear') && !step.opener && ph.at === si - 1 && ph.solved ? themTitle(ph) : null;
      setPh({ at: si, result: null, fb: '', shake: -1, n: 0, wrong: 0, heard });
      // 대답하기 판: 상대 말을 여기서 들려줘요
      const pt = mode === 'reply' || step.kr ? eff(steps[si - 1]) : null;
      if (pt?.type === 'them') {
        const ua = typeof navigator !== 'undefined' ? navigator.userActivation : null;
        if (ua && !ua.hasBeenActive) later(350, () => setNeedTap(true));
        else later(350, () => say(pt.line.ja, rate, false, pt.who));
      }
    }
  }, [si, done, resumeAsk, picking]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!talk) {
    return (
      <div className="page">
        <p>대화를 찾지 못했어요.</p>
        <Link to="/learn" className="ob-btn"><span className="t">학습으로</span></Link>
      </div>
    );
  }

  const partner = talk.partner;
  const duo = !!talk.partner2; // 두 사람 대화 (concept 11-136)
  const nameOf = (who) => (who === 2 && talk.partner2) || talk.partner;
  const both = duo ? `${talk.partner} · ${talk.partner2}` : talk.partner; // 대화 끝 문장
  const prevThem = step?.type === 'me' && !asks ? eff(steps[si - 1]) : null;
  // 둘 다 판 맞힌 카드 (MePanel과 같은 조건)
  const hbOn = !done && step?.type === 'me' && !step.opener && !step.fixup && !step.feel && !step.guess && !!ph.heard && !!prevThem?.keys?.length && !small;

  // 차례별 기록 (관리자 화면 "어려운 차례"): w 튕긴 횟수 · s 두 번 튕겨 넘어감 · h 힌트 · n 어색한 대답
  const mark = (idx, v) => {
    stats.current.turns = { ...(stats.current.turns || {}), [idx]: { w: 0, s: 0, h: 0, n: 0, ...v } };
  };
  /** 이번 차례 브릭 놓기. 물어보는 대화는 제 차례 자리에 (사이는 빈자리로 남아요) */
  const putBrick = (x) => setBricks((b) => {
    if (!asks) return [...b, { ...x, key: b.length }];
    const n = b.slice();
    n[si] = { ...x, key: si };
    return n;
  });
  const place = (brick) => {
    resultAt.current = Date.now();
    putBrick({ ...brick, cls: brick.tilt ? 'b-tilt' : 'b-drop' });
    sfx(brick.tilt ? 'tilt' : 'snap', 0.3);
  };
  const fly = (tone, shine) => {
    setMover({ tone, shine, n: Date.now() });
    sfx('bounce', 0.3);
    stats.current.bounces++;
    later(950, () => setMover(null));
  };

  // ---------- 상대 말: 뜻 맞히기 ----------
  // 튕긴 보기는 그 자리에서 바뀌어요 (시안 42 C, concept 11-153): 뜻을 골랐으면 그 말의 소리, 대답을 골랐으면 그 말의 뜻
  const tellOn = st.settings.tellMiss !== false;
  /** 이미 바뀐 보기를 또 누르면 튕기지 않고 그 말만 다시 들려줘요 */
  const retell = (i) => {
    if (ph.told?.i !== i) return false;
    telling.current++;
    unlock(); speak(ph.told.t.ja, rate * 0.9);
    return true;
  };
  // ph.at = 이 상태가 몇 번째 차례 것인지. 새 차례로 넘어간 직후 한순간은 앞 차례 상태가 남아 있어서, 그때 누른 건 받지 않아요
  const ready = () => ph.at === si;
  const pickMeaning = (m, i) => {
    if (!ready() || ph.solved || placedAt.current === si) return null;
    if (m === (step.mis ? step.mis.a : step.line.mean)) { // 말이 엇갈린 차례는 "나를 어떻게 알까요?"의 답 (concept 11-151)
      telling.current++;
      placedAt.current = si;
      const missed = ph.wrong > 0 && !two; // 둘이 할 때 구해 준 브릭은 온전해요
      if (two && duoIMissed(duoS, ph.wrong)) step.keys.forEach((w) => stats.current.missed.set(w.key, w)); // 복습에는 내가 놓친 것만
      if (two) stats.current.duo = duoPlace(duoS, si, ph.wrong);
      if (missed) step.keys.forEach((w) => stats.current.missed.set(w.key, w));
      if (missed) stats.current.fixes.push({ turnIdx: step.idx, kind: 'hole', prev: '' });
      if (ph.hint) stats.current.hints++;
      mark(step.idx, { w: ph.wrong, h: ph.hint ? 1 : 0 });
      if (stats.current.ear) { stats.current.earAll = (stats.current.earAll || 0) + 1; if (!ph.peek) stats.current.earN = (stats.current.earN || 0) + 1; }
      place({ tone: 'mint', tilt: ph.hint, missing: missed ? '1' : '' });
      setPh({ ...ph, solved: true, fb: '' });
      if (autoOn && step.keys[0]) later(450, () => speak(step.keys[0].say, 0.8)); // 저절로 넘길 땐 꼭 들어야 할 단어를 한 번 들려주고
    } else {
      if (sameWrongTap(`m${si}:${i}`) || retell(i)) return null;
      const t = tellOn && !step.mis ? meanLine(m, talk.id) : null;
      fly('mint', false);
      if (ph.wrong + 1 >= 2) return skipMeaning(i, t);
      setPh({ ...ph, wrong: ph.wrong + 1, shake: i, n: ph.n + 1, fb: t ? TELL_FB.hear : '퉁! 튕겨 나갔어요. 한 번 더 들어 보세요.', told: t ? { i, t } : null });
      const at = ++telling.current;
      const again = () => { if (telling.current === at) say(step.line.ja, rate * 0.8, false, step.who); };
      // 내가 고른 말부터 들려주고, 이어서 원래 말을 천천히 (견줘 들을 수 있게). 그새 맞히거나 다른 걸 누르면 그만
      if (t) later(two ? 1500 : 600, () => { if (telling.current === at) speakAs(t.ja, rate * 0.95, faceFor(talk, step.who)).then(() => later(350, again)); });
      else later(two ? 1900 : 1000, again);
    }
    return null;
  };
  // 뜻 맞히기도 두 번 튕기면 뜻을 보여 주고 넘어가요. 이 차례 민트 브릭은 못 쌓아요 (고치기에 "빠진 뜻")
  const skipMeaning = (i, t) => {
    telling.current++;
    placedAt.current = si;
    resultAt.current = Date.now();
    step.keys.forEach((w) => stats.current.missed.set(w.key, w));
    stats.current.fixes.push({ turnIdx: step.idx, kind: 'skip', prev: '' });
    if (two) stats.current.duo = duoSkip(duoS, si);
    mark(step.idx, { w: ph.wrong + 1, s: 1, h: ph.hint ? 1 : 0 });
    if (stats.current.ear) stats.current.earAll = (stats.current.earAll || 0) + 1;
    putBrick({ tone: 'mint', gone: true });
    setPh({ ...ph, wrong: ph.wrong + 1, shake: i, n: ph.n + 1, fb: '', solved: true, skipped: true, told: t ? { i, t } : ph.told });
  };

  // ---------- 맞혀 보라고 할 때 (concept 11-156): 부르고, 힌트를 듣고, 힌트에 맞게 다시 불러요 ----------
  const gNow = ph.g || newGuess();
  /** 맞혔거나 졌다고 했을 때: 코랄 브릭을 놓고 답을 들어요 */
  const guessEnd = (g, i, give) => {
    placedAt.current = si;
    stats.current.chooseN++;
    stats.current.okN++;
    stats.current.guess = { calls: g.calls, hints: g.hints, ...(give ? { give: i } : {}) };
    mark(step.idx, { w: ph.wrong || 0 });
    place({ tone: 'coral', shine: !give });
    setPh({ ...ph, g, wrong: ph.wrong || 0, fb: '', result: { kind: 'ok', option: i, picked: give ? '코-상!' : step.options[i].natural.ko, placed: true, title: give ? '답을 들어 볼까요' : `딸깍! ${g.calls.length}번 만에 맞혔어요`, ...(give ? { own: { ja: '降参！', mean: '졌어요!' } } : {}) } });
    if (autoOn) later(400, () => speak(give ? '降参！' : step.options[i].natural.ja, rate));
  };
  const pickGuess = (i) => {
    if (!ready() || ph.result?.placed || placedAt.current === si) return;
    const r = callGuess(step.guess, gNow, i);
    if (r.kind === 'hit') { telling.current++; guessEnd(r.g, i, false); return; }
    const at = ++telling.current;
    if (r.kind === 'miss') {
      if (sameWrongTap(`g${si}:${i}`)) { telling.current--; return; }
      fly('coral', true);
      stats.current.missed.set(r.line.key.key, r.line.key);
      const miss = (gNow.miss || 0) + 1;
      setPh({ ...ph, g: { ...gNow, told: r.line, miss, dim: miss > 1 }, wrong: (ph.wrong || 0) + 1, shake: i, n: ph.n + 1, fb: '퉁! 힌트와 안 맞아요.' });
      later(700, () => { if (telling.current === at) say(r.line.ja, rate * 0.8, false, prevThem?.who); });
      return;
    }
    const line = r.g.hints[r.g.hints.length - 1].line;
    setPh({ ...ph, g: { ...r.g, told: null, miss: 0, dim: false }, shake: -1, fb: '' });
    speak(step.options[i].natural.ja, rate).then(() => later(200, () => { if (telling.current === at) say(line.ja, rate, false, prevThem?.who); }));
  };
  /** 힌또!: 튕김 없이 힌트의 뜻을 봐요. 복습에는 넣어요 */
  const askHint = () => {
    const line = gNow.hints[gNow.hints.length - 1]?.line;
    if (!ready() || !line || ph.result?.placed) return;
    telling.current++;
    stats.current.missed.set(line.key.key, line.key);
    stats.current.hints++;
    setPh({ ...ph, g: { ...gNow, told: line }, fb: '' });
    say(line.ja, rate * 0.75, false, prevThem?.who);
  };
  const giveGuess = () => {
    if (!ready() || ph.result?.placed || placedAt.current === si) return;
    telling.current++;
    guessEnd(gNow, giveUp(gNow), true);
  };

  // ---------- 내 차례: 하고 싶은 대답을 골라요 (말하기·글자 입력은 뺐어요, concept 11-5) ----------
  const pickAnswer = (o, i) => {
    if (!ready() || (mode === 'hear' && !step.mine)) return; // 알아듣기 판은 대답을 고르지 않아요 (먼저 말 걸기 첫마디는 골라요)
    const r = ph.result;
    const fixing = r?.kind === 'near' && r.placed;
    if (r?.placed && !fixing) return;
    if (!fixing && placedAt.current === si) return; // 이미 쌓은 차례 (두 번 누름)
    if (o.kind === 'ok' || o.kind === 'also' || o.kind === 'near') telling.current++;
    if (o.kind === 'ok') {
      if (fixing) {
        // 비뚤어진 브릭을 다시 골라 바로 세우기
        setBricks((b) => b.map((x, j) => (j === b.length - 1 ? { ...x, tilt: false, cls: 'b-stand' } : x)));
        sfx('snap');
        setPh({ ...ph, result: { kind: 'fixed', option: o.option, picked: o.ko, placed: true }, fb: '' });
        return;
      }
      placedAt.current = si;
      stats.current.chooseN++;
      stats.current.okN++;
      if (two) stats.current.duo = duoPlace(duoS, si, ph.wrong || 0);
      mark(step.idx, { w: ph.wrong || 0 });
      if (step.kr) setBricks((b) => b.map((x, j) => (j === si - 1 ? { tone: 'mint', cls: 'b-drop', key: x.key } : x))); // 묻는 말도 알아들은 거라 그 자리까지 두 칸 (concept 11-161)
      place({ tone: 'coral', shine: true });
      setPh({ ...ph, result: { kind: 'ok', option: o.option, picked: o.ko, placed: true }, fb: '' });
      if (autoOn) later(400, () => (step.kr ? speakKo(o.ko, rate) : speak(o.ja, rate))); // 저절로 넘길 땐 내 대답을 한 번 들려주고
      return;
    }
    // 틀린 보기 자리에 있지만 사실 통하는 말: 튕기지 않고 브릭은 바로 서요. 더 자연스러운 대답을 한 줄 (시안 18 B, concept 11-129)
    if (o.kind === 'also') {
      // 더 자연스러운 말은 뜻이 가장 가까운 맞는 대답으로 ("네, 관광이에요" → "네, 여행이에요")
      const grams = (t) => new Set([...t.replace(/[\s,.!?…]/g, '')].map((c, k, a) => c + (a[k + 1] || '')));
      const near = (m) => { const a = grams(o.mean), b = grams(m); let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); };
      const nat = [...step.options].sort((x, y) => near(y.natural.mean) - near(x.natural.mean))[0].natural;
      if (fixing) {
        setBricks((b) => b.map((x, j) => (j === b.length - 1 ? { ...x, tilt: false, cls: 'b-stand' } : x)));
        sfx('snap');
        setPh({ ...ph, result: { kind: 'also', picked: o.ko, own: o, nat, placed: true }, fb: '' });
        return;
      }
      placedAt.current = si;
      stats.current.chooseN++;
      stats.current.okN++;
      if (two) stats.current.duo = duoPlace(duoS, si, ph.wrong || 0);
      mark(step.idx, { w: ph.wrong || 0 });
      place({ tone: 'coral', shine: true });
      setPh({ ...ph, result: { kind: 'also', picked: o.ko, own: o, nat, placed: true }, fb: '' });
      if (autoOn) later(400, () => speak(nat.ja, rate)); // 더 자연스러운 말을 들려주고 넘어가요
      return;
    }
    if (o.kind === 'near') {
      if (fixing) {
        sfx('thud');
        setPh({ ...ph, shake: i, n: ph.n + 1, fb: '이것도 살짝 어색해요. 다른 대답을 골라 보세요.' });
        return;
      }
      placedAt.current = si;
      stats.current.chooseN++;
      stats.current.nearN++;
      if (two) stats.current.duo = duoPlace(duoS, si, ph.wrong || 0);
      mark(step.idx, { w: ph.wrong || 0, n: 1 });
      place({ tone: 'coral', shine: true, tilt: true });
      setPh({ ...ph, result: { kind: 'near', near: o.near, picked: o.ko, placed: true }, fb: '' });
      return;
    }
    if (retell(i)) return;
    const t = tellOn ? sayMean(o) : null;
    if (fixing) {
      sfx('thud');
      setPh({ ...ph, told: t ? { i, t } : null, shake: i, n: ph.n + 1, fb: '이 대답은 안 맞아요. 다른 걸 골라 보세요.' });
      return;
    }
    if (sameWrongTap(`a${si}:${i}`)) return;
    fly('coral', true);
    const wrong = (ph.wrong || 0) + 1;
    if (wrong >= 2) {
      placedAt.current = si;
      resultAt.current = Date.now();
      // 두 번 튕기면 답을 보여 주고, 이 차례 코랄 브릭은 못 쌓고 넘어가요 (자리만 비워 둬서 고치기에서 다시 끼울 수 있게)
      stats.current.chooseN++;
      step.options.forEach((op) => op.words.slice(0, 1).forEach((w) => stats.current.missed.set(w.key, w)));
      stats.current.fixes.push({ turnIdx: step.idx, kind: 'skip', prev: o.ko });
      if (two) stats.current.duo = duoSkip(duoS, si);
      mark(step.idx, { w: wrong, s: 1 });
      putBrick({ tone: 'coral', gone: true });
      setPh({ ...ph, wrong, shake: i, n: ph.n + 1, fb: '', told: t ? { i, t } : ph.told, result: { kind: 'skip', picked: o.ko, placed: true } });
      return;
    }
    if (t) { const at = ++telling.current; later(600, () => { if (telling.current === at) speak(t.ja, rate * 0.95); }); }
    setPh({ ...ph, told: t ? { i, t } : null, wrong, shake: i, n: ph.n + 1, fb: asks ? '퉁! 그걸 묻는 말이 아니에요. 한 번 더 골라 보세요.' : step.fixup ? '퉁! 그러면 계속 잘못 알아요.' : step.kr ? (t ? TELL_FB.hear : '퉁! 물어본 단어가 아니에요.') : step.keep ? '퉁! 그러면 비밀이 새요.' : step.old ? '퉁! 얘기에 안 나온 말이에요.' : step.lost ? '퉁! 설명에 안 맞는 말이에요.' : step.pick ? '퉁! 둘 중에 하나를 불러 주면 돼요.' : step.why ? '퉁! 고른 까닭이 아니에요.' : step.joke ? '퉁! 여기서 할 말이 아니에요. 한 번 더 골라 보세요.' : step.feel ? '퉁! 지금 마음에는 안 맞는 말이에요.' : step.opener ? '퉁! 이 장면엔 안 맞는 말이에요.' : t ? TELL_FB.mean : '퉁! 이 대답은 튕겨 나가요. 한 번 더 골라 보세요.' });
  };

  const goNext = () => {
    if (!ready() || tooSoon()) return;
    stopSpeaking();
    if (reacting.current) { sayN.current++; reacting.current = false; setTalking(false); } // 둘째 사람 맞받기는 그만
    if (step.type === 'me') {
      const opt = ph.result?.option != null ? step.options[ph.result.option] : null;
      if (opt?.react && !ph.reacted && ph.result?.kind !== 'near' && ph.result?.kind !== 'skip') {
        setPh({ ...ph, reacted: true });
        sayReact(opt, eff(steps[si - 1])?.who);
        return;
      }
      stats.current.answers = { ...(stats.current.answers || {}), [step.idx]: ph.result?.kind === 'skip' ? null : ph.result?.picked || '' };
      const last = asks ? bricks[si] : bricks[bricks.length - 1];
      if (last?.tilt && !last.gone) stats.current.fixes.push({ turnIdx: step.idx, kind: 'tilt', prev: ph.result?.picked || '' });
    }
    advance();
  };
  // 다음 차례로. 가지에서 건너뛴 차례는 안 보이는 빈자리(path)로 채워서 브릭 번호 = 차례 번호를 지켜요 (고치기가 이 번호를 써요)
  const advance = () => {
    if (!ready() || tooSoon() || movedFrom.current === si) return null; // 다음 버튼을 두 번 누름 · 아직 준비 안 된 차례 · 결과가 막 뜸
    movedFrom.current = si;
    // 물어보는 대화: 대답까지 들었으면 다시 궁금한 것 고르기로. 다 물었으면 마무리
    if (asks && step.type === 'them') {
      const asked = [...(stats.current.asked || []), si >> 1];
      stats.current.asked = asked;
      if (asked.length >= asks.length) return finish();
      setPicking(true);
      return null;
    }
    let tags = stats.current.tags || [];
    if (step.type === 'me') {
      const opt = ph.result?.option != null ? step.options[ph.result.option] : null;
      const go = opt?.go || step.options[0]?.go;
      if (go && !tags.includes(go)) tags = [...tags, go];
      stats.current.tags = tags;
    }
    const nj = nextIdx(si, tags);
    if (nj === -1) return finish();
    if (nj > si + 1) setBricks((b) => [...b, ...Array.from({ length: nj - si - 1 }, (_, k) => ({ tone: 'mint', gone: true, path: true, key: 'p' + (si + 1 + k) }))]);
    setSi(nj);
    return null;
  };

  /** 궁금한 것 하나 고르기 */
  const pickAsk = (k) => {
    if (!picking || resumeAsk || (stats.current.asked || []).includes(k)) return;
    unlock();
    setPicking(false);
    setSi(2 * k);
  };

  autoRef.current = { key: autoKey, si, them: step?.type === 'them', goNext, advance };

  const finish = async () => {
    if (finishing.current) return; // 마무리를 두 번 누름 (탑 꼭대기를 두 번 얹거나 두 번 보내지 않게)
    finishing.current = true;
    const cap = { tone: 'yellow', cls: 'b-drop', key: 'cap' };
    const finalBricks = [...bricks, cap];
    setBricks(finalBricks);
    sfx('snap', 0.3);
    setDone(true);
    clearResume(talk.id);
    const s = stats.current;
    // 내 귀 배수: 듣는 판(알아듣기 · 둘 다)만 세요. 대답하기 판 튕김은 대답을 고른 거라서요
    if (!two && store.s.settings.earAuto !== false && (s.mode || mode) !== 'reply') {
      const ne = nextEar(store.s.ear, s.bounces);
      store.set({ ear: { f: ne.f, hist: ne.hist } });
      setEarChange(ne.change);
    }
    const words = pathWords();
    const body = {
      crooked: finalBricks.some((b) => b.tilt || (b.gone && !b.path)),
      bounces: s.bounces, hints: s.hints, speakN: s.speakN, writeN: s.writeN, chooseN: s.chooseN, okN: s.okN, nearN: s.nearN, rescueN: s.rescueN,
      bricks: JSON.stringify(finalBricks.map((b) => ({ t: b.tone, s: b.shine ? 1 : 0, k: b.tilt ? 1 : 0, m: b.missing || '', ...(b.gone ? { g: 1 } : {}), ...(b.path ? { p: 1 } : {}) }))),
      words: [
        ...words.filter(isReviewWord).map((w) => ({ key: w.key, ko: w.ko, mean: w.mean, say: w.say, missed: s.missed.has(w.key) })),
        ...Object.keys(s.repairs || {}).filter((k) => REPAIR[k]).map((k) => ({ ...REPAIR[k].word, missed: false })), // 써 본 되묻기 (concept 11-99)
      ],
      fixes: s.fixes,
      turns: Object.entries(s.turns || {}).map(([i, v]) => ({ i: Number(i), w: v.w || 0, s: v.s || 0, h: v.h || 0, n: v.n || 0, v: two ? -1 : s.variant?.[i] || 0 })), // v: 들은 말투 (그때와 지금, concept 11-157)
      noise: noiseLevel(s.noise),
      ...(s.ear ? { ear: s.earN || 0, earPeek: s.earPeek || 0 } : {}), // 귀로만 판 (concept 11-142)
    };
    // 인터넷이 끊겨 못 보냈으면 기기에 두었다가 다시 이어지면 보내요 (lib/outbox.js)
    if (await finishPlay({ playId: playId.current, talkId: talk.id, level, mode: s.mode, body })) {
      const prog = await quiet('/progress');
      if (prog && talk.arc) setArcPlays(prog.plays);
      if (prog) {
        setEndProg(prog);
        if (prog.finishedToday > prog.dayCap) setCapNote({ cap: prog.dayCap, fast: prog.speed === 'fast' });
        const lv = store.s.level;
        const c = countCorrect(prog.plays, lv);
        if (!body.crooked && level === lv && c >= 3 && lv < Math.max(...READY_LEVELS)) setLevelUp(lv + 1);
      }
    }
    // 오늘 10분 (concept 11-140): 이 대화가 오늘 10분의 대화면 다음 칸(놓친 단어 · 연습)으로
    const c10 = courseOf(store.s.today10, localDay());
    if (c10 && c10.step === 'talk' && c10.talk === talk.id) {
      const cw = courseWords(await quiet('/words'), localDay());
      const nc = afterTalk(c10, cw.length);
      store.set({ today10: nc });
      setT10({ c: nc, words: cw.slice(0, 4).map((w) => w.ko) });
    }
    // 하루 여행 (concept 11-144): 오늘 하루에 있는 대화면 그 자리를 채워요
    const nd = fillDay(store.s.dayTrip, talk.id);
    if (nd) {
      store.set({ dayTrip: nd, ...(dayFull(nd) ? { dayDone: { ...(store.s.dayDone || {}), [nd.area]: localDay() } } : {}) });
      setDayEnd(nd);
    }
    // 신칸센 긴 대화 (concept 11-149): 이 구간에서 한 대답을 기억하고 다음 역을 열어요
    if (talk.ride) {
      const nr = finishLeg(store.s.ride, talk.ride, s.tags, localDay());
      store.set({ ride: nr });
      setRideEnd(nr);
    }
    // 도전장으로 온 대화면 끝낸 기록을 보내고 보낸 사람 작품을 받아 나란히 (concept 11-95). 처음 온 사람인지 세려고 내 기록을 보낸 다음에
    if (chCode) {
      const mineCells = artCells(talk, finalBricks, s.tags).cells;
      quiet(`/challenge/${encodeURIComponent(chCode)}/play`, { method: 'POST', body: { bounces: s.bounces } })
        .then((d) => d && d.talkId === talk.id && setChVs({ data: d, cells: mineCells }));
    }
  };

  // ---------- 그리기 ----------
  // 브릭 작품 (concept 11-78): 차례마다 한 칸씩 채워져요. 다음 칸은 깜박이고, 틀리면 그 칸이 튕겨요
  const skipsBrick = (mode === 'hear' && step?.type === 'me' && !step.mine) || (mode === 'reply' && step?.type === 'them');
  const artNow = artCells(talk, bricks, stats.current.tags);
  const artTones = two ? artNow.src.map((i) => (i >= 0 && i < steps.length ? duoTone(stats.current.duo, i) : null)) : null; // 끼운 사람 색
  const artTally = done ? artCount(artNow.cells) : null;
  const repN = Object.values(stats.current.repairs || {}).reduce((a, b) => a + b, 0);

  // 이번 판에 지나간 차례의 단어만 (고른 말투·가지 기준)
  function pathWords() {
    const map = new Map();
    for (const i of stats.current.path || []) {
      const s0 = eff(steps[i]);
      if (!s0) continue;
      // 알아듣기 판은 보기를 안 보고 저절로 한 대답 하나만 들었으니 그 대답의 단어만
      const said = (stats.current.answers || {})[i];
      const heard = mode === 'hear' && s0.type === 'me' ? s0.options.filter((o) => o.natural.ko === said) : null;
      const gs = s0.guess ? stats.current.guess : null;
      const list = gs ? [...gs.hints.map((x) => x.line.key), ...[...gs.calls, gs.give].filter((k) => k != null).flatMap((k) => s0.options[k].words)] : s0.type === 'them' ? s0.keys : (heard?.length ? heard : s0.options).flatMap((o) => o.words);
      for (const w of list) if (!map.has(w.key)) map.set(w.key, w);
    }
    return map.size ? [...map.values()] : talkWords(talk);
  }
  const allWords = done ? pathWords() : [];
  // 써먹을 말 3개 (concept 11-71): 이번 판에 내가 고른 대답에서 (두 번 튕긴 차례는 빼요)
  function myPhrases() {
    const said = stats.current.answers || {};
    const out = [];
    for (const i of stats.current.path || []) {
      const s0 = steps[i];
      if (s0?.type !== 'me' || s0.guess || !said[i]) continue;
      const oi = s0.options.findIndex((o) => o.natural.ko === said[i]);
      if (oi >= 0) out.push({ key: `${talk.id}:${i}:${oi}`, talkId: talk.id, place: talk.place, turn: i, ...s0.options[oi].natural });
    }
    return out;
  }
  const useful = done ? pickUseful(myPhrases()) : [];
  // 대화 끝 (시안 15 A): 놓친 단어 먼저 · 고칠 곳이 있을 때만 [고치기] · 친구에게 보내기는 창으로
  const endWords = done ? [...allWords.filter((w) => stats.current.missed.has(w.key)), ...allWords.filter((w) => !stats.current.missed.has(w.key))] : [];
  const fixN = done ? artTally.empty + artTally.tilt + artTally.miss : 0;
  const nx = (() => {
    if (!done || !endProg || (!two && endProg.finishedToday >= endProg.dayCap)) return null;
    const n = upNext(store.s.level || 1, endProg.plays, store.s.trip);
    return n && n.id !== talk.id ? n : null;
  })();
  const nxM = nxMode || talkModeFor(st.settings.talkMode, 0);
  // 같은 얘깃거리 하나 더 (concept 11-149)
  const more = done && endProg && !two && !talk.sorry && !talk.mixup && !talk.cheer && !t10 && !dayEnd && !rideEnd ? topicMore(talk.id, store.s.level || 1, endProg.plays) : null;
  const canSend = done && !talk.ride && (!chCode || chVs?.data.mine);
  // 불이 꺼진 이자카야 (concept 11-147): 꺼진 차례 동안 무대가 어둡고, 촛불이 온 다음에는 가운데가 조금 밝아요
  const darkNow = !done && talk.dark && step && step.idx >= talk.dark[0] && step.idx < talk.dark[1];
  const candleNow = darkNow && (step.idx > talk.candle || (step.idx === talk.candle && !!ph.solved));

  // 위쪽 대화창: 상대(왼쪽 얼굴 + 말풍선) · 나(오른쪽). 가장 최근 두 마디만 (낮은 화면에서는 상대 말 차례에 내 지난 대답은 빼요)
  const face = talk.phone ? 'phone' : talk.face || FACE_OF[talk.id]; // 전화로 듣기는 얼굴 대신 전화기 (concept 11-141)
  const chat = [];
  if (!done && step && !resumeAsk) {
    const said = stats.current.answers || {};
    if (step.type === 'them' && mode === 'reply') {
      // 곧 내 차례로 넘어가요
    } else if (step.type === 'them') {
      const prev = steps[[...(stats.current.path || [])].filter((i) => i < si).pop() ?? -1];
      if (prev?.type === 'me' && prev.idx in said && !small) {
        // 지난 내 대답도 일본어 · 뜻을 그대로 남겨요 (시안 23)
        const po = said[prev.idx] ? eff(prev).options.find((o) => o.natural.ko === said[prev.idx])?.natural : null;
        chat.push({ key: 'm' + prev.idx, side: 'me', text: said[prev.idx], skipped: said[prev.idx] === null, ja: po?.ja, mean: prev.kr ? null : po?.mean });
      }
      chat.push({ key: 't' + step.idx, side: 'them', who: step.who, line: step.line, casual: step.casual, dialect: step.dialect, std: step.std, hush: step.hush, guess: !ph.solved, keys: ph.solved ? step.keys : null });
    } else if (prevThem) {
      const r = ph.at === si ? ph.result : null; // 새 차례로 넘어온 직후 한순간은 앞 차례 상태가 남아 있어요 (부르기는 보기가 다섯이라 번호가 넘쳐요)
      // 대답하기 판은 상대 말을 한글 발음 · 일본어 · 뜻 모두 (뜻은 처음부터), 나머지는 맞힌 뜻을 크게
      // 맞혀 보라고 할 때 (concept 11-156): 내가 부른 말 → 돌아온 힌트. 뜻은 튕기거나 힌또!를 누른 다음에
      const gl = step.guess && ph.g && ph.at === si ? ph.g.told || ph.g.hints[ph.g.hints.length - 1]?.line : null;
      const gc = gl && !r ? step.options[ph.g.calls[ph.g.calls.length - 1]].natural : null;
      const rOpt = r && ph.reacted && r?.option != null ? step.options[r.option] : null;
      const ro = rOpt?.react || null;
      // 상대 반응은 상대 말풍선으로 (시안 24 A). 낮은 화면 · 두 사람이 다 맞받을 때는 앞 상대 말을 빼요
      if (gc) {
        if (!small) chat.push({ key: 'g' + ph.g.calls.length, side: 'me', text: gc.ko, ja: gc.ja, mean: gc.mean });
        chat.push({ key: 'h' + gl.ja, side: 'them', who: prevThem.who, line: gl, casual: false, guess: !ph.g.told });
      } else if (gl) {
        if (!(ro && small)) chat.push({ key: 'h' + gl.ja, side: 'them', who: prevThem.who, line: gl, translated: true });
      } else if (!(ro && (small || rOpt.react2))) chat.push({ key: 't' + prevThem.idx, side: 'them', who: prevThem.who, line: prevThem.line, casual: prevThem.casual, dialect: prevThem.dialect, hush: prevThem.hush, ...(step.kr ? { guess: !r, asked: true, keys: r ? prevThem.keys : null } : { translated: mode !== 'reply' }) });
      // 맞힌 뒤에는 내 말풍선 안에 일본어 · 뜻 (결과 칸에 같은 문장을 다시 쓰지 않아요, 시안 15 B)
      const said1 = r?.own && r.kind === 'ok' ? r.own : (r?.kind === 'ok' || r?.kind === 'fixed') && r.option != null ? step.options[r.option].natural : r?.kind === 'also' ? r.own : null;
      if (!gc) chat.push({ key: 'm' + step.idx, side: 'me', text: r?.kind === 'skip' ? null : r?.placed ? r.picked : null, skipped: r?.kind === 'skip', ja: said1?.ja, mean: step.kr ? null : said1?.mean });
      if (ro) {
        const w1 = reactWho(rOpt, prevThem.who);
        chat.push({ key: 'r' + step.idx, side: 'them', who: w1, line: ro, react: true });
        if (rOpt.react2) chat.push({ key: 'r2' + step.idx, side: 'them', who: rOpt.react2.who || 3 - w1, line: rOpt.react2, react: true });
      }
    }
  }
  const meetN = stats.current.again || again;
  const correctNow = done && !bricks.some((b) => b.tilt || (b.gone && !b.path));

  return (
    <div className="page tk-page" style={{ gap: 10 }}>
      <div className="talk-top">
        <Link className="icon-btn" to="/" aria-label="나가기"><Close /></Link>
        <div className="ttl">
          {talk.place}
          <div className={'small muted' + (talk.ride ? ' tk-rdsub' : '')} style={{ fontFamily: 'var(--body)' }}>{talk.phone && !done ? <CallBar talking={talking} /> : two || asks || talk.ride ? partner : talk.partnerDesc} · Lv{level} · {asks ? '내가 물어봐요' : two ? '둘이 번갈아' : MODE_NAME[mode]}</div>
          {talk.ride && <RideLine at={done ? talk.ride : talk.ride - 1} going={!done} />}
        </div>
        <button className="icon-btn" onClick={() => setHelp(true)} aria-label="게임 방법 보기"><Question /></button>
      </div>
      {help && <Guide slides={GAME} label="게임 방법" doneLabel="알겠어요" skipLabel="닫기" onDone={() => setHelp(false)} />}

      {/* 대화 끝에 다음 대화 카드가 있으면 무대를 낮춰 한 화면에 (concept 11-130).
          둘 다 판에서 맞힌 카드가 남은 대답 차례도 무대를 낮춰 보기 5개가 한 화면에 (시안 24 A) */}
      <div className={'stage plate' + (small ? '' : ' tk-tall') + (stageH < 60 ? ' tk-thin' : '') + (hbOn && !done ? ' tk-low' : '') + (talk.photo ? ' tk-ph' : '')} style={{ boxShadow: 'none', padding: 0, height: done && t10 ? Math.min(stageH, 92) : done && (nx || dayEnd || rideEnd) ? Math.min(stageH, 108) : hbOn ? Math.min(stageH, 96) : stageH }}>
        {!done && (step?.type === 'them' ? !ph.solved : step?.kr && !(ph.at === si && ph.result)) && !rep && (
          <div className="tk-tools">
            <button className="pill tk-rp" onClick={() => doRepair('again')} aria-label={`${nameOf(step.who)}에게 한 번 더 말해 달라고 하기 (${REPAIR.again.ko})`}><span className="play-dot sm"><Play size={10} /></span>{REPAIR.again.short}</button>
            <button className="pill tk-rp" onClick={() => doRepair('slow')} aria-label={`${nameOf(step.who)}에게 천천히 말해 달라고 하기 (${REPAIR.slow.ko})`}><span className="play-dot sm"><Play size={10} /></span>{REPAIR.slow.short}</button>
          </div>
        )}
        {!done && rep && (
          <div className={'tk-rep ' + rep.who} aria-live="polite">
            {rep.who === 'me' ? REPAIR[rep.kind].ko : <>{REPAIR[rep.kind].ack.ko}{rep.kind === 'slow' ? ' 천천히 다시 말해요' : ' 한 번 더 말해요'}</>}
          </div>
        )}
        {!done && (noise > 0 || ear || (step?.type === 'them' && !ph.solved && !rep)) && (
          <div className="tk-rt">
            {ear && (
              <button className="pill tk-eo-pill" onClick={earOff} aria-label="귀로만 끄기 (상대 말 글자를 보여 줘요)">
                <span className="tk-eo-ic" aria-hidden="true">귀</span>귀로만
              </button>
            )}
            {noise > 0 && (
              <button className="pill tk-nz" onClick={noiseOff} aria-label={`주변 소리 끄기 (지금 ${NOISE_KIND[noiseKind(talk.id)].sounds}, ${noise === 2 ? '많이' : '조금'})`}>
                <span className="tk-nz-wave" aria-hidden="true"><i /><i /><i /><i /></span>{noise === 2 ? '많이' : '조금'}
              </button>
            )}
            {step?.type === 'them' && !ph.solved && !rep && (
              <button className={'pill' + (ph.hint ? ' on' : '')} onClick={() => setPh({ ...ph, hint: true })} aria-expanded={ph.hint} aria-label="힌트 보기 (쓰면 브릭이 살짝 비뚤게 쌓여요)">힌트</button>
            )}
          </div>
        )}
        {!done && earOn && earAt && earAt.f && earAt.f !== 1 && (
          <span className="tk-ear" aria-label={`말 빠르기 ${earLabel(earAt)} (내 귀에 맞춤)`}>
            말 빠르기 <i style={{ '--v': earBar(earAt) + '%' }} aria-hidden="true" />
          </span>
        )}
        <div className="tk-art">
          <ArtPic art={art} cells={artNow.cells} tones={artTones} next={done || skipsBrick || picking ? -1 : asks ? si : artNow.next} anims={artNow.src.map((i) => bricks[i]?.cls)} bounce={mover?.n || 0} height="100%" width="100%" label={`${talk.photo ? partner + ' 휴대폰 속 사진' : talk.place + ' 작품'}, 브릭 ${bricks.filter((b) => !b.gone).length}개`} />
        </div>
        {darkNow && <div className={'tk-out' + (candleNow ? ' candle' : '')} aria-hidden="true" />}
      </div>

      {/* 추천해 줄 때 (concept 11-153): 알아들을 때마다 쪽지 한 칸 */}
      {!done && (talk.reco || talk.how) && <MemoStrip talk={talk} si={si} solved={ph.at === si && (ph.solved || mode === 'reply')} small={small} />}
      {/* 옛날 얘기를 들려줄 때 (concept 11-160): 같은 자리의 옛날 | 지금. 알아들으면 옛날 칸이 채워져요 */}
      {/* 비밀 얘기를 들을 때 (concept 11-162): 지금까지 들은 비밀 */}
      {!done && talk.secs && <SecStrip talk={talk} si={si} heard={step?.type === 'me' || mode === 'reply' || (ph.at === si && ph.solved)} />}
      {/* 한국말 가르쳐 줄 때 (concept 11-161): 지금까지 알려 준 말 */}
      {!done && talk.krs && <KrStrip talk={talk} answers={stats.current.answers || {}} now={ph.at === si && step?.kr && ph.result?.kind === 'ok' ? step.idx : -1} />}
      {!done && talk.olds && oldNow(talk, si) && <OldStrip talk={talk} si={si} small={small} heard={step?.type === 'me' || mode === 'reply' || (ph.at === si && ph.solved)} />}
      {/* 말이 안 떠오를 때 (concept 11-159): 머릿속 구름과 단서. 찾아 주면 구름에 그림 */}
      {!done && talk.lost && lostNow(talk, si) && <LostStrip talk={talk} si={si} small={small} clues={eff(steps[lostNow(talk, si).idx - 1]).line.clues}
        heard={step?.type === 'me' || mode === 'reply' || (ph.at === si && ph.solved)} found={!!(step?.lost && ph.at === si && ph.result)} />}
      {/* 골라 달라고 할 때 (concept 11-158): 상대가 든 두 물건. 고르면 고른 것만 또렷하게 */}
      {!done && talk.picks && <PickStrip talk={talk} si={si} small={small} named={step?.type === 'me' || mode === 'reply' || (ph.at === si && ph.solved)}
        got={[...(stats.current.tags || []), ...(step?.pick && ph.at === si && ph.result?.placed ? [(step.options[ph.result.option ?? 0] || step.options[0]).go] : [])]} />}
      {!done && chat.length > 0 && (
        <div className="tk-chat" aria-live="polite">
          {chat.map((m) => (m.side === 'them' ? (
            <div key={m.key} className="tk-row them">
              <Face kind={duo ? faceFor(talk, m.who) : face} talking={talking && !m.translated && (!duo || m.who === talkWho)} />
              <div className={'tk-b them' + (m.guess ? ' guess' : '') + (m.hush ? ' hush' : '')}>
                {duo && <span className="tk-who">{nameOf(m.who)}</span>}
                {m.translated ? (
                  <>
                    <div className="tk-main">{m.line.mean}</div>
                    {st.settings.kana && <div className="tk-sub">{m.line.ko}</div>}
                  </>
                ) : m.guess && ear && !ph.peek ? (
                  <div className="tk-eo">
                    <span className="tk-eo-wave" role="img" aria-label="글자 없이 소리로만 들어요">{[7, 15, 10, 18, 8, 13, 17, 6, 12, 16].map((h, j) => <i key={j} style={{ height: h }} />)}</span>
                    <button className="tk-eo-peek" onClick={peekText}>글자 보기</button>
                  </div>
                ) : (
                  <>
                    {st.settings.kana && <div className="tk-main">{st.settings.sing !== false
                      ? <SungKo ko={m.line.ko} ja={m.line.ja} live={talking && (!duo || m.who === talkWho)} keys={m.keys} asked={m.asked} onPiece={(p) => { telling.current++; unlock(); setNeedTap(false); say(p.say, rate * 0.7, false, m.who); }} />
                      : m.line.ko}{m.dialect && <span className="tag-casual ks-tag">{m.dialect}</span>}{m.casual && !m.dialect && <span className="tag-casual">반말</span>}</div>}
                    <Ja>{m.line.ja}</Ja>
                    {!m.guess && <div className="tk-mean fade-up">{m.line.mean}</div>}
                    {!m.guess && m.std && (
                      <button className="ks-std fade-up" onClick={() => { unlock(); say(m.std.ja, rate, false, m.who); }} aria-label={`도쿄 말로 들어 보기: ${m.std.ko}`}>
                        <span className="ks-std-l">도쿄 말로는</span> <span className="ks-std-t">{m.std.ko}</span>
                      </button>
                    )}
                  </>
                )}
                <button className={'icon-btn tk-play' + (needTap && m.guess ? ' tap-ring' : '')} onClick={() => { telling.current++; unlock(); setNeedTap(false); say(m.line.ja, rate, false, m.who); }} aria-label={`${nameOf(m.who)} 말 다시 듣기`}>
                  <span className="play-dot sm"><Play size={10} /></span>
                </button>
                {m.guess && <span className="tk-q" aria-hidden="true">?</span>}
              </div>
            </div>
          ) : (
            <div key={m.key} className="tk-row me">
              <div className={'tk-b me' + (m.text == null && !m.skipped ? ' ask' : '')}>
                {m.skipped ? <span className="tk-skip">못 쌓고 넘어갔어요</span> : m.text == null ? <span className="tk-ask" aria-label="내 차례">?</span> : <div className="tk-main">{m.text}</div>}
                {m.ja && <Ja>{m.ja}</Ja>}
                {m.mean && <div className="tk-mean fade-up">{m.mean}</div>}
              </div>
              <Face kind="me" wear={pickLooks(st.looks).face} />
            </div>
          )))}
        </div>
      )}

      {!done && needTap && !ph.told && <p className="small tk-tap-note">소리가 안 나면 재생 버튼을 눌러요</p>}
      {resumeAsk && qsLoc.get('go') !== '1' && (
        <Sheet title="이어서 할까요?" onClose={restart} labelId="resume-title">
          <p style={{ fontSize: 14, lineHeight: 1.6, marginTop: 6 }}>지난번에 {partner}{josa(partner, '과', '와')} 하던 대화가 있어요. 브릭 {resumeAsk.bricks.filter((b) => b && !b.gone).length}개를 쌓았어요.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
            <button className="ob-btn coral" onClick={() => { unlock(); resume(); }}><span className="t">이어서 하기</span></button>
            <button className="ob-btn" onClick={() => { unlock(); restart(); }}><span className="t">처음부터</span></button>
          </div>
        </Sheet>
      )}

      {!done && asks && picking && !resumeAsk && <AskPick talk={talk} face={face} asked={stats.current.asked || []} onPick={pickAsk} />}

      {!done && ph.at === si && step?.type === 'them' && mode !== 'reply' && (
        <ThemPanel duo={duoS} si={si} mode={mode} say={say} talkId={talk.id} step={step} ph={ph} setPh={setPh} partner={nameOf(step.who)} rate={rate} pick={pickMeaning} next={advance} nextText={asks ? ((stats.current.asked || []).length + 1 < asks.length ? '또 물어보기' : '다 물어봤어요') : ''} auto={autoOn} onHear={() => setNeedTap(false)} />
      )}

      {!done && ph.at === si && step?.guess && !ph.result && (
        <GuessPanel talkId={talk.id} step={step} g={gNow} fb={ph.fb} shake={ph.shake} n={ph.n} onCall={pickGuess} onHint={askHint} onGive={giveGuess} />
      )}

      {!done && ph.at === si && step?.type === 'me' && (!step.guess || ph.result) && (
        <MePanel duo={duoS} si={si} hand={handOn ? (duoTurn(duoS) ? `${duoS.name}에게 건네기` : '나에게 건네기') : ''} handSky={handOn && duoTurn(duoS) === 1} talkId={talk.id} ask={asks && step?.type === 'me' ? asks[si >> 1] : null} prevKeys={prevThem?.keys} small={small} opener={step.opener ? talk.opener : null} step={step} ph={ph} partner={nameOf(prevThem?.who)} nextName={nameOf(steps[nextIdx(si)]?.who)} reactName={(o) => (o.react2 ? '두 사람' : nameOf(reactWho(o, prevThem?.who)))} pickAnswer={pickAnswer} goNext={goNext} auto={autoOn && !handOn} isLast={nextIdx(si) === -1 && !step.options.some((o) => o.go)} nextIsThem={steps[nextIdx(si)]?.type === 'them' || step.options.some((o) => o.go)} />
      )}

      {done && (
        <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: 30 }}>{two ? '둘이 완성!' : '대화 하나 완성!'}</h1>
            <p className="muted tk-end-sum">
              {both}{josa(both, '과', '와')} {/* 누르면 대화 다시 보기 (concept 11-138): 방금 한 판을 그대로 */}<button className="link-btn tk-end-log" onClick={() => nav('/log/' + talk.id, { state: { talkId: talk.id, day: new Date().toLocaleDateString('sv-SE'), bricks: (bricks.length > talk.steps.length ? bricks : [...bricks, { tone: 'yellow' }]).map((b) => ({ tone: b.tone, shine: !!b.shine, tilt: !!b.tilt, missing: b.missing || '', gone: !!b.gone, path: !!b.path })) } })}>{(stats.current.path || []).filter((i) => steps[i]?.type === 'me').length}번 주고받았어요</button> · 튕김 {stats.current.bounces}번
              {fixN > 0 && <><br />{[artTally.empty > 0 && `빈 칸 ${artTally.empty}개`, artTally.tilt > 0 && `비뚤어진 칸 ${artTally.tilt}개`, artTally.miss > 0 && `구멍 난 돌기 ${artTally.miss}개`].filter(Boolean).join(' · ')}는 고치기에서 다시 끼워요</>}
              {!two && mode === 'hear' && talkModeFor(store.s.settings.talkMode, 1) === 'reply' ? ` 다시 만나면 이번엔 내가 ${both}에게 대답해요.` : ''}
            </p>
            {earChange && <p className="tk-ear-note">{earNote(earChange)}</p>}
          </div>
          {asks && <AskFacts talk={talk} />}
          {talk.guess && <GuessTrail step={steps.find((s) => s.guess)} got={stats.current.guess} />}
          {talk.joke && <JokeTrail talk={talk} answers={stats.current.answers || {}} />}
          {talk.secs && <SecTrail talk={talk} answers={stats.current.answers || {}} />}
          {talk.krs && <KrTrail talk={talk} answers={stats.current.answers || {}} />}
          {talk.olds && <OldTrail talk={talk} />}
          {talk.lost && <LostTrail talk={talk} />}
          {talk.picks && <PickTrail talk={talk} answers={stats.current.answers || {}} tags={stats.current.tags || []} />}
          {talk.sorry && !two && <SorryWords />}
          {(talk.reco || talk.how) && <MemoCard talk={talk} last={[...steps].reverse().find((s) => s.type === 'them' && (!s.when || (stats.current.tags || []).includes(s.when)))} />}
          {talk.cheer && <CheerWords talk={talk} />}
          {talk.mixup && <FixWords rows={steps.filter((s) => s.fixup).map((s) => (s.options.find((o) => o.natural.ko === (stats.current.answers || {})[s.idx]) || s.options[0]).natural)} />}
          {talk.tip && <p className="tk-tip"><b>진짜 이럴 땐</b><span>{talk.tip}</span></p>}
          {two && (() => {
            const [a, b] = duoCount(stats.current.duo);
            const miss = allWords.filter((w) => stats.current.missed.has(w.key)).length;
            return (
              <div className="card du-end">
                <div className="du-bar" role="img" aria-label={`내가 끼운 브릭 ${a}개, ${stats.current.duo.name} ${b}개`}>
                  {a > 0 && <span className="me" style={{ flexGrow: a }}>나 {a}</span>}
                  {b > 0 && <span className="you" style={{ flexGrow: b }}>{stats.current.duo.name} {b}</span>}
                </div>
                <b className="du-line">{duoLine(stats.current.duo, josa)}</b>
                <p className="small muted">{miss ? `내가 놓친 단어 ${miss}개만 복습에 넣었어요` : '내가 놓친 단어는 없어요'}</p>
              </div>
            );
          })()}
          {chVs && !chVs.data.mine && (
            <ChallengeVs data={chVs.data} talk={talk} bounces={stats.current.bounces} cells={chVs.cells} words={allWords.filter((w) => !stats.current.missed.has(w.key)).map((w) => ({ key: w.key, ko: w.ko }))} />
          )}
          {repN > 0 && (
            <div className="tk-rp-done small">써 본 되묻기 {repN}번 · {Object.keys(stats.current.repairs).map((k) => REPAIR[k].short).join(' · ')}</div>
          )}
          {stats.current.ear && (() => {
            const e = earSummary({ n: stats.current.earN, peek: stats.current.earPeek, all: stats.current.earAll }, !correctNow);
            return (
              <div className="tk-eo-done small">
                <span className="tk-eo-stamp" aria-hidden="true">귀</span>
                <span>귀로만 들었어요 · {e.total}차례 중 {e.n}{e.stamp ? ' · 작품에 귀 도장' : ''}</span>
              </div>
            );
          })()}
          {stats.current.noise > 0 && correctNow && (
            <div className="tk-nz-done small"><span className="tk-nz-wave" aria-hidden="true"><i /><i /><i /><i /></span>시끄러운 곳에서도 알아들었어요. 작품에 표시가 붙어요</div>
          )}
          {meetN > 0 && (
            <div className="card tk-meet">
              <Face kind={talk.phone ? 'phone' : FACE_OF[talk.id]} size={44} />
              <div style={{ minWidth: 0 }}>
                <b>{correctNow ? '다시 만나서 통했어요' : '이번엔 조금 놓쳤어요'}</b>
                <Meets n={correctNow ? meetN : meetN - 1} />
                <p className="small muted" style={{ marginTop: 2 }}>
                  {!correctNow ? '내일 한 번 더 만나요.' : meetN >= MEET_GAP.length ? `세 번 다 만났어요. 이제 ${partner}${josa(partner, '과', '와')} 단골이에요.` : `다음 만남은 ${MEET_GAP[meetN]}일 뒤예요.`}
                </p>
              </div>
            </div>
          )}
          {talk.arc && <ArcEnd talk={talk} plays={arcPlays} cells={artNow.cells} />}
          {askPush && !two && <PushAsk reply={talkModeFor(store.s.settings.talkMode, 1) === 'reply'} partner={partner} face={talk.phone ? 'phone' : FACE_OF[talk.id]} gap={!correctNow ? 1 : meetN >= MEET_GAP.length ? 0 : meetN ? MEET_GAP[meetN] : MEET_GAP[0]} onClose={() => setAskPush(false)} />}
          {capNote && (
            <div className="note">
              오늘 브릭은 다 쌓았어요 (하루 {capNote.cap}개). 대화 연습과 단어는 그대로 남아요.
              {!capNote.fast && <> 더 빨리 쌓고 싶다면 <Link to="/me"><b>쌓는 속도</b></Link>를 올려 보세요.</>}
            </div>
          )}
          {levelUp && (
            <div className="note">
              Lv{store.s.level}에서 올바른 탑을 3개 쌓았어요. <b>Lv{levelUp}</b> 해 볼래요?
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button className="ob-btn sm yellow" onClick={() => { store.set({ level: levelUp }); quiet('/me', { method: 'PUT', body: { level: levelUp } }); setLevelUp(null); }}><span className="t">Lv{levelUp} 해 볼래요</span></button>
                <button className="link-btn" onClick={() => setLevelUp(null)}>지금 레벨에서 더 할래요</button>
              </div>
            </div>
          )}
          {/* 오늘 들은 단어: 놓친 단어 먼저 넷, 나머지는 모두 보기 (시안 15 A, concept 11-126) */}
          <div className="card tk-end-words">
            <div className="tk-end-h">
              <h2>오늘 들은 단어</h2>
              {allWords.length > END_WORDS && <button className="link-btn small" onClick={() => setAllW(!allW)} aria-expanded={allW}>{allW ? '접기' : `${allWords.length}개 모두`}</button>}
            </div>
            <div className="word-row">
              {(allW ? endWords : endWords.slice(0, END_WORDS)).map((w) => <WordChip key={w.key} w={w} onOpen={openWord} missed={stats.current.missed.has(w.key)} />)}
            </div>
          </div>
          {(useful.length > 0 || canSend || more) && (
            <div className="card tk-end-list">
              {useful.length > 0 && <button className="tk-end-row" onClick={() => setEndSheet('phr')}><b>써먹을 말</b><span>{useful[0].ko}{useful.length > 1 ? ` 외 ${useful.length - 1}개` : ''}</span><Chevron /></button>}
              {canSend && <button className="tk-end-row" onClick={() => setEndSheet('send')}><b>친구에게 같은 대화 보내기</b><span /><Chevron /></button>}
              {more && <button className="tk-end-row tk-end-topic" onClick={() => setEndSheet('topic')}><b>{more.topic.name} 하나 더</b><span>{more.talks[0].place}</span><Chevron /></button>}
            </div>
          )}
          {/* 바로 다음 대화 (시안 19 C, concept 11-130): 홈의 "다음 대화"와 같은 대화를 추천 방식으로 창 없이. 오늘 몫을 다 쌓았으면 홈으로만 */}
          {t10 ? (
            <CourseNext c={t10.c} words={t10.words} line={false} extra={fixN > 0 ? <button className="ob-btn" onClick={() => nav('/fix')}><span className="t">고치기</span></button> : null} />
          ) : rideEnd ? (
            <RideNext ride={rideEnd} leg={talk.ride} mode={stats.current.mode} fix={fixN > 0} startNow={startNow} nav={nav} />
          ) : dayEnd ? (
            <>
              <DayNext d={dayEnd} />
              <div className={'tk-end-btns' + (fixN > 0 ? '' : ' one')}>
                {fixN > 0 && <button className="ob-btn" onClick={() => nav('/fix')}><span className="t">고치기</span></button>}
                <button className="ob-btn coral" onClick={() => nav('/day')}><span className="t">{dayFull(dayEnd) ? '하루 그림 보기' : `${DAY_SLOTS[daySlot(dayEnd)][1]}으로 가기`}</span></button>
              </div>
              <button className="link-btn tk-nx-home" onClick={() => nav('/')}>오늘은 여기까지</button>
            </>
          ) : two ? (
            <>
              <div className={'tk-end-btns' + (nx ? '' : ' one')}>
                <button className="ob-btn" onClick={() => nav('/')}><span className="t">혼자 하기로</span></button>
                {nx && <button className="ob-btn coral" onClick={() => startNow(nx.id, null, true)}><span className="t">둘이 계속</span></button>}
              </div>
              {fixN > 0 && <button className="link-btn tk-nx-home" onClick={() => nav('/fix')}>고치기</button>}
            </>
          ) : nx ? (
            <>
              <div className="tk-nx">
                <span className="tk-nx-art"><ArtPic art={artFor(nx)} cells={artFor(nx).pieces.map(() => 'ok')} height="100%" width="100%" label={`${nx.place} 그림`} /></span>
                <div className="tk-nx-txt">
                  <b>{nx.place}</b>
                  <span className="small muted">{loadResume(nx.id) ? '하던 대화' : nx.opener ? `내가 먼저 ${nx.partner}에게` : nx.partnerDesc || nx.partner}</span>
                  {!loadResume(nx.id) && !nx.asks && <button className="tk-nx-mode" onClick={() => setNxMode(NX_NEXT[nxM])} aria-label={`대화 방식 ${MODE_NAME[nxM]}. 눌러서 바꾸기`}>{MODE_NAME[nxM]} <Chevron /></button>}
                </div>
              </div>
              <div className={'tk-end-btns' + (fixN > 0 ? '' : ' one')}>
                {fixN > 0 && <button className="ob-btn" onClick={() => nav('/fix')}><span className="t">고치기</span></button>}
                <button className="ob-btn coral" onClick={() => startNow(nx.id, nxM)}><span className="t">{loadResume(nx.id) ? '이어서 하기' : '다음 대화'}</span></button>
              </div>
              <button className="link-btn tk-nx-home" onClick={() => nav('/')}>홈으로</button>
            </>
          ) : (
            <div className={'tk-end-btns' + (fixN > 0 ? '' : ' one')}>
              {fixN > 0 && <button className="ob-btn" onClick={() => nav('/fix')}><span className="t">고치기</span></button>}
              <button className="ob-btn coral" onClick={() => nav('/')}><span className="t">홈으로</span></button>
            </div>
          )}
        </div>
      )}
      {/* 창은 움직이는 상자 밖에 둬요 (안에 두면 화면 아래가 아니라 상자 아래에 붙어요) */}
      {wordSheet}
      {startOverlays}
      {endSheet === 'phr' && (
        <Sheet title={`써먹을 말 ${useful.length}개`} onClose={() => setEndSheet(null)} labelId="tk-phr-title">
          <div className="ph-card tk-end-sheet">
            <p className="small muted" style={{ margin: 0 }}>별을 누르면 복습 탭 <Link to="/phrases">바로 쓰기</Link>에 남아요</p>
            {useful.map((p) => <PhraseRow key={p.key} p={p} starred={stars.keys.includes(p.key)} onStar={stars.toggle} onBig={(x) => { setEndSheet(null); setBig(x); }} />)}
          </div>
        </Sheet>
      )}
      {endSheet === 'topic' && more && (
        <Sheet title={`${more.topic.name} 하나 더`} onClose={() => setEndSheet(null)} labelId="tk-topic-title">
          <p className="small muted" style={{ margin: 0 }}>방금 들은 말과 단어가 비슷해요</p>
          {more.talks.map((t) => (
            <button key={t.id} className="mt-row tp-row" onClick={() => startNow(t.id, nxM)}>
              <Face kind={FACE_OF[t.id]} size={42} />
              <span className="mt-row-t"><b>{t.place}</b><small>Lv{t.level} · {t.partnerDesc || t.partner}</small></span>
              <span className="hm-go">해 보기</span>
            </button>
          ))}
          <button className="link-btn tp-all" onClick={() => nav('/topic/' + more.topic.key)}>{more.topic.name} 모두 보기</button>
        </Sheet>
      )}
      {endSheet === 'send' && (
        <Sheet title="친구에게 같은 대화 보내기" onClose={() => setEndSheet(null)} labelId="tk-send-title">
          <ChallengeSend bare talk={talk} bounces={stats.current.bounces} cells={artNow.cells} words={allWords.filter((w) => !stats.current.missed.has(w.key)).map((w) => ({ key: w.key, ko: w.ko }))} />
        </Sheet>
      )}
      {big && <PhraseBig p={big} onClose={() => setBig(null)} />}
    </div>
  );
}

/** 내 대답에 먼저 맞받는 사람: react.who, 없으면 바로 앞에 말한 사람 (concept 11-136) */
const reactWho = (o, prevWho) => o.react?.who || prevWho || 1;

// 뜻을 맞힌 결과 카드 제목. 알아듣기 판에서는 내 대답 카드도 같은 제목을 이어 써요 (시안 23 A)
const themTitle = (ph) => (ph.skipped ? '퉁. 이번 뜻 브릭은 못 쌓았어요' : ph.wrong ? '딸깍! 다시 듣고 알아들었어요' : ph.hint ? '툭. 힌트로 알아들었어요' : '딸깍! 알아들었어요');

/** 둘이 할 때 제목 자리의 색 띠: 누구 차례인지 (concept 11-145) */
function DuoBand({ duo, si, wrong, ask }) {
  const p = si in duo.who ? duo.who[si] : duoTurn(duo, wrong);
  const you = p === 1;
  const nm = you ? duo.name + josa(duo.name, '이', '가') : '내가';
  return (
    <h2 className={'du-band ' + (you ? 'you' : 'me')} aria-live="polite">
      <b>{wrong ? `${nm} 구해 줄 차례` : you ? `${duo.name} 차례` : '내 차례'}</b>
      <small>{wrong ? '폰을 건네주세요' : ask}</small>
    </h2>
  );
}
/** 둘이 할 때 결과 카드 제목 */
const duoTitle = (duo, si, wrong) => {
  const p = duo.who[si];
  if (p < 0) return '퉁. 이번 뜻은 둘 다 놓쳤어요';
  const nm = p === 1 ? duo.name + josa(duo.name, '이', '가') : '내가';
  return `딸깍! ${nm} ${wrong ? '구해 줬어요' : '끼웠어요'}`;
};

/** 말이 엇갈린 차례 (concept 11-151): 상대가 나를 어떻게 잘못 알고 있는지 한 줄 */
function MisNow({ mis, partner }) {
  return <p className="mx-now"><span>{partner}{josa(partner, '은', '는')} 이렇게 알아요</span><b>{mis.a}</b></p>;
}

/** 기쁘거나 속상할 때 대화 끝 (concept 11-152): 이 네 마디면 다 통해요 + 더 들려준 얘기 한 줄 */
const CHEER = [['good', 'おめでとうございます', '오메데또-', '축하해요'], ['good', 'よかったですね', '요깟따데스네', '잘됐네요'], ['bad', '残念でしたね', '잔넨데시따네', '아쉬웠겠어요'], ['bad', '大変でしたね', '타이헨데시따네', '힘들었겠어요']];
function CheerWords({ talk }) {
  return (
    <div className="ch-end">
      <p>이 네 마디면 다 통해요</p>
      <div className="ch-four">
        {CHEER.map(([k, ja, ko, mean]) => (
          <button key={ko} className={k} onClick={() => { unlock(); speak(ja, 0.9); }} aria-label={`${ko} 듣기, ${mean}`}><b>{ko}</b><span>{mean}</span></button>
        ))}
      </div>
      <p className="ch-said"><span>{talk.partner} 얘기</span><b>{saidOf(talk.id)}</b></p>
    </div>
  );
}

/** 말이 엇갈렸을 때 대화 끝 (concept 11-151): 바로잡는 모양 하나 + 오늘 바로잡은 말 */
function FixWords({ rows }) {
  return (
    <div className="mx-end">
      <p className="mx-shape" aria-label="바로잡는 말은 이이에, 맞는 단어, 데스"><i>이이에</i>+<i className="w">맞는 단어</i>+<i>데스</i></p>
      {rows.map((o) => (
        <button key={o.ko} onClick={() => { unlock(); speak(o.ja, 0.9); }} aria-label={`${o.ko} 듣기`}><b>{o.ko}</b><span>{o.mean}</span></button>
      ))}
      <p>급하면 맞는 단어만 다시 말해도 통해요</p>
    </div>
  );
}

function ThemPanel({ duo, si, mode, say, talkId, step, ph, setPh, partner, rate, pick, next, nextText, auto, onHear }) {
  const opts = step.mis ? step.mis.opts : step.meanings || [];
  if (ph.solved) {
    return (
      <div className="result">
        <h3>{duo ? duoTitle(duo, si, ph.wrong) : themTitle(ph)}</h3>
        {ph.skipped && (
          <>
            <p className="small muted">빠진 자리는 고치기에서 다시 끼워요</p>
            <div className="skip-ans"><div style={{ flex: 1, minWidth: 0, fontWeight: 700 }}>{step.line.mean}</div></div>
          </>
        )}
        {step.mis && <MisNow mis={step.mis} partner={partner} />}
        {ph.wrong > 0 && !ph.skipped && !duo && <p className="small muted">놓친 단어는 구멍 난 돌기로 남아서 고치기에 다시 나와요.</p>}
        {ph.hint && !ph.wrong && <p className="small muted">힌트를 써서 브릭이 살짝 비뚤게 쌓였어요. 다음엔 힌트 없이 해 봐요!</p>}
        <div className="small" style={{ fontWeight: 700 }}>꼭 들어야 할 단어</div>
        {step.keys.map((w) => <BigWord key={w.key} w={w} />)}
        {(!auto || ph.skipped) && <button className="ob-btn coral" onClick={next}><span className="t">{nextText || (mode === 'hear' ? '내 대답 듣기' : '대답하러 가기')}</span></button>}
        <Mixed t={ph.told?.t} />
        <LineReport key={talkId + step.idx} talkId={talkId} turnIdx={step.idx} line={`${step.line.ko} / ${step.line.ja} / ${step.line.mean}`} />
      </div>
    );
  }
  return (
    <div className="tk-ask-in" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {ph.hint && <div className="hint-box">힌트 단어: {step.keys.map((w) => `${w.ko}(${w.mean})`).join(' · ')} <span className="small muted">(브릭이 살짝 비뚤게 쌓여요)</span></div>}
      {duo ? <DuoBand duo={duo} si={si} wrong={ph.wrong} ask={`${partner}${josa(partner, '이', '가')} 뭐라고 했을까요?`} /> : <h2 className="tk-qh" style={{ fontSize: 21, marginTop: 2 }}>{step.mis ? step.mis.q : <>{partner}{josa(partner, '이', '가')} 뭐라고 했을까요?</>}</h2>}
      {ph.fb && !duo && <p className="fb" aria-live="polite">{ph.fb}</p>}
      <div className={'opts' + (ph.shake === 99 ? ' shake-' + (ph.n % 2) : '')}>
        {opts.map((m, i) => (
          <button key={m} className={'opt mint' + (ph.told?.i === i ? ' told' : '') + (ph.shake === i ? ' shake-' + (ph.n % 2) : '')} onClick={() => pick(m, i)} aria-label={ph.told?.i === i ? toldLabel(ph.told.t) : undefined}>{ph.told?.i === i ? <ToldIn t={ph.told.t} /> : m}</button>
        ))}
      </div>
    </div>
  );
}

/** 농담 받아치기 · 골라 주기 · 고른 까닭은 묻는 말이 달라요 (concept 11-157 · 11-158) */
const meAsk = (step) => (step.joke ? '뭐라고 받아칠까요?' : step.keep ? '비밀을 지켜 주세요!' : step.kr ? '한국말로 뭐라고 알려 줄까요?' : step.old ? '들은 단어를 되받아 볼까요?' : step.lost ? '그게 뭘까요?' : step.pick ? '하나 골라 줄까요?' : step.why ? '왜 골랐어요?' : '');

function MePanel({ ask, duo, si, hand, handSky, talkId, prevKeys, small, opener, step, ph, partner, nextName, reactName, pickAnswer, goNext, auto, isLast, nextIsThem }) {
  const r = ph.result;
  const btnCls = 'ob-btn coral' + (handSky ? ' du-sky' : '');
  const nextLabel = hand ? hand : isLast ? '대화 마무리' : nextIsThem ? `${nextName} 말 듣기` : '다음';

  if (r?.kind === 'skip') {
    return (
      <div className="result">
        <h3>퉁. 이번 {ask ? '질문' : '대답'} 브릭은 못 쌓았어요</h3>
        <p className="small muted">빠진 자리는 고치기에서 다시 끼워요</p>
        <SkipAnswer key={step.idx} step={step} ask={!!ask} />
        <button className={btnCls} onClick={goNext}><span className="t">{nextLabel}</span></button>
        <Mixed t={ph.told?.t} />
        <LineReport key={talkId + step.idx} kind="me" talkId={talkId} turnIdx={step.idx} line={`(두 번 튕김) 고른 대답: ${r.picked}`} />
      </div>
    );
  }

  if (r?.kind === 'also') {
    const best = step.options.find((o) => o.natural.ko === r.nat.ko);
    return (
      <div className="result">
        <h3>딸깍! 이것도 통해요</h3>
        <div className="tk-also">
          <span className="tk-also-l">더 자연스럽게는</span>
          <div className="tk-also-ko">{r.nat.ko}</div>
          <Ja>{r.nat.ja}</Ja>
          <div className="tk-also-mean">{r.nat.mean}</div>
        </div>
        {best && best.words.filter((w) => w.ko !== '하이').slice(0, 1).map((w) => <BigWord key={w.key} w={w} />)}
        {!auto && <button className={btnCls} onClick={goNext}><span className="t">{nextLabel}</span></button>}
        <LineReport key={talkId + step.idx} kind="me" talkId={talkId} turnIdx={step.idx} line={`(이것도 통해요) ${r.picked}`} />
      </div>
    );
  }

  if (r?.auto && r.heard && prevKeys?.length) {
    const opt = step.options[r.option];
    // 알아듣기 판 (시안 23 A): 알아들었어요 카드가 그대로 남고, 들은 단어는 한 줄로 줄고, 아래에 내 대답 단어가 이어 붙어요. 내 대답 문장과 뜻은 위 내 말풍선에
    return (
      <div className="result tk-hr">
        <h3>{r.heard}</h3>
        <div className="tk-hr-keys">
          {prevKeys.map((w) => (
            <button key={w.key} className="tk-hr-key" onClick={() => speak(w.say, 0.8)} aria-label={`${w.ko} ${w.mean} 들어 보기`}>
              <b>{w.ko}</b><span>{w.mean}</span>
            </button>
          ))}
        </div>
        {opt && (
          <div className="tk-hr-more">
            {!auto && !duo && <p className="small muted">알아듣기 판이라 대답은 저절로 해요.</p>}
            <div className="small" style={{ fontWeight: 700 }}>내 대답에 쓴 단어</div>
            {opt.words.filter((w) => w.ko !== '하이').slice(0, duo && small ? 1 : 2).map((w) => <BigWord key={w.key} w={w} />)}
          </div>
        )}
        {!auto && <button className={btnCls} onClick={goNext}><span className="t">{nextLabel}</span></button>}
        <Mixed t={ph.told?.t} />
        <LineReport key={talkId + step.idx} kind="me" talkId={talkId} turnIdx={step.idx} line={opt ? `${opt.natural.ko} / ${opt.natural.ja} / ${opt.natural.mean}` : r.picked} />
      </div>
    );
  }

  if (r && (r.kind === 'ok' || r.kind === 'fixed')) {
    const opt = r.option != null ? step.options[r.option] : null;
    const title = r.title || r.auto ? r.title || '이렇게 대답해요' : { ok: step.keep ? '딸깍! 비밀을 지켰어요' : '딸깍! 딱 맞아요', fixed: '스르륵, 바로 섰어요' }[r.kind];
    // 내 대답 문장과 뜻은 위 내 말풍선에 있어요. 여기는 단어만 크게 (시안 15 B, concept 11-126)
    return (
      <div className="result">
        <h3>{title}</h3>
        {r.auto && !auto && !duo && <p className="small muted">알아듣기 판이라 대답은 저절로 해요.</p>}
        {opt && (
          <>
            <div className="small" style={{ fontWeight: 700 }}>{step.kr ? '물어본 단어' : r.auto ? '대답에 쓴 단어' : r.picked === '코-상!' ? '답은 이거예요' : '통한 단어'}</div>
            {opt.words.filter((w) => w.ko !== '하이').slice(0, 2).map((w) => <BigWord key={w.key} w={w} />)}
          </>
        )}
        {/* 상대 반응은 위 상대 말풍선으로 (시안 24 A). 위에 대화창이 없는 첫마디 차례만 여기에 */}
        {ph.reacted && opt?.react && !prevKeys && (
          <div className="bubble">
            <div style={{ flex: 1 }}>
              <div className="ko">{opt.react.ko}</div>
              <Ja>{opt.react.ja}</Ja>
              <div className="mean">{opt.react.mean}</div>
            </div>
          </div>
        )}
        {!auto && <button className={btnCls} onClick={goNext}><span className="t">{ph.reacted || !opt?.react ? nextLabel : `${reactName(opt)} 반응 듣기`}</span></button>}
        <Mixed t={ph.told?.t} />
        <LineReport key={talkId + step.idx} kind="me" talkId={talkId} turnIdx={step.idx} line={opt ? `${opt.natural.ko} / ${opt.natural.ja} / ${opt.natural.mean}` : r.picked} />
      </div>
    );
  }

  const near = r?.kind === 'near' ? r.near : null;
  return (
    <div className={near ? '' : 'tk-ask-in'} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {near ? (
        <div className="result">
          <h3>툭. 통하긴 했어요</h3>
          <p className="small muted">살짝 어색해서 비뚤게 얹혔어요. 내 대답: {r.picked}</p>
          <p style={{ fontSize: 14, lineHeight: 1.55 }}>{near.why}</p>
          <div className="small" style={{ fontWeight: 700 }}>이 단어로 바꾸면 딱 맞아요</div>
          {near.fix.map((w) => <BigWord key={w.key} w={w} />)}
          <p className="small muted">아래에서 다시 골라 바로 세우거나, 이대로 넘어가도 돼요.</p>
          <button className="link-btn" onClick={goNext}>이대로 {isLast ? '마무리할래요' : '넘어갈래요'}</button>
          <LineReport key={talkId + step.idx} kind="me" talkId={talkId} turnIdx={step.idx} line={`(어색한 대답) ${r.picked}`} />
        </div>
      ) : (
        ask ? <h2 className="tk-me-q">{ask.name} 물어보려면?</h2> : step.feel ? (
          <>
            {/* 받아 주기 (concept 11-152): 좋은 일인지 속상한 일인지 한 줄 */}
            <FeelNow step={step} partner={partner} />
            <h2 className="tk-me-q">뭐라고 받아 줄까요?</h2>
          </>
        ) : step.fixup ? (
          <>
            {/* 바로잡기 (concept 11-151): 내가 하고 싶은 말을 알아야 고를 수 있어서 "진짜는" 한 줄 */}
            <p className="mx-now"><span>진짜는</span><b>{step.fixup}</b></p>
            <h2 className="tk-me-q">바로잡으려면?</h2>
          </>
        ) : opener ? (
          <>
            {/* 먼저 말 걸기 (concept 11-92): 장면을 보고 첫마디를 골라요 */}
            <div className="tk-open"><b>먼저 말 걸어 볼까요?</b><span>{opener}</span></div>
            {duo ? <DuoBand duo={duo} si={si} wrong={ph.wrong} ask={`${partner}에게 첫마디를 골라요`} /> : <h2 className="tk-me-q">{partner}에게 첫마디를 골라요</h2>}
          </>
        ) : ph.heard && prevKeys?.length && !small ? (
          <>
            {/* 알아듣고 대답하기 판 (시안 24 A): 맞힌 카드가 한 줄로 남고 바로 아래에 대답 보기 */}
            <div className="tk-hb">
              <h3>{ph.heard}</h3>
              <div className="tk-hr-keys">
                {prevKeys.map((w) => (
                  <button key={w.key} className="tk-hr-key" onClick={() => speak(w.say, 0.8)} aria-label={`${w.ko} ${w.mean} 들어 보기`}>
                    <b>{w.ko}</b><span>{w.mean}</span>
                  </button>
                ))}
              </div>
            </div>
            <h2 className="tk-me-q">{meAsk(step) || '뭐라고 대답할까요?'}</h2>
          </>
        ) : (
          <>
            <h2 className="tk-me-q">{meAsk(step) || `${partner}에게 뭐라고 대답할까요?`}</h2>
            {!(ph.told && ph.fb) && <p className="small muted tk-me-help">두 번 튕기면 답을 보여 줘요</p>}
          </>
        )
      )}
      {ph.fb && <p className="fb" aria-live="polite">{ph.fb}</p>}
      <div className="opts">
        {step.choose.map((o, i) => (
          <div className="opt-row" key={o.ko}>
            <button className={'opt' + (ph.told?.i === i ? ' told' : '') + (ph.shake === i ? ' shake-' + (ph.n % 2) : '')} onClick={() => pickAnswer(o, i)} aria-label={ph.told?.i === i ? toldLabel(ph.told.t) : undefined}>
              {ph.told?.i === i ? <ToldIn t={ph.told.t} /> : o.ko}{ask && ph.told?.i !== i && <small className="aq-ja" lang="ja">{o.ja}</small>}
            </button>
            <button className="icon-btn" onClick={() => (step.kr ? speakKo(o.ko, 0.9) : speak(o.ja, 0.9))} aria-label={`${o.ko} 들어 보기`}><span className="play-dot sm"><Play size={10} /></span></button>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 내가 물어보는 대화 (시안 39 A, concept 11-150): 궁금한 것 넷 중에서 하나. 물어본 것은 알아낸 말로 바뀌어요 */
function AskPick({ talk, face, asked, onPick }) {
  return (
    <div className="aq">
      {!asked.length && <div className="aq-scene"><Face kind={face} size={44} /><span>{talk.opener}</span></div>}
      <h2 className="tk-me-q">{asked.length ? '또 뭐가 궁금해요?' : '뭐가 궁금해요?'}</h2>
      <div className="aq-cards">
        {talk.asks.map((a, k) => (asked.includes(k)
          ? <div key={a.name} className="aq-card got"><b>{a.fact}</b><small>물어봤어요</small></div>
          : <button key={a.name} className="aq-card" onClick={() => onPick(k)}><b>{a.name}</b><small>{a.hint}</small></button>
        ))}
      </div>
    </div>
  );
}

export { WordChip, BigWord };
// 쓰지 않는 값 경고 막기
void RESCUE_LINES;
void ASK_AGAIN;

/** 대화 끝: 하루 여행의 다음 자리 (concept 11-144) */
/** 신칸센 긴 대화 (concept 11-149): 한 구간을 끝낸 뒤. 바로 이어 타거나 역에서 쉬어요 */
function RideNext({ ride, leg, mode, fix, startNow, nav }) {
  const n = nextLeg(ride);
  const t = n ? RIDE[n - 1] : null;
  return (
    <>
      {t && (
        <div className="tk-nx rd-nx">
          <span className="tk-nx-art"><ArtPic art={artFor(t)} cells={artFor(t).pieces.map(() => 'todo')} height="100%" width="100%" label={`다음 창밖: ${artFor(t).name}`} /></span>
          <div className="tk-nx-txt">
            <span className="small muted">{STATIONS[leg]}역에 도착했어요</span>
            <b>{legName(n)}</b>
            <span className="small muted">내일 와도 여기부터 이어져요</span>
          </div>
        </div>
      )}
      <div className={'tk-end-btns' + (fix || t ? '' : ' one')}>
        {fix ? <button className="ob-btn" onClick={() => nav('/fix')}><span className="t">고치기</span></button> : t ? <button className="ob-btn" onClick={() => nav('/')}><span className="t">역에서 쉬기</span></button> : null}
        <button className="ob-btn coral" onClick={() => (t ? startNow(t.id, mode) : nav('/ride'))}><span className="t">{t ? '이어서 타기' : '교토 도착!'}</span></button>
      </div>
      {fix && t && <button className="link-btn tk-nx-home" onClick={() => nav('/')}>역에서 쉬기</button>}
    </>
  );
}

/** 미안할 때 대화 끝 (concept 11-149): 사과하는 말 셋을 나란히. 누르면 들려줘요 */
const SORRY = [['すみません', '스미마셍', '모르는 사람, 언제나'], ['ごめんなさい', '고멘나사이', '내 잘못일 때, 더 진심으로'], ['ごめん！', '고멘!', '친해진 사람, 반말로']];
function SorryWords() {
  return (
    <div className="so-words">
      {SORRY.map(([ja, ko, note]) => <button key={ko} onClick={() => { unlock(); speak(ja, 0.9); }} aria-label={`${ko} 듣기, ${note}`}><b>{ko}</b><span>{note}</span></button>)}
      <p>헷갈리면 스미마셍 하나로 다 통해요</p>
    </div>
  );
}

function DayNext({ d }) {
  const full = dayFull(d);
  const n = full ? d.done[d.done.length - 1] : daySlot(d);
  const t = talkById(d.ids[n]);
  return (
    <div className="tk-nx dt-tk">
      <span className={'dt-tk-sky dt-sky ' + DAY_SLOTS[n][0]}><span className="dt-art"><ArtPic art={artFor(t)} cells={artFor(t).pieces.map(() => 'ok')} height="100%" width="100%" label={`${t.place} 그림`} /></span></span>
      <div className="tk-nx-txt">
        <span className="small muted">{dayTitle(d.area)} · {d.done.length}/{DAY_SLOTS.length}</span>
        <b>{full ? '하루를 다 보냈어요' : t.place}</b>
        <span className="small muted">{full ? '네 사람을 만났어요' : `다음은 ${DAY_SLOTS[n][1]} · ${t.partner}`}</span>
      </div>
    </div>
  );
}

/** 대화를 끝낸 화면의 "알림 받기" 카드 (시안 B, concept 11-32): 다시 만날 날을 이유로 묻고, 하루 한 번 저녁 9시 */
/** 전화로 듣기 (concept 11-141): 머리줄에 "통화 중 0:08". 상대가 말하는 동안 소리 막대가 움직여요 */
function CallBar({ talking }) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => setSec(Math.floor((Date.now() - t0) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={'tk-call' + (talking ? ' on' : '')}>
      <span className="tk-call-w" aria-hidden="true"><i /><i /><i /><i /></span>
      통화 중 {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}
    </span>
  );
}

function PushAsk({ reply, partner, face, gap, onClose }) {
  const [busy, setBusy] = useState(false);
  const ios = pushState() === 'ios-home';
  const [how, setHow] = useState(false);
  const later = () => {
    store.set({ pushLater: Date.now() });
    onClose();
  };
  const on = async () => {
    setBusy(true);
    try {
      await enablePush();
      toast('저녁 9시에 알려 드릴게요. 내 정보에서 바꿀 수 있어요');
      onClose();
    } catch (e) {
      toast(e.message);
      setBusy(false);
    }
  };
  return (
    <div className="card tk-push">
      <div className="tk-push-h">
        <Face kind={face} size={40} />
        <b>{gap ? `${gap === 1 ? '내일' : gap + '일 뒤'} 이 ${partner}${josa(partner, '을', '를')} 다시 만나요` : '저녁에 한 번 알려 드릴까요?'}</b>
      </div>
      {ios ? (
        <>
          <p className="small">아이폰은 앱처럼 설치하면 알림을 받을 수 있어요.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
            <button className="ob-btn sm" onClick={() => setHow(true)}><span className="t">방법 보기</span></button>
            <button className="ob-btn sm" onClick={later}><span className="t">나중에</span></button>
          </div>
          {how && <InstallSheet onClose={() => setHow(false)} />}
        </>
      ) : (
        <>
          <p className="small">{reply && gap ? '그땐 내가 대답할 차례예요. ' : ''}날이 되면 휴대폰으로 알려 드릴까요? 하루 한 번, 저녁 9시에만요.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
            <button className="ob-btn sm" onClick={later} disabled={busy}><span className="t">나중에</span></button>
            <button className="ob-btn sm coral" onClick={on} disabled={busy}><span className="t">알림 받기</span></button>
          </div>
        </>
      )}
    </div>
  );
}
