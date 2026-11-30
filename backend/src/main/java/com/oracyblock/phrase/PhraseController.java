package com.oracyblock.phrase;

import com.oracyblock.common.ApiException;
import com.oracyblock.common.Who;
import jakarta.servlet.http.HttpServletRequest;
import org.apache.ibatis.annotations.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/** 바로 쓰기 "남긴 문장" (concept 11-71): 대화 끝 "써먹을 말"에서 ★를 누른 내 대답을 남겨요 */
@RestController
@RequestMapping("/api/v1/phrases")
public class PhraseController {

    /** 대화id:차례:대답 번호 (예: boat:3:1) */
    static final Pattern KEY = Pattern.compile("^[a-z0-9]{1,40}:\\d{1,2}:\\d$");
    static final int MAX = 300;

    @Mapper
    public interface PhraseMapper {
        @Select("SELECT pkey FROM phrase_star WHERE owner = #{owner} ORDER BY created_at DESC, pkey LIMIT 300")
        List<String> keys(@Param("owner") String owner);

        @Select("SELECT COUNT(*) FROM phrase_star WHERE owner = #{owner}")
        int count(@Param("owner") String owner);

        @Insert("INSERT INTO phrase_star (owner, pkey) VALUES (#{owner}, #{key}) ON CONFLICT DO NOTHING")
        void add(@Param("owner") String owner, @Param("key") String key);

        @Delete("DELETE FROM phrase_star WHERE owner = #{owner} AND pkey = #{key}")
        void remove(@Param("owner") String owner, @Param("key") String key);

        /** 가입·로그인하면 둘러보기 때 남긴 문장을 계정으로 */
        @Insert("INSERT INTO phrase_star (owner, pkey, created_at) SELECT #{to}, pkey, created_at FROM phrase_star WHERE owner = #{from} ON CONFLICT DO NOTHING")
        void copyOwner(@Param("from") String from, @Param("to") String to);

        @Delete("DELETE FROM phrase_star WHERE owner = #{owner}")
        void deleteOwner(@Param("owner") String owner);
    }

    private final PhraseMapper phrases;

    public PhraseController(PhraseMapper phrases) {
        this.phrases = phrases;
    }

    @GetMapping
    public Map<String, Object> list(@AuthenticationPrincipal Long userId, HttpServletRequest req) {
        return Map.of("keys", phrases.keys(Who.of(userId, req).owner()));
    }

    @PutMapping("/{key}")
    public Map<String, Object> star(@AuthenticationPrincipal Long userId, @PathVariable String key, HttpServletRequest req) {
        check(key);
        String owner = Who.of(userId, req).owner();
        if (phrases.count(owner) >= MAX) throw new ApiException(HttpStatus.BAD_REQUEST, "문장은 " + MAX + "개까지 남길 수 있어요.");
        phrases.add(owner, key);
        return Map.of("ok", true);
    }

    @DeleteMapping("/{key}")
    public Map<String, Object> unstar(@AuthenticationPrincipal Long userId, @PathVariable String key, HttpServletRequest req) {
        check(key);
        phrases.remove(Who.of(userId, req).owner(), key);
        return Map.of("ok", true);
    }

    private static void check(String key) {
        if (key == null || !KEY.matcher(key).matches()) throw new ApiException(HttpStatus.BAD_REQUEST, "문장을 찾지 못했어요.");
    }
}
