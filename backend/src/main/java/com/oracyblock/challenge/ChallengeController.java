package com.oracyblock.challenge;

import com.oracyblock.common.ApiException;
import com.oracyblock.common.Who;
import jakarta.servlet.http.HttpServletRequest;
import org.apache.ibatis.annotations.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.*;
import java.util.regex.Pattern;

/**
 * 친구에게 도전장 (concept 11-95): 대화를 끝낸 사람이 같은 대화를 링크(/c/코드)로 보내요.
 * 받은 친구는 가입 없이 같은 대화를 하고, 끝나면 두 사람의 작품 · 튕긴 수 · 둘 다 맞힌 단어를 나란히 봐요
 */
@RestController
@RequestMapping("/api/v1/challenge")
public class ChallengeController {

    static final Pattern TALK = Pattern.compile("^[a-z0-9-]{1,40}$");
    static final Pattern CODE = Pattern.compile("^[a-z2-9]{8}$");
    static final Set<String> CELLS = Set.of("ok", "tilt", "miss", "empty", "auto", "todo");
    static final String CHARS = "abcdefghjkmnpqrstuvwxyz23456789"; // 헷갈리는 글자(l·1·o·0·i) 뺌
    static final int DAY_MAX = 30; // 한 사람이 하루에 만들 수 있는 도전장
    private static final SecureRandom RANDOM = new SecureRandom();

    @Mapper
    public interface ChallengeMapper {
        @Insert("""
            INSERT INTO challenge (code, owner, visitor_id, talk_id, nick, bounces, cells, words, day)
            VALUES (#{code}, #{owner}, #{visitorId}, #{talkId}, #{nick}, #{bounces}, #{cells}, #{words}, #{day})
            """)
        void add(@Param("code") String code, @Param("owner") String owner, @Param("visitorId") String visitorId, @Param("talkId") String talkId,
                 @Param("nick") String nick, @Param("bounces") int bounces, @Param("cells") String cells, @Param("words") String words,
                 @Param("day") LocalDate day);

        @Select("SELECT code, owner, talk_id AS \"talkId\", nick, bounces, cells, words FROM challenge WHERE code = #{code}")
        Map<String, Object> find(@Param("code") String code);

        @Select("SELECT COUNT(*) FROM challenge WHERE owner = #{owner} AND day = #{day}")
        int countDay(@Param("owner") String owner, @Param("day") LocalDate day);

        @Select("SELECT COUNT(*) FROM play WHERE owner = #{owner} AND finished_at IS NOT NULL")
        int finishedPlays(@Param("owner") String owner);

        @Insert("""
            INSERT INTO challenge_play (code, owner, visitor_id, bounces, first_visit, day)
            VALUES (#{code}, #{owner}, #{visitorId}, #{bounces}, #{first}, #{day})
            ON CONFLICT (code, owner) DO UPDATE SET bounces = EXCLUDED.bounces
            """)
        void play(@Param("code") String code, @Param("owner") String owner, @Param("visitorId") String visitorId,
                  @Param("bounces") int bounces, @Param("first") boolean first, @Param("day") LocalDate day);

        @Update("UPDATE challenge SET owner = #{to} WHERE owner = #{from}")
        void claimOwner(@Param("from") String from, @Param("to") String to);

        @Update("""
            UPDATE challenge_play c SET owner = #{to} WHERE owner = #{from}
            AND NOT EXISTS (SELECT 1 FROM challenge_play d WHERE d.code = c.code AND d.owner = #{to})
            """)
        void claimPlays(@Param("from") String from, @Param("to") String to);

        @Delete("DELETE FROM challenge_play WHERE owner = #{owner}")
        void deletePlays(@Param("owner") String owner);

        @Delete("DELETE FROM challenge WHERE owner = #{owner}")
        void deleteOwner(@Param("owner") String owner);

        /** 관리자: 최근 30일 보낸 도전장 · 보낸 사람 · 친구가 끝낸 수 · 도전장으로 처음 온 사람 (관리자 기기 뺌) */
        @Select("""
            SELECT (SELECT COUNT(*) FROM s_challenge WHERE day >= #{from}) AS sent,
                   (SELECT COUNT(DISTINCT owner) FROM s_challenge WHERE day >= #{from}) AS senders,
                   (SELECT COUNT(*) FROM s_challenge_play WHERE day >= #{from}) AS played,
                   (SELECT COUNT(*) FROM s_challenge_play WHERE day >= #{from} AND first_visit) AS "newPeople"
            """)
        Map<String, Object> stats(@Param("from") LocalDate from);
    }

