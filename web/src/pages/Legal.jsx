// 이용약관 · 개인정보 처리방침 (친구들과 해 보는 베타판, 쉬운 말)
import { Link } from 'react-router-dom';
import { Back } from '../components/ui.jsx';

const TERMS = [
  ['이 서비스는', 'OracyBlock은 일본 여행에서 옆자리 사람과 짧게 대화하는 연습을 하는 무료 서비스예요. 지금은 친구들과 먼저 해 보는 베타판이라, 기능이 바뀌거나 잠시 멈출 수 있어요.'],
  ['계정', '이메일과 비밀번호로 가입해요. 다른 사람의 이메일로 가입하거나, 계정을 남에게 빌려주면 안 돼요. 닉네임은 순위에 보여요. 남을 불쾌하게 하는 닉네임은 운영자가 바꿀 수 있어요.'],
  ['기록', '대화 기록, 탑, 단어 복습 기록이 저장돼요. 베타판이라 기록이 지워질 수도 있어요. 그럴 땐 미리 알려 드릴게요.'],
  ['그만두기', '내 정보 맨 아래의 "회원 탈퇴"로 언제든 그만둘 수 있어요. 탈퇴하면 기록이 모두 지워져요.'],
  ['문의', '화면 오른쪽 아래 "문의" 버튼이나 내 정보의 "문의하기"로 알려 주세요. 답장이 필요하면 이메일을 함께 적어 주세요.'],
];
const PRIVACY = [
  ['받는 것', '가입할 때: 이메일, 닉네임, 비밀번호(알아볼 수 없게 바꿔서 저장). 쓰는 동안: 대화 기록(어떤 대화를 했는지, 맞힌 수, 튕긴 수), 단어 복습 기록, 들어온 날, 보낸 의견. 기기마다 만든 무작위 번호(방문자 번호)로 가입하지 않은 사람의 기록도 이어 줘요.'],
  ['쓰는 곳', '내 탑, 순위, 복습을 보여 주고, 얼마나 쓰는지 살펴 서비스를 고치는 데만 써요. 이메일은 로그인과, 내가 요청했을 때 비밀번호를 다시 정하는 링크를 보내는 데만 써요 (메일은 Gmail로 보내요). 광고나 판매에 쓰지 않고, 다른 곳에 넘기지 않아요.'],
  ['보관', '탈퇴하면 바로 지워요. 서버 고장에 대비한 백업은 14일 뒤에 저절로 지워져요.'],
  ['문의', '화면 오른쪽 아래 "문의" 버튼이나 내 정보의 "문의하기"로 알려 주세요. 답장이 필요하면 이메일을 함께 적어 주세요.'],
];

export default function Legal({ kind }) {
  const list = kind === 'terms' ? TERMS : PRIVACY;
  return (
    <div className="page">
      <div className="talk-top">
        <Link className="icon-btn" to="/me" aria-label="뒤로"><Back /></Link>
        <div className="ttl">{kind === 'terms' ? '이용약관' : '개인정보 처리방침'}</div>
        <span style={{ width: 44 }} />
      </div>
      <p className="small muted">베타판 · 2026년 11월</p>
      {list.map(([h, b]) => (
        <section key={h} className="card">
          <h2 style={{ fontSize: 18 }}>{h}</h2>
          <p style={{ fontSize: 14, lineHeight: 1.6, marginTop: 4 }}>{b}</p>
        </section>
      ))}
    </div>
  );
}
