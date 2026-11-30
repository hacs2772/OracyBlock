-- V13: 바로 쓰기 "남긴 문장" (concept 11-71). 대화 끝 "써먹을 말"에서 ★ 남기기를 누른 내 대답
-- pkey = 대화id:차례:대답 번호 (web/src/content/build.js의 talkPhrases와 같게)
CREATE TABLE phrase_star (
    owner      VARCHAR(80) NOT NULL,
    pkey       VARCHAR(80) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (owner, pkey)
);
COMMENT ON TABLE phrase_star IS '바로 쓰기에 남긴 문장. owner = u:아이디 / v:방문자번호 (가입하면 UserService.claim이 옮겨요)';
