// 받은 도전장 (concept 11-95): /c/코드. 처음 온 친구도 소개 대신 바로 이 화면 → 같은 대화
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { quiet } from '../lib/api.js';
import { unlock } from '../lib/speech.js';
import { talkById } from '../content/build.js';
import ArtPic, { artFor } from '../components/Art.jsx';
import { challengeText, challengeUrl } from '../components/Challenge.jsx';
import { toast } from '../components/ui.jsx';

export default function ChallengeIn() {
  const { code } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(undefined);
  useEffect(() => {
    quiet('/challenge/' + encodeURIComponent(code)).then((d) => setData(d && talkById(d.talkId) ? d : null));
  }, [code]);
  useEffect(() => { document.title = '도전장 · OracyBlock'; }, []);

  if (data === undefined) return <div className="page"><p className="small muted" style={{ padding: 24, textAlign: 'center' }}>도전장을 여는 중</p></div>;
  if (data === null) {
    return (
      <div className="page">
        <div className="card chi-card">
          <h1 style={{ fontSize: 24 }}>도전장을 찾지 못했어요</h1>
          <p className="small muted">링크가 잘렸거나 보낸 사람이 계정을 지웠어요. 다른 대화로 연습해 볼까요?</p>
          <Link className="ob-btn coral wide" to="/"><span className="t">OracyBlock 둘러보기</span></Link>
        </div>
      </div>
    );
  }
  const talk = talkById(data.talkId);
  const who = data.nick || '친구';
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${challengeText(talk, data.bounces)}\n${challengeUrl(code)}`); toast('도전장 링크를 복사했어요'); } catch { toast(`링크: ${challengeUrl(code)}`); }
  };
  return (
    <div className="page chi-page">
      <div className="card chi-card">
        <h1 style={{ fontSize: 26 }}>{data.mine ? '내가 보낸 도전장' : `${who} 님의 도전장`}</h1>
        <p className="chi-quote">"{challengeText(talk, data.bounces)}"</p>
        <div className="chi-art">
          <ArtPic art={artFor(talk)} cells={data.cells} height={150} width="100%" label={`${who} 님 작품, 튕김 ${data.bounces}번`} />
        </div>
        <p className="small chi-meta"><b>{talk.place}</b> · {talk.partner} · {data.mine ? '나' : who} 튕김 {data.bounces}번</p>
        {data.mine ? (
          <>
            <p className="small muted" style={{ margin: 0 }}>친구가 이 링크로 들어와 끝내면 친구 화면에 두 작품이 나란히 떠요.</p>
            <button className="ob-btn mint wide" onClick={copy}><span className="t">링크 복사하기</span></button>
            <Link className="ob-btn wide" to="/"><span className="t">홈으로</span></Link>
          </>
        ) : (
          <>
            <p className="small muted" style={{ margin: 0 }}>가입 없이 바로 해요. 3분쯤 걸려요. 일본어 글자를 몰라도 한글 발음을 보고 들으면 돼요.</p>
            <button className="ob-btn coral wide" onClick={() => { unlock(); nav(`/talk/${talk.id}?ch=${encodeURIComponent(code)}`); }}><span className="t">도전 시작</span></button>
          </>
        )}
      </div>
    </div>
  );
}
