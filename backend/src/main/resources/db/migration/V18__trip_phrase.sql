-- V18: 여행 다녀와서 고른 말 (concept 11-91). kind: used 써 본 말(내 대답 키 대화:차례:번호) · missed 못 알아들은 말(상대 말 키 대화:차례)
-- 어떤 말이 실제 여행에서 쓰였는지 관리자 통계로 보려고 남겨요. 기념판 자체는 기기에 있어요
CREATE TABLE trip_phrase (
    id BIGSERIAL PRIMARY KEY,
    owner VARCHAR(80) NOT NULL,
    visitor_id VARCHAR(64),
    trip_date DATE NOT NULL,
    area VARCHAR(16),
    kind VARCHAR(8) NOT NULL,
    pkey VARCHAR(60) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (owner, trip_date, kind, pkey)
);
CREATE INDEX trip_phrase_kind_key ON trip_phrase (kind, pkey);
-- 통계용 보기 (관리자 기기 뺌)
CREATE OR REPLACE VIEW s_trip_phrase AS SELECT * FROM trip_phrase WHERE visitor_id IS NULL OR visitor_id NOT IN (SELECT visitor_id FROM admin_visitor);
