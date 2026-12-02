-- V15: 비밀번호를 바꾼 때. 그 전에 받은 로그인 열쇠는 늘려 주지 않아요 (다른 기기·잃어버린 기기, concept 11-77)
ALTER TABLE users ADD COLUMN pw_changed_at TIMESTAMPTZ;
COMMENT ON COLUMN users.pw_changed_at IS '비밀번호를 마지막으로 바꾼 때 (이전 로그인 열쇠는 늘려 주지 않음)';
