// 만난 사람 (시안 32 A, concept 11-143): /people 목록, /people?who=대화id 한 사람. 내 탑 › 기록 칸과 홈 "다시 만날 사람" 아래에서 와요
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { metPeople, threeLines, heardWords, saidOf } from '../lib/people.js';
import { DAY_NAME } from '../lib/arcs.js';
import { STATIONS } from '../lib/ride.js';
import { quiet } from '../lib/api.js';
import { speakAs, unlock, stopSpeaking } from '../lib/speech.js';
import { useStore } from '../lib/store.js';
import { nextVoice, voicesWith } from '../lib/voicemail.js';
import VoiceNote, { useVoicePlay } from '../components/VoiceNote.jsx';
import { useWordSheet } from '../components/WordSheet.jsx';
import { useStartTalk } from '../lib/useStartTalk.jsx';
import { MemoCard, memoSteps } from '../components/Memo.jsx';
import { KrRows } from '../components/Kr.jsx';
import { SecRows } from '../components/Secret.jsx';
import AskFacts from '../components/AskFacts.jsx';
import Face, { FACE_OF, FACE2_OF, faceFor } from '../components/Face.jsx';
import { Back, AskBtn, Ja, Play } from '../components/ui.jsx';

/** 주고받은 음성 하나 (concept 11-148): 누르면 그때 그 목소리로 다시 */
function VoiceRow({ v, name }) {
  const p = useVoicePlay(v.m);
  return (
    <div className="vm-had">
      <VoiceNote m={v.m} now={p.now} play={p.play} stop={p.stop} name={name} size={30} />
      <p><b>{v.m.about}</b><small>{Number(v.day.slice(5, 7))}/{Number(v.day.slice(8))}</small></p>
      <p className="vm-me">내 대답: {v.reply.ko} <span>({v.reply.mean})</span></p>
    </div>
  );
}

