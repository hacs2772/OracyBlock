// 내 정보: 계정 · 설정 · 도움말 · 의견 보내기
// 시안 14 C (concept 11-125): 한 화면 목록(이름 + 지금 값 + ›), 누르면 그 묶음 창이 떠요
import { useOpen } from '../lib/useOpen.js';
import { OpenAllSheet } from '../components/OpenHint.jsx';
import { DIALECTS } from '../content/dialect.js';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, quiet } from '../lib/api.js';
import { store, useStore } from '../lib/store.js';
import { earLabel } from '../lib/earSpeed.js';
import { speak, speakAs, unlock, canSpeak, hasJaVoice } from '../lib/speech.js';
import Brick from '../components/Brick.jsx';
import { TopBar, Chevron, Sheet, toast, Tabs } from '../components/ui.jsx';
import { SPEEDS, SPEED_KEYS, crackRule } from '../lib/speed.js';
import { Guide, INTRO, GAME } from '../components/Guides.jsx';
import { openContact } from '../components/Contact.jsx';
import SoundCheck from '../components/SoundCheck.jsx';
import VoicePick from '../components/VoicePick.jsx';
import Face from '../components/Face.jsx';
import { VOICE_SAMPLES } from '../lib/voices.js';
import PushSettings from '../components/PushSettings.jsx';
import { nameFont } from '../lib/font.js';
import TripSheet from '../components/TripSheet.jsx';
import MyNameSheet from '../components/MyNameSheet.jsx';
import InstallSheet from '../components/InstallSheet.jsx';
import { installKind } from '../lib/install.js';
import KeepSheet from '../components/KeepSheet.jsx';
import { forgetAccount, leaveAccount } from '../lib/keepSync.js';
import { myCall } from '../lib/myname.js';
import { tripState, dayLabel, routeName } from '../lib/trip.js';
import { NOISE_LEVELS, noiseLevel } from '../lib/noise.js';
import { textIsBig } from '../lib/theme.js';

function Switch({ on, label, onClick }) {
  return (
    <button className={'switch' + (on ? ' on' : '')} role="switch" aria-checked={on} aria-label={label} onClick={onClick}>
      <i />
    </button>
  );
}
/** 내 정보 목록 한 줄: 이름 · 지금 값 · › */
function MeRow({ name, value, onClick }) {
  return (
    <button className="me-li" onClick={onClick}>
      <span className="me-li-n">{name}</span>
      {value && <span className="me-li-v">{value}</span>}
      <Chevron />
    </button>
  );
}
function Segs({ value, options, onPick, labelId }) {
  return (
    <div className="segs" role="group" aria-labelledby={labelId}>
      {options.map(([v, l]) => (
        <button key={v} className={'seg' + (v === value ? ' on' : '')} aria-pressed={v === value} onClick={() => onPick(v)}>{l}</button>
      ))}
    </div>
  );
}

