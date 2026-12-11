-- V22: 여행 짝 (concept 11-131). 같이 여행 가는 사람을 링크(/p/코드)로 짝 지어요
-- pal_invite = 아직 안 받은 초대 (한 사람에 하나), pal = 짝 (둘이면 두 줄: 내 줄의 nick은 짝의 이름)
CREATE TABLE pal_invite (
    code VARCHAR(12) PRIMARY KEY,
    owner VARCHAR(80) NOT NULL UNIQUE,
    nick VARCHAR(12),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE pal (
    owner VARCHAR(80) PRIMARY KEY,
    pal VARCHAR(80) NOT NULL,
    nick VARCHAR(12),
    since DATE NOT NULL
);
CREATE INDEX pal_pal ON pal (pal);
