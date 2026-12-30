// 탑 옮기기 (concept 11-147): 휴대폰을 바꾸거나 홈 화면 앱으로 옮길 때, 여섯 자리 번호 하나로 탑이 따라와요
//  /move/code = 쓰던 휴대폰: 번호를 만들어 보여 줘요 (10분, 한 번만) · /move = 새 휴대폰: 번호를 적어요
// 가입한 사람은 번호가 필요 없어요. 같은 이메일로 로그인하면 돼요
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, quiet } from '../lib/api.js';
import { standalone } from '../lib/push.js';
import { store, useStore } from '../lib/store.js';
import { buildTower } from '../lib/tower.js';
import { adoptVisitor, syncKeep } from '../lib/keepSync.js';
import { codeDigits, codeText } from '../lib/keep.js';
import { Back, Stack } from '../components/ui.jsx';
import { brickBox } from '../components/Brick.jsx';
import { dayTone } from '../lib/progress.js';

/** 내 탑 층수와 위쪽 브릭 (번호가 바뀌면 다시 받아요) */
function useMyTower(key) {
  const [d, setD] = useState(null);
  useEffect(() => {
    let alive = true;
    setD(null);
    Promise.all([quiet('/tower'), quiet('/progress')]).then(([t, p]) => {
      if (!alive) return;
      const stack = t ? buildTower(t.bricks, t.activeDays, t.todayDate, p?.speed, t.guardDays).stack : [];
      setD({ n: stack.length, stack, words: p?.wordsDue || 0, ok: !!t });
    });
    return () => { alive = false; };
  }, [key]);
  return d;
}

/** 작은 탑: 맨 위 여섯 층까지, 내 탑처럼 쌓은 요일 색으로. 없으면 점선 한 층 */
const MV_BRICK = { studs: 5, pitch: 16, h: 18, depth: 9, studH: 4 };
function MoveTower({ stack }) {
  const box = brickBox(MV_BRICK);
  const top = (stack || []).slice(-6);
  const bricks = top.length ? top.map((b, i) => ({ key: i, tone: dayTone(b.day) })) : [{ key: 'g', tone: 'coral', ghost: true }];
  const height = box.lift + (bricks.length - 1) * MV_BRICK.h + 8;
  return <div className="mv-tower" style={{ width: box.w }}><Stack bricks={bricks} size={MV_BRICK} x0={5} baseY={height - 8} height={height} /></div>;
}

function Head({ title, sub, to, onBack }) {
  return (
    <div className="talk-top">
      {onBack ? <button className="icon-btn" onClick={onBack} aria-label="뒤로"><Back /></button> : <Link className="icon-btn" to={to} aria-label="뒤로"><Back /></Link>}
      <h1 className="ttl">{title}{sub && <span className="small muted" style={{ display: 'block' }}>{sub}</span>}</h1>
      <span style={{ width: 44 }} aria-hidden="true" />
    </div>
  );
}

/** 쓰던 휴대폰: 번호 만들기 */
function Make() {
  const st = useStore();
  const tower = useMyTower(st.visitorId + (st.user?.id || ''));
  const [code, setCode] = useState(null); // { code, until }
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [gone, setGone] = useState(''); // '' · 'used' 새 휴대폰에서 썼어요 · 'late' 10분이 지났어요
  const member = !!st.user;

  const make = useCallback(async () => {
    setBusy(true);
    setErr('');
    setGone('');
    try {
      await syncKeep({ force: true }); // 여행 날짜 · 연습 기록까지 저장한 다음에 옮겨요
      const r = await api('/keep/code', { method: 'POST', body: {} });
      setCode({ code: r.code, until: Date.now() + r.minutes * 60000 });
    } catch (e) {
      setCode(null);
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }, []);
  const first = useRef(false);
  useEffect(() => {
    if (member || first.current) return;
    first.current = true;
    make();
  }, [member, make]);
  // 새 휴대폰에서 썼는지 몇 초마다 물어봐요 (이 화면을 보고 있을 때만)
  useEffect(() => {
    if (!code || gone) return undefined;
    const t = setInterval(async () => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() > code.until) return setGone('late');
      const r = await quiet('/keep/code/' + code.code);
      if (r && !r.alive) setGone('used');
    }, 4000);
    return () => clearInterval(t);
  }, [code, gone]);

  const n = tower?.n || 0;
  return (
    <div className="page mv-page">
      <Head title="탑 옮기기" sub="쓰던 휴대폰" to="/me" />
      <MoveTower stack={tower?.stack} />
      {member ? (
        <div className="mv-ctr">
          <b>번호가 없어도 돼요</b>
          <p>새 휴대폰에서 <strong>{st.user.email}</strong>{' '}이메일로 로그인하면 탑 {n}층과 여행 날짜, 연습 기록이 그대로 있어요.</p>
        </div>
      ) : gone === 'used' ? (
        <div className="mv-ctr" role="status">
          <b>새 휴대폰으로 갔어요</b>
          <p>이 휴대폰에서도 그대로 쓸 수 있어요. 어느 쪽에서 해도 같은 탑에 쌓여요.</p>
        </div>
      ) : (
        <>
          <div className="mv-ctr">
            <b>{tower ? `내 탑 ${n}층` : '내 탑'}</b>
            <p>{gone === 'late' ? '10분이 지나서 번호를 새로 만들어야 해요' : '새 휴대폰에서 이 번호를 적어요'}</p>
          </div>
          {code && !gone && (
            <>
              <div className="mv-code" role="img" aria-label={`옮기기 번호 ${[...code.code].join(' ')}`}>{[...code.code].map((c, i) => <b key={i}>{c}</b>)}</div>
              <p className="mv-small">10분 동안 한 번만 쓸 수 있어요</p>
              <p className="mv-small mv-how">새 휴대폰에서 oracyblock.com을 열고, 첫 화면의 "쓰던 탑이 있어요"를 누르세요. 홈 화면 앱은 처음 열면 바로 물어봐요.</p>
            </>
          )}
          {err && <p className="err mv-small" role="alert">{err}</p>}
        </>
      )}
      <div className="mv-foot">
        {!member && <button className="ob-btn wide" disabled={busy} onClick={make}><span className="t">{code || err ? '번호 새로 만들기' : '번호 만드는 중'}</span></button>}
        {member && <Link className="ob-btn wide" to="/me"><span className="t">내 정보로</span></Link>}
      </div>
    </div>
  );
}

