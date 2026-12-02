// 비밀번호 다시 정하기 (concept 11-79): 메일 속 링크 /reset?t=... 로 들어와요. 30분 동안 한 번만
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { Close } from '../components/ui.jsx';

// 링크 글자는 읽자마자 주소창에서 지워요 (화면을 찍거나 기록에 남지 않게)
let saved = null;
function takeToken() {
  if (saved === null) {
    saved = new URLSearchParams(window.location.search).get('t') || '';
    if (saved) window.history.replaceState(null, '', '/reset');
  }
  return saved;
}

export default function Reset() {
  const [token] = useState(takeToken);
  const [f, setF] = useState({ pw: '', pw2: '' });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const bad = { pw: tried && f.pw.length < 8, pw2: tried && f.pw2 !== f.pw };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setTried(true);
    setErr('');
    if (f.pw.length < 8 || f.pw2 !== f.pw) return;
    setBusy(true);
    try {
      await api('/auth/reset/set', { method: 'POST', body: { token, password: f.pw } });
      saved = '';
      setDone(true);
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="talk-top">
        <Link className="icon-btn" to="/" aria-label="닫고 홈으로"><Close /></Link>
        <span className="logo-text" style={{ fontSize: 22 }}>Oracy<b>Block</b></span>
        <span style={{ width: 44 }} aria-hidden="true" />
      </div>
      <h1 style={{ fontSize: 27, lineHeight: 1.15, marginTop: 6 }}>비밀번호 다시 정하기</h1>
      {done ? (
        <div className="result" style={{ marginTop: 8 }}>
          <h3>비밀번호를 바꿨어요</h3>
          <p className="small muted">새 비밀번호로 로그인해 주세요. 다른 기기에서는 다시 로그인해야 해요.</p>
          <Link to="/login?tab=login" className="ob-btn coral"><span className="t">로그인하러 가기</span></Link>
        </div>
      ) : !token ? (
        <div className="result" style={{ marginTop: 8 }}>
          <h3>링크가 없어요</h3>
          <p className="small muted">메일 속 링크를 다시 눌러 주세요. 링크가 지났다면 로그인 화면에서 메일을 다시 받을 수 있어요.</p>
          <Link to="/login?tab=login" className="ob-btn"><span className="t">로그인 화면으로</span></Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
          <div className="field">
            <label htmlFor="rs-pw">새 비밀번호</label>
            <input id="rs-pw" type="password" className={'input' + (bad.pw ? ' bad' : '')} value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} autoComplete="new-password" />
            <p className={bad.pw ? 'err' : 'help'}>{bad.pw ? '8자 이상으로 적어 주세요.' : '8자 이상'}</p>
          </div>
          <div className="field">
            <label htmlFor="rs-pw2">한 번 더</label>
            <input id="rs-pw2" type="password" className={'input' + (bad.pw2 ? ' bad' : '')} value={f.pw2} onChange={(e) => setF({ ...f, pw2: e.target.value })} autoComplete="new-password" />
            {bad.pw2 && <p className="err">위와 같게 적어 주세요.</p>}
          </div>
          {err && <p className="err" role="alert">{err}</p>}
          {err && /지났거나/.test(err) && <Link to="/login?tab=login" className="link-btn" style={{ alignSelf: 'center' }}>메일 다시 받기</Link>}
          <button type="submit" className="ob-btn coral" disabled={busy} style={{ marginTop: 6 }}><span className="t">{busy ? '바꾸는 중…' : '새 비밀번호로 바꾸기'}</span></button>
        </form>
      )}
    </div>
  );
}