    public record WordIn(String key, String ko) {
    }

    public record SendIn(String talkId, String nick, Integer bounces, List<String> cells, List<WordIn> words) {
    }

    public record PlayIn(Integer bounces) {
    }

    private final ChallengeMapper ch;

    public ChallengeController(ChallengeMapper ch) {
        this.ch = ch;
    }

    @PostMapping
    @Transactional
    public Map<String, Object> send(@AuthenticationPrincipal Long userId, @RequestBody SendIn body, HttpServletRequest req) {
        Who who = Who.of(userId, req);
        if (body.talkId() == null || !TALK.matcher(body.talkId()).matches()) throw new ApiException(HttpStatus.BAD_REQUEST, "대화를 찾지 못했어요.");
        if (body.cells() == null || body.cells().isEmpty() || body.cells().size() > 60 || !CELLS.containsAll(body.cells()))
            throw new ApiException(HttpStatus.BAD_REQUEST, "작품 모양이 이상해요.");
        LocalDate today = Who.today();
        if (ch.countDay(who.owner(), today) >= DAY_MAX) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "오늘은 도전장을 많이 보냈어요. 내일 또 보내요.");
        int bounces = Math.max(0, Math.min(99, body.bounces() == null ? 0 : body.bounces()));
        StringBuilder words = new StringBuilder();
        if (body.words() != null) {
            for (WordIn w : body.words().stream().limit(12).toList()) {
                String k = clean(w == null ? null : w.key(), 20);
                String ko = clean(w == null ? null : w.ko(), 20);
                if (k.isEmpty() || ko.isEmpty()) continue;
                if (!words.isEmpty()) words.append('\n');
                words.append(k).append('\t').append(ko);
            }
        }
        String nick = clean(body.nick(), 8);
        String code = newCode();
        ch.add(code, who.owner(), who.visitorId(), body.talkId(), nick.isEmpty() ? null : nick, bounces, String.join(",", body.cells()), words.toString(), today);
        return Map.of("code", code);
    }

    @GetMapping("/{code}")
    public Map<String, Object> get(@AuthenticationPrincipal Long userId, @PathVariable String code, HttpServletRequest req) {
        return view(find(code), Who.of(userId, req));
    }

    /** 받은 친구가 같은 대화를 끝냈어요 (보낸 사람 자신이 해 본 건 세지 않아요) */
    @PostMapping("/{code}/play")
    @Transactional
    public Map<String, Object> play(@AuthenticationPrincipal Long userId, @PathVariable String code, @RequestBody PlayIn body, HttpServletRequest req) {
        Map<String, Object> c = find(code);
        Who who = Who.of(userId, req);
        if (!who.owner().equals(c.get("owner")) && !Who.UNKNOWN.equals(who.visitorId())) {
            int bounces = Math.max(0, Math.min(99, body.bounces() == null ? 0 : body.bounces()));
            ch.play(code, who.owner(), who.visitorId(), bounces, ch.finishedPlays(who.owner()) <= 1, Who.today());
        }
        return view(c, who);
    }

    private Map<String, Object> find(String code) {
        Map<String, Object> c = code != null && CODE.matcher(code).matches() ? ch.find(code) : null;
        if (c == null) throw new ApiException(HttpStatus.NOT_FOUND, "도전장을 찾지 못했어요.");
        return c;
    }

    private static Map<String, Object> view(Map<String, Object> c, Who who) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("talkId", c.get("talkId"));
        m.put("nick", c.get("nick"));
        m.put("bounces", c.get("bounces"));
        m.put("cells", List.of(String.valueOf(c.get("cells")).split(",")));
        List<Map<String, String>> words = new ArrayList<>();
        String w = String.valueOf(c.get("words") == null ? "" : c.get("words"));
        for (String line : w.split("\n")) {
            String[] kv = line.split("\t");
            if (kv.length == 2) words.add(Map.of("key", kv[0], "ko", kv[1]));
        }
        m.put("words", words);
        m.put("mine", who.owner().equals(c.get("owner")));
        return m;
    }

    private static String clean(String s, int n) {
        if (s == null) return "";
        String t = s.replaceAll("[\\p{Cntrl}<>]", "").strip();
        return t.length() > n ? t.substring(0, n) : t;
    }

    private String newCode() {
        for (int tries = 0; tries < 5; tries++) {
            StringBuilder b = new StringBuilder();
            for (int i = 0; i < 8; i++) b.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
            if (ch.find(b.toString()) == null) return b.toString();
        }
        throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "잠시 뒤에 다시 보내 주세요.");
    }
}
