-- 저녁 알림으로 한마디 듣기 (concept 11-155): 만난 사람이 한 말 하나를 알림에 실어 보내요
-- 이미 알림을 받는 사람 가운데 "그날 안 쌓음"이나 "다시 만날 사람"을 켜 둔 사람은 한마디로 바꿔 받아요 (내 정보에서 끌 수 있어요)
UPDATE push_sub SET kinds = kinds || ',line' WHERE (kinds LIKE '%day%' OR kinds LIKE '%meet%') AND kinds NOT LIKE '%line%';
ALTER TABLE push_sub ALTER COLUMN kinds SET DEFAULT 'day,crack,meet,line';
COMMENT ON TABLE push_sub IS '휴대폰 알림 받는 기기. kinds = line(만난 사람의 한마디) · day(그날 안 쌓음) · crack(탑에 금/떨어짐) · meet(다시 만날 사람)';
