// 친구에게 도전장 (concept 11-95)
//  - ChallengeSend: 대화 끝 화면 "친구에게 같은 대화 보내기" (별명은 넣지 않아도 돼요, 이름은 안 보내요)
//  - ChallengeVs: 받은 친구가 같은 대화를 끝내면 두 사람 작품 · 튕긴 수 · 둘 다 맞힌 단어를 나란히
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { store } from '../lib/store.js';
import ArtPic, { artFor } from './Art.jsx';
import { toast } from './ui.jsx';

export const challengeUrl = (code) => `${window.location.origin}/c/${code}`;
export const challengeText = (talk, bounces) => `${talk.place}에서 ${talk.partner}${josa(talk.partner, '과', '와')} 일본어로 대화했어요. 나는 튕김 ${bounces}번! 너도 해 볼래?`;

export function josa(w, withB, withoutB) {
  const s = String(w || '').trim();
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  return c >= 0 && c <= 11171 && c % 28 ? withB : withoutB;
}

/** 공유 창 (없거나 막히면 링크 복사). 사용자가 닫으면 false. 여행 짝 초대(Pal.jsx)도 같이 써요 */
export async function shareLink(text, url, copied = '도전장 링크를 복사했어요. 친구에게 붙여 넣어 보내요') {
  try {
    if (navigator.share) {
      await navigator.share({ text, url });
      return true;
    }
  } catch (e) {
    if (e?.name === 'AbortError') return false;
    if (e?.name === 'NotAllowedError') return 'again'; // 링크를 만드는 동안 누른 손이 풀렸어요 → 한 번 더 누르면 바로 떠요
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    toast(copied);
    return true;
  } catch {
    toast(`링크: ${url}`);
    return true;
  }
}

export function ChallengeSend({ talk, bounces, cells, words, bare = false }) {
  const [nick, setNick] = useState(() => store.s.settings.chNick || '');
  const [code, setCode] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const text = challengeText(talk, bounces);
  const send = async () => {
    if (busy) return;
    let c = code;
    if (!c) {
      setBusy(true);
      try {
        const nk = nick.trim().slice(0, 8);
        store.setSettings({ chNick: nk });
        c = (await api('/challenge', { method: 'POST', body: { talkId: talk.id, nick: nk, bounces, cells, words } })).code;
        setCode(c);
      } catch (e) {
        toast(e.message || '도전장을 만들지 못했어요');
        return;
      } finally {
        setBusy(false);
      }
    }
    const r = await shareLink(text, challengeUrl(c));
    if (r === true) setSent(true);
    if (r === 'again') toast('링크를 만들었어요. 한 번 더 누르면 보낼 곳이 떠요');
  };
  return (
    <div className={bare ? 'chs-card bare' : 'card chs-card'}>
      {!bare && <h2 style={{ fontSize: 19 }}>친구에게 같은 대화 보내기</h2>}
      <p className="small muted" style={{ margin: 0 }}>받은 친구는 가입 없이 바로 해요. 끝내면 두 작품이 나란히 떠요.</p>
      <p className="chs-quote">"{text}"</p>
      <label className="chs-nick">
        <span className="small">별명 (넣지 않아도 돼요)</span>
        <input className="input" value={nick} maxLength={8} disabled={!!code} onChange={(e) => setNick(e.target.value)} placeholder="예: 하늘" autoComplete="off" />
      </label>
      <button className="ob-btn mint wide" onClick={send} disabled={busy}><span className="t">{busy ? '링크 만드는 중' : code ? '다시 보내기' : '친구에게 보내기'}</span></button>
      {sent && <p className="small chs-sent" aria-live="polite">보냈어요. 친구가 끝내면 친구 화면에 두 작품이 나란히 떠요.</p>}
    </div>
  );
}

export function ChallengeVs({ data, talk, bounces, cells, words }) {
  const nav = useNavigate();
  const art = artFor(talk);
  const who = data.nick || '친구';
  const mineKeys = new Set(words.map((w) => w.key));
  const both = data.words.filter((w) => mineKeys.has(w.key)).slice(0, 5);
  const verdict = bounces < data.bounces ? '내가 덜 튕겼어요!' : bounces === data.bounces ? '튕긴 수가 똑같아요.' : `${who} 님이 조금 덜 튕겼어요. 다시 만나면 따라잡아요.`;
  return (
    <div className="card chv-card">
      <h2 style={{ fontSize: 21 }}>{who} 님의 도전장, 끝!</h2>
      <p className="small muted" style={{ margin: 0 }}>{talk.place} · {talk.partner}</p>
      <div className="chv-pair">
        <figure className="chv-one">
          <ArtPic art={art} cells={data.cells} height={92} width="100%" label={`${who} 님 작품`} />
          <figcaption><b>{who}</b><span>튕김 {data.bounces}번</span></figcaption>
        </figure>
        <figure className="chv-one me">
          <ArtPic art={art} cells={cells} height={92} width="100%" label="내 작품" />
          <figcaption><b>나</b><span>튕김 {bounces}번</span></figcaption>
        </figure>
      </div>
      <p className="chv-verdict">{verdict}</p>
      {both.length > 0 && (
        <div className="chv-both">
          <span className="small muted">둘 다 맞힌 핵심 단어</span>
          <b>{both.map((w) => w.ko).join(' · ')}</b>
        </div>
      )}
      <button className="ob-btn coral wide" onClick={() => { toast('대화를 하나 끝내면 끝 화면에서 친구에게 보낼 수 있어요'); nav('/learn'); }}><span className="t">답장으로 다른 대화 보내기</span></button>
      {!store.s.seenIntro && <button className="ob-btn wide" onClick={() => nav('/about')}><span className="t">OracyBlock 둘러보기</span></button>}
    </div>
  );
}
