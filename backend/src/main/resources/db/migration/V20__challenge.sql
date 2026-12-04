-- V20: 친구에게 도전장 (concept 11-95). 대화를 끝낸 사람이 같은 대화를 링크로 보내요
-- challenge = 보낸 도전장 (보낸 사람 작품 칸 · 튕김 · 맞힌 핵심 단어), challenge_play = 받은 친구가 끝낸 기록
CREATE TABLE challenge (
    code VARCHAR(12) PRIMARY KEY,
    owner VARCHAR(80) NOT NULL,
    visitor_id VARCHAR(64),
    talk_id VARCHAR(40) NOT NULL,
    nick VARCHAR(12),
    bounces SMALLINT NOT NULL,
    cells TEXT NOT NULL,
    words TEXT NOT NULL,
    day DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX challenge_owner ON challenge (owner);
CREATE INDEX challenge_day ON challenge (day);
CREATE TABLE challenge_play (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(12) NOT NULL REFERENCES challenge(code) ON DELETE CASCADE,
    owner VARCHAR(80) NOT NULL,
    visitor_id VARCHAR(64),
    bounces SMALLINT NOT NULL,
    first_visit BOOLEAN NOT NULL,
    day DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (code, owner)
);
CREATE INDEX challenge_play_day ON challenge_play (day);
CREATE OR REPLACE VIEW s_challenge AS SELECT * FROM challenge WHERE visitor_id IS NULL OR visitor_id NOT IN (SELECT visitor_id FROM admin_visitor);
CREATE OR REPLACE VIEW s_challenge_play AS SELECT * FROM challenge_play WHERE visitor_id IS NULL OR visitor_id NOT IN (SELECT visitor_id FROM admin_visitor);
