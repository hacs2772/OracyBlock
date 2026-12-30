package com.oracyblock.play;

import com.oracyblock.common.ApiException;
import com.oracyblock.common.Who;
import com.oracyblock.pref.PrefController;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** 대화 시작·끝 기록, 여행 판에 쓰는 내 기록 */
@RestController
@RequestMapping("/api/v1")
public class PlayController {

    private final PlayMapper plays;
    private final PrefController.PrefMapper prefs;

    public PlayController(PlayMapper plays, PrefController.PrefMapper prefs) {
        this.plays = plays;
        this.prefs = prefs;
    }

    public record StartRequest(String talkId, Integer level, String mode) {
    }

    public record WordIn(String key, String ko, String mean, String say, boolean missed) {
    }

    public record FixIn(int turnIdx, String kind, String prev) {
    }

    /** 차례별 기록: i = 차례 번호, w = 튕긴 횟수, s = 두 번 튕겨 넘어감, h = 힌트, n = 어색한 대답, v = 들은 말투(0 기본, 1~ 다른 말투, -1 둘이 한 휴대폰으로) */
    public record TurnIn(int i, int w, int s, int h, int n, Integer v) {
    }

    public record FinishRequest(boolean crooked, int bounces, int hints, int speakN, int writeN, int chooseN,
                                int okN, int nearN, int rescueN, String bricks, List<WordIn> words, List<FixIn> fixes,
                                List<TurnIn> turns, Integer noise, Integer ear, Integer earPeek) {
        /** 주변 소리 세기 0~2 (concept 11-90). 보내지 않았으면 비워 둬요 */
        public Integer noiseLevel() {
            return noise == null ? null : Math.max(0, Math.min(2, noise));
        }

        /** 귀로만 판 (concept 11-142): 귀로 알아들은 차례 수. 귀로만을 켜지 않았으면 비워 둬요 */
        public Integer earTurns() {
            return ear == null ? null : Math.max(0, Math.min(60, ear));
        }

        public Integer earPeeks() {
            return ear == null ? null : Math.max(0, Math.min(60, earPeek == null ? 0 : earPeek));
        }
    }

    @PostMapping("/plays")
    public Map<String, Object> start(@AuthenticationPrincipal Long userId, @RequestBody StartRequest body, HttpServletRequest req) {
        if (body.talkId() == null || !body.talkId().matches("[a-z0-9-]{1,40}")) throw new ApiException(HttpStatus.BAD_REQUEST, "대화를 찾지 못했어요.");
        int level = body.level() == null ? 1 : Math.max(1, Math.min(5, body.level()));
        Who who = Who.of(userId, req);
        String mode = body.mode() != null && java.util.Set.of("hear", "reply", "both").contains(body.mode()) ? body.mode() : null; // 대화 방식 (concept 11-72)
        PlayMapper.NewPlay p = new PlayMapper.NewPlay(who.owner(), userId, who.visitorId(), body.talkId(), level);
        p.mode = mode;
        plays.insert(p);
        return Map.of("id", p.id);
    }

    public record TurnAt(int i) {}

    /** 대화 중 지금 몇 번째 차례인지 (끝내지 못한 대화가 어디서 멈췄는지 보려고, concept 11-25) */
    @PostMapping("/plays/{id}/at")
    public Map<String, Object> at(@AuthenticationPrincipal Long userId, @PathVariable long id, @RequestBody TurnAt body, HttpServletRequest req) {
        Who who = Who.of(userId, req);
        if (body != null) plays.reach(id, who.owner(), Math.max(0, Math.min(60, body.i())));
        return Map.of("ok", true);
    }

