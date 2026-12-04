package com.oracyblock.numbers;

import com.oracyblock.common.Who;
import com.oracyblock.play.PlayController;
import com.oracyblock.play.PlayMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.apache.ibatis.annotations.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/** 숫자 귀 (concept 11-93): 한 판 기록은 통계로, 놓친 숫자 단어는 오늘 복습으로 */
@RestController
@RequestMapping("/api/v1/numbers")
public class NumbersController {

    static final Set<String> KINDS = Set.of("mix", "price", "time", "no", "date");
    /** 숫자 단어 키 = num:히라가나 */
    static final Pattern KEY = Pattern.compile("^num:[ぁ-ん]{1,12}$");

    @Mapper
    public interface NumMapper {
        @Insert("INSERT INTO num_round (owner, visitor_id, kind, total, ok, day) VALUES (#{owner}, #{visitorId}, #{kind}, #{total}, #{ok}, #{day})")
        void add(@Param("owner") String owner, @Param("visitorId") String visitorId, @Param("kind") String kind,
                 @Param("total") int total, @Param("ok") int ok, @Param("day") LocalDate day);

        @Update("UPDATE num_round SET owner = #{to} WHERE owner = #{from}")
        void claimOwner(@Param("from") String from, @Param("to") String to);

        @Delete("DELETE FROM num_round WHERE owner = #{owner}")
        void deleteOwner(@Param("owner") String owner);

        /** 관리자: 최근 30일 종류별 판 · 사람 · 평균 맞힌 수 (관리자 기기 뺌) */
        @Select("""
            SELECT kind, COUNT(*) AS rounds, COUNT(DISTINCT owner) AS people, ROUND(AVG(ok)::numeric, 1) AS "avgOk"
            FROM s_num_round WHERE day >= #{from} GROUP BY kind ORDER BY COUNT(*) DESC
            """)
        List<Map<String, Object>> byKind(@Param("from") LocalDate from);
    }

    public record NumWord(String key, String ko, String mean, String say) {
    }

    public record RoundIn(String kind, Integer total, Integer ok, List<NumWord> words) {
    }

    private final NumMapper nums;
    private final PlayMapper plays;

    public NumbersController(NumMapper nums, PlayMapper plays) {
        this.nums = nums;
        this.plays = plays;
    }

    @PostMapping
    @Transactional
    public Map<String, Object> save(@AuthenticationPrincipal Long userId, @RequestBody RoundIn body, HttpServletRequest req) {
        Who who = Who.of(userId, req);
        String kind = body.kind() != null && KINDS.contains(body.kind()) ? body.kind() : "mix";
        int total = Math.max(1, Math.min(20, body.total() == null ? 10 : body.total()));
        int ok = Math.max(0, Math.min(total, body.ok() == null ? 0 : body.ok()));
        LocalDate today = Who.today();
        nums.add(who.owner(), who.visitorId(), kind, total, ok, today);
        if (body.words() != null) {
            for (NumWord w : body.words().stream().limit(30).toList()) {
                if (w == null || w.key() == null || !KEY.matcher(w.key()).matches()) continue;
                plays.upsertWord(who.owner(), new PlayController.WordIn(w.key(), cut(w.ko(), 40), cut(w.mean(), 40), cut(w.say(), 40), true), 0, today, 1);
            }
        }
        return Map.of("ok", true);
    }

    private static String cut(String s, int n) {
        return s == null ? null : s.length() > n ? s.substring(0, n) : s;
    }
}
