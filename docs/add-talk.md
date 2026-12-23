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
- 음성 메시지(concept 11-148)는 `web/src/content/voicemail.js`에 따로: 세 마디(15초까지) · 무슨 얘기 · 단어 둘 · 대답 둘 · 확실히 안 어울리는 짧은 대답 넷 넘게 · 돌아오는 말. `cat`이 겹치는 메시지끼리는 틀린 보기로 안 나와요
- 만난 사람 "들려준 얘기" 한 줄(concept 11-143): `web/src/content/said.js`에 대화 id로 27자까지. 어느 대답을 골라도 듣는 말에서 골라요 (`when` 차례는 안 써요)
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
| AI 검수 파일 | `cd web && node scripts/export-talks.mjs` → `docs/review/ai/new-*.txt` (옛 `new-*ofN.txt`는 지워요) |
| 기록 | `docs/concept.md`에 새 절 (몇 개 · 어떤 장소 · 고친 읽기 · 보기 예외) |

장소 소개 페이지(`/places/`)와 사이트맵, 소개 화면의 장소 여섯 묶음 목록(`src/lib/place-boards.json`)은 `npm run build`가 저절로 만들어요. 목록이 대사와 다르면 `npm run check`가 알려 줘요 (`node scripts/gen-places.mjs`). 올린 뒤 사용자에게 사이트맵 다시 내기를 알려요.
