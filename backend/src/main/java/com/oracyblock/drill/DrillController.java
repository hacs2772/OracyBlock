package com.oracyblock.drill;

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
import java.util.Set;
import java.util.regex.Pattern;

/** 짧은 연습 한 판 (내 소개 질문 귀 · 맞장구 · 길 귀 · 반말 귀 · 헤어질 때 · 섞어서 · 점원 말 귀 · 메뉴 귀 · 이어 묻기, concept 11-96~98 · 102~107): 기록은 통계로, 놓친 단어는 오늘 복습으로 */
@RestController
@RequestMapping("/api/v1/drill")
public class DrillController {

    static final Set<String> GAMES = Set.of("intro", "aiz", "road", "cas", "bye", "mix", "shf", "vce", "abk", "cnt", "amt", "who", "wch", "gve", "may", "pos", "tst", "mim", "yet", "wea", "srt", "thn", "bck", "clk", "menu", "fol", "ann", "prs", "plc", "sty", "loan", "where", "one", "fast", "gap", "name", "myn", "tak", "snd", "pic", "ovh", "lng", "hnt", "end", "whn", "hrd", "two");
    /** 단어 키 = 연습이름:가나 (섞어서 한 판은 숫자 귀 num · 되묻기 rep 단어도 와요). 한 말 두 뜻은 끝에 몇 번째 뜻인지 숫자 하나 */
    static final Pattern KEY = Pattern.compile("^(intro|aiz|road|cas|bye|num|rep|clk|menu|fol|ann|prs|plc|sty|loan|where|one|fast|gap|name|myn|tak|snd|pic|ovh|lng|hnt|end|whn|hrd|vce|abk|cnt|amt|who|wch|gve|may|pos|tst|mim|yet|wea|srt):[ぁ-んァ-ヶー]{1,16}$|^two:[ぁ-んー]{1,14}[1-9]$");

    @Mapper
    public interface DrillMapper {
        @Insert("INSERT INTO drill_round (owner, visitor_id, game, total, ok, day) VALUES (#{owner}, #{visitorId}, #{game}, #{total}, #{ok}, #{day})")
        void add(@Param("owner") String owner, @Param("visitorId") String visitorId, @Param("game") String game,
                 @Param("total") int total, @Param("ok") int ok, @Param("day") LocalDate day);

        @Update("UPDATE drill_round SET owner = #{to} WHERE owner = #{from}")
        void claimOwner(@Param("from") String from, @Param("to") String to);

        @Delete("DELETE FROM drill_round WHERE owner = #{owner}")
        void deleteOwner(@Param("owner") String owner);

        /** 관리자: 최근 30일 연습별 판 · 사람 · 평균 맞힌 수 (관리자 기기 뺌) */
        @Select("""
            SELECT game, COUNT(*) AS rounds, COUNT(DISTINCT owner) AS people, ROUND(AVG(ok)::numeric, 1) AS "avgOk"
            FROM s_drill_round WHERE day >= #{from} GROUP BY game ORDER BY COUNT(*) DESC
            """)
        List<Map<String, Object>> byGame(@Param("from") LocalDate from);
    }

    public record DrillWord(String key, String ko, String mean, String say) {
    }

    public record RoundIn(String game, Integer total, Integer ok, List<DrillWord> words) {
    }

    private final DrillMapper drills;
    private final PlayMapper plays;

    public DrillController(DrillMapper drills, PlayMapper plays) {
        this.drills = drills;
        this.plays = plays;
    }

    @PostMapping
    @Transactional
    public Map<String, Object> save(@AuthenticationPrincipal Long userId, @RequestBody RoundIn body, HttpServletRequest req) {
        if (body.game() == null || !GAMES.contains(body.game())) throw new ApiException(HttpStatus.BAD_REQUEST, "연습 이름이 이상해요.");
        Who who = Who.of(userId, req);
        int total = Math.max(1, Math.min(20, body.total() == null ? 10 : body.total()));
        int ok = Math.max(0, Math.min(total, body.ok() == null ? 0 : body.ok()));
        LocalDate today = Who.today();
        drills.add(who.owner(), who.visitorId(), body.game(), total, ok, today);
        if (body.words() != null) {
            for (DrillWord w : body.words().stream().limit(30).toList()) {
                // 그때와 지금 (concept 11-157) · 귀 풀기 (11-158)는 대화에 나온 단어라 대화처럼 이름 없는 키 그대로예요
                if ((body.game().equals("thn") || body.game().equals("bck")) && w != null && w.key() != null && !w.key().isBlank() && !w.key().contains(":") && w.key().length() <= 80) {
                    plays.upsertWord(who.owner(), new PlayController.WordIn(w.key(), cut(w.ko(), 80), cut(w.mean(), 120), cut(w.say(), 80), true), 0, today, 1);
                    continue;
                }
                if (w == null || w.key() == null || !KEY.matcher(w.key()).matches() || !(body.game().equals("shf") || (body.game().equals("mix") ? !w.key().startsWith("bye:") : w.key().startsWith(body.game() + ":")))) continue;
                plays.upsertWord(who.owner(), new PlayController.WordIn(w.key(), cut(w.ko(), 40), cut(w.mean(), 40), cut(w.say(), 40), true), 0, today, 1);
            }
        }
        return Map.of("ok", true);
    }

    /** 방금 들은 말 찾기 (concept 11-146): 찾은 말의 핵심 단어 하나를 오늘 복습에 */
    @PostMapping("/word")
    public Map<String, Object> word(@AuthenticationPrincipal Long userId, @RequestBody DrillWord w, HttpServletRequest req) {
        if (w.key() == null || !w.key().startsWith("hrd:") || !KEY.matcher(w.key()).matches() || w.ko() == null || w.ko().isBlank() || w.mean() == null || w.mean().isBlank())
            throw new ApiException(HttpStatus.BAD_REQUEST, "복습에 넣을 수 없는 말이에요.");
        plays.upsertWord(Who.of(userId, req).owner(), new PlayController.WordIn(w.key(), cut(w.ko(), 40), cut(w.mean(), 40), cut(w.say(), 40), true), 0, Who.today(), 1);
        return Map.of("ok", true);
    }

    private static String cut(String s, int n) {
        return s == null ? null : s.length() > n ? s.substring(0, n) : s;
    }
}