/** 새 휴대폰: 번호 적기 */
function Open() {
  const st = useStore();
  const nav = useNavigate();
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const tower = useMyTower(done ? 'done' + st.visitorId : 'before');
  const fresh = !st.seenIntro; // 처음 연 휴대폰 (홈 화면 앱 첫 화면)

  const bring = async (digits) => {
    if (busy) return;
    if (digits.length !== 6) return setErr('번호 여섯 자리를 모두 적어 주세요.');
    setBusy(true);
    setErr('');
    try {
      const r = await api('/keep/open', { method: 'POST', body: { code: digits } });
      await adoptVisitor(r.visitorId);
      store.set({ seenMove: true });
      setDone(true);
      window.scrollTo(0, 0);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  const change = (e) => {
    const d = codeDigits(e.target.value);
    setText(codeText(d));
    setErr('');
    if (d.length === 6 && codeDigits(text).length < 6) bring(d); // 여섯 자리를 다 적으면 저절로
  };
  const skip = () => {
    store.set({ seenMove: true });
    nav('/', { replace: true });
  };

  if (done) {
    return (
      <div className="page mv-page">
        <MoveTower stack={tower?.stack} />
        <div className="mv-ctr" role="status">
          <b>탑이 따라왔어요</b>
          <p>{tower ? `${tower.n}층${tower.words ? `, 복습할 단어 ${tower.words}개` : ''}까지 그대로예요. 쓰던 휴대폰에서도 계속 쓸 수 있어요.` : '쌓던 탑을 받는 중이에요'}</p>
          {!st.myName && <p className="mv-small">내 이름은 휴대폰에만 있어서 따라오지 않아요. 넣어 뒀다면 내 정보에서 한 번 더 넣어 주세요.</p>}
        </div>
        <div className="mv-foot"><button className="ob-btn coral wide" onClick={() => nav('/', { replace: true })}><span className="t">이어서 쌓기</span></button></div>
      </div>
    );
  }
  if (st.user) {
    return (
      <div className="page mv-page">
        <Head title="탑 옮기기" sub="새 휴대폰" to="/me" />
        <div className="mv-ctr">
          <b>지금은 로그인돼 있어요</b>
          <p>쓰던 휴대폰에서 <strong>{st.user.email}</strong>{' '}이메일로 로그인하면, 거기서 쌓은 탑이 이 계정으로 모여요.</p>
        </div>
        <div className="mv-foot"><Link className="ob-btn wide" to="/me"><span className="t">내 정보로</span></Link></div>
      </div>
    );
  }
  return (
    <div className="page mv-page">
      {fresh ? <h1 className="mv-hello">다시 오셨어요?</h1> : <Head title="다시 오셨어요?" sub="새 휴대폰" to={fresh ? '/about' : '/me'} />}
      <form className="mv-form" onSubmit={(e) => { e.preventDefault(); bring(codeDigits(text)); }}>
        <label className="mv-ctr" htmlFor="mv-in">
          <b>쓰던 탑이 있나요?</b>
          <span>{standalone() ? '사파리의 내 정보 › 앱처럼 설치하기에서 만든 번호 여섯 자리를 적어요' : '쓰던 휴대폰의 내 정보 › 기록 지키기에서 만든 번호 여섯 자리를 적어요'}</span>
        </label>
        <input id="mv-in" className="mv-in" inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="000 000" value={text} onChange={change} aria-describedby="mv-err" aria-invalid={!!err} />
        <p id="mv-err" className="mv-err" role="alert">{err}</p>
        <button type="submit" className="ob-btn coral wide" disabled={busy}><span className="t">{busy ? '가져오는 중' : '탑 가져오기'}</span></button>
      </form>
      <Link className="ob-btn wide mv-login" to="/login?tab=login"><span className="t">가입했어요 · 로그인</span></Link>
      <button className="link-btn mv-skip" onClick={skip}>{fresh ? '처음이에요, 새로 시작할게요' : '그냥 이 휴대폰에서 할게요'}</button>
    </div>
  );
}

export default function Move({ make }) {
  return make ? <Make /> : <Open />;
}
