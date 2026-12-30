// 앱처럼 설치하기 (concept 11-154): 홈 카드 + 방법 창. 아이폰은 누를 단추를 그림으로, 안드로이드는 버튼 하나로
import { useState } from 'react';
import { api } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { askInstall, installKind, iosBrowser, showInstallCard, useInstallState } from '../lib/install.js';
import { codeText } from '../lib/keep.js';
import { syncKeep } from '../lib/keepSync.js';
import { Sheet, toast } from './ui.jsx';

const Pic = ({ children }) => <span className="is-pic" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg></span>;
const Share = () => <Pic><path d="M8 9H6.5A1.5 1.5 0 0 0 5 10.5v8A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 9H16" /><path d="M12 14V3.5M8.5 7 12 3.5 15.5 7" /></Pic>;
const Plus = () => <Pic><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8.5v7M8.5 12h7" /></Pic>;
const Dots = ({ up }) => <Pic>{(up ? [[12, 5], [12, 12], [12, 19]] : [[5, 12], [12, 12], [19, 12]]).map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="1.5" fill="currentColor" />)}</Pic>;
const Icon = () => <img className="is-app" src="/icons/icon-192.png" alt="" width="44" height="44" />;

/** 누를 것 차례대로 [그림, 큰 글자, 작은 글자] */
function stepsOf(kind) {
  if (kind === 'ios') {
    const b = iosBrowser();
    return [
      ...(b === 'safari26' ? [[<Dots key="d" />, '점 세 개 단추', '화면 아래 주소창 옆에 있어요'], [<Share key="s" />, '공유', '메뉴에서 골라요']] : [[<Share key="s" />, '공유 단추', b === 'other' ? '주소창 옆에 있어요' : '화면 아래 가운데에 있어요. 안 보이면 화면을 살짝 내려 보세요']]),
      [<Plus key="p" />, '홈 화면에 추가', '아래로 조금 내리면 있어요'],
      [<Icon key="i" />, '오른쪽 위 "추가"', '홈 화면에 이 그림이 생겨요'],
    ];
  }
  return [
    [<Dots key="d" up />, '점 세 개 메뉴', '크롬은 오른쪽 위, 삼성 인터넷은 오른쪽 아래에 있어요'],
    [<Plus key="p" />, '홈 화면에 추가', '"앱 설치"라고 나오기도 해요'],
    [<Icon key="i" />, '설치', '홈 화면에 이 그림이 생겨요'],
  ];
}

/** 아이폰은 홈 화면 앱이 사파리와 기억을 나누지 않아요. 가입 안 한 사람은 번호를 먼저 만들어서 탑을 데려가요 */
function CarryTower() {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const make = async () => {
    setBusy(true);
    setErr('');
    try {
      await syncKeep({ force: true });
      const r = await api('/keep/code', { method: 'POST', body: {} });
      setCode(r.code);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  const copy = () => navigator.clipboard?.writeText(code).then(() => toast('번호를 복사했어요'), () => toast('번호를 적어 두세요'));
  return (
    <div className="is-carry">
      {code ? (
        <>
          <button className="is-code" onClick={copy} aria-label={`옮기기 번호 ${[...code].join(' ')}, 복사하기`}><b>{codeText(code)}</b><small>누르면 복사</small></button>
          <p>10분 안에 설치하고, 새 아이콘으로 처음 열 때 이 번호를 적으면 쌓던 탑이 따라와요.</p>
        </>
      ) : (
        <>
          <p><b>쌓던 탑도 데려가려면</b>아이폰은 새 아이콘으로 열면 처음부터 시작해요. 설치하기 전에 번호를 만들어 두세요.</p>
          <button className="ob-btn sm wide" disabled={busy} onClick={make}><span className="t">{busy ? '만드는 중' : '번호 만들기'}</span></button>
          {err && <p className="err" role="alert">{err}</p>}
        </>
      )}
    </div>
  );
}

export default function InstallSheet({ onClose }) {
  const st = useStore();
  const kind = installKind();
  const ready = useInstallState();
  const [os, setOs] = useState('ios'); // PC에서 볼 때 고르는 칸
  const show = kind === 'pc' || kind === 'inapp' ? os : kind;
  const played = !!st.user || !!st.seenGame;
  const url = () => navigator.clipboard?.writeText(window.location.origin).then(() => toast('주소를 복사했어요'), () => toast('oracyblock.com을 적어 주세요'));
  const go = async () => {
    if (await askInstall()) { toast('홈 화면에 설치했어요'); onClose(); }
  };
  return (
    <Sheet title="앱처럼 설치하기" onClose={onClose} labelId="is-title">
      {ready === 'gone' || kind === 'done' ? (
        <p className="is-lead">설치됐어요. 이제 홈 화면의 OracyBlock 그림을 눌러 열어요.</p>
      ) : (
        <>
          <p className="is-lead">홈 화면에 그림이 생기고, 주소창 없이 앱처럼 열려요. 무료예요.</p>
          {kind === 'inapp' && (
            <div className="is-carry"><p><b>카톡 같은 앱 안에서는 안 돼요</b>주소를 복사해서 사파리나 크롬에서 열어 주세요.</p><button className="ob-btn sm wide" onClick={url}><span className="t">주소 복사</span></button></div>
          )}
          {kind === 'pc' && <p className="is-lead">휴대폰에서 oracyblock.com을 열고 따라 해 주세요.</p>}
          {(kind === 'pc' || kind === 'inapp') && (
            <div className="segs" role="group" aria-label="휴대폰 종류">
              {[['ios', '아이폰'], ['android', '안드로이드']].map(([k, n]) => <button key={k} className={'seg' + (os === k ? ' on' : '')} aria-pressed={os === k} onClick={() => setOs(k)}>{n}</button>)}
            </div>
          )}
          {kind === 'ios' && !st.user && played && <CarryTower />}
          {ready === 'ready' ? (
            <button className="ob-btn coral wide" onClick={go}><span className="t">바로 설치</span></button>
          ) : (
            <ol className="is-steps">
              {stepsOf(show).map(([pic, t, s]) => <li key={t}>{pic}<span><b>{t}</b><small>{s}</small></span></li>)}
            </ol>
          )}
          {kind === 'ios' && st.user && <p className="is-lead">설치한 뒤 같은 이메일로 로그인하면 탑이 그대로 있어요.</p>}
          {show === 'ios' && <p className="is-lead">아이폰은 이렇게 설치해야 저녁 알림도 받을 수 있어요.</p>}
        </>
      )}
    </Sheet>
  );
}

/** 홈 한 줄 카드 */
export function InstallCard({ plays }) {
  const st = useStore();
  const ready = useInstallState();
  const [open, setOpen] = useState(false);
  const show = ready !== 'gone' && showInstallCard(st, plays);
  if (!show && !open) return null;
  const later = () => store.set({ installLater: { n: (st.installLater?.n || 0) + 1, at: Date.now() } });
  return (
    <>
      {show && (
        <div className="card is-card">
          <Icon />
          <span className="is-card-t"><b>앱처럼 설치하기</b><small>홈 화면에서 바로 열어요</small></span>
          <span className="is-card-b">
            <button className="ob-btn sm" onClick={() => setOpen(true)}><span className="t">방법 보기</span></button>
            <button className="link-btn small" onClick={later}>나중에</button>
          </span>
        </div>
      )}
      {open && <InstallSheet onClose={() => setOpen(false)} />}
    </>
  );
}
