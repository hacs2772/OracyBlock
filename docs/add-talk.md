# 대화 더하는 순서

새 장소 대화를 넣을 때 이 순서대로 해요. 2026-11-26 대화 8개(사슴 공원 … 새해 첫 참배 줄)를 넣으면서 정리했어요 (concept 11-59).

## 1. 시안부터

- 지금 장소와 겹치지 않는 후보를 시안으로 보여 주고 사용자가 고르게 해요 (CLAUDE.md "크게 바꾸기 전에는 시안")
- 후보마다: 레벨 · 상대 · 상황 한 줄 · 첫 대사 · 꼭 들어야 할 단어 · 내 대답 예

## 2. 대사 쓰기

| 파일 | 할 일 |
| --- | --- |
| `web/src/content/talks.js` | `TALKS` 끝(`];` 앞)에 더해요. 대화마다 10차례쯤, 상대 말마다 `alt`(같은 뜻 다른 말투) 하나, 대답 몇 개에 `react` |
| `web/src/content/build.js` | 레벨 표(`sakagura: 5,` 아래)에 `id: 레벨` |
| `web/src/components/Face.jsx` | `FACE_OF`에 `id: '얼굴'` (auntie, youngW, office, grandma, youngM, grandpa, master, driver, auntie2, host, youngW2, bob, office2, clerk, chef, auntie3, staff, student) |
| 두 사람 대화 (concept 11-136) | 대화에 `partner2`(두 번째 사람 이름), 그 사람이 한 차례에 `who: 2`, 대답의 `react`에 `who`, 둘째 사람이 이어 맞받으면 `react2`. 두 번째 얼굴은 `Face.jsx`의 `FACE2_OF` (목소리는 얼굴 따라) |
| `web/src/lib/season.js` | 계절이 있는 장면이면 `SEASON_TALKS`에 `id: [어울리는 달]` (홈 "지금 계절 대화"에 나와요) |

