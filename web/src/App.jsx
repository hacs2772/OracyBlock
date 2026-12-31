import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
// 홈·대화·내 탑은 첫 화면(소개 웹)에 필요 없는 대사 묶음을 쓰니까 따로 받아요. 소개 웹이 아니면 main.jsx에서 바로 받기 시작해요
const Home = lazy(() => import('./pages/Home.jsx'));
const Learn = lazy(() => import('./pages/Learn.jsx'));
const Shop = lazy(() => import('./pages/Shop.jsx'));
const Talk = lazy(() => import('./pages/Talk.jsx'));
const Fix = lazy(() => import('./pages/Fix.jsx'));
const Review = lazy(() => import('./pages/Review.jsx'));
const Phrases = lazy(() => import('./pages/Phrases.jsx'));
const Wallpaper = lazy(() => import('./pages/Wallpaper.jsx'));
const Drawer = lazy(() => import('./pages/Drawer.jsx'));
const AskBack = lazy(() => import('./pages/AskBack.jsx'));
const Count = lazy(() => import('./pages/Count.jsx'));
const Who = lazy(() => import('./pages/Who.jsx'));
const Which = lazy(() => import('./pages/Which.jsx'));
const Then = lazy(() => import('./pages/Then.jsx'));
const Recap = lazy(() => import('./pages/Recap.jsx'));
const Gave = lazy(() => import('./pages/Gave.jsx'));
const Pos = lazy(() => import('./pages/Pos.jsx'));
const Taste = lazy(() => import('./pages/Taste.jsx'));
const Mimic = lazy(() => import('./pages/Mimic.jsx'));
const Yet = lazy(() => import('./pages/Yet.jsx'));
const Weather = lazy(() => import('./pages/Weather.jsx'));
const Shiritori = lazy(() => import('./pages/Shiritori.jsx'));
const Night = lazy(() => import('./pages/Night.jsx'));
const Warmup = lazy(() => import('./pages/Warmup.jsx'));
const May = lazy(() => import('./pages/May.jsx'));
const Line = lazy(() => import('./pages/Line.jsx'));
const Amount = lazy(() => import('./pages/Amount.jsx'));
const Hint = lazy(() => import('./pages/Hint.jsx'));
const Ending = lazy(() => import('./pages/Ending.jsx'));
const When = lazy(() => import('./pages/When.jsx'));
const TwoMean = lazy(() => import('./pages/TwoMean.jsx'));
const Heard = lazy(() => import('./pages/Heard.jsx'));
const Voice = lazy(() => import('./pages/Voice.jsx'));
const Ride = lazy(() => import('./pages/Ride.jsx'));
const Topic = lazy(() => import('./pages/Topic.jsx'));
const DayTrip = lazy(() => import('./pages/DayTrip.jsx'));
const LongLine = lazy(() => import('./pages/LongLine.jsx'));
const People = lazy(() => import('./pages/People.jsx'));
const Listen = lazy(() => import('./pages/Listen.jsx'));
const Warm = lazy(() => import('./pages/Warm.jsx'));
const LevelCheck = lazy(() => import('./pages/LevelCheck.jsx'));
const Numbers = lazy(() => import('./pages/Numbers.jsx'));
const Intro = lazy(() => import('./pages/Intro.jsx'));
const Aizuchi = lazy(() => import('./pages/Aizuchi.jsx'));
const Road = lazy(() => import('./pages/Road.jsx'));
const Casual = lazy(() => import('./pages/Casual.jsx'));
const Bye = lazy(() => import('./pages/Bye.jsx'));
const MyName = lazy(() => import('./pages/MyName.jsx'));
const Catch = lazy(() => import('./pages/Catch.jsx'));
const Sound = lazy(() => import('./pages/Sound.jsx'));
const Pictures = lazy(() => import('./pages/Pictures.jsx'));
const Overhear = lazy(() => import('./pages/Overhear.jsx'));
const TalkLog = lazy(() => import('./pages/TalkLog.jsx'));
const Mix = lazy(() => import('./pages/Mix.jsx'));
const ShelfMix = lazy(() => import('./pages/ShelfMix.jsx'));
const Clerk = lazy(() => import('./pages/Clerk.jsx'));
const Announce = lazy(() => import('./pages/Announce.jsx'));
const Praise = lazy(() => import('./pages/Praise.jsx'));
const Place = lazy(() => import('./pages/Place.jsx'));
const Ear = lazy(() => import('./pages/Ear.jsx'));
const Story = lazy(() => import('./pages/Story.jsx'));
const Loan = lazy(() => import('./pages/Loan.jsx'));
const OneWord = lazy(() => import('./pages/OneWord.jsx'));
const Gap = lazy(() => import('./pages/Gap.jsx'));
const Names = lazy(() => import('./pages/Names.jsx'));
const Fast = lazy(() => import('./pages/Fast.jsx'));
const Where = lazy(() => import('./pages/Where.jsx'));
const Menu = lazy(() => import('./pages/Menu.jsx'));
const Follow = lazy(() => import('./pages/Follow.jsx'));
const ChallengeIn = lazy(() => import('./pages/ChallengeIn.jsx'));
const PalIn = lazy(() => import('./pages/PalIn.jsx'));
const Move = lazy(() => import('./pages/Move.jsx'));
const TowerPage = lazy(() => import('./pages/TowerPage.jsx'));
const Me = lazy(() => import('./pages/Me.jsx'));
const Auth = lazy(() => import('./pages/Auth.jsx'));
const Reset = lazy(() => import('./pages/Reset.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const Legal = lazy(() => import('./pages/Legal.jsx'));
const Today10 = lazy(() => import('./pages/Today10.jsx'));
import Landing from './pages/Landing.jsx';
import { Guide, INTRO } from './components/Guides.jsx';
import { Toaster, toast } from './components/ui.jsx';
import CourseWatch from './components/CourseWatch.jsx';
import Contact from './components/Contact.jsx';
import InAppBanner from './components/InAppBanner.jsx';
import OfflineBar from './components/OfflineBar.jsx';
import { store, useStore } from './lib/store.js';
import { quiet } from './lib/api.js';
import { ready } from './lib/boot.js';
import { startKeep } from './lib/keepSync.js';
import { standalone } from './lib/push.js';
import { flushOutbox, outboxCount } from './lib/outbox.js';
import { sendSource } from './lib/source.js';
import { unlock } from './lib/speech.js';
import { applyTheme, applyText } from './lib/theme.js';
import { PC_PAGES } from './lib/pc.js';

/** 대화 끝 "다음 대화"로 다른 대화에 가면 화면을 새로 (concept 11-130) */
function TalkById() {
  const { id } = useParams();
  // 신칸센 긴 대화는 앞 구간을 끝내야 열려요 (concept 11-149). 링크로 바로 와도 역 화면으로
  // (대사 묶음을 첫 화면에 끌어오지 않게 id로만 봐요. id가 맞는지는 check-core가 지켜요)
  const leg = Number(/^longride(\d)$/.exec(id)?.[1] || 0);
  if (leg > 1 && !(store.s.ride?.done || []).includes(leg - 1)) return <Navigate to="/ride" replace />;
  return <Talk key={id} />;
}

const BASE_TITLE = 'OracyBlock · 일본 여행 스몰토크, 듣고 말하며 브릭 쌓기';
let tokenFresh = false;
const TITLES = [['/move', '탑 옮기기'], ['/learn', '학습'], ['/review', '복습'], ['/today', '오늘 10분'], ['/askback', '못 들은 데만 되묻기'], ['/count', '세는 말 귀'], ['/amount', '얼마나 귀'], ['/who', '누구 귀'], ['/which', '어느 쪽 귀'], ['/line', '저녁 한마디'], ['/recap', '돌아보기'], ['/gave', '누가 줬나 귀'], ['/may', '해도 되나 귀'], ['/position', '어디에 있나 귀'], ['/taste', '맛 귀'], ['/mimic', '흉내말 귀'], ['/yet', '벌써 · 아직 귀'], ['/weather', '날씨 귀'], ['/shiritori', '끝말잇기'], ['/night', '자기 전 5분'], ['/back', '귀 풀기'], ['/phrases', '바로 쓰기'], ['/listen', '소리로 듣기'], ['/warm', '들어가기 전 1분'], ['/levelcheck', '내 레벨 찾기'], ['/numbers', '숫자 귀'], ['/intro', '내 소개'], ['/aizuchi', '맞장구'], ['/road', '길 귀'], ['/casual', '반말 귀'], ['/bye', '헤어질 때'], ['/mix', '섞어서 한 판'], ['/shelf', '섞어서 한 판'], ['/clerk', '점원 말 귀'], ['/announce', '안내 방송 귀'], ['/praise', '받아넘기기'], ['/place', '장소 한 판'], ['/ear', '내 귀 지도'], ['/story', '이야기 귀'], ['/loan', '외래어 귀'], ['/oneword', '단어 하나로 다시'], ['/fast', '빠른 말 귀'], ['/gap', '빈칸 귀'], ['/names', '이름 귀'], ['/myname', '내 이름 귀'], ['/catch', '들리면 탁'], ['/long', '긴 말 잡기'], ['/hint', '속뜻 귀'], ['/ending', '말끝 귀'], ['/when', '언제 귀'], ['/twomean', '한 말 두 뜻'], ['/heard', '방금 들은 말 찾기'], ['/voice', '음성 메시지'], ['/day', '하루 여행'], ['/ride', '신칸센 긴 대화'], ['/topic', '얘깃거리'], ['/people', '만난 사람'], ['/drawer', '단어 서랍'], ['/soundalike', '닮은 소리 귀'], ['/pictures', '그림으로 듣기'], ['/overhear', '옆 테이블 엿듣기'], ['/log/', '대화 다시 보기'], ['/where', '어디서 들었을까'], ['/menu', '메뉴 귀'], ['/follow', '이어 묻기'], ['/tower', '내 탑'], ['/shop', '상점·미션'], ['/me', '내 정보'], ['/fix', '고치기'], ['/login', '로그인'], ['/reset', '비밀번호 다시 정하기'], ['/terms', '이용약관'], ['/privacy', '개인정보 처리방침'], ['/admin', '관리자']];

export default function App() {
  const st = useStore();
  const { pathname } = useLocation();
  // 처음 온 사람만 소개 웹(/about)부터. 한 번 본 다음에는 들어오면 홈 (concept 11-16)
  const firstVisit = pathname === '/' && !st.seenIntro;
  const isLanding = pathname === '/about';
  // 홈 화면에 추가한 앱은 사파리와 기억을 나누지 않아요. 처음 열면 "쓰던 탑이 있나요?"부터 (concept 11-147)
  const firstPath = standalone() && !st.seenMove ? '/move' : '/about';
  // 처음 온 사람 안내 6장(움직이는 그림)은 홈에서 한 번 저절로 떠요. 소개 페이지는 같은 6장을 페이지로 보여 주니 띄우지 않아요 (concept 11-127). 게임 방법 3장은 첫 대화를 시작할 때
  const showTour = !st.seenTour && pathname === '/' && !firstVisit;

  // 화면 밝기 (휴대폰 따라 · 밝게 · 어둡게)
  useEffect(() => applyTheme(st.settings.theme), [st.settings.theme]);
  useEffect(() => applyText(st.settings.textSize), [st.settings.textSize]);

  // 하루에 한 번 "왔어요" 남기기 (관리자 통계) + 로그인 정보 새로 받기
  useEffect(() => {
    // 답에 든 서버 판 번호로 여행 날짜 · 연습 기록 같은 것을 맞춰요 (concept 11-147)
    quiet('/visit', { method: 'POST', body: {} }).then((v) => {
      sendSource();
      startKeep(v);
    });
    if (st.token) quiet('/me').then((u) => u && store.set({ user: u, level: u.level || st.level }));
    // 로그인 늘리기: 열 때 한 번 새 열쇠(30일)로 바꿔요. 매일 쓰는 사람은 풀리지 않아요 (새 열쇠로 이 효과가 다시 돌아도 한 번만)
    if (st.token && !tokenFresh) {
      tokenFresh = true;
      quiet('/me/token', { method: 'POST' }).then((r) => r?.token && store.s.token && store.set({ token: r.token }));
    }
  }, [st.token]); // eslint-disable-line react-hooks/exhaustive-deps
  // 로그인이 끝났으면(오래돼서) 말없이 풀지 않고 알려 줘요 (lib/api.js)
  useEffect(() => {
    const f = () => toast('로그인이 끝났어요. 내 정보에서 다시 로그인하면 기록이 이어져요.');
    window.addEventListener('oracy:expired', f);
    return () => window.removeEventListener('oracy:expired', f);
  }, []);

  // 전에 쓰던 번호를 찾았으면 알려 줘요 (concept 11-147). 늦게 찾았으면(두 번째 열 때) 화면을 새로 열어 쌓던 탑을 보여 줘요
  useEffect(() => {
    let alive = true;
    ready?.then((found) => alive && found && toast('전에 쌓던 탑을 찾았어요'));
    const f = () => (window.location.pathname === '/' ? window.location.reload() : toast('전에 쌓던 탑을 찾았어요'));
    window.addEventListener('oracy:kept', f);
    return () => { alive = false; window.removeEventListener('oracy:kept', f); };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    // 탭·방문 기록에서 화면을 알아보게 화면 이름을 제목에 (대화 화면은 Talk.jsx가 장소 이름으로)
    if (pathname.startsWith('/talk/')) return;
    const t = TITLES.find(([p]) => pathname.startsWith(p));
    document.title = t ? `${t[1]} · OracyBlock` : BASE_TITLE;
  }, [pathname]);

  // 인터넷이 끊겨 못 보낸 대화가 있으면, 앱을 열 때와 다시 이어질 때 보내요
  useEffect(() => {
    const go = () => {
      flushOutbox().then((sent) => sent && toast('끊겼을 때 끝낸 대화를 저장했어요'));
      // 끊겼을 때 복습에 넣은 들은 말 (concept 11-146). 기다리는 게 있을 때만 받아요
      if ((store.s.heard || []).some((h) => h.rv === 'wait')) import('./lib/heardSave.js').then((m) => m.flushHeard()).catch(() => {});
    };
    go();
    window.addEventListener('online', go);
    const again = setInterval(() => outboxCount() && navigator.onLine !== false && go(), 60_000); // 서버가 바빠서 못 보낸 것은 1분마다 다시
    return () => { window.removeEventListener('online', go); clearInterval(again); };
  }, []);

  return (
    <div className={isLanding ? 'app-wide' : 'app' + (PC_PAGES.includes(pathname) && !firstVisit ? ' app-pc' : '')} onPointerDown={unlock}>
      <InAppBanner />
      <OfflineBar />
      {/* 자주 안 여는 화면은 열 때 받아요 (첫 화면을 빨리, concept 11-27). 받는 동안은 빈 바탕 */}
      <Suspense fallback={<div className="page" />}>
      <Routes>
        <Route path="/" element={firstVisit ? <Navigate to={firstPath} replace /> : <Home />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/about" element={<Landing />} />
        <Route path="/talk/:id" element={<TalkById />} />
        <Route path="/fix" element={<Fix />} />
        <Route path="/phrases" element={<Phrases />} />
        <Route path="/wallpaper" element={<Wallpaper />} />
        <Route path="/drawer" element={<Drawer />} />
        <Route path="/hint" element={<Hint />} />
        <Route path="/askback" element={<AskBack />} />
        <Route path="/count" element={<Count />} />
        <Route path="/amount" element={<Amount />} />
        <Route path="/who" element={<Who />} />
        <Route path="/which" element={<Which />} />
        <Route path="/recap" element={<Recap />} />
        <Route path="/then/:id" element={<Then />} />
        <Route path="/gave" element={<Gave />} />
        <Route path="/may" element={<May />} />
        <Route path="/position" element={<Pos />} />
        <Route path="/taste" element={<Taste />} />
        <Route path="/mimic" element={<Mimic />} />
        <Route path="/yet" element={<Yet />} />
        <Route path="/weather" element={<Weather />} />
        <Route path="/shiritori" element={<Shiritori />} />
        <Route path="/night" element={<Night />} />
        <Route path="/back" element={<Warmup />} />
        <Route path="/line/:id/:n" element={<Line />} />
        <Route path="/ending" element={<Ending />} />
        <Route path="/when" element={<When />} />
        <Route path="/twomean" element={<TwoMean />} />
        <Route path="/heard" element={<Heard />} />
        <Route path="/voice" element={<Voice />} />
        <Route path="/ride" element={<Ride />} />
        <Route path="/topic/:key" element={<Topic />} />
        <Route path="/day" element={<DayTrip />} />
        <Route path="/long" element={<LongLine />} />
        <Route path="/people" element={<People />} />
        <Route path="/listen" element={<Listen />} />
        <Route path="/warm" element={<Warm />} />
        <Route path="/levelcheck" element={<LevelCheck />} />
        <Route path="/numbers" element={<Numbers />} />
        <Route path="/intro" element={<Intro />} />
        <Route path="/aizuchi" element={<Aizuchi />} />
        <Route path="/road" element={<Road />} />
        <Route path="/casual" element={<Casual />} />
        <Route path="/bye" element={<Bye />} />
        <Route path="/mix" element={<Mix />} />
        <Route path="/shelf/:shelf" element={<ShelfMix />} />
        <Route path="/clerk" element={<Clerk />} />
        <Route path="/announce" element={<Announce />} />
        <Route path="/praise" element={<Praise />} />
        <Route path="/place" element={<Place />} />
        <Route path="/ear" element={<Ear />} />
        <Route path="/story" element={<Story />} />
        <Route path="/loan" element={<Loan />} />
        <Route path="/oneword" element={<OneWord />} />
        <Route path="/gap" element={<Gap />} />
        <Route path="/names" element={<Names />} />
        <Route path="/myname" element={<MyName />} />
        <Route path="/catch" element={<Catch />} />
        <Route path="/soundalike" element={<Sound />} />
        <Route path="/pictures" element={<Pictures />} />
        <Route path="/overhear" element={<Overhear />} />
        <Route path="/log/:id" element={<TalkLog />} />
        <Route path="/fast" element={<Fast />} />
        <Route path="/where" element={<Where />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/follow" element={<Follow />} />
        <Route path="/c/:code" element={<ChallengeIn />} />
        <Route path="/p/:code" element={<PalIn />} />
        <Route path="/move" element={<Move />} />
        <Route path="/move/code" element={<Move make />} />
        <Route path="/review" element={<Review />} />
        <Route path="/today" element={<Today10 />} />
        <Route path="/tower" element={<TowerPage />} />
        <Route path="/me" element={<Me />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/terms" element={<Legal kind="terms" />} />
        <Route path="/privacy" element={<Legal kind="privacy" />} />
        <Route path="*" element={<Home />} />
      </Routes>
      </Suspense>
      {showTour && <Guide slides={INTRO} label="처음 오셨나요" doneLabel="시작하기" onDone={() => store.set({ seenTour: true })} />}
      <CourseWatch />
      <Contact />
      <Toaster />
    </div>
  );
}
