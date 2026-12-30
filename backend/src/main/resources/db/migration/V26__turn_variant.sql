-- V26: 그때와 지금 (concept 11-157). 차례마다 어떤 말투로 들었는지: 0 기본 · 1~ 다른 말투 · -1 둘이 한 휴대폰으로 (내 기록으로 안 쳐요). 예전 기록은 비어 있어요
ALTER TABLE turn_stat ADD COLUMN variant SMALLINT;
