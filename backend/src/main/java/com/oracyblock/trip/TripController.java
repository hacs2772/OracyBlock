package com.oracyblock.trip;

import com.oracyblock.common.ApiException;
import com.oracyblock.common.Who;
import com.oracyblock.play.PlayController;
import com.oracyblock.play.PlayMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.apache.ibatis.annotations.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/** 여행 다녀와서 "써 본 말" 고르기 (concept 11-91): 고른 말은 통계로, 못 알아들은 말의 단어는 복습으로 */
@RestController
@RequestMapping("/api/v1/trip-memo")
public class TripController {

    /** 써 본 말 = 내 대답 (대화:차례:번호), 못 알아들은 말 = 상대 말 (대화:차례) */
    static final Pattern USED = Pattern.compile("^[a-z0-9]{1,40}:\\d{1,2}:\\d$");
    static final Pattern MISSED = Pattern.compile("^[a-z0-9]{1,40}:\\d{1,2}$");
    static final Pattern AREA = Pattern.compile("^[a-z]{0,16}$");

    @Mapper
    public interface TripMapper {
        @Insert("""
            INSERT INTO trip_phrase (owner, visitor_id, trip_date, area, kind, pkey)
            VALUES (#{owner}, #{visitorId}, #{day}, #{area}, #{kind}, #{key}) ON CONFLICT DO NOTHING
            """)
        void add(@Param("owner") String owner, @Param("visitorId") String visitorId, @Param("day") LocalDate day,
                 @Param("area") String area, @Param("kind") String kind, @Param("key") String key);

        @Update("UPDATE trip_phrase SET owner = #{to} WHERE owner = #{from} AND NOT EXISTS (SELECT 1 FROM trip_phrase t WHERE t.owner = #{to} AND t.trip_date = trip_phrase.trip_date AND t.kind = trip_phrase.kind AND t.pkey = trip_phrase.pkey)")
        void claimOwner(@Param("from") String from, @Param("to") String to);

        @Delete("DELETE FROM trip_phrase WHERE owner = #{owner}")
        void deleteOwner(@Param("owner") String owner);

        /** 관리자: 많이 고른 말 (관리자 기기 뺌) */
        @Select("""
            SELECT kind, pkey AS key, COUNT(*) AS n, COUNT(DISTINCT owner) AS people
            FROM s_trip_phrase GROUP BY kind, pkey ORDER BY COUNT(*) DESC, pkey LIMIT 40
            """)
        List<Map<String, Object>> top();

        @Select("SELECT COUNT(DISTINCT (owner, trip_date)) AS trips, COUNT(*) FILTER (WHERE kind = 'used') AS used, COUNT(*) FILTER (WHERE kind = 'missed') AS missed FROM s_trip_phrase")
        Map<String, Object> totals();
    }

    public record WordIn(String key, String ko, String mean, String say) {
    }

    public record MemoRequest(String date, String area, List<String> used, List<String> missed, List<WordIn> words) {
    }

    private final TripMapper trips;
    private final PlayMapper plays;

    public TripController(TripMapper trips, PlayMapper plays) {
        this.trips = trips;
        this.plays = plays;
    }

    @PostMapping
    @Transactional
    public Map<String, Object> save(@AuthenticationPrincipal Long userId, @RequestBody MemoRequest body, HttpServletRequest req) {
        LocalDate day;
        try {
            day = LocalDate.parse(String.valueOf(body.date()));
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "여행 날짜가 맞지 않아요.");
        }
        LocalDate today = Who.today();
        if (day.isAfter(today) || day.isBefore(today.minusDays(60))) throw new ApiException(HttpStatus.BAD_REQUEST, "여행 날짜가 맞지 않아요.");
        String area = body.area() != null && AREA.matcher(body.area()).matches() ? body.area() : "";
        Who who = Who.of(userId, req);
        String owner = who.owner();
        if (body.used() != null) body.used().stream().limit(30).filter(k -> k != null && USED.matcher(k).matches())
                .forEach(k -> trips.add(owner, who.visitorId(), day, area, "used", k));
        if (body.missed() != null) body.missed().stream().limit(30).filter(k -> k != null && MISSED.matcher(k).matches())
                .forEach(k -> trips.add(owner, who.visitorId(), day, area, "missed", k));
        // 못 알아들은 말의 단어는 내일이 아니라 오늘 바로 복습에 (놓친 단어처럼)
        if (body.words() != null) {
            for (WordIn w : body.words().stream().limit(40).toList()) {
                if (w == null || w.key() == null || w.key().isBlank()) continue;
                PlayController.WordIn clean = new PlayController.WordIn(cut(w.key(), 80), cut(w.ko(), 80), cut(w.mean(), 120), cut(w.say(), 80), true);
                plays.upsertWord(owner, clean, 0, today, 1);
            }
        }
        return Map.of("ok", true);
    }

    private static String cut(String s, int n) {
        return s == null ? null : s.length() > n ? s.substring(0, n) : s;
    }
}
