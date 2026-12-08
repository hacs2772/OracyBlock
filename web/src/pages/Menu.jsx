// 메뉴 귀 (concept 11-106): 점원 말 속 메뉴 이름만 듣고 뜻을 골라요. 맞히면 메뉴 이름을 크게
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MENU_GROUPS, MENU_GROUP_NAME, menuKind, menuRound, menuWords } from '../lib/menu.js';
import { speak, unlock } from '../lib/speech.js';
import { store, useStore } from '../lib/store.js';
import Drill from '../components/Drill.jsx';
import { Back } from '../components/ui.jsx';

export default function Menu() {
  const st = useStore();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const started = sp.has('go');
  const kind = menuKind(sp.get('k') || st.settings.menuKind);
  const [round, setRound] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE')); // 한 판 도중 자정이 지나도 문제가 바뀌지 않게
  const qs = useMemo(() => menuRound(kind, today, round).map((q) => ({ ...q, after: q.word.say })), [kind, today, round]);
  const start = (k) => {
    unlock();
    store.setSettings({ menuKind: k });
    setRound(0);
    setSp({ go: '1', k }, { replace: true });
  };

  if (started) {
    return (
      <Drill
        key={kind + round}
        game="menu"
        title="메뉴 귀"
        qs={qs}
        tag={(q) => MENU_GROUP_NAME[q.group]}
        ask="무슨 메뉴일까요?"
        optsClass="dr-opts cs-opts"
        nextLabel="다음 메뉴"
        fold
        endNote="하나도 안 놓쳤어요. 추천 메뉴도 이제 들려요."
        words={menuWords}
        onBack={() => setSp({}, { replace: true })}
        onAgain={() => setRound((r) => r + 1)}
        again2={<button className="ob-btn sm" onClick={() => setSp({}, { replace: true })}><span className="t">묶음 바꾸기</span></button>}
        result={(q) => (
          <>
            <button className="mn-word" onClick={() => { unlock(); speak(q.word.say, 0.8); }} aria-label={`${q.item.ko}, ${q.item.mean}, 들어 보기`}>
              <b>{q.item.ko}</b>
              <span>{q.item.mean}</span>
            </button>
            <p className="small muted mn-line">{q.mean}</p>
            {q.near && <div className="dr-hint"><b>비슷하게 들려요</b><span>{q.item.ko}({q.item.mean}) · {q.near.ko}({q.near.mean})</span></div>}
          </>
        )}
      />
    );
  }

  return (
    <div className="page cs-page">
      <div className="talk-top">
        <button className="icon-btn" onClick={() => nav('/review')} aria-label="복습으로"><Back /></button>
        <div className="ttl">메뉴 귀</div>
        <span style={{ width: 44 }} />
      </div>
      <div className="card">
        <h2 style={{ fontSize: 21 }}>메뉴 이름만 잘 들어요</h2>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>"○○가 오스스메데스"에서 ○○를 알아들으면 주문이 돼요. 한 판 10문제.</p>
        <div className="cl-places">
          {[['mix', '섞어서'], ...MENU_GROUPS].map(([k, name]) => (
            <button key={k} className={'ob-btn sm' + (k === kind ? ' coral' : '')} onClick={() => start(k)}><span className="t">{name}</span></button>
          ))}
        </div>
      </div>
    </div>
  );
}
