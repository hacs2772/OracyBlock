-- V24: 탑 지키기 (concept 11-147)
-- keep_copy = 휴대폰에만 있던 것(여행 날짜 · 들은 말 모음 · 내 시간 줄 · 연습 기록 · 화면 설정)의 서버 사본, 주인마다 한 줄
--   data = 웹(lib/keep.js)이 만든 JSON. 내 이름 · 옆 사람 이름 · 목소리는 넣지 않아요
--   rev  = 고칠 때마다 1씩. 다른 휴대폰이 먼저 고쳤으면 합친 다음에 다시 보내요
-- move_code = 다른 휴대폰으로 옮길 때 쓰는 여섯 자리 번호 (10분, 한 번만)
CREATE TABLE keep_copy (
    owner VARCHAR(80) PRIMARY KEY,
    rev BIGINT NOT NULL DEFAULT 1,
    data TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE move_code (
    visitor_id VARCHAR(64) PRIMARY KEY,
    code CHAR(6) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL
);