    @PostMapping("/plays/{id}/finish")
    @Transactional
    public Map<String, Object> finish(@AuthenticationPrincipal Long userId, @PathVariable long id,
                                      @RequestBody FinishRequest body, HttpServletRequest req) {
        Who who = Who.of(userId, req);
        Map<String, Object> row = plays.ownerOf(id);
        if (row == null || !who.owner().equals(row.get("owner"))) throw new ApiException(HttpStatus.NOT_FOUND, "대화 기록을 찾지 못했어요.");
        if (Boolean.TRUE.equals(row.get("finished"))) return Map.of("ok", true);
        if (body.bricks() != null && body.bricks().length() > 6000) throw new ApiException(HttpStatus.BAD_REQUEST, "기록이 너무 길어요.");
        LocalDate today = Who.today();
        String owner = who.owner();
        // 같은 대화를 두 번 보내도(기기에 둔 것 다시 보내기와 겹칠 때) 단어·고칠 곳이 두 번 들어가지 않게, 실제로 끝낸 쪽만 이어서 적어요
        if (plays.finish(id, today, PrefController.DAY_CAP.get(PrefController.speedOf(prefs, owner)), body.noiseLevel(), body.earTurns(), body.earPeeks(), body) == 0) return Map.of("ok", true);
        if (body.fixes() != null) {
            body.fixes().stream().limit(40)
                    .filter(f -> "hole".equals(f.kind()) || "tilt".equals(f.kind()) || "skip".equals(f.kind()))
                    .forEach(f -> plays.insertFix(owner, id, Math.max(0, Math.min(60, f.turnIdx())), f.kind(), cut(f.prev(), 200)));
        }
        if (body.turns() != null) {
            String talkId = String.valueOf(row.get("talkId"));
            body.turns().stream().limit(60).filter(t -> t.i() >= 0 && t.i() <= 60)
                    .forEach(t -> plays.insertTurn(id, talkId, t.i(), Math.max(0, Math.min(9, t.w())), t.s() > 0, t.h() > 0, t.n() > 0,
                            t.v() == null ? null : Math.max(-1, Math.min(9, t.v()))));
        }
        if (body.words() != null) {
            for (WordIn w : body.words().stream().limit(60).toList()) {
                if (w.key() == null || w.key().isBlank()) continue;
                WordIn clean = new WordIn(cut(w.key(), 80), cut(w.ko(), 80), cut(w.mean(), 120), cut(w.say(), 80), w.missed());
                // 놓친 단어는 내일, 알아들은 단어는 3일 뒤 복습
                plays.upsertWord(owner, clean, w.missed() ? 0 : 1, today.plusDays(w.missed() ? 1 : 3), w.missed() ? 1 : 0);
            }
        }
        return Map.of("ok", true);
    }

    /** 한 달, 한 해 돌아보기 (concept 11-156): 세는 건 화면 쪽 규칙(web/src/lib/recap.js)이 해요 */
    @GetMapping("/recap")
    public java.util.List<Map<String, Object>> recap(@AuthenticationPrincipal Long userId, HttpServletRequest req) {
        return plays.recap(Who.of(userId, req).owner());
    }

    /** 그때와 지금 (concept 11-157): 30일 넘게 지났고 세 번 넘게 튕긴 판들. 누구를 권할지는 화면 쪽 규칙(web/src/lib/then.js)이 골라요 */
    @GetMapping("/then")
    public java.util.List<Map<String, Object>> then(@AuthenticationPrincipal Long userId, HttpServletRequest req) {
        return plays.then(Who.of(userId, req).owner(), Who.today().minusDays(30));
    }

    @GetMapping("/progress")
    public Map<String, Object> progress(@AuthenticationPrincipal Long userId, HttpServletRequest req) {
        String owner = Who.of(userId, req).owner();
        LocalDate today = Who.today();
        Map<String, Object> counts = plays.wordCounts(owner, today);
        String speed = PrefController.speedOf(prefs, owner);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("speed", speed);
        m.put("dayCap", PrefController.DAY_CAP.get(speed));
        m.put("finishedToday", plays.finishedOn(owner, today));
        m.put("answersToday", plays.answersOn(owner, today));
        m.put("plays", plays.finished(owner));
        m.put("finishedTotal", plays.finishedTotal(owner));
        m.put("fixesOpen", plays.openFixes(owner));
        m.put("wordsDue", counts.get("due"));
        m.put("wordsTotal", counts.get("total"));
        return m;
    }

    static String cut(String s, int max) {
        if (s == null) return "";
        return s.length() > max ? s.substring(0, max) : s;
    }
}
