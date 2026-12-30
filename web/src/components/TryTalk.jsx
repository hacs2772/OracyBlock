// 소개 화면에서 바로 한 번 해 보기 (시안 40 C, concept 11-151): 글을 읽기 전에 하나 알아듣고 하나 대답해요. 두 번 누르면 브릭 두 개
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FIRST, firstResume } from '../lib/firstbrick.js';
import { loadResume, saveResume } from '../lib/resume.js';
import { speakAs, speak, unlock, sfx } from '../lib/speech.js';
import { store } from '../lib/store.js';
import { markStep } from '../lib/steps.js';
import Face from './Face.jsx';
import { Ja, Play, Stack } from './ui.jsx';
import { ToldIn, toldLabel } from './Told.jsx';

const SIZE = { studs: 4, pitch: 20, h: 22, depth: 10, studH: 5 };

export default function TryTalk() {
  const nav = useNavigate();
  const [at, setAt] = useState(0); // 0 뜻 맞히기 · 1 대답 고르기 · 2 두 개 쌓음
  const [miss, setMiss] = useState([]); // 이번 문제에서 튕긴 보기
  const [log, setLog] = useState({ missThem: 0, missMe: 0, say: 0 });
  const [going, setGoing] = useState(false);
  const hear = () => { unlock(); speakAs(FIRST.them.ja, 0.9, 'office'); };
  const last = at === 1 && FIRST.says[miss[miss.length - 1]]?.[4]; // 비슷해서 헷갈린 말은 왜 아닌지
  /** 튕긴 보기 → 뜻이면 소리, 대답이면 뜻 (concept 11-153) */
  const told = (k) => {
    if (!miss.includes(k)) return null;
    if (at === 0) { const m = FIRST.means[k]; const s = FIRST.sounds[m]; return { kind: 'hear', ja: s[0], ko: s[1], mean: m }; }
    const o = FIRST.says[k];
    return { kind: 'mean', ja: o[0], ko: o[1], mean: o[2] };
  };
  const bounce = (k) => {
    unlock();
    const ja = at === 0 ? FIRST.sounds[FIRST.means[k]][0] : FIRST.says[k][0];
    if (miss.includes(k)) { speak(ja, 0.9); return; } // 이미 바뀐 보기는 다시 들려주기만
    sfx('bounce');
    setTimeout(() => speak(ja, 0.9), 450);
    setMiss([...miss, k]);
  };
  const pickMean = (m, k) => {
    if (m !== FIRST.them.mean) return bounce(k);
    unlock(); sfx('snap');
    markStep('try');
    setLog({ ...log, missThem: miss.length }); setMiss([]); setAt(1);
    return null;
  };
  const pickSay = (o, k) => {
    if (o[3] < 0) return bounce(k);
    unlock(); sfx('snap');
    setTimeout(() => speak(o[0], 0.9), 350);
    setLog({ ...log, missMe: miss.length, say: o[3] }); setMiss([]); setAt(2);
    return null;
  };
  /** 쌓은 브릭 둘을 "하던 대화"로 넣고 셋째 마디부터. 이미 하던 이자카야 대화가 있으면 그 탑은 건드리지 않아요 */
  const goOn = async () => {
    if (going) return;
    setGoing(true);
    unlock();
    markStep('cta');
    store.set({ seenIntro: true, seenGame: true });
    const mine = loadResume(FIRST.id);
    if (!mine) {
      try {
        const { talkById } = await import('../content/build.js');
        saveResume(FIRST.id, firstResume(talkById(FIRST.id), log));
      } catch { /* 대사를 못 받았으면 대화 화면이 처음부터 열려요 */ }
    }
    nav(`/talk/${FIRST.id}${mine ? '' : '?go=1'}`);
    window.scrollTo(0, 0);
  };
  const said = at === 2 && FIRST.says.find((o) => o[3] === log.say);
  const tones = ['mint', 'coral'].slice(0, at);
  const bricks = [...tones.map((tone, i) => ({ tone, shine: tone === 'coral', key: tone, cls: i === at - 1 ? 'b-drop' : '' })), { tone: at === 1 ? 'coral' : 'yellow', ghost: true, key: 'g' }];
  return (
    <section className={'lp-try lp-try-' + at} aria-label="바로 해 보기">
      {at > 0 && (
        <div className="lp-try-stage plate">
          <div style={{ position: 'absolute', left: '50%', bottom: 0, marginLeft: -(SIZE.pitch * 2 + 14) }}>
            <Stack bricks={bricks} size={SIZE} x0={20} baseY={84} height={96} width={160} plate={6} />
          </div>
        </div>
      )}
      {at === 0 && <><h2>옆자리에서 말을 걸어왔어요</h2><p>{FIRST.place}, {FIRST.partner}. 무슨 뜻일까요?</p></>}
      {at === 2 && <><h2>벌써 두 마디 주고받았어요</h2><p>글자를 몰라도, 가입하지 않아도 괜찮아요. {FIRST.partner}가 또 말을 걸어요.</p></>}
      {at < 2 && (
        <div className="tk-row them">
          <Face kind="office" size={44} />
          <div className={'tk-b them' + (at ? '' : ' guess')}>
            <div className="tk-main">{FIRST.them.ko}</div>
            <Ja>{FIRST.them.ja}</Ja>
            {at > 0 && <div className="tk-mean fade-up">{FIRST.them.mean}</div>}
            <button className="icon-btn tk-play" onClick={hear} aria-label={`${FIRST.partner} 말 듣기`}><span className="play-dot sm"><Play size={10} /></span></button>
          </div>
        </div>
      )}
      {said && (
        <div className="tk-row me">
          <div className="tk-b me"><div className="tk-main">{said[1]}</div><Ja>{said[0]}</Ja><div className="tk-mean">{said[2]}</div></div>
          <Face kind="me" size={44} />
        </div>
      )}
      {at === 1 && <h3>딸깍! 알아들었어요. 뭐라고 대답할까요?</h3>}
      {at < 2 && (
        <div className="opts" key={at}>
          {(at === 0 ? FIRST.means : FIRST.says).map((o, k) => {
            const t = told(k);
            return <button key={k} className={'opt' + (at === 0 ? ' mint' : '') + (t ? ' told' : '')} aria-label={t ? toldLabel(t) : undefined} onClick={() => (at === 0 ? pickMean(o, k) : pickSay(o, k))}>{t ? <ToldIn t={t} /> : at === 0 ? o : o[1]}</button>;
          })}
        </div>
      )}
      {at < 2 && <p className="lp-try-fb" aria-live="polite">{miss.length > 0 ? last || (at === 0 ? '퉁! 그 말은 이렇게 들려요.' : '퉁! 그건 이런 뜻이에요.') : ''}</p>}
      {at === 2 && <button className="ob-btn coral" onClick={goOn} disabled={going}><span className="t">이 탑 이어서 쌓기</span></button>}
    </section>
  );
}
