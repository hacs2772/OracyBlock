-- 비밀번호 찾기 메일 (concept 11-79): 메일 속 링크 한 번만, 30분 동안
-- 링크 글자 그대로는 남기지 않고 SHA-256 값만 둬요 (DB가 새도 링크를 못 만들게)
CREATE TABLE pw_reset (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ
);
CREATE INDEX pw_reset_user ON pw_reset (user_id);
