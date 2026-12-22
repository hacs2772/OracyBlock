-- V23: 귀로만 판 (concept 11-142). ear = 글자를 열지 않고 알아들은 상대 차례 수, ear_peek = 글자를 연 차례 수. 비어 있으면 귀로만을 켜지 않은 판
ALTER TABLE play ADD COLUMN ear SMALLINT;
ALTER TABLE play ADD COLUMN ear_peek SMALLINT;
COMMENT ON COLUMN play.ear IS '귀로만 판에서 글자를 열지 않고 알아들은 상대 차례 수 (귀로만을 켜지 않았으면 비움)';
COMMENT ON COLUMN play.ear_peek IS '귀로만 판에서 글자 보기를 누른 상대 차례 수';
-- 통계용 보기에도 새 열을 보여 줘요 (관리자 기기 뺌은 그대로)
CREATE OR REPLACE VIEW s_play AS SELECT * FROM play WHERE visitor_id NOT IN (SELECT visitor_id FROM admin_visitor);
