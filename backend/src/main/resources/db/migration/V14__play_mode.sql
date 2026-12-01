-- V14: 대화 방식 (concept 11-72) hear 알아듣기 · reply 대답하기 · both 둘 다. 비어 있으면 두 갈래가 생기기 전 기록(둘 다)
ALTER TABLE play ADD COLUMN mode VARCHAR(8);
COMMENT ON COLUMN play.mode IS '대화 방식: hear · reply · both (비어 있으면 예전 기록)';
-- 통계용 보기에도 새 열을 보여 줘요 (관리자 기기 뺌은 그대로)
CREATE OR REPLACE VIEW s_play AS SELECT * FROM play WHERE visitor_id NOT IN (SELECT visitor_id FROM admin_visitor);
