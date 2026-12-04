-- V21: 짧은 연습 한 판 기록 (내 소개 질문 귀 · 맞장구 · 길 귀, concept 11-96~98). 관리자 통계용. 놓친 단어는 word 표로 (복습)
CREATE TABLE drill_round (
    id BIGSERIAL PRIMARY KEY,
    owner VARCHAR(80) NOT NULL,
    visitor_id VARCHAR(64),
    game VARCHAR(8) NOT NULL,
    total SMALLINT NOT NULL,
    ok SMALLINT NOT NULL,
    day DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX drill_round_day ON drill_round (day);
CREATE INDEX drill_round_owner ON drill_round (owner);
CREATE OR REPLACE VIEW s_drill_round AS SELECT * FROM drill_round WHERE visitor_id IS NULL OR visitor_id NOT IN (SELECT visitor_id FROM admin_visitor);