export default function Me() {
  const st = useStore();
  const trip = tripState(st.trip);
  const nav = useNavigate();
  const s = st.settings;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [guide, setGuide] = useState(null);
  const [tripOpen, setTripOpen] = useState(false);
  const [open, setOpen] = useState(null); // 열린 묶음 창
  const [prog, setProg] = useState(null);
  useEffect(() => { quiet('/progress').then((x) => x && setProg(x)); }, [st.user?.id]);
  const opened = useOpen(prog); // 처음 며칠은 조금씩 (concept 11-152)
  const close = () => setOpen(null);
  const [leave, setLeave] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ current: '', next: '', busy: false, err: '' });
  const changePw = async (e) => {
    e.preventDefault();
    if (pw.next.length < 8) return setPw({ ...pw, err: '새 비밀번호는 8자 이상으로 적어 주세요.' });
    setPw({ ...pw, busy: true, err: '' });
    try {
      const r = await api('/me/password', { method: 'PUT', body: { current: pw.current, next: pw.next } });
      if (r?.token) store.set({ token: r.token }); // 이 기기는 새 열쇠로 그대로 (다른 기기는 다음에 열 때 로그인이 풀려요)
      setPw({ current: '', next: '', busy: false, err: '' });
      setPwOpen(false);
      toast('비밀번호를 바꿨어요. 다른 기기는 다시 로그인해야 해요.');
    } catch (er) {
      setPw({ ...pw, busy: false, err: er.message });
    }
  };
  const user = st.user;
  const [pref, setPref] = useState(null);
  useEffect(() => {
    quiet('/pref').then(setPref);
  }, [user?.id]);
  const changeSpeed = async (k) => {
    if (pref?.speed === k) return;
    try {
      setPref(await api('/pref', { method: 'PUT', body: { speed: k } }));
      toast(`쌓는 속도를 "${SPEEDS[k].label}"${k === 'normal' ? '으로' : '로'} 바꿨어요.`); // 보통으로 · 느긋하게로 · 빠르게로
    } catch (e) {
      toast(e.message);
    }
  };
  const preValue = s.preWords || 0;

  const saveNick = async () => {
    const v = draft.trim();
    if (v.length < 2) return toast('닉네임은 두 글자 이상이에요.');
    try {
      const u = await api('/me', { method: 'PUT', body: { nickname: v } });
      store.set({ user: u });
      setEditing(false);
    } catch (e) {
      toast(e.message);
    }
  };
  const logout = async () => {
    await leaveAccount(); // 계정에 다 저장한 다음에 (concept 11-147)
    toast('로그아웃했어요. 다시 로그인하면 그대로 있어요.');
  };
  const withdraw = async () => {
    try {
      await api('/me', { method: 'DELETE' });
      forgetAccount();
      setLeave(false);
      toast('탈퇴했어요. 그동안 고마웠어요.');
      nav('/');
    } catch (e) {
      toast(e.message);
    }
  };

  return (
    <div className="page has-tabs">
      <TopBar me={false} />
      <h1 style={{ fontSize: 28 }}>내 정보</h1>

      {user ? (
        <div className="card strong" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Brick tone="coral" shine studs={4} pitch={11} h={15} depth={7} studH={3} />
          <div style={{ flex: 1, minWidth: 0 }}>
            {editing ? (
              <div style={{ display: 'flex', gap: 6 }}>
                <label className="sr-only" htmlFor="me-nick">새 닉네임</label>
                <input id="me-nick" className="input" style={{ height: 44 }} value={draft} maxLength={12} onChange={(e) => setDraft(e.target.value)} autoComplete="nickname" />
                <button className="ob-btn sm" style={{ marginTop: 0, minHeight: 44 }} onClick={saveNick}><span className="t">저장</span></button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ ...nameFont(user.nickname), fontSize: 22, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.nickname}</span>
                <button className="link-btn" style={{ fontSize: 12 }} onClick={() => { setDraft(user.nickname); setEditing(true); }}>바꾸기</button>
              </div>
            )}
            <div className="small muted">{user.email}</div>
            <div style={{ display: 'flex', gap: 5, marginTop: 6 }}><span className="chip dark">Lv{st.level}</span>{user.role === 'ADMIN' && <span className="chip">관리자</span>}</div>
          </div>
        </div>
      ) : (
        <div className="card strong">
          <h2 style={{ fontSize: 21 }}>로그인하면 탑과 순위가 남아요</h2>
          <p className="small muted" style={{ marginTop: 4 }}>지금은 둘러보는 중이에요. 여기서 한 대화는 가입하면 그대로 옮겨 드려요.</p>
          <Link to="/login" className="ob-btn coral wide"><span className="t">로그인 · 회원가입</span></Link>
        </div>
      )}

      {user?.role === 'ADMIN' && (
        <Link to="/admin" className="ob-btn yellow wide"><span className="t">관리자 화면</span><span className="s">몇 명이 들어왔는지, 얼마나 했는지</span></Link>
      )}

      <div className="set-card me-list">
        <MeRow name="레벨" value={`Lv${st.level}`} onClick={() => nav('/learn')} />
        <MeRow name="여행 날짜" value={trip ? `${dayLabel(trip.date)} 출발${routeName(trip) ? ' · ' + routeName(trip) : ''}` : '넣기'} onClick={() => setTripOpen(true)} />
        <MeRow name="내 이름" value={myCall(st.myName) ? `${myCall(st.myName).f.ko} 사마` : '넣기'} onClick={() => setOpen('name')} />
        <MeRow name="대화 방식" value={{ auto: '자동', hear: '듣기만', reply: '대답만', both: '둘 다' }[s.talkMode || 'auto'] + (s.askMode !== false ? ' · 시작할 때 묻기' : '') + (s.autoNext === false ? ' · 버튼으로 넘기기' : '')} onClick={() => setOpen('mode')} />
        <MeRow name="쌓는 속도" value={SPEEDS[pref?.speed || 'normal'].label} onClick={() => setOpen('speed')} />
        <MeRow name="듣기" value={{ slow: '느리게', normal: '보통', fast: '빠르게' }[s.speed] + ((s.faceVoice || 'face') === 'face' ? ' · 얼굴마다 목소리' : ' · 한 목소리') + (s.earOnly ? ' · 귀로만' : '')} onClick={() => setOpen('listen')} />
        <MeRow name="알림" value={s.push?.on ? `켬 · ${(s.push.hour || 21) - 12}시` : '끔'} onClick={() => setOpen('push')} />
        <MeRow name="소리 · 진동" value={[s.sfx && '효과음', s.vib && '진동'].filter(Boolean).join(' · ') || '끔'} onClick={() => setOpen('sound')} />
        <MeRow name="화면" value={{ auto: '휴대폰 따라', light: '밝게', dark: '어둡게' }[s.theme || 'auto'] + (textIsBig(s.textSize) ? ' · 글자 크게' : '')} onClick={() => setOpen('screen')} />
        {opened.stage < 2 && <MeRow name="화면 모두 열기" value={`대화 ${opened.count}개 했어요`} onClick={() => setOpen('all')} />}
        <MeRow name="기록 지키기" value={user ? '계정에 저장' : '가입 없이도 저장'} onClick={() => setOpen('keep')} />
        {['ios', 'android', 'inapp'].includes(installKind()) && <MeRow name="앱처럼 설치하기" value="홈 화면에" onClick={() => setOpen('install')} />}
        <MeRow name="도움말 · 문의" value="" onClick={() => setOpen('help')} />
      </div>

      {user && (
        <>
          <button className="ob-btn wide" style={{ marginTop: 18 }} onClick={logout}><span className="t">로그아웃</span></button>
          <div style={{ textAlign: 'center' }}><button className="link-btn small" onClick={() => setPwOpen(true)}>비밀번호 바꾸기</button></div>
          <div style={{ textAlign: 'center' }}><button className="link-btn small muted" onClick={() => setLeave(true)}>회원 탈퇴</button></div>
        </>
      )}

      <Tabs />
      {tripOpen && <TripSheet onClose={() => setTripOpen(false)} />}
      {open === 'name' && <MyNameSheet onClose={close} />}
      {open === 'all' && <OpenAllSheet onClose={close} />}
      {open === 'keep' && <KeepSheet onClose={close} />}
      {open === 'install' && <InstallSheet onClose={close} />}
      {open === 'mode' && (
        <Sheet title="대화 방식" onClose={close} labelId="me-sh-mode">
          <div className="set-card">
            <div className="set-col">
              <span className="set-name" id="set-mode">{s.askMode !== false ? '추천 방식' : '한 판에 할 일'}<small>{{
                auto: '처음 만나면 알아듣기(뜻 맞히기), 다시 만나면 대답하기(대답 고르기)',
                hear: '상대 말 뜻만 맞혀요. 내 대답은 저절로 들려줘요',
                reply: '상대 말 뜻은 보여 주고, 내 대답만 골라요',
                both: '상대 말 뜻을 맞히고 대답도 골라요 (한 판이 길어요)',
              }[s.talkMode || 'auto']}</small></span>
              <Segs labelId="set-mode" value={s.talkMode || 'auto'} options={[['auto', '자동'], ['hear', '듣기만'], ['reply', '대답만'], ['both', '둘 다']]} onPick={(v) => store.setSettings({ talkMode: v })} />
            </div>
            <div className="set-row">
              <span className="set-name">대화 시작할 때 묻기<small>{s.askMode !== false ? '시작할 때마다 고르고, 위 설정은 추천으로 보여 줘요' : '묻지 않고 위 설정대로 바로 시작해요. 켜면 둘이 번갈아 하기도 고를 수 있어요'}</small></span>
              <Switch on={s.askMode !== false} label="대화 시작할 때 묻기" onClick={() => store.setSettings({ askMode: s.askMode === false })} />
            </div>
            <div className="set-row">
              <span className="set-name">맞히면 저절로 넘기기<small>{s.autoNext !== false ? '대화 · 연습장 · 단어 복습 모두 맞히면 다음으로 넘어가요' : '맞힌 뒤 버튼을 눌러 넘어가요 (천천히 읽고 싶을 때)'}</small></span>
              <Switch on={s.autoNext !== false} label="맞히면 저절로 넘기기" onClick={() => store.setSettings({ autoNext: s.autoNext === false })} />
            </div>
            <div className="set-row">
              <span className="set-name">튕긴 말 알려 주기<small>{s.tellMiss !== false ? '잘못 고른 말이 어떻게 들리는지, 무슨 뜻인지 바로 보여 줘요' : '튕겼다고만 알려 줘요'}</small></span>
              <Switch on={s.tellMiss !== false} label="튕긴 말 알려 주기" onClick={() => store.setSettings({ tellMiss: s.tellMiss === false })} />
            </div>
            <div className="set-col">
              <span className="set-name" id="set-noise">주변 소리<small>{noiseLevel(s.noise) ? '대화하는 동안 그 장소 소리(가게 웅성거림, 역 소리)를 깔아 줘요' : '조용한 곳에서 대화해요. 다시 만난 사람부터 켜 보면 좋아요'}</small></span>
              <Segs labelId="set-noise" value={noiseLevel(s.noise)} options={NOISE_LEVELS} onPick={(v) => store.setSettings({ noise: v })} />
            </div>
            {DIALECTS.map(([k, name, , when]) => (
              <div className="set-col" key={k}>
                <span className="set-name" id={'set-' + k}>{name}<small>{{ trip: `${when} 몇몇 대화를 ${name}로 들려줘요`, on: `몇몇 대화를 늘 ${name}로 들려줘요`, off: k === 'kansai' ? '모든 대화를 도쿄 말로 들어요 (오사카 시장 · 쿠시카쓰는 그대로)' : '이 말투는 듣지 않아요' }[s[k] || 'trip']}</small></span>
                <Segs labelId={'set-' + k} value={s[k] || 'trip'} options={[['trip', '여행 따라'], ['on', '늘'], ['off', '끄기']]} onPick={(v) => store.setSettings({ [k]: v })} />
              </div>
            ))}
          </div>

        </Sheet>
      )}
      {open === 'speed' && (
        <Sheet title="쌓는 속도" onClose={close} labelId="me-sh-speed">
          <div className="set-card">
            <p className="small muted" style={{ marginBottom: 8 }}>하루에 얼마나 쌓을지 골라요. 3일에 한 번 바꿀 수 있어요.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} role="radiogroup" aria-label="쌓는 속도">
              {SPEED_KEYS.map((k) => {
                const o = SPEEDS[k];
                const on = (pref?.speed || 'normal') === k;
                const locked = !on && !!pref?.nextChangeAt;
                return (
                  <button key={k} className={'speed-opt' + (on ? ' on' : '')} role="radio" aria-checked={on} disabled={locked} onClick={() => changeSpeed(k)}>
                    <span className="speed-name">{o.label}</span>
                    {on && <span className="chip dark">지금</span>}
                    <span className="small speed-desc">하루 브릭 {o.bricks}개 · 복습 단어 {o.review}개<br /><span className="muted">{crackRule(o)}</span></span>
                  </button>
                );
              })}
            </div>
            {pref?.nextChangeAt && <p className="small muted" style={{ marginTop: 8 }}>{new Date(pref.nextChangeAt).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}부터 다시 바꿀 수 있어요.</p>}
            <div className="set-col" style={{ paddingBottom: 2 }}>
              <span className="set-name" id="set-pre">대화 전에 단어 맞혀 보기<small>복습할 단어가 있을 때만 떠요. 건너뛸 수 있어요</small></span>
              <Segs labelId="set-pre" value={preValue} options={[[0, '끄기'], [3, '3개'], [5, '5개']]} onPick={(v) => store.setSettings({ preWords: v })} />
            </div>
          </div>

        </Sheet>
      )}
      {open === 'listen' && (
        <Sheet title="듣기" onClose={close} labelId="me-sh-listen">
          <div className="set-card">
            <div className="set-col">
              <span className="set-name" id="set-speed">말 빠르기</span>
              <Segs labelId="set-speed" value={s.speed} options={[['slow', '느리게'], ['normal', '보통'], ['fast', '빠르게']]} onPick={(v) => { store.setSettings({ speed: v }); unlock(); speak('こんにちは'); }} />
            </div>
            <div className="set-row">
              <span className="set-name">내 귀에 맞추기<small>{s.earAuto !== false ? `잘 들으면 조금 빠르게, 자꾸 튕기면 조금 천천히. 지금 ${earLabel(st.ear)}` : '대화마다 늘 같은 빠르기로 말해요'}</small></span>
              <Switch on={s.earAuto !== false} label="내 귀에 맞추기" onClick={() => store.setSettings({ earAuto: s.earAuto === false })} />
            </div>
            <VoicePick />
            <div className="set-col">
              <span className="set-name" id="set-fv">상대 목소리<small>{(s.faceVoice || 'face') === 'face' ? '할머니는 느리고 높게, 기사님은 낮고 빠르게. 여러 목소리에 귀를 익혀요' : '모든 사람이 같은 목소리로 말해요'}</small></span>
              <Segs labelId="set-fv" value={s.faceVoice || 'face'} options={[['face', '얼굴마다'], ['one', '한 목소리']]} onPick={(v) => store.setSettings({ faceVoice: v })} />
              <div className="me-fv">
                {VOICE_SAMPLES.map(([face, name, ja]) => (
                  <button key={face} onClick={() => { unlock(); speakAs(ja, 1, face); }} aria-label={`${name} 목소리 들어 보기`}>
                    <Face kind={face} size={30} />
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="set-row">
              <span className="set-name">한글 발음 보기<small>상대 말에 한글로 소리를 적어 줘요</small></span>
              <Switch on={s.kana} label="한글 발음 보기" onClick={() => store.setSettings({ kana: !s.kana })} />
            </div>
            <div className="set-row">
              <span className="set-name">소리 따라 칠하기<small>{s.sing !== false ? '상대 말 발음이 소리를 따라 칠해져요. 한 조각을 누르면 그 부분만 천천히' : '발음을 그대로 보여 줘요'}</small></span>
              <Switch on={s.sing !== false} label="소리 따라 칠하기" onClick={() => store.setSettings({ sing: s.sing === false })} />
            </div>
            <div className="set-row">
              <span className="set-name">귀로만<small>{s.earOnly ? '알아듣기 · 둘 다 판에서 상대 말 글자를 가려요. 막히면 그 차례만 글자 보기' : '켜면 상대 말 글자를 가리고 소리로만 들어요'}</small></span>
              <Switch on={!!s.earOnly} label="귀로만" onClick={() => store.setSettings({ earOnly: !s.earOnly })} />
            </div>
            <div className="set-col">
              <span className="set-name" id="set-ja">일본어 글자<small>한글 발음 아래에 작게 보여 줘요</small></span>
              <Segs labelId="set-ja" value={s.ja} options={[['faint', '흐리게'], ['clear', '진하게'], ['hide', '안 보기']]} onPick={(v) => store.setSettings({ ja: v })} />
            </div>
            {canSpeak && !hasJaVoice() && <p className="small" style={{ padding: '0 0 10px', color: 'var(--coral-ink)' }}>이 기기에 일본어 목소리가 없을 수 있어요. 휴대폰 설정에서 일본어 음성을 받아 주세요.</p>}
          </div>

        </Sheet>
      )}
      {open === 'push' && (
        <Sheet title="알림" onClose={close} labelId="me-sh-push">
          <PushSettings bare />
        </Sheet>
      )}
      {open === 'sound' && (
        <Sheet title="소리 · 진동" onClose={close} labelId="me-sh-sound">
          <div className="set-card">
            <div className="set-row">
              <span className="set-name">효과음<small>딸깍, 툭, 퉁 소리</small></span>
              <Switch on={s.sfx} label="효과음" onClick={() => store.setSettings({ sfx: !s.sfx })} />
            </div>
            <div className="set-row">
              <span className="set-name">진동<small>안드로이드 휴대폰에서만 돼요</small></span>
              <Switch on={s.vib} label="진동" onClick={() => store.setSettings({ vib: !s.vib })} />
            </div>
          </div>

        </Sheet>
      )}
      {open === 'screen' && (
        <Sheet title="화면" onClose={close} labelId="me-sh-screen">
          <div className="set-card">
            <div className="set-col">
              <span className="set-name" id="set-theme">화면 밝기<small>{{ auto: '휴대폰이 어두운 화면이면 같이 어두워져요', light: '늘 밝은 화면', dark: '늘 어두운 화면' }[s.theme || 'auto']}</small></span>
              <Segs labelId="set-theme" value={s.theme || 'auto'} options={[['auto', '휴대폰 따라'], ['light', '밝게'], ['dark', '어둡게']]} onPick={(v) => store.setSettings({ theme: v })} />
            </div>
            <div className="set-col">
              <span className="set-name" id="set-text">글자 크기<small>{(s.textSize || 'auto') === 'auto' ? (textIsBig('auto') ? '휴대폰 글자가 커서 크게 보여요' : '휴대폰 글자 크기를 따라가요') : s.textSize === 'big' ? '한글 발음 · 보기 · 단어가 크게' : '보통 크기'}</small></span>
              <Segs labelId="set-text" value={s.textSize === 'big' || s.textSize === 'normal' ? s.textSize : textIsBig('auto') ? 'big' : 'normal'} options={[['normal', '보통'], ['big', '크게']]} onPick={(v) => store.setSettings({ textSize: v })} />
              <div className="me-text-prev"><b>도찌라까라 키딴데스까?</b><span className="ja">どちらから来たんですか？</span></div>
            </div>
          </div>

        </Sheet>
      )}
      {open === 'help' && (
        <Sheet title="도움말 · 문의" onClose={close} labelId="me-sh-help">
          <div className="set-card">
            <Link className="go-row" to="/about">OracyBlock 소개 페이지<Chevron /></Link>
            <button className="go-row" onClick={() => { close(); setGuide('intro'); }}>처음 온 사람 안내 다시 보기<Chevron /></button>
            <button className="go-row" onClick={() => { close(); setGuide('game'); }}>게임 방법 다시 보기<Chevron /></button>
            <button className="go-row" onClick={() => { close(); setGuide('check'); }}>소리 다시 확인<Chevron /></button>
            <button className="go-row" onClick={() => { close(); openContact(); }}>문의하기 · 의견 보내기<Chevron /></button>
            <Link className="go-row" to="/terms">이용약관<Chevron /></Link>
            <Link className="go-row" to="/privacy">개인정보 처리방침<Chevron /></Link>
          </div>

        </Sheet>
      )}
      {guide === 'intro' && <Guide slides={INTRO} label="처음 온 사람 안내" doneLabel="닫기" skipLabel="닫기" onDone={() => setGuide(null)} />}
      {guide === 'check' && <SoundCheck onDone={() => setGuide(null)} onClose={() => setGuide(null)} />}
      {guide === 'game' && <Guide slides={GAME} label="게임 방법" doneLabel="알겠어요" skipLabel="닫기" onDone={() => setGuide(null)} />}
      {pwOpen && (
        <Sheet title="비밀번호 바꾸기" onClose={() => setPwOpen(false)} labelId="pw-title">
          <form onSubmit={changePw} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
            <label className="small" htmlFor="me-pw-now">지금 비밀번호 (임시 비밀번호를 받았으면 그것)</label>
            <input id="me-pw-now" className="input" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            <label className="small" htmlFor="me-pw-new">새 비밀번호 (8자 이상)</label>
            <input id="me-pw-new" className="input" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            {pw.err && <p className="err" role="alert">{pw.err}</p>}
            <button type="submit" className="ob-btn coral" disabled={pw.busy}><span className="t">바꾸기</span></button>
          </form>
        </Sheet>
      )}
      {leave && (
        <Sheet title="정말 탈퇴할까요?" onClose={() => setLeave(false)} labelId="leave-title">
          <p style={{ fontSize: 14, lineHeight: 1.55, marginTop: 6 }}>쌓은 탑, 대화 기록, 순위가 모두 지워지고 되돌릴 수 없어요.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 8 }}>
            <button className="ob-btn" onClick={() => setLeave(false)}><span className="t">그만두기</span></button>
            <button className="ob-btn" style={{ background: 'var(--danger-bg)' }} onClick={withdraw}><span className="t" style={{ color: 'var(--danger-ink)' }}>탈퇴하기</span></button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
