// 내 정보 › 기록 지키기 (concept 11-147): 무엇이 어디에 있는지 한눈에 + 다른 휴대폰으로 옮기기
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import { buildTower } from '../lib/tower.js';
import { keepStatus, syncKeep } from '../lib/keepSync.js';
import { savedText } from '../lib/keep.js';
import { outboxCount } from '../lib/outbox.js';
import { Sheet } from './ui.jsx';

const ROWS = ['탑 · 브릭 · 단어 복습', '여행 날짜 · 꼭 만날 곳', '들은 말 모음 · 내 시간 줄', '연습 기록 · 화면 설정'];

export default function KeepSheet({ onClose }) {
  const st = useStore();
  const nav = useNavigate();
  const s = useSyncExternalStore(keepStatus.subscribe, keepStatus.get);
  const [n, setN] = useState(null);
  useEffect(() => {
    syncKeep();
    let alive = true;
    Promise.all([quiet('/tower'), quiet('/progress')]).then(([t, p]) => alive && t && setN(buildTower(t.bricks, t.activeDays, t.todayDate, p?.speed, t.guardDays).stack.length));
    return () => { alive = false; };
  }, []);
  const place = st.user ? '계정에' : '서버에';
  const when = s.at ? savedText(new Date(s.at), new Date()) : '';
  const wait = s.ok === false || outboxCount() > 0; // 못 보낸 것 · 끊겼을 때 끝낸 대화가 남아 있음
  const head = wait ? '아직 다 저장하지 못했어요' : s.held ? '로그인이 풀려 있어요' : s.ok === null ? '저장된 것을 확인하고 있어요' : n ? `${n}층 모두 저장돼 있어요` : '모두 저장돼 있어요';
  const sub = wait ? '인터넷이 다시 이어지면 저절로 저장해요' : s.held ? '다시 로그인하면 이어서 저장해요' : when ? `마지막 저장 · ${when}` : st.user ? '새 휴대폰에서 로그인하면 그대로 있어요' : '가입하지 않아도 지켜 드려요';
  return (
    <Sheet title="기록 지키기" onClose={onClose} labelId="me-sh-keep">
      <div className="kp-head" role="status"><i aria-hidden="true" className={wait || s.held ? 'wait' : ''} /><span><b>{head}</b><small>{sub}</small></span></div>
      <div className="set-card kp-list">
        {ROWS.map((name, i) => (
          <div className="kp-row" key={name}><span>{name}</span><em className={i && s.held ? 'phone' : ''}>{i && s.held ? '이 휴대폰에' : place}</em></div>
        ))}
        <div className="kp-row"><span>내 이름</span><em className="phone">이 휴대폰에만</em></div>
      </div>
      <button className="ob-btn wide" onClick={() => { onClose(); nav('/move/code'); }}><span className="t">다른 휴대폰으로 옮기기</span></button>
      {!st.user && <button className="link-btn small" style={{ alignSelf: 'center' }} onClick={() => { onClose(); nav('/move'); }}>쓰던 탑을 이 휴대폰으로 가져오기</button>}
    </Sheet>
  );
}
