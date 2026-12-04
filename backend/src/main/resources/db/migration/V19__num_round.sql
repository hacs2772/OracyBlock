-- V19: 숫자 귀 한 판 기록 (concept 11-93). 관리자 통계 "숫자 귀"용. 놓친 숫자 단어는 word 표로 (복습)
CREATE TABLE num_round (
    id BIGSERIAL PRIMARY KEY,
    owner VARCHAR(80) NOT NULL,
    visitor_id VARCHAR(64),
    kind VARCHAR(8) NOT NULL,
    total SMALLINT NOT NULL,
    ok SMALLINT NOT NULL,
    day DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX num_round_day ON num_round (day);
CREATE INDEX num_round_owner ON num_round (owner);
CREATE OR REPLACE VIEW s_num_round AS SELECT * FROM num_round WHERE visitor_id IS NULL OR visitor_id NOT IN (SELECT visitor_id FROM admin_visitor);
