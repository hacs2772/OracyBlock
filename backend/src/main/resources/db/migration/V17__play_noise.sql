-- V17: 주변 소리 (concept 11-90) 0 끄기 · 1 조금 · 2 많이. 비어 있으면 생기기 전 기록(끄기)
ALTER TABLE play ADD COLUMN noise SMALLINT;
COMMENT ON COLUMN play.noise IS '대화 중 주변 소리 세기: 0 끄기 · 1 조금 · 2 많이 (중간에 끄면 0)';
-- 통계용 보기에도 새 열을 보여 줘요 (관리자 기기 뺌은 그대로)
CREATE OR REPLACE VIEW s_play AS SELECT * FROM play WHERE visitor_id NOT IN (SELECT visitor_id FROM admin_visitor);
