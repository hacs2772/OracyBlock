// 비행기 모드 준비 (concept 11-132): 홈 "오늘 더"(출발 3일 전부터) · 여행 날짜 창에서 열어요
// [받아 두기] 한 번이면 모든 화면 · 대화 · 그림 · 글꼴을 휴대폰에. 브릭 48칸이 차요 (진행 막대 대신)
// 아래에 이 휴대폰 일본어 목소리가 인터넷 없이 나는지
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sheet } from './ui.jsx';
import { useStore } from '../lib/store.js';
import { canPack, downloadPack, packList, packState, phoneKind, voiceState, VOICE_HELP } from '../lib/offline.js';
import { dayLabel } from '../lib/trip.js';

const CELLS = 48;

const VOICE_TEXT = {
  local: ['일본어 목소리: 인터넷 없이 나요', '지하철에서도 상대 말을 들을 수 있어요.'],
  online: ['일본어 목소리: 인터넷이 있어야 나요', null],
  none: ['일본어 목소리가 없어요', null],
  unknown: ['일본어 목소리를 확인하지 못했어요', null],
};

/** 홈 줄용: 받아 둘 게 있는지 ('none' | 'old' | 'done' | null=모름). enabled일 때만 목록을 받아요 */
export function usePackState(enabled) {
  const st = useStore();
  const [list, setList] = useState(undefined);
  useEffect(() => { if (enabled && canPack() && list === undefined) packList().then((l) => setList(l)); }, [enabled]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!enabled || !canPack()) return null;
  return list === undefined ? (st.offline?.id ? 'done' : 'none') : packState(list, st.offline);
}

export default function OfflineSheet({ onClose }) {
  const st = useStore();
  const [list, setList] = useState(undefined);
  const [step, setStep] = useState(null); // [받은 수, 모두]
  const [err, setErr] = useState('');
  const [voice, setVoice] = useState(null);
  const ok = canPack();
  const nav = useNavigate();
  useEffect(() => { packList().then(setList); voiceState().then(setVoice); }, []);
  const state = packState(list, st.offline);
  const busy = !!step && step[0] < step[1] && !err;
  const done = state === 'done' && !busy;
  const filled = busy || (step && err) ? Math.floor((step[0] / step[1]) * CELLS) : done ? CELLS : 0;

  const get = async () => {
    if (busy || !list) return;
    setErr('');
    setStep([0, list.files.length + 1]);
    try {
      await downloadPack(list, (a, b) => setStep([a, b]));
    } catch (e) {
      setErr(e.message || '다 받지 못했어요. 다시 눌러 주세요');
    }
  };
  const recheck = () => { setVoice(null); voiceState().then(setVoice); };
  const mb = list ? Math.max(1, Math.round(list.bytes / 1048576)) : 2;
  const [vHead, vBody] = voice ? VOICE_TEXT[voice] : ['일본어 목소리 확인 중', null];

  return (
    <Sheet title="비행기 모드 준비" onClose={onClose} labelId="off-title">
      {!ok ? (
        <p className="small muted" style={{ margin: 0 }}>이 브라우저는 받아 두기를 못 해요. 휴대폰 홈 화면에 OracyBlock을 추가해서 열어 주세요.</p>
      ) : (
        <>
          <p className="small muted" style={{ margin: 0 }}>일본에서 인터넷이 끊겨도 대화 · 연습장 · 그림이 열리게 휴대폰에 받아 둬요. {mb}MB쯤이에요.</p>
          <div className={'off-bricks' + (done ? ' full' : '')} aria-hidden="true">
            {Array.from({ length: CELLS }, (_, i) => <i key={i} className={i < filled ? 'on' : ''} />)}
          </div>
          <p className="small off-line" role="status" aria-live="polite">
            {err ? <span className="off-err">{err}</span>
              : busy ? `받는 중 ${step[0]}/${step[1]} · 이 화면을 열어 두세요`
                : done ? <span className="off-ok"><i aria-hidden="true" />인터넷 없이도 돼요 ({dayLabel(st.offline.at)} 받음)</span>
                  : state === 'old' ? '새 대화 · 그림이 생겼어요. 한 번 더 받아 두세요'
                    : list === null ? '지금은 인터넷이 없어서 받을 수 없어요'
                      : ''}
          </p>
          {!done && (
            <button className="ob-btn coral wide" disabled={busy || !list} onClick={get}>
              <span className="t">{busy ? '받는 중' : err || state === 'old' ? '다시 받아 두기' : '받아 두기'}</span>
            </button>
          )}
        </>
      )}
      <div className={'off-voice' + (voice === 'local' ? ' good' : '')}>
        <b>{vHead}</b>
        {voice && voice !== 'local' && (
          <span className="small">{VOICE_HELP[phoneKind()]} 소리가 안 나도 한글 발음은 화면에 그대로라 할 수 있어요.</span>
        )}
        {vBody && <span className="small">{vBody}</span>}
      </div>
      {voice && voice !== 'local' && <button className="ob-btn wide" onClick={recheck}><span className="t">목소리 다시 확인</span></button>}
      {done && <p className="small muted" style={{ margin: '6px 0 0', textAlign: 'center' }}>대화나 그림이 새로 생기면 여기 다시 알려 줄게요</p>}
      {done && <button className="off-wall" onClick={() => { onClose(); nav('/wallpaper'); }}>놓친 단어를 잠금 화면 그림으로 만들기</button>}
    </Sheet>
  );
}
