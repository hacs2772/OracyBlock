// 여행 짝 초대 받기 (concept 11-131): /p/코드. 처음 온 사람도 소개 대신 바로 이 화면
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { toast } from '../components/ui.jsx';
import { josaWa } from '../components/Pal.jsx';

export default function PalIn() {
  const { code } = useParams();
  const nav = useNavigate();
  const st = useStore();
  const [data, setData] = useState(undefined);
  const [nick, setNick] = useState(st.user?.nickname?.slice(0, 8) || '');
  const [busy, setBusy] = useState(false);
  useEffect(() => { quiet('/pal/invite/' + encodeURIComponent(code)).then((d) => setData(d || null)); }, [code]);
  useEffect(() => { document.title = '여행 짝 · OracyBlock'; }, []);

  if (data === undefined) return <div className="page"><p className="small muted" style={{ padding: 24, textAlign: 'center' }}>초대를 여는 중</p></div>;
  if (data === null) {
    return (
      <div className="page">
        <div className="card pli-card">
          <h1 style={{ fontSize: 24 }}>초대를 찾지 못했어요</h1>
          <p className="small muted">이미 짝이 됐거나, 보낸 사람이 새 링크를 만들었어요. 새 링크를 받아 주세요.</p>
          <Link className="ob-btn coral wide" to="/"><span className="t">OracyBlock 둘러보기</span></Link>
        </div>
      </div>
    );
  }
  const who = data.nick || '같이 가는 사람';
  const accept = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await api('/pal/invite/' + encodeURIComponent(code) + '/accept', { method: 'POST', body: { nick: nick.trim() } });
      toast(`${who}${josaWa(who)} 짝이 됐어요`);
      nav('/tower');
    } catch (e) {
      toast(e.message || '짝이 되지 못했어요');
      setBusy(false);
    }
  };
  return (
    <div className="page pli-page">
      <div className="card pli-card">
        <h1 style={{ fontSize: 26 }}>{data.mine ? '내가 보낸 짝 초대' : `${who}${josaWa(who)} 같이 준비해요`}</h1>
        {data.mine ? (
          <>
            <p className="small muted" style={{ margin: 0 }}>같이 가는 사람이 이 링크를 열면 짝이 돼요.</p>
            <Link className="ob-btn wide" to="/"><span className="t">홈으로</span></Link>
          </>
        ) : data.paired ? (
          <>
            <p className="small muted" style={{ margin: 0 }}>이미 짝이 있어요. 내 정보 › 여행 날짜에서 지금 짝을 끊은 다음에 이 링크를 다시 열어 주세요.</p>
            <Link className="ob-btn wide" to="/"><span className="t">홈으로</span></Link>
          </>
        ) : (
          <>
            <p className="small" style={{ margin: 0 }}>짝이 되면 서로의 탑과 꼭 만날 곳이 나란히 보여요. 튕긴 수 · 놓친 단어는 보이지 않아요. 가입 없이 바로 돼요.</p>
            <label className="small pal-nick-l" htmlFor="pli-nick">{who}에게 보일 내 이름</label>
            <input id="pli-nick" className="input pal-nick" maxLength={8} placeholder="예: 지훈" value={nick} onChange={(e) => setNick(e.target.value)} />
            <button className="ob-btn coral wide" disabled={busy} onClick={accept}><span className="t">짝 되기</span></button>
          </>
        )}
      </div>
    </div>
  );
}
