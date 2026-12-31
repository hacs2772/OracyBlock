// 칸마다 섞어서 한 판 (시안 37 A, concept 11-148): 연습장 한 칸의 연습에서 골고루 열 문제. 전에 놓친 말이 먼저
// 문제 모양은 연습마다 원래 화면이 쓰는 것(_KIT) 그대로예요
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { SHELVES, DRILL_PAGE, shelfMixKey } from '../lib/shelf.js';
import { SHELF_MIX, shelfMixRound, shelfMixWords, shelfMixScore, missedKeys } from '../lib/shelfmix.js';
import { myCall } from '../lib/myname.js';
import { latestByTalk } from '../lib/progress.js';
import { quiet } from '../lib/api.js';
import { speakAs } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Drill from '../components/Drill.jsx';
import { NUM_KIT } from './Mix.jsx';
import { SND_KIT } from './Sound.jsx';
import { FAST_KIT } from './Fast.jsx';
import { GAP_KIT } from './Gap.jsx';
import { LOAN_KIT } from './Loan.jsx';
import { TWO_KIT } from './TwoMean.jsx';
import { HNT_KIT } from './Hint.jsx';
import { END_KIT } from './Ending.jsx';
import { CAS_KIT } from './Casual.jsx';
import { COUNT_KIT } from './Count.jsx';
import { AMOUNT_KIT } from './Amount.jsx';
import { WHO_KIT } from './Who.jsx';
import { WHICH_KIT } from './Which.jsx';
import { GAVE_KIT } from './Gave.jsx';
import { MAY_KIT } from './May.jsx';
import { POS_KIT } from './Pos.jsx';
import { TASTE_KIT } from './Taste.jsx';
import { MIMIC_KIT } from './Mimic.jsx';
import { YET_KIT } from './Yet.jsx';
import { WEATHER_KIT } from './Weather.jsx';
import { WHEN_KIT } from './When.jsx';
import { NAME_KIT } from './Names.jsx';
import { MYN_KIT } from './MyName.jsx';
import { CLERK_KIT } from './Clerk.jsx';
import { MENU_KIT } from './Menu.jsx';
import { ANN_KIT } from './Announce.jsx';
import { ROAD_KIT } from './Road.jsx';
import { AIZ_KIT } from './Aizuchi.jsx';
import { PRS_KIT } from './Praise.jsx';
import { FOLLOW_KIT } from './Follow.jsx';
import { ABK_KIT } from './AskBack.jsx';
import { ONE_KIT } from './OneWord.jsx';
import { BYE_KIT } from './Bye.jsx';
import { INTRO_KIT } from './Intro.jsx';
import { STORY_KIT } from './Story.jsx';
import { WHERE_KIT } from './Where.jsx';

const KITS = {
  numbers: NUM_KIT, snd: SND_KIT, fast: FAST_KIT, gap: GAP_KIT, loan: LOAN_KIT, two: TWO_KIT, hnt: HNT_KIT, end: END_KIT, cas: CAS_KIT,
  cnt: COUNT_KIT, amt: AMOUNT_KIT, who: WHO_KIT, wch: WHICH_KIT, gve: GAVE_KIT, may: MAY_KIT, pos: POS_KIT, tst: TASTE_KIT, mim: MIMIC_KIT, yet: YET_KIT, wea: WEATHER_KIT, whn: WHEN_KIT, name: NAME_KIT, myn: MYN_KIT, clk: CLERK_KIT, menu: MENU_KIT, ann: ANN_KIT, road: ROAD_KIT,
  aiz: AIZ_KIT, prs: PRS_KIT, fol: FOLLOW_KIT, abk: ABK_KIT, one: ONE_KIT, bye: BYE_KIT, intro: INTRO_KIT, sty: STORY_KIT, where: WHERE_KIT,
};
/** 문제마다 그 연습의 모양을 꺼내요 */
const of = (name, other) => (q, ...rest) => {
  const v = KITS[q.dr][name];
  return v === undefined ? other : typeof v === 'function' ? v(q, ...rest) : v;
};
const askOf = of('ask');
const stageOf = of('stage', true);
const optsOf = of('optsClass', 'dr-opts');
const extraOf = of('optsExtra', null);
const foldOf = of('fold', false);
const speakerOf = of('speaker', false);
const resultOf = of('result');
const lineOf = (q, solved) => (KITS[q.dr].line ? KITS[q.dr].line(q, solved) : { ko: q.ko, ja: q.ja });
const playOf = (q, rate, solved, face) => (KITS[q.dr].play ? KITS[q.dr].play(q, rate, solved, face) : speakAs(q.say, rate, face));
const optOf = (m, q) => (KITS[q.dr].renderOpt ? KITS[q.dr].renderOpt(m, q) : m);
const labelOf = (m, q) => KITS[q.dr].optLabel?.(m, q);
const tagOf = (q) => <>{KITS[q.dr].name}{q.again && <i className="sm-again">놓쳤던 말</i>}</>;

export default function ShelfMix() {
  const { shelf } = useParams();
  const nav = useNavigate();
  const st = useStore();
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [me, setMe] = useState(null); // 시작할 때의 것으로 고정 (도중에 문제가 바뀌지 않게)
  const load = () => Promise.all([quiet('/words'), quiet('/progress')]).then(([w, p]) => setMe({
    missed: missedKeys(w), done: [...latestByTalk(p?.plays).keys()], level: store.s.level || 1, call: myCall(store.s.myName), intro: store.s.settings.intro || null,
  }));
  useEffect(() => { load(); }, []);
  const known = !!SHELF_MIX[shelf];
  const qs = useMemo(() => (me && known ? shelfMixRound(shelf, today, round, me) : null), [me, shelf, today, round, known]);
  if (!known) return <Navigate to="/review" replace />;
  const name = SHELVES.find(([k]) => k === shelf)[1];
  if (!qs) return <div className="page" />;
  return (
    <Drill
      key={round}
      game="shf"
      saveAs={shelfMixKey(shelf)}
      title={name}
      qs={qs}
      tag={tagOf}
      ask={askOf}
      stage={stageOf}
      optsClass={optsOf}
      optsExtra={extraOf}
      fold={foldOf}
      speaker={speakerOf}
      renderOpt={optOf}
      optLabel={labelOf}
      line={lineOf}
      play={playOf}
      result={resultOf}
      words={shelfMixWords}
      nextLabel="다음 문제"
      endNote={`하나도 안 놓쳤어요. ${name} 칸은 잘 들려요.`}
      onBack={() => nav('/review?shelf=' + shelf)}
      onAgain={() => load().then(() => setRound((r) => r + 1))}
      again2={<button className="ob-btn sm" onClick={() => nav('/review?shelf=' + shelf)}><span className="t">칸으로</span></button>}
      endExtra={(marks) => (
        <div className="mx-score">
          {shelfMixScore(qs, marks).map((s) => (
            <div key={s.dr} className={'mx-row' + (s.ok < s.total ? ' weak' : '')}>
              <b>{KITS[s.dr].name}</b>
              <span>{s.ok}/{s.total}</span>
              {s.ok < s.total ? <Link to={DRILL_PAGE[s.dr][1]}>더 연습하기</Link> : <i />}
            </div>
          ))}
        </div>
      )}
    />
  );
}
