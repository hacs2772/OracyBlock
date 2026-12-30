// 고치기 (홈의 한 줄·학습의 장소 칸에서 들어와요): 구멍 난 돌기·비뚤어진 브릭·빠진 대답이 있는 대화를 다시 만들기
import FeelNow from '../components/FeelNow.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { talkById } from '../content/build.js';
import { api, quiet } from '../lib/api.js';
import { parseBricks, freshFixes } from '../lib/progress.js';
import { speak, speakAs, unlock, sfx, stopListening, stopSpeaking } from '../lib/speech.js';
import { Play, Back, Ja, toast, AskBtn } from '../components/ui.jsx';
import ArtPic, { artFor } from '../components/Art.jsx';
import { artCells } from '../content/art.js';
import { BigWord } from './Talk.jsx';
import { faceFor } from '../components/Face.jsx';
import { ToldIn, toldLabel, Mixed } from '../components/Told.jsx';
import { meanLine, sayMean, TELL_FB } from '../lib/tell.js';
import { useStore } from '../lib/store.js';


export default function Fix() {
  const [groups, setGroups] = useState(null);
  const [mode, setMode] = useState(null);
  const load = () => quiet('/fixes').then((f) => setGroups(freshFixes(f)));
  useEffect(() => {
    load();
  }, []);
  // 여행 판에서 장소를 골라 들어오면 (/fix?talk=izakaya) 그 대화부터 바로
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get('talk');
    if (want && groups && !mode) {
      const g = groups.find((x) => x.talkId === want);
      if (g) setMode({ group: g });
    }
  }, [groups]); // eslint-disable-line react-hooks/exhaustive-deps

  if (mode) return <Remake group={mode.group} onExit={() => { setMode(null); window.history.replaceState(null, '', '/fix'); load(); }} />;

  const list = groups || [];
  const openCount = list.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="page">
      <div className="talk-top">
        <Link className="icon-btn" to="/learn" aria-label="학습으로"><Back /></Link>
        <div className="ttl">고치기</div>
        <AskBtn />
      </div>
      <p className="small muted">고칠 곳 {openCount}개 · 하나씩 다시 들으면 탑이 단단해져요</p>
      {groups && list.length === 0 && <p className="card small">고칠 곳이 없어요. 탑이 단단해요!</p>}
      {list.map((g) => {
        const t = talkById(g.talkId);
        if (!t) return null;
        const holes = g.items.filter((x) => x.kind === 'hole').length;
        const skipThem = g.items.filter((x) => x.kind === 'skip' && t.steps[x.turnIdx]?.type === 'them').length;
        const skips = g.items.filter((x) => x.kind === 'skip').length - skipThem;
        const tilts = g.items.length - holes - skips - skipThem;
        const bricks = parseBricks(g.bricks);
        return (
          <div className="card fix-card" key={g.playId}>
            <div className="fx-thumb"><ArtPic art={artFor(t)} cells={artCells(t, bricks).cells} width="100%" height="100%" label={`${t.place} 작품`} /></div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 5 }}>
              <span style={{ fontFamily: 'var(--display)', fontSize: 19, lineHeight: 1.15 }}>{t.place}</span>
              <span className="small muted">{new Date(g.finishedAt).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })} · Lv{g.level}</span>
              <span style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {holes > 0 && <span className="chip">놓친 단어 {holes}</span>}
                {tilts > 0 && <span className="chip">비뚤어진 브릭 {tilts}</span>}
                {skipThem > 0 && <span className="chip">빠진 뜻 {skipThem}</span>}
                {skips > 0 && <span className="chip">빠진 대답 {skips}</span>}
              </span>
              <button className="ob-btn sm coral" onClick={() => { unlock(); setMode({ group: g }); }}><span className="t">다시 만들기</span></button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Remake({ group, onExit }) {
  const st = useStore();
  const talk = talkById(group.talkId);
  const art = useMemo(() => artFor(talk), [talk]);
  const [bricks, setBricks] = useState(() => parseBricks(group.bricks));
  const [items] = useState(group.items);
  const [k, setK] = useState(0);
  const [ph, setPh] = useState({ fb: '', n: 0, shake: -1, solved: null, told: null });
  const solvedK = useRef(-1); // 빠르게 두 번 눌러도 한 번만 고쳐요 (서버에 두 번 보내지 않게)
  const movedFrom = useRef(-1); // "다음 고칠 곳"을 두 번 눌러도 한 칸만
  const shownAt = useRef(0); // 새 고칠 곳이 뜬 직후 0.4초는 보기를 안 받아요 (다음 버튼을 누른 손가락이 보기를 눌러 버리지 않게)
  const item = items[k];
  const step = item ? talk.steps[item.turnIdx] : null;
  // 뜻 맞히기를 두 번 튕겨 빠진 자리(them + skip)는 "무슨 뜻일까요?"로 다시 끼워요
  const asMean = item && (item.kind === 'hole' || step?.type === 'them');
  // 내가 먼저 하는 말(첫마디 · 물어보는 대화, concept 11-92 · 11-150)은 앞에 상대 말이 없어요: 장면이나 궁금한 것을 보여 줘요
  const first = step?.type === 'me' && step.opener;
  const them = step?.type === 'them' ? step : first ? null : talk.steps[(item?.turnIdx || 1) - 1];
  const curious = first && talk.asks ? talk.asks[item.turnIdx >> 1] : null;

  useEffect(() => {
    const t = them ? setTimeout(() => speakAs(them.line.ja, 0.9, faceFor(talk, them.who)), 300) : null;
    return () => { clearTimeout(t); stopListening(); };
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopSpeaking(), []); // 고치기에서 나가면 읽던 소리를 멈춰요

  // 아이폰 SE처럼 낮은 화면: 탑 상자를 줄이고, 새 고칠 곳이면 탑부터 · 보기 5개가 다 보이게, 고친 뒤엔 다음 버튼이 보이게 (대화 화면과 같게, concept 11-53)
  const stageH = typeof window === 'undefined' ? 200 : window.innerHeight < 600 ? 120 : window.innerHeight < 700 ? 150 : 200;
  const small = stageH < 200;
  useEffect(() => {
    if (!small) return undefined;
    const t = setTimeout(() => {
      const st = document.querySelector('.fx-stage');
      if (st) window.scrollTo(0, Math.max(0, st.getBoundingClientRect().top + window.scrollY - 6));
      const all = document.querySelectorAll('.opts > *');
      const last = all[all.length - 1];
      const bub = document.querySelector('.fx-bubble');
      if (!last || !bub) return;
      const gap = last.getBoundingClientRect().bottom - (window.innerHeight - 8);
      const room = bub.getBoundingClientRect().top - 4; // 상대 말풍선은 가리지 않아요
      if (gap > 0 && room > 0) window.scrollBy(0, Math.min(gap, room));
    }, 60);
    return () => clearTimeout(t);
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!ph.solved) return undefined;
    const y0 = window.scrollY;
    const t = setTimeout(() => {
      const btn = document.querySelector('.result .ob-btn.coral');
      if (!btn || Math.abs(window.scrollY - y0) > 40) return;
      const gap = btn.getBoundingClientRect().bottom - (window.innerHeight - 12);
      if (gap > 0) window.scrollBy({ top: gap, behavior: 'smooth' });
    }, 900);
    return () => clearTimeout(t);
  }, [ph.solved]);

  if (!item) {
    return (
      <div className="page">
        <div className="result" style={{ marginTop: 40 }}>
          <h3>다 고쳤어요</h3>
          <p className="small muted">고친 탑은 단단해졌지만, 레벨 추천에 쓰는 올바른 탑으로는 세지 않아요.</p>
          <button className="ob-btn coral" onClick={onExit}><span className="t">고치기로</span></button>
        </div>
      </div>
    );
  }

  const solve = async (how) => {
    if (solvedK.current === k) return;
    solvedK.current = k;
    const nb = bricks.map((b, i) => {
      if (i !== item.turnIdx) return b;
      if (item.kind === 'hole') return { ...b, missing: '', cls: 'b-pop' };
      if (item.kind === 'skip') return step.type === 'them' ? { tone: 'mint', cls: 'b-drop' } : { tone: 'coral', shine: true, cls: 'b-drop' };
      return { ...b, tilt: false, cls: 'b-stand' };
    });
    setBricks(nb);
    sfx('snap');
    setPh({ ...ph, solved: how, fb: '' });
    try {
      await api(`/fixes/${item.id}`, { method: 'POST', body: { how, bricks: JSON.stringify(nb.map((b) => ({ t: b.tone, s: b.shine ? 1 : 0, k: b.tilt ? 1 : 0, m: b.missing || '', ...(b.gone ? { g: 1 } : {}), ...(b.path ? { p: 1 } : {}) }))) } }); // 가지에서 건너뛴 빈자리(p)도 그대로
    } catch (e) {
      toast(e.message);
    }
  };
  const miss = (i, text, o) => {
    sfx('thud');
    // 내가 고른 말이 어떻게 들리는지 · 무슨 뜻인지 (concept 11-153). 여기서는 마지막에 튕긴 보기 하나만 바뀌어요
    const t = st.settings.tellMiss === false ? null : asMean ? meanLine(o, talk.id) : sayMean(o);
    setPh({ ...ph, shake: i, n: ph.n + 1, fb: t && o.kind !== 'near' ? TELL_FB[t.kind] : text, told: t ? { i, t } : null });
    if (t) setTimeout(() => speak(t.ja, 0.9), 450);
  };
  const next = () => {
    if (movedFrom.current === k) return;
    movedFrom.current = k;
    shownAt.current = Date.now();
    setK(k + 1);
    setBricks((b) => b.map((x) => ({ ...x, cls: '' })));
    setPh({ fb: '', n: 0, shake: -1, solved: null, told: null });
  };

  // 대화 화면과 같은 보기 (맞는 대답은 모두 들어 있어요)
  const options = asMean ? step.meanings : step.choose;
  const optWords = asMean ? step.keys : step.options[0].words;
  // 작품에서 고칠 칸이 깜박여요 (concept 11-78)
  const ac = artCells(talk, bricks);
  const focusCell = ac.src.indexOf(item.turnIdx);

  return (
    <div className="page" style={{ gap: 10 }}>
      <div className="talk-top">
        <button className="icon-btn" onClick={onExit} aria-label="고치기 목록으로"><Back /></button>
        <div className="ttl">{talk.place}<div className="small muted" style={{ fontFamily: 'var(--body)' }}>{talk.partner} · Lv{group.level}</div></div>
        <span style={{ width: 44, textAlign: 'center', fontSize: 13, fontWeight: 700 }}>{k + 1}/{items.length}</span>
      </div>
      <div className="stage plate fx-stage" style={{ boxShadow: 'none', padding: 0, height: stageH }}>
        <div className="fx-art">
          <ArtPic art={art} cells={ac.cells} focus={ph.solved ? -1 : focusCell} anims={ac.src.map((i) => bricks[i]?.cls)} height="100%" width="100%" label={`${talk.place} 작품`} />
        </div>
        <div className={'fx-mark' + (ph.solved ? ' ok' : '')}>
          <span>{ph.solved ? { hole: '채워졌어요', tilt: '바로 섰어요', skip: '끼워졌어요' }[item.kind] : (asMean && item.kind === 'skip' ? '빠진 뜻' : { hole: '놓친 단어', tilt: '어긋난 대답', skip: '빠진 대답' }[item.kind])}</span>
        </div>
      </div>
      {first ? (
        <div className="tk-open fx-bubble"><b>{curious ? '궁금한 것 물어보기' : '먼저 말 걸기'}</b><span>{talk.opener}</span></div>
      ) : (
      <div className="bubble fx-bubble">
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="small muted">{talk.partner}</div>
          <div className="ko">{them.line.ko}{them.casual && <span className="tag-casual">반말</span>}</div>
          <Ja>{them.line.ja}</Ja>
          {(!asMean || ph.solved) && <div className="mean">{them.line.mean}</div>}
        </div>
        <button className="icon-btn" onClick={() => speakAs(them.line.ja, 0.9, faceFor(talk, them.who))} aria-label="다시 듣기"><span className="play-dot"><Play /></span></button>
      </div>
      )}
      {!asMean && item.prev && <p className="small muted">{item.kind === 'skip' ? '지난번에 튕긴 대답' : '지난번 내 대답'}: <b style={{ color: 'var(--navy)' }}>{item.prev}</b></p>}

      {!ph.solved && (
        <>
          {!asMean && step?.feel && <FeelNow step={step} partner={talk.partner} />}
          {!asMean && step?.fixup && <p className="mx-now"><span>진짜는</span><b>{step.fixup}</b></p>}
          <h2 style={{ fontSize: 21 }}>{asMean ? '무슨 뜻일까요?' : curious ? `${curious.name} 물어보려면?` : item.kind === 'skip' ? '이번엔 맞는 대답을 골라 볼까요?' : '이번엔 딱 맞게 대답해 볼까요?'}</h2>
          {ph.fb && <p className="fb">{ph.fb}</p>}
          
          <div className="opts">
            {options.map((o, i) => {
              const text = asMean ? o : o.ko;
              const t = ph.told?.i === i ? ph.told.t : null;
              return (
                <div className="opt-row" key={text}>
                  <button
                    aria-label={t ? toldLabel(t) : undefined}
                    className={'opt ' + (asMean ? 'mint' : '') + (t ? ' told' : '') + (ph.shake === i ? ' shake-' + (ph.n % 2) : '')}
                    onClick={() => {
                      if (Date.now() - shownAt.current < 400) return;
                      if (t) return speak(t.ja, 0.9);
                      if (asMean) return o === them.line.mean ? solve('hear') : miss(i, '아쉬워요. 한 번 더 들어 보고 골라 보세요.', o);
                      if (o.kind === 'ok' || o.kind === 'also') return solve('choose'); // 이것도 통하는 말 (concept 11-129)
                      return miss(i, o.kind === 'near' ? '이것도 비뚤게 얹혀요. 다른 걸 골라 보세요.' : first ? '여기엔 안 맞는 말이에요. 다시 골라 보세요.' : '이 대답은 튕겨 나가요. 다시 골라 보세요.', o);
                    }}
                  >
                    {t ? <ToldIn t={t} /> : text}
                  </button>
                  {!asMean && <button className="icon-btn" onClick={() => speak(o.ja, 0.9)} aria-label={`${o.ko} 들어 보기`}><span className="play-dot sm"><Play size={10} /></span></button>}
                </div>
              );
            })}
          </div>
        </>
      )}
      {ph.solved && (
        <div className="result">
          <h3>{{ hole: '딸깍! 돌기가 채워졌어요', tilt: '스르륵, 바로 섰어요', skip: '딸깍! 빠진 자리에 끼웠어요' }[item.kind]}</h3>
          <p className="small muted">이 단어는 며칠 뒤에 한 번 더 들려 드려요.</p>
          {optWords.slice(0, 2).map((w) => <BigWord key={w.key} w={w} />)}
          {ph.told && <Mixed t={ph.told.t} />}
          <button className="ob-btn coral" onClick={next}><span className="t">{k + 1 < items.length ? '다음 고칠 곳' : '다 고쳤어요'}</span></button>
        </div>
      )}
    </div>
  );
}