- 한글 발음은 기존 표기를 따라요: 긴 소리 `-`, 말 중간 か·た행은 된소리, つ=쯔, ち=찌, っ는 받침, ん은 뒤 소리에 따라 ㄴ·ㅁ·ㅇ. 단어는 조사 앞에서도 제 모양 그대로 (캉코꾸데스, 지깡데스, 니혼와)
- 핵심 단어(`keys`·`words`)의 한글 발음은 그 줄의 한글 발음 안에 글자 그대로 들어 있어야 해요
- 대답 보기는 모두 "맞는 대답"이에요. `alt`의 뜻이 기본과 다르면, 대답들이 두 뜻 모두에 어울리게 써요
- 얘깃거리(concept 11-149): 새 대화가 먹는 · 날씨 · 동물 · 가족 · 노래와 드라마 · 옛날 · 일 · 한국 얘기에 들면 `web/src/lib/topics.js`의 `ids`에 더해요. 차례가 있는 대화(사흘 둘째 날부터 · 또 만났네요 · 신칸센)는 안 넣어요
- 앞 구간에서 한 대답을 기억하는 대화(concept 11-149): 대답에 `go: '표시'`를 달고 뒤 대화에 `mem: [['표시1', '표시2']]`, 그 말은 `when: '표시1'`. 알아듣기 판에서도 꼭 직접 골라야 하는 차례는 `mine: true`. 신칸센 구간은 `ride: 1|2|3`이고 id는 `longride1~3` (`App.jsx`와 서버 `PushService`가 이 이름을 써요)
- 음성 메시지(concept 11-148)는 `web/src/content/voicemail.js`에 따로: 세 마디(15초까지) · 무슨 얘기 · 단어 둘 · 대답 둘 · 확실히 안 어울리는 짧은 대답 넷 넘게 · 돌아오는 말. `cat`이 겹치는 메시지끼리는 틀린 보기로 안 나와요
- 만난 사람 "들려준 얘기" 한 줄(concept 11-143): `web/src/content/said.js`에 대화 id로 27자까지. 어느 대답을 골라도 듣는 말에서 골라요 (`when` 차례는 안 써요)
- 내가 물어보는 대화(concept 11-150): `opener: '장면'` + `asks: [{ name: '뭘 찍는지', hint: '커다란 카메라', fact: '새를 찍는대요' } × 4]`. 차례는 여덟: 궁금한 것마다 `{ me: [질문 하나], off: [안 맞는 말 하나] }` → `{ them: { ..., alt: [하나], miss: [틀린 뜻 둘] } }`. `miss`는 같은 질문에 할 법한 다른 대답으로 (질문만 보고 뜻을 찍지 못하게). 카드를 아무 차례로 고르니 앞 대답을 이어받는 말은 쓰지 않아요. 등록할 때 학습 표시는 저절로("내가 물어봐요")
- 말이 엇갈리는 대화(concept 11-151): `mixup: true`. 상대 차례에 `mis: { q: '○○는 내가 어디서 온 줄 알까요?', a: '가나가와', no: [다른 답 넷] }`(뜻 대신 이걸 물어요), 바로 다음 내 차례에 `mine: true, fixup: '한국에서 왔어요'("진짜는" 줄), off: [[일본어, 한글, 뜻] × 3]` + 맞는 대답 둘(`이이에, …` · `…쟈 나꾸떼, …`). 한 대화에 세 번. 안 맞는 말 셋은 "진짜는" 줄과 분명히 어긋나야 해요
- 좋은 일, 속상한 일을 털어놓는 대화(concept 11-152): `cheer: true`. 받아 주는 내 차례에 `mine: true, feel: 'good' | 'bad'`, 맞는 대답 둘 + `off: [안 맞는 말 셋]`(반대 마음의 말을 꼭 하나). 대화마다 셋, 좋은 일과 속상한 일이 다 있게. 들려준 얘기 한 줄은 `content/said.js`
- 여기 꼭 가 보라고 추천해 주는 대화(concept 11-153): `reco: true`. 상대 말 세 차례에 `memo: { slot: '무엇' | '어디' | '언제', text: 쪽지에 적을 말, ko: 대사에 나오는 핵심 단어 발음, note }`, `them.others: [[일본어, 한글, 뜻] × 4]`(같은 칸에 들어갈 다른 말, 뜻이 비슷하면 안 돼요). '언제' 다음 대답은 `go: 'yes'`와 `go: 'no'`, 그 뒤는 `when: 'yes' | 'no'`로 두 차례씩
- 하는 법을 차례로 알려 주는 대화(concept 11-155): `how: true`. 상대 말 세 차례에 `memo: { slot: '먼저' | '그다음' | '마지막', text, ko, note }`와 `them.others` 넷(추천 대화와 같은 모양), 작은 그림 넷(처음 + 차례마다 하나)을 `web/src/content/howpic.js`에
- 맞혀 보라고 하는 대화(concept 11-156): `guess: true`. 부르는 차례(둘째 차례) 하나에만 `guess: { ask, labels: [다섯], pic: 'tall' | 'map' | 'thing', ... }`와 `me` 다섯(차례는 labels와 같게, `react`는 맞혔을 때 말). 크기 순서가 있으면 `lo`(더 아래) · `hi`(더 위) 힌트 둘, 물건이면 `hints: [{ line, keep: [맞는 번호] }]`. 어떻게 불러도 힌트 둘을 받고 세 번째에 맞아야 해요(`check-core.mjs`가 125가지를 다 불러 봐요). 물건은 `web/src/content/guesspic.js`에 그림 다섯.
- 농담하는 대화(concept 11-157): `joke: true`. 농담(또는 농담 같은 진짜) 차례의 상대 말에는 `others` 넷(같은 것을 두고 하는 딴 이야기), 내 차례는 `{ mine: true, joke: { real, truth }, me: [안 믿는 말 take: 'doubt', 속아 주는 말 take: 'believe'], off: [셋] }`. 셋 중 하나는 `real: true`. `off`는 그 자리에서 할 수 없는 말만(다녀왔습니다 · 잘 자요 같은). 놀리거나 겁주는 농담은 쓰지 않아요
- 골라 달라는 대화(concept 11-158): `picks: [[{ go, name } 둘] 셋]`. 고르는 차례는 `{ mine: true, pick: 1~3 }`에 대답 둘(`go`가 다름), 까닭 차례는 `why: true` + `when: 고른 go`. 그 밖의 말도 `when`으로 고른 쪽에 맞춰요. `off`는 까닭으로도 고르는 말로도 들리지 않는 말만. 그림은 `content/pickpic.js`에 `go`마다 하나(10×7 칸)
- 옛날 얘기를 들려주는 대화(concept 11-160): `olds: [그림 셋]`. 옛날 얘기를 하는 상대 말마다 `was: 1`과 `others` 넷(바꿔 말하는 줄에도 `was`와 무까시), 바로 다음 내 차례는 `{ mine: true, old: 1~3 }`에 들은 단어 하나와 `off` 넷. `off`는 얘기에 안 나온 말만. 그림은 `content/oldpic.js`(옛날 · 지금, 10×7 칸)
- 한국말을 가르쳐 주는 대화(concept 11-161): `krs: true`. 한국말을 물어보는 상대 말마다 `kr: 1`(바꿔 말하는 줄에도)과 묻는 단어에 따옴표(일본어 「 」, 한글 ' '). 바로 다음 내 차례는 `{ mine: true, kr: 1~3 }`에 대답 하나(`natural`: 일본어, 한국말, 한국말 · `words`: 물어본 일본어 단어 · `react`: 서툴게 따라 하는 말)와 `off` 넷 `[한국말, 일본어, 한글 발음]`. `off`는 뜻이 전혀 다른 말만
- 한글 발음은 일본어와 같은 차례로 띄어 써요. 띄어 쓴 조각마다 따로 눌러 들을 수 있어요 (concept 11-160)
- 말이 안 떠오른 대화(concept 11-159): `lost: [그림 셋]`. 설명하는 상대 말마다 `clues: [짧은 말 둘]`(바꿔 말하는 줄에도)과 `others` 넷, 바로 다음 내 차례는 `{ mine: true, lost: 1~3 }`에 단어 하나와 `off` 넷. 설명에 답을 넣지 않고, `off`는 설명과 조금도 안 맞는 것만. 그림은 `content/lostpic.js`(10×7 칸)
- `check-core`가 단어 뜻이 여럿이라고 하면(concept 11-159): 같은 말이면 그 파일의 `SAME`에, 소리만 같은 다른 말이면 `lib/wordwho.js`의 `SPLIT`에
- 틀린 뜻 보기는 튕기면 그 말의 소리로 바뀌어요(`lib/tell.js`). 다른 대화의 뜻을 보기로 쓰면 저절로 되고, 새로 지은 뜻이면 소리도 `others`처럼 함께 적어요
- 내가 먼저 말 거는 대화(concept 11-92): 대화에 `opener: '장면 한두 줄'`, 첫 차례를 `{ me: [...], off: [[일본어, 한글 발음, 뜻] × (5 − 맞는 첫마디 수)] }`로. `off`는 이 장면에 확실히 안 맞는 인사·말(어서 오세요, 안녕히 주무세요 같은)만. 첫 차례 말고는 `off`를 쓰지 않아요