export default function People() {
  const nav = useNavigate();
  const st = useStore();
  const [sp] = useSearchParams();
  const who = sp.get('who');
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'));
  const [prog, setProg] = useState(null);
  const { start, overlays } = useStartTalk(prog);
  const { openWord, wordSheet } = useWordSheet({ plays: prog?.plays, start });
  useEffect(() => { quiet('/progress').then((p) => setProg(p || { plays: [] })); }, []);
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => { window.scrollTo(0, 0); }, [who]);
  const list = useMemo(() => (prog ? metPeople(prog.plays, today) : null), [prog, today]);
  const person = who && list ? list.find((p) => p.talks.some((t) => t.id === who)) : null;
  const voice = prog ? nextVoice(prog.plays, st.voices, today) : null; // 지금 와 있는 음성 메시지 (concept 11-148)
  const dueN = (list || []).filter((p) => p.due).length;

  const top = (
    <div className="talk-top">
      <button className="icon-btn" onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav(person ? '/people' : '/tower?tab=rec'))} aria-label="뒤로"><Back /></button>
      <div className="ttl">{person ? person.talk.partner : '만난 사람'}</div>
      <AskBtn />
    </div>
  );
  if (!list) return <div className="page pp-page">{top}</div>;

  if (person) {
    const t = person.talks.find((x) => x.id === who) || person.talk;
    const again = person.next;
    const ids = person.talks.map((x) => x.id);
    const had = voicesWith(ids, st.voices);
    const fresh = !!voice && ids.includes(voice.talk);
    return (
      <div className="page pp-page">
        {top}
        <div className="pp-head">
          <span className="pp-faces">
            <Face kind={FACE_OF[t.id]} size={76} />
            {FACE2_OF[t.id] && <Face kind={FACE2_OF[t.id]} size={54} />}
          </span>
          <h1>{saidOf(t.id)}</h1>
          <p className="small muted">{t.place} · {t.partnerDesc || t.partner}{t.polite === false ? ' · 반말' : ''}</p>
        </div>
        {person.talks.length > 1 && (
          <div className="segs" role="group" aria-label="만난 날">
            {person.talks.map((x, i) => <button key={x.id} className={'seg' + (x.id === t.id ? ' on' : '')} aria-pressed={x.id === t.id} onClick={() => nav('/people?who=' + x.id, { replace: true })}>{x.ride ? STATIONS[x.ride - 1] : x.arc ? DAY_NAME[x.day] : x.meet ? '두 번째 만남' : person.talks.some((y) => y.meet) ? '첫 만남' : `${i + 1}번째 이야기`}</button>)}
          </div>
        )}
        {t.asks && <AskFacts talk={t} />}
        {t.secs && <div className="sct-end"><h2>둘만 아는 얘기</h2><SecRows talk={t} /></div>}
        {t.krs && <div className="krt-end"><h2>내가 가르쳐 준 한국말</h2><KrRows talk={t} /></div>}
        {(t.reco || t.how) && <MemoCard talk={t} />}
        <div className="card pp-lines">
          <h2>이 사람이 한 말</h2>
          {threeLines(t).map((l) => (
            <button key={l.ja} className="pp-line" onClick={() => { unlock(); speakAs(l.ja, st.settings.listenSlow ? 0.75 : 0.9, faceFor(t, l.who)); }} aria-label={`${l.ko}, ${l.mean}, 듣기`}>
              <span className="play-dot sm"><Play size={10} /></span>
              <span className="pp-line-t"><b>{l.ko}</b><Ja>{l.ja}</Ja><span>{l.mean}</span></span>
            </button>
          ))}
        </div>
        <div className="card pp-words">
          <h2>이 사람에게 들은 단어</h2>
          <div className="word-row">
            {heardWords(t).map((w) => (
              <button key={w.key} className="word-chip" onClick={() => openWord(w)}>
                <span className="play-dot sm"><Play size={10} /></span>
                <span style={{ minWidth: 0 }}><span className="w">{w.ko}</span><span className="m">{w.mean}</span></span>
                <span className="sr-only">들어 보기</span>
              </button>
            ))}
          </div>
        </div>
        {(fresh || had.length > 0) && (
          <div className="card pp-lines vm-hads">
            <h2>주고받은 음성</h2>
            {fresh && <button className="ob-btn sm wide vm-new" onClick={() => { unlock(); nav('/voice'); }}><span className="t">새 음성 메시지 듣기</span></button>}
            {had.map((v) => <VoiceRow key={v.m.id} v={v} name={person.talk.partner} />)}
          </div>
        )}
        <button className="ob-btn coral wide" onClick={() => (t.ride ? nav('/ride') : start(again.talk.id, again.again))}>
          <span className="t">{t.ride ? '신칸센 다시 타기' : again.again === 0 && (again.talk.arc || again.talk.meet) ? `${again.talk.meet ? '두 번째' : DAY_NAME[again.talk.day]} 만나기` : '다시 만나기'}</span>
        </button>
        {!t.phone && <Link className="ob-btn sm wide" to={'/shiritori?who=' + t.id}><span className="t">끝말잇기 한 판</span></Link>}
        <Link className="ob-btn sm wide" to={'/log/' + t.id}><span className="t">대화 전체 다시 보기</span></Link>
        {wordSheet}
        {overlays}
      </div>
    );
  }

  return (
    <div className="page pp-page">
      {top}
      {list.length ? (
        <>
          <p className="pp-sum"><b>{list.length}명</b>{dueN ? ` · 오늘 다시 만날 사람 ${dueN}` : ''}</p>
          <div className="card pp-list">
            {list.map((p) => (
              <button key={p.key} className="mt-row pp-row" onClick={() => nav('/people?who=' + p.talk.id)}>
                <Face kind={FACE_OF[p.talk.id]} size={42} />
                <span className="mt-row-t">
                  <span className="pp-row-h"><b>{p.talk.partner}</b><small>{p.talk.ride ? '신칸센 긴 대화' : p.talk.arc ? `${p.talk.place.replace(/ (첫날|둘째 날|셋째 날)$/, '')} · 사흘 이야기` : p.talk.meet ? `${p.talk.place.split(',')[0]} · 두 번 만남` : p.talk.place}</small>{voice && p.talks.some((t) => t.id === voice.talk) ? <span className="chip">음성</span> : p.due ? <span className="chip">오늘</span> : <span className="pp-day">{p.day === today ? '오늘 만남' : `${Number(p.day.slice(5, 7))}/${Number(p.day.slice(8))}`}</span>}</span>
                  <span className="pp-row-s">{p.talk.reco || p.talk.how ? <><i className="mm-tag">{p.talk.how ? '차례' : '쪽지'}</i>{memoSteps(p.talk).map((s) => s.memo.text).join(' · ')}</> : p.said}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="card pp-none">
          <p>대화를 하나 끝내면 그 사람이 여기 남아요.</p>
          <Link className="ob-btn coral" to="/learn"><span className="t">만나러 가기</span></Link>
        </div>
      )}
    </div>
  );
}
