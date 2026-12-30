// 짧은 연습 한 판 (내 소개 질문 귀 · 맞장구 · 길 귀 · 반말 귀 · 헤어질 때 · 출발 전 한 판이 같이 써요)
// 상대 말 듣기 → 보기 5개 중 고르기 → 맞히면 결과 카드. 두 번 튕기면 답을 보여 주고 그 문제는 복습으로
// 숫자 귀(Numbers.jsx)와 같은 흐름이에요. 끝나면 /drill 에 한 번 보내요 (놓친 단어는 오늘 복습)
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { talkById } from '../content/build.js';
import { speak, speakAs, unlock, stopSpeaking, sfx } from '../lib/speech.js';
import { quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import Face, { FACE_OF } from './Face.jsx';
import ArtPic, { artFor } from './Art.jsx';
import { Back, Play, Ja, AskBtn } from './ui.jsx';
import useAutoNext from '../lib/useAutoNext.js';
import { ToldIn, toldLabel, Mixed } from './Told.jsx';
import { TELL_FB } from '../lib/tell.js';

const fresh = { wrong: 0, shake: -1, n: 0, fb: '', solved: false, skipped: false, told: null };

/**
 * game: 'intro' | 'aiz' | 'road' | 'cas' | 'bye' | 'mix', qs: 문제들 { ja, ko, say, talk, options, answer, after: 맞힌 뒤 들려줄 말(afterThem: 상대가 하는 말), rate · afterRate: 빠르기, casual: 반말 표시, quiet: 저절로 읽지 않음 }
 * ask: 문제 위 큰 글씨, stage: 장소 그림을 보일지, optsClass · renderOpt: 보기 모양 (ask · stage · optsClass · nextLabel은 문제마다 다르게 함수로 줘도 돼요)
 * result(q, ph): 맞힌 다음 카드 안쪽, words(missedQs): 복습에 넣을 단어
 * tag(q): 문제 위 작은 꼬리표, fold: 맞힌 뒤 그림을 접어요 (결과 카드가 길 때), endExtra(marks): 끝 화면 점 아래
 * q.scene · q.place · q.me {ko, ja, mean}: 상대 말 위에 장면 상자와 내 말풍선 (단어 하나로 다시 · 속뜻 귀는 내 말 뜻도)
 * play(q, rate, solved): 상대 말을 들려주는 방법을 바꿔요 (빈칸 귀의 삐-), line(q, solved): 말풍선 글자를 바꿔요 { ko, ja }
 * saveAs: 지난번 기록 이름이 game과 다를 때 (칸마다 섞어서 한 판, concept 11-148). fold도 문제마다 다르게 줄 수 있어요
 * q.tell: { 보기: { kind, ko, ja, mean } } 튕긴 보기가 어떻게 들리는지 · 무슨 뜻인지 (concept 11-153). 소리나 뜻이 있는 보기만
 * endTitle(ok, total): 끝 화면 제목을 바꿔요 (못 들은 데만 되묻기)
 * end(문제마다 튕긴 수): 끝 화면을 통째로 바꿔요 (그때와 지금, concept 11-157)
 * speaker: 사람 얼굴 대신 스피커 (안내 방송 귀. 들은 말 한 판은 방송 문제만이라 함수로), q.face: 대화와 다른 얼굴 (어디서 들었을까: 얼굴로 장소가 드러나지 않게)
 */
export default function Drill({ game, title, qs, ask, stage = true, optsClass = 'dr-opts', optsExtra, renderOpt, optLabel, result, words, nextLabel, endNote, onBack, onAgain, again2, tag, fold: foldIn, endExtra, speaker, play, line, saveAs, endTitle, end }) {
  const st = useStore();
  const [i, setI] = useState(0);
  const [ph, setPh] = useState(fresh);
  const [marks, setMarks] = useState([]);
  const wrongs = useRef([]); // 문제마다 튕긴 수
  const sent = useRef(false);
  const resultAt = useRef(0);
  const telling = useRef(0);
  const total = qs.length;
  const q = qs[i];
  const done = i >= total;
  const rate = st.settings.listenSlow ? 0.75 : 0.9;
  const fold = typeof foldIn === 'function' ? !!q && foldIn(q) : foldIn;
  const per = (v) => (typeof v === 'function' ? v(q) : v);
  const sayRate = (r) => r || rate; // 되묻기 문제는 일부러 빠르게 · 느리게
  // 상대 말은 그 얼굴의 목소리로 (concept 11-123). 안내 방송은 보통 목소리
  const spk = typeof speaker === 'function' ? !!q && speaker(q) : speaker;
  const voiceOf = () => (spk || !q ? null : q.face || FACE_OF[q.talk]);
  const say = (r, solved = false) => (play ? play(q, r, solved, voiceOf()) : speakAs(q.say, r, voiceOf()));

  useEffect(() => {
    if (done || !q || q.quiet) return undefined;
    const t = setTimeout(() => say(sayRate(q.rate)), 350);
    return () => clearTimeout(t);
  }, [done, q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { telling.current = -1; stopSpeaking(); }, []);

  useEffect(() => {
    if (!done || sent.current) return;
    sent.current = true;
    const missed = qs.filter((_, k) => marks[k] === 'miss');
    const ok = marks.filter((m) => m === 'ok').length;
    quiet('/drill', { method: 'POST', body: { game, total, ok, words: words(missed) } });
    store.set({ lastDrill: { ...(store.s.lastDrill || {}), [saveAs || game]: { ok, total, day: new Date().toLocaleDateString('sv-SE') } } }); // 복습 탭 연습장 타일의 "지난번" (concept 11-101)
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (opt, idx) => {
    if (ph.solved || Date.now() - resultAt.current < 300) return;
    if (opt === q.answer) {
      telling.current++;
      sfx('snap');
      resultAt.current = Date.now();
      setPh({ ...ph, solved: true, fb: '' });
      setMarks((m) => [...m, ph.wrong ? 'miss' : 'ok']);
      wrongs.current[i] = ph.wrong;
      // 맞힌 뒤 말: 상대가 하는 말(afterThem)이면 그 얼굴 목소리, 내 대답이면 보통 목소리
      setTimeout(() => (q.after ? (q.afterThem ? speakAs(q.after, sayRate(q.afterRate), voiceOf()) : speak(q.after, sayRate(q.afterRate))) : say(sayRate(q.rate))), 300);
      return;
    }
    if (ph.told?.k === idx) { speakAs(ph.told.t.ja, rate, voiceOf()); return; } // 이미 바뀐 보기를 누르면 그 말만 다시
    sfx('bounce');
    const wrong = ph.wrong + 1;
    const t = st.settings.tellMiss !== false ? q.tell?.[opt] || null : null;
    if (wrong >= 2) {
      resultAt.current = Date.now();
      setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, solved: true, skipped: true, fb: '', told: t ? { k: idx, t } : ph.told });
      setMarks((m) => [...m, 'miss']);
      wrongs.current[i] = wrong;
      return;
    }
    setPh({ ...ph, wrong, shake: idx, n: ph.n + 1, fb: t ? TELL_FB[t.kind] : '퉁! 한 번 더 들어 보세요.', told: t ? { k: idx, t } : null });
    // 뜻을 골랐으면 그 말의 소리부터, 이어서 원래 말을 천천히. 그새 맞혔거나 다른 걸 눌렀으면 그만
    const at = ++telling.current;
    setTimeout(async () => {
      if (telling.current !== at) return;
      if (t?.kind === 'hear') { await speakAs(t.ja, rate, voiceOf()); await new Promise((r) => { setTimeout(r, 350); }); }
      if (telling.current === at) say(0.75);
    }, 450);
  };
  const next = () => {
    if (Date.now() - resultAt.current < 400) return;
    setI((x) => x + 1);
    setPh(fresh);
  };
  // 맞히면 저절로 다음 문제로 (concept 11-130, 대화와 같은 스위치 settings.autoNext). 두 번 튕겨 답을 본 문제는 버튼으로
  // 결과 카드 안을 누르면(다시 듣기 · 원래 말 듣기) 멈추고 버튼으로 넘어가요
  const [hold, setHold] = useState(-1);
  const auto = st.settings.autoNext !== false && hold !== i;
  useAutoNext(auto && !done && ph.solved && !ph.skipped, i, () => { setI((x) => x + 1); setPh(fresh); });

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={onBack} aria-label="뒤로"><Back /></button>
      <div className="ttl">{title}{!done ? <span className="small muted dr-sub">{i + 1}/{total}{tag && q ? <span className="dr-tag">{tag(q)}</span> : null}</span> : null}</div>
      <AskBtn />
    </div>
  );

  if (done && end) return end(wrongs.current.slice(0, total));
  if (done) {
    const ok = marks.filter((m) => m === 'ok').length;
    const missed = words(qs.filter((_, k) => marks[k] === 'miss'));
    return (
      <div className="page">
        {top}
        <div className="result" style={{ marginTop: 12 }}>
          <h3>{endTitle ? endTitle(ok, total) : `${total}개 중 ${ok}개 알아들었어요`}</h3>
          <DrillDots marks={marks} total={total} />
          {endExtra && endExtra(marks)}
          {missed.length ? (
            <>
              <p className="small muted">헷갈린 단어 {missed.length}개는 오늘 복습에 넣었어요.</p>
              <div className="dr-parts">{missed.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
            </>
          ) : <p className="small muted">{endNote || '하나도 안 놓쳤어요.'}</p>}
          <button className="ob-btn coral" onClick={onAgain}><span className="t">한 판 더</span></button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {(typeof again2 === 'function' ? again2(marks) : again2) || <button className="ob-btn sm" onClick={onBack}><span className="t">처음으로</span></button>}
            <Link className="ob-btn sm" to="/review"><span className="t">복습으로</span></Link>
          </div>
        </div>
      </div>
    );
  }

  const talk = talkById(q.talk);
  const art = artFor(talk);
  return (
    <div className="page dr-page">
      {top}
      <DrillDots marks={marks} total={total} now={i} />
      {per(stage) && !(fold && ph.solved) && (
        <div className="dr-stage">
          <ArtPic art={art} cells={art.pieces.map(() => 'ok')} height="100%" width="100%" label={`${talk.place} 그림`} />
        </div>
      )}
      {q.scene && !(fold && ph.solved) && <div className="ow-scene"><b>{q.place}</b><span>{q.scene}</span></div>}
      {q.me && !(fold && ph.solved) && (
        <div className="tk-row me">
          <div className="tk-b me">
            {st.settings.kana && <div className="tk-main">{q.me.ko}</div>}
            <Ja>{q.me.ja}</Ja>
            {q.me.mean && <div className="tk-mean">{q.me.mean}</div>}
          </div>
          <Face kind="me" />
        </div>
      )}
      <div className="tk-row them">
        {spk ? <SpeakerIcon /> : <Face kind={q.face || FACE_OF[talk.id]} />}
        <div className={'tk-b them' + (spk ? ' dr-ann' : '') + (ph.solved ? '' : ' guess')}>
          {st.settings.kana && <div className="tk-main">{line ? line(q, ph.solved).ko : q.ko}{q.casual && <span className="tag-casual">반말</span>}</div>}
          <Ja>{line ? line(q, ph.solved).ja : q.ja}</Ja>
          <button className="icon-btn tk-play" onClick={() => { unlock(); say(sayRate(q.rate), ph.solved); }} aria-label={spk ? '방송 다시 듣기' : `${talk.partner} 말 다시 듣기`}>
            <span className="play-dot sm"><Play size={10} /></span>
          </button>
        </div>
      </div>
      {ph.solved ? (
        <div className="result dr-ok" onPointerDown={() => setHold(i)}>
          <h3>{ph.skipped ? '퉁. 이번에는 놓쳤어요' : ph.wrong ? '딸깍! 다시 듣고 알아들었어요' : '딸깍! 알아들었어요'}</h3>
          {result(q, ph, talk)}
          {(!auto || ph.skipped) && <button className="ob-btn coral" onClick={next}><span className="t">{i + 1 < total ? per(nextLabel) : '결과 보기'}</span></button>}
          {ph.told && <Mixed t={ph.told.t} />}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 className="tk-qh" style={{ fontSize: 21, marginTop: 2 }}>{per(ask)}</h2>
          {ph.fb && <p className="fb" aria-live="polite">{ph.fb}</p>}
          <div className={per(optsClass)}>
            {per(optsExtra)}
            {q.options.map((m, k) => {
              const t = ph.told?.k === k ? ph.told.t : null;
              return (
                <button key={m} data-k={m} className={'opt dr-opt' + (t ? ' told' : '') + (ph.shake === k ? ' shake-' + (ph.n % 2) : '')} onClick={() => pick(m, k)} aria-label={t ? toldLabel(t) : optLabel ? optLabel(m, q) : undefined}>
                  {t ? <ToldIn t={t} /> : renderOpt ? renderOpt(m, q) : m}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/** 안내 방송: 얼굴 자리에 스피커 */
function SpeakerIcon() {
  return (
    <svg className="dr-spk" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18.5" />
      <path className="b" d="M11 16h5l7-6v20l-7-6h-5z" />
      <path className="w" d="M27 15q3 5 0 10M30 12q5 8 0 16" />
    </svg>
  );
}

/** 단어 조각: 누르면 그 말만 들려줘요 */
export function DrillPiece({ ko, mean, say }) {
  return (
    <button className="dr-piece" onClick={() => { unlock(); speak(say, 0.8); }} aria-label={`${ko}, ${mean}, 들어 보기`}>
      <b>{ko}</b>
      <small>{mean}</small>
    </button>
  );
}

/** 한 판: 맞힌 것은 민트 브릭, 놓친 것은 코랄, 지금 문제는 테두리 */
export function DrillDots({ marks, total, now = -1 }) {
  return (
    <div className="dr-dots" role="img" aria-label={`${total}문제 중 ${marks.length}개 했어요`} style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }}>
      {Array.from({ length: total }, (_, k) => <i key={k} className={marks[k] || (k === now ? 'now' : '')} />)}
    </div>
  );
}