## 3. 검사하고 고치기

1. `cd web && npm run check` → `✗`는 꼭, `△`(한글 발음이 여러 가지)는 기존 표기에 맞춰 고쳐요
   - 같은 한자를 다른 뜻으로 읽는 줄(入れる↔入れない, 降る↔降りる)이 걸리면 그 줄은 가나로 써요
2. 음성이 한자를 바르게 읽는지: kuromoji 점검 스크립트로 새 줄만 보고, 잘못 읽는 말은 `web/src/lib/speech.js`의 `READ_AS`에 고정해요. 짧은 고정(一時·十分·方)이 긴 말(一時間·十分上手·そういう方)을 망가뜨리면 긴 말을 따로 더해요
3. 보기 확인: 새 대화의 뜻 보기·대답 보기를 뽑아 읽어 보고
   - 사실상 같은 뜻인 상대 말끼리 → `build.js`의 `ALSO_SIMILAR`에 한 묶음
   - 사실 맞는 대답인데 틀린 보기로 나온 것 → `NOT_WRONG`에 `'id:차례': ['뜻']`
   - 통하긴 하는데 더 자연스러운 말이 있는 것 → `ALSO_OK`에 `'id:차례': ['뜻']` (보기에 남고, 고르면 "이것도 통해요", concept 11-129)
4. `npm run check` 다시 → "문제 없음". "도현체에 없는 한글"이 나오면 `python3 scripts/fill-font.py` (concept 11-69)

## 4. 해 보기

- 로봇으로 새 대화 하나씩, 그다음 전체를 끝까지 (`문제 0`, 모두 `완성`)
- 아이폰 SE(320×568)로 새 대화를 끝까지: 뜻 보기 5개 · 내 차례 다섯째 대답 · 맞힌 뒤 다음 버튼이 화면 안에. 가장 긴 차례는 `web/e2e/se-fit.mjs`의 `CASES`에 더해요
- `npm run perf` (대사 묶음 읽기·가장 느린 대화가 300ms 아래)

## 5. 같이 만들 것

| 할 일 | 명령 |
| --- | --- |
| 장소별 공유 그림 | `cd web && node scripts/og-places.mjs 새id …` 뒤 색 96개로 줄이기 (스크립트 맨 위 설명) |
| 저녁 알림 한마디 표 | `cd web && node scripts/push-lines.mjs` → `backend/src/main/resources/push-lines.json` (대사를 고쳤을 때도, concept 11-155) |
| AI 검수 파일 | `cd web && node scripts/export-talks.mjs` → `docs/review/ai/new-*.txt` (옛 `new-*ofN.txt`는 지워요) |
| 기록 | `docs/concept.md`에 새 절 (몇 개 · 어떤 장소 · 고친 읽기 · 보기 예외) |

장소 소개 페이지(`/places/`)와 사이트맵, 소개 화면의 장소 여섯 묶음 목록(`src/lib/place-boards.json`)은 `npm run build`가 저절로 만들어요. 목록이 대사와 다르면 `npm run check`가 알려 줘요 (`node scripts/gen-places.mjs`). 올린 뒤 사용자에게 사이트맵 다시 내기를 알려요.
