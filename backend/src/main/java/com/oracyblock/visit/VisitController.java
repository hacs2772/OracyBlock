package com.oracyblock.visit;

import com.oracyblock.common.Who;
import com.oracyblock.keep.KeepCookie;
import com.oracyblock.keep.KeepMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.ibatis.annotations.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

/** 사이트를 열 때마다 "오늘 왔어요" 한 줄 (관리자 통계의 방문자 수) */
@RestController
@RequestMapping("/api/v1")
public class VisitController {

    @Mapper
    public interface VisitMapper {
        @Insert("""
            INSERT INTO visit_day (visitor_id, day, user_id) VALUES (#{visitorId}, #{day}, #{userId})
            ON CONFLICT (visitor_id, day) DO UPDATE SET hits = visit_day.hits + 1,
              user_id = COALESCE(EXCLUDED.user_id, visit_day.user_id)
            """)
        void upsert(@Param("visitorId") String visitorId, @Param("day") LocalDate day, @Param("userId") Long userId);

        @Insert("INSERT INTO visit_step (visitor_id, step) VALUES (#{visitorId}, #{step}) ON CONFLICT DO NOTHING")
        void step(@Param("visitorId") String visitorId, @Param("step") String step);

        @Insert("INSERT INTO visit_source (visitor_id, src, ref) VALUES (#{visitorId}, #{src}, #{ref}) ON CONFLICT DO NOTHING")
        void source(@Param("visitorId") String visitorId, @Param("src") String src, @Param("ref") String ref);

        @Update("UPDATE users SET last_seen_at = now() WHERE id = #{id}")
        void touch(@Param("id") long id);
    }

    private final VisitMapper visits;
    private final KeepMapper keep;
    private final KeepCookie cookie;

    public VisitController(VisitMapper visits, KeepMapper keep, KeepCookie cookie) {
        this.visits = visits;
        this.keep = keep;
        this.cookie = cookie;
    }

    /**
     * 열 때마다 한 번. 방문자 번호를 쿠키에도 남기고 (concept 11-147), 지킨 것의 판 번호를 알려 줘요
     * rev = 서버 사본의 판 (휴대폰이 아는 판과 다르면 받아 가요) · other = 쿠키에는 전에 쓰던 다른 번호가 있음 · member = 이 번호의 기록이 계정으로 갔음
     */
    @PostMapping("/visit")
    public Map<String, Object> visit(@AuthenticationPrincipal Long userId, HttpServletRequest req, HttpServletResponse res) {
        Who who = Who.of(userId, req);
        boolean known = !Who.UNKNOWN.equals(who.visitorId());
        if (known) visits.upsert(who.visitorId(), Who.today(), userId);
        if (userId != null) visits.touch(userId);
        String old = cookie.read(req);
        boolean other = known && old != null && !old.equals(who.visitorId());
        if (known && !other) cookie.write(req, res, who.visitorId());
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("ok", true);
        Long rev = known || userId != null ? keep.rev(who.owner()) : null;
        m.put("rev", rev == null ? 0 : rev);
        m.put("other", other);
        m.put("member", userId == null && known && !keep.hasPlays(who.owner()) && keep.wasMember(who.visitorId()));
        return m;
    }

    public record SourceIn(String src, String ref) {}

    /** 처음 온 기기가 어디서 왔는지 (링크의 ?from=이름 · 눌러 온 사이트 주소). 기기마다 처음 한 번만 남아요 */
    @PostMapping("/visit/source")
    public Map<String, Object> source(@AuthenticationPrincipal Long userId, @RequestBody SourceIn body, HttpServletRequest req) {
        Who who = Who.of(userId, req);
        if (body == null || "unknown-visitor".equals(who.visitorId())) return Map.of("ok", true);
        String src = body.src() == null ? "" : body.src().toLowerCase().replaceAll("[^a-z0-9_-]", "");
        String ref = body.ref() == null ? "" : body.ref().toLowerCase().replaceAll("[^a-z0-9.-]", "");
        src = src.isEmpty() ? null : src.substring(0, Math.min(30, src.length()));
        ref = ref.isEmpty() || ref.endsWith("oracyblock.com") ? null : ref.substring(0, Math.min(80, ref.length()));
        visits.source(who.visitorId(), src, ref);
        return Map.of("ok", true);
    }

    static final Set<String> STEPS = Set.of("about", "try", "cta", "guide", "sound");
    public record StepIn(String step) {}

    /** 처음 온 사람이 지나간 단계 (concept 11-25). 정해진 이름만, 기기마다 한 번 */
    @PostMapping("/visit/step")
    public Map<String, Object> step(@AuthenticationPrincipal Long userId, @RequestBody StepIn body, HttpServletRequest req) {
        Who who = Who.of(userId, req);
        if (body != null && body.step() != null && STEPS.contains(body.step()) && !"unknown-visitor".equals(who.visitorId())) visits.step(who.visitorId(), body.step());
        return Map.of("ok", true);
    }
}
