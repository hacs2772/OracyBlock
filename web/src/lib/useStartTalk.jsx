// 대화 시작하기 (홈의 큰 버튼, 학습의 장소 칸이 같이 써요)
// 처음 "시작": 게임 방법 3장 → 소리 확인 → 대화 방식 고르기(concept 11-84) → (켜 두었으면) 단어 맞혀 보기 → 대화. 하던 대화는 바로 이어서
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quiet } from './api.js';
import { store, useStore } from './store.js';
import { unlock, speak, speakAs } from './speech.js';
import { voiceDesc } from './voices.js';
import { DAY_NAME } from './arcs.js';
import { speedOf } from './speed.js';
import { loadResume } from './resume.js';
import { markStep } from './steps.js';
import { Sheet, Play, Chevron } from '../components/ui.jsx';
import Face, { FACE_OF, faceFor } from '../components/Face.jsx';
import { talkById } from '../content/build.js';
import { talkModeFor, MODE_NAME } from './progress.js';
import WordQuiz, { BigWordRow } from '../components/WordQuiz.jsx';
import SoundCheck from '../components/SoundCheck.jsx';
import { Guide, GAME } from '../components/Guides.jsx';
import { NOISE_KIND, NOISE_LEVELS, noiseKind, noiseLevel, noiseRec } from './noise.js';
import { earRowShown } from './earonly.js';
import { DUO_NAME_MAX, duoNameOf } from './duo.js';
import { lastTime, saidOf } from './people.js';
import { RIDE, legName } from './ride.js';

/** 이 대화 상대의 첫 말 (시작 창에서 목소리 들어 보기) */
const firstStep = (talk) => talk.steps.find((x) => x.type === 'them');
const firstThem = (talk) => firstStep(talk)?.line.ja || 'こんにちは';
/** 첫 상대 말을 하는 사람 얼굴 (두 사람 대화는 두 번째 사람이 먼저 말할 때도 있어요, concept 11-136) */
const firstFace = (talk) => faceFor(talk, firstStep(talk)?.who || 1);

