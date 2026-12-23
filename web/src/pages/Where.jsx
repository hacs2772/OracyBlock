// 어디서 들었을까 (concept 11-116): 말 한마디를 듣고 어디서 들은 말인지 브릭 작품 그림 5개 중에서 골라요
// 아직 안 끝낸 대화의 그림은 흐리게. 맞힌 뒤 장소를 알려 준 단어 크게 + 같은 곳에서 또 들을 말
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { WH_BOARD_NAME, whereRound, whereWords } from '../lib/where.js';
import { latestByTalk } from '../lib/progress.js';
import { talkById } from '../content/build.js';
import { quiet } from '../lib/api.js';
import { speak, unlock } from '../lib/speech.js';
import Drill, { DrillPiece } from '../components/Drill.jsx';
import ArtPic, { artFor } from '../components/Art.jsx';
import { Back, Play, AskBtn } from '../components/ui.jsx';

function Pic({ id, dim, big }) {
  const art = artFor(talkById(id));
  return (
    <span className={'wh-pic' + (big ? ' big' : '') + (dim ? ' wh-dim' : '')}>
      <ArtPic art={art} cells={art.pieces.map(() => 'ok')} height="100%" width="100%" />
    </span>
  );
}

function WhResult({ q }) {
  const talk = talkById(q.talk);
  return (
    <>
      <div className="wh-head">
        <Pic id={q.talk} big />
        <span><span className="wh-place">{WH_BOARD_NAME[q.board]} · {talk.place}</span><span className="an-mean">{q.mean}</span></span>
      </div>
      <div className="dr-parts">{q.keys.map((w) => <DrillPiece key={w.key} ko={w.ko} mean={w.mean} say={w.say} />)}</div>
      <button className="an-do sy-reply" onClick={() => { unlock(); speak(q.more.ja, 0.85); }} aria-label={`${q.more.ko}, ${q.more.mean}, 들어 보기`}>
        <b>같은 곳에서 또 들을 말</b>
        <span>{q.more.ko} ({q.more.mean})</span>
      </button>
    </>
  );
}

/** 문제 모양 (섞어서 한 판도 같이 써요, concept 11-148) */
export const WHERE_KIT = {
  name: '어디서 들었을까',
  stage: false,
  ask: '어디서 들었을까요?',
  optsClass: 'wh-opts',
  renderOpt: (id, q) => <Pic id={id} dim={!!q.have && !q.have.has(id)} />,
  optLabel: (id) => `${talkById(id).place} 그림`,
  fold: true,
  words: whereWords,
  result: (q) => <WhResult q={q} />,
};

export default function Where() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [prog, setProg] = useState(null);
  useEffect(() => {
    quiet('/progress').then((p) => setProg(p || { plays: [] }));
  }, []);
  const done = useMemo(() => [...latestByTalk(prog?.plays).keys()], [prog]);
  // 시작할 때의 끝낸 대화로 고정 (도중에 기록이 와도 보기가 안 바뀌게)
  const [doneAt, setDoneAt] = useState(null);
  const qs = useMemo(() => whereRound(today, round, doneAt || []), [today, round, doneAt]);
  const have = useMemo(() => new Set(doneAt || done), [doneAt, done]);

  if (started) {
    return (
      <Drill
        key={round}
        {...WHERE_KIT}
        renderOpt={(id) => <Pic id={id} dim={!have.has(id)} />}
        game="where"
        title="어디서 들었을까"
        qs={qs}
        nextLabel="다음"
        endNote="하나도 안 놓쳤어요. 한마디만 들어도 어딘지 알아요."
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
      />
    );
  }

  return (
    <div className="page sy-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">어디서 들었을까</div>
        <AskBtn />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>한마디로 어딘지 맞혀요</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>장소 단어 하나만 들리면 돼요</p>
        <button className="sy-sample" onClick={() => { unlock(); speak('お湯、ちょっと熱いですね。', 0.85); }} aria-label="예시 들어 보기">
          <span className="play-dot sm"><Play size={10} /></span>
          <span><b>오유, 춋또 아쯔이데스네.</b><small>오유 (뜨거운 물): 이 단어가 들리면 온천이에요</small></span>
        </button>
      </div>
      <button className="ob-btn coral" disabled={!prog} onClick={() => { unlock(); setDoneAt(done); setRound(0); setSp({ go: '1' }, { replace: true }); }}><span className="t">한 판 시작</span></button>
    </div>
  );
}