export function useStartTalk(prog) {
  const st = useStore();
  const nav = useNavigate();
  const [guide, setGuide] = useState(null); // { next: 대화 id } 이면 다 본 뒤 그 대화로
  const [check, setCheck] = useState(null);
  const [pre, setPre] = useState(null); // 대화 전 단어 맞혀 보기 { talkId, words, done }
  const preCount = st.settings.preWords || 0; // 기본은 끄기 (내 정보에서 켜요)

  // again = 다시 만나기 몇 번째인지 (0 = 그냥 대화). 대화 화면이 상대 말투를 바꾸고 끝에 다음 만남을 알려 줘요
  const againRef = useRef(0);
  const preferRef = useRef(null); // 미션에서 바로 온 대화 (대답하기 미션이면 대답하기를 추천)
  const modeRef = useRef(null); // 고른 대화 방식
  const duoRef = useRef(false); // 둘이 한 휴대폰으로 (concept 11-145)
  const [duoOpen, setDuoOpen] = useState(false);
  const [ask, setAsk] = useState(null); // 대화 방식 고르기 { id, rec }
  const [noAsk, setNoAsk] = useState(false);
  const [sndOpen, setSndOpen] = useState(false); // 시작 창 소리 줄 펼침
  const go = (id) => {
    unlock();
    const q = [againRef.current ? 'again=' + againRef.current : '', modeRef.current ? 'mode=' + modeRef.current : '', duoRef.current ? 'duo=1' : ''].filter(Boolean).join('&');
    nav('/talk/' + id + (q ? '?' + q : ''));
  };
  /** again: 다시 만나기 몇 번째, prefer: 추천할 방식 (미션) */
  const start = async (id, again, prefer) => {
    unlock();
    if (again !== undefined) { againRef.current = again; preferRef.current = prefer || null; }
    modeRef.current = null; duoRef.current = false;
    if (!store.s.seenGame) return setGuide({ next: id });
    if (!store.s.seenCheck) return setCheck({ next: id });
    if (loadResume(id)) return go(id);
    if (store.s.settings.askMode !== false) {
      setNoAsk(false);
      setDuoOpen(false);
      setSndOpen(!!noiseRec(againRef.current) && !noiseLevel(store.s.settings.noise)); // 다시 만난 사람에게 주변 소리를 권할 때는 펼친 채로
      setAsk({ id, rec: preferRef.current || talkModeFor(store.s.settings.talkMode, againRef.current) });
      return null;
    }
    return proceed(id, preferRef.current);
  };
  /** 방식을 이미 골랐을 때 창 없이 바로 (대화 끝 "다음 대화" 카드, concept 11-130). 단어 맞혀 보기를 켜 두었으면 그건 거쳐요 */
  const startNow = (id, mode, duo = false) => {
    unlock();
    duoRef.current = duo;
    againRef.current = 0; preferRef.current = null; modeRef.current = null;
    if (loadResume(id)) return go(id);
    return duo ? go(id) : proceed(id, mode);
  };
  /** 둘이 한 휴대폰으로: 늘 알아듣기 판이라 방식은 고르지 않아요 */
  const startDuo = () => {
    const id = ask.id;
    store.set({ duoName: duoNameOf(st.duoName) });
    duoRef.current = true;
    setAsk(null);
    go(id);
  };
  const pickMode = (mode) => {
    const id = ask.id;
    if (noAsk) store.setSettings({ askMode: false });
    setAsk(null);
    proceed(id, mode);
  };
  const proceed = async (id, mode) => {
    modeRef.current = mode || null;
    if (!preCount || !prog?.wordsDue) return go(id);
    const words = await quiet('/words');
    const today = new Date().toLocaleDateString('sv-SE');
    const due = (words || []).filter((w) => w.dueDay <= today).slice(0, preCount);
    if (!due.length) return go(id);
    setPre({ talkId: id, words: due, done: null });
    return null;
  };

  const askTalk = ask && talkById(ask.id);
  const before = askTalk ? lastTime(askTalk.id, prog?.plays) || (askTalk.meet ? { said: saidOf(askTalk.meet) } : askTalk.ride > 1 ? { said: saidOf(RIDE[askTalk.ride - 2].id) } : null) : null; // 전에 만난 사람이면 "지난번에" (concept 11-143)
  const sndShown = sndOpen;
  const modeCard = (m, desc) => (
    <button className={'msk-card' + (ask.rec === m ? ' rec' : '')} onClick={() => pickMode(m)}>
      <span className="msk-top"><b>{MODE_NAME[m]}</b>{ask.rec === m && <span className="chip done">추천</span>}</span>
      <span className="small muted">{desc}</span>
    </button>
  );
  const overlays = (
    <>
      {ask && askTalk && (
        <Sheet title="어떻게 할까요?" onClose={() => setAsk(null)} labelId="ask-mode-title">
          <div className="msk">
            <div className="msk-who">
              <Face kind={FACE_OF[askTalk.id]} size={34} />
              <span className="small"><b>{askTalk.ride ? legName(askTalk.ride) : askTalk.place}</b><br /><span className="muted">{askTalk.meet ? `${askTalk.partner} · 두 번째 만남` : askTalk.day > 1 ? `어제 만난 ${askTalk.partner} · ${DAY_NAME[askTalk.day]}` : againRef.current ? `${againRef.current + 1}번째 만남` : before ? '다시 만나는 사람' : '처음 만나는 사람'}</span></span>
            </div>
            {before && <p className="msk-last"><small>{askTalk.ride > 1 ? '앞 구간에서' : '지난번에'}</small><b>{before.said}</b></p>}
            {askTalk.recall && (
              <div className="ar-recall">
                <span className="small muted">{askTalk.meet ? '다시 만나면 듣는 말' : '어제 들은 말'}</span>
                <div className="ar-recall-w">
                  {askTalk.recall.map(([k, ko, mean]) => (
                    <button key={k} className="ar-rw" onClick={() => { unlock(); speak(k); }} aria-label={`${ko} 듣기 (${mean})`}><b>{ko}</b><span>{mean}</span></button>
                  ))}
                </div>
              </div>
            )}
            {/* 내가 물어보는 대화 (concept 11-150)는 방식이 하나예요 */}
            {askTalk.asks ? (
              <>
                <p className="aq-ask">궁금한 걸 골라 물어보고, 대답의 뜻을 맞혀요. 순서는 마음대로예요.</p>
                <button className="ob-btn coral" onClick={() => pickMode('both')}><span className="t">물어보러 가기</span></button>
              </>
            ) : (<>
            {askTalk.mixup && <p className="aq-ask">상대가 나를 잘못 알아들어요. 어떻게 알고 있는지 찾아서 한마디로 바로잡아요.</p>}
            {askTalk.cheer && <p className="aq-ask">좋은 일도, 속상한 일도 털어놓아요. 무슨 일인지 듣고 한마디 받아 줘요.</p>}
            {askTalk.how && <p className="aq-ask">먼저, 다음, 마지막. 하는 법을 차례로 알려 줘요. 알아들을 때마다 그림이 하라는 대로 바뀌어요.</p>}
            {askTalk.secs && <p className="aq-ask">소곤소곤 작은 소리로 비밀을 말해 줘요. 누가 와서 무슨 얘기냐고 물으면 모른 척 지켜 주세요.</p>}
            {askTalk.krs && <p className="aq-ask">한국말로 뭐라고 하는지 물어봐요. 따옴표 안의 단어를 알아듣고 한국말을 골라 주면 따라 말해요.</p>}
            {askTalk.olds && <p className="aq-ask">여기가 옛날에 무엇이었는지 들려줘요. 알아들은 단어를 그대로 되받으면 얘기가 이어져요.</p>}
            {askTalk.lost && <p className="aq-ask">말하다가 단어가 안 떠올라 멈춰요. 설명을 알아듣고 단어 하나만 말해 주면 돼요.</p>}
            {askTalk.picks && <p className="aq-ask">두 개를 들고 어느 쪽이 좋은지 물어요. 어느 쪽을 골라 줘도 돼요. 왜 골랐는지 한마디만 해 줘요.</p>}
            {askTalk.joke && <p className="aq-ask">무슨 말을 할지 몰라요. 잘 듣고 마음 가는 대로 받아쳐요. 두 가지 말이 다 통해요.</p>}
            {askTalk.guess && <p className="aq-ask">맞혀 보래요! 아무거나 부르고, 돌아온 힌트를 알아듣고 다시 불러요.</p>}
            {askTalk.reco && <p className="aq-ask">여기 꼭 가 보라고 알려 줘요. 알아들을 때마다 쪽지가 한 칸씩 채워져요.</p>}
            {modeCard('hear', askTalk.mixup ? '상대 말을 알아듣고, 엇갈렸을 때만 내가 골라요' : askTalk.cheer ? '상대 말을 알아듣고, 받아 주는 한마디만 내가 골라요' : askTalk.joke ? '상대 말을 알아듣고, 받아치는 말만 내가 골라요' : askTalk.secs ? '상대 말을 알아듣고, 비밀을 지킬 때만 내가 골라요' : askTalk.krs ? '상대 말을 알아듣고, 한국말만 내가 골라 줘요' : askTalk.olds ? '상대 말을 알아듣고, 들은 단어만 내가 되받아요' : askTalk.lost ? '상대 말을 알아듣고, 못 떠올린 말만 내가 찾아 줘요' : askTalk.picks ? '상대 말을 알아듣고, 골라 주는 말만 내가 골라요' : askTalk.guess ? '상대 말을 알아듣고, 맞히기만 내가 해요' : '상대 말의 뜻만 맞혀요. 내 대답은 저절로 나가요')}
            {modeCard('reply', '상대 말 뜻은 보여 줘요. 내 대답만 골라요')}
            <button className={'link-btn msk-both' + (ask.rec === 'both' ? ' rec' : '')} onClick={() => pickMode('both')}>둘 다 하기{ask.rec === 'both' ? ' (추천)' : ''}</button>
            </>)}
            {/* 둘이 한 휴대폰으로 (시안 34 A, concept 11-145): 누르면 이름만 적고 시작 */}
            {!askTalk.ride && !askTalk.asks && !askTalk.mixup && !askTalk.cheer && !askTalk.guess && !askTalk.joke && !askTalk.picks && !askTalk.lost && !askTalk.olds && !askTalk.krs && !askTalk.secs && <button className="du-row" onClick={() => setDuoOpen(!duoOpen)} aria-expanded={duoOpen}>
              <b>둘이 번갈아</b>
              <span>{duoOpen ? '접기' : '옆 사람과 휴대폰 하나로'}</span>
              <Chevron />
            </button>}
            {duoOpen && (
              <div className="du-in">
                <label htmlFor="du-name" className="small muted">상대가 말할 때마다 번갈아 뜻을 맞혀요. 틀리면 옆 사람이 구해 줘요.</label>
                <div className="du-in-r">
                  <input id="du-name" className="input" maxLength={DUO_NAME_MAX} value={st.duoName || ''} onChange={(e) => store.set({ duoName: e.target.value })} placeholder="옆 사람 이름" autoComplete="off" />
                  <button className="ob-btn sm coral" onClick={startDuo}><span className="t">둘이 시작</span></button>
                </div>
              </div>
            )}
            {/* 소리는 한 줄로 접어 두고, 누르면 그 자리에서 펼쳐요 (시안 15 C, concept 11-126). 다시 만난 사람에게 주변 소리를 권할 때는 펼친 채로 */}
            <button className="msk-snd" onClick={() => setSndOpen(!sndShown)} aria-expanded={sndShown}>
              <b>소리</b>
              <span>{sndShown ? '접기' : `주변 소리 ${['끔', '조금', '많이'][noiseLevel(st.settings.noise)]} · ${(st.settings.faceVoice || 'face') === 'face' ? '얼굴마다 목소리' : '한 목소리'}`}</span>
              <Chevron />
            </button>
            {sndShown && (
              <>
              <div className="msk-nz">
                <div className="msk-nz-top">
                  <b id="msk-nz-h">주변 소리</b>
                  <span className="small muted">{noiseRec(againRef.current) && !noiseLevel(st.settings.noise) ? '다시 만난 사람이에요. 조금 켜 볼까요?' : NOISE_KIND[noiseKind(askTalk.id)].sounds}</span>
                </div>
                <div className="segs" role="group" aria-labelledby="msk-nz-h">
                  {NOISE_LEVELS.map(([v, l]) => {
                    const on = noiseLevel(st.settings.noise) === v;
                    return <button key={v} className={'seg' + (on ? ' on' : '') + (noiseRec(againRef.current) === v && v ? ' msk-nz-rec' : '')} aria-pressed={on} onClick={() => store.setSettings({ noise: v })}>{l}</button>;
                  })}
                </div>
              </div>
              <div className="msk-nz msk-fv">
                <div className="msk-nz-top">
                  <b id="msk-fv-h">목소리</b>
                  <button className="link-btn msk-fv-try" onClick={() => { unlock(); speakAs(firstThem(askTalk), 0.95, firstFace(askTalk)); }} aria-label={`${(firstStep(askTalk)?.who === 2 && askTalk.partner2) || askTalk.partner} 목소리 들어 보기`}>
                    <span className="play-dot sm"><Play size={10} /></span>
                    <span className="small muted">{(st.settings.faceVoice || 'face') === 'face' ? voiceDesc(firstFace(askTalk)) : '한 목소리'}</span>
                  </button>
                </div>
                <div className="segs" role="group" aria-labelledby="msk-fv-h">
                  {[['face', '얼굴마다'], ['one', '한 목소리']].map(([v, l]) => {
                    const on = (st.settings.faceVoice || 'face') === v;
                    return <button key={v} className={'seg' + (on ? ' on' : '')} aria-pressed={on} onClick={() => store.setSettings({ faceVoice: v })}>{l}</button>;
                  })}
                </div>
              </div>
              </>
            )}
            {/* 귀로만 판 (시안 31 A, concept 11-142): 대화 10개를 끝낸 뒤부터 */}
            {earRowShown(prog?.finishedTotal ?? (prog?.plays || []).length, st.settings.earOnly) && (
              <div className="msk-ear">
                <span className="msk-ear-t" id="msk-ear-h"><b>귀로만</b><small>상대 말 글자를 가리고 소리로만 들어요</small></span>
                <button className={'switch' + (st.settings.earOnly ? ' on' : '')} role="switch" aria-checked={!!st.settings.earOnly} aria-labelledby="msk-ear-h" onClick={() => store.setSettings({ earOnly: !st.settings.earOnly })}><i /></button>
              </div>
            )}
            {!askTalk.asks && <label className="msk-check">
              <input type="checkbox" checked={noAsk} onChange={(e) => setNoAsk(e.target.checked)} />
              다음부터 묻지 않고 추천대로
            </label>}
          </div>
        </Sheet>
      )}
      {pre && (
        <Sheet title="대화 전에 단어 맞혀 보기" onClose={() => setPre(null)} labelId="pre-title">
          {!pre.done ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p className="small muted">복습할 단어 {pre.words.length}개만 먼저 맞혀 볼까요?</p>
                <button className="link-btn" onClick={() => go(pre.talkId)}>건너뛰기</button>
              </div>
              <WordQuiz words={pre.words} lastLabel="다 맞혀 봤어요" onDone={(r) => (r.wrong.length ? setPre({ ...pre, done: r }) : go(pre.talkId))} />
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
              <p style={{ fontSize: 14, lineHeight: 1.55 }}>{pre.done.wrong.length}개를 놓쳤어요. 복습 탭에서 마저 해 보면 대화가 더 잘 들려요.</p>
              {pre.done.wrong.map((w) => <BigWordRow key={w.key} w={w} />)}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button className="ob-btn coral" onClick={() => nav('/review')}><span className="t">복습하러 가기</span></button>
                <button className="ob-btn" onClick={() => go(pre.talkId)}><span className="t">대화 시작</span></button>
              </div>
            </div>
          )}
        </Sheet>
      )}
      {check && (
        <SoundCheck
          onDone={() => {
            markStep('sound');
            const next = check.next;
            setCheck(null);
            if (next) start(next);
          }}
          onClose={() => setCheck(null)}
        />
      )}
      {guide && (
        <Guide
          slides={GAME}
          label="게임 방법"
          doneLabel={guide.next ? '대화 시작' : '알겠어요'}
          skipLabel={guide.next ? '건너뛰기' : '닫기'}
          onDone={() => {
            const next = guide.next;
            setGuide(null);
            store.set({ seenGame: true });
            markStep('guide');
            if (next) start(next);
          }}
        />
      )}
    </>
  );
  return { start, startNow, showGuide: () => setGuide({ next: null }), overlays };
}
