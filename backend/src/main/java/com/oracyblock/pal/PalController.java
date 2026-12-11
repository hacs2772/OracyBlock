package com.oracyblock.pal;

import com.oracyblock.common.ApiException;
import com.oracyblock.common.Who;
import com.oracyblock.play.PlayMapper;
import com.oracyblock.pref.PrefController;
import com.oracyblock.push.TowerCalc;
import com.oracyblock.shop.ShopMapper;
import com.oracyblock.tower.TowerMapper;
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
 * 여행 짝 (concept 11-131): 같이 여행 가는 사람을 링크(/p/코드)로 짝 지어요.
 * 짝에게 보이는 건 층 · 작품 수 · 오늘 쌓은 층 · 끝낸 장소뿐이에요 (튕김 · 놓친 단어 · 순위 · 연속 기록은 없어요)
 */
@RestController
@RequestMapping("/api/v1/pal")
public class PalController {

    static final Pattern CODE = Pattern.compile("^[a-z2-9]{8}$");
    static final String CHARS = "abcdefghjkmnpqrstuvwxyz23456789"; // 헷갈리는 글자(l·1·o·0·i) 뺌
    private static final SecureRandom RANDOM = new SecureRandom();

    @Mapper
    public interface PalMapper {
        @Select("SELECT code, owner, nick FROM pal_invite WHERE code = #{code}")
        Map<String, Object> invite(@Param("code") String code);

        @Select("SELECT code, nick FROM pal_invite WHERE owner = #{owner}")
        Map<String, Object> inviteOf(@Param("owner") String owner);

        @Insert("""
            INSERT INTO pal_invite (code, owner, nick) VALUES (#{code}, #{owner}, #{nick})
            ON CONFLICT (owner) DO UPDATE SET code = EXCLUDED.code, nick = EXCLUDED.nick, created_at = now()
            """)
        void putInvite(@Param("code") String code, @Param("owner") String owner, @Param("nick") String nick);

        @Delete("DELETE FROM pal_invite WHERE owner = #{owner}")
        void dropInvite(@Param("owner") String owner);

        @Select("SELECT pal, nick, to_char(since, 'YYYY-MM-DD') AS since FROM pal WHERE owner = #{owner}")
        Map<String, Object> palOf(@Param("owner") String owner);

        @Insert("INSERT INTO pal (owner, pal, nick, since) VALUES (#{owner}, #{pal}, #{nick}, #{since})")
        void addPal(@Param("owner") String owner, @Param("pal") String pal, @Param("nick") String nick, @Param("since") LocalDate since);

        @Delete("DELETE FROM pal WHERE owner = #{owner} OR pal = #{owner}")
        void dropPal(@Param("owner") String owner);

        @Select("SELECT DISTINCT talk_id FROM play WHERE owner = #{owner} AND finished_at IS NOT NULL")
        List<String> talks(@Param("owner") String owner);

        @Update("UPDATE pal SET owner = #{to} WHERE owner = #{from}")
        void moveOwner(@Param("from") String from, @Param("to") String to);

        @Update("UPDATE pal SET pal = #{to} WHERE pal = #{from}")
        void movePal(@Param("from") String from, @Param("to") String to);

        @Update("UPDATE pal_invite SET owner = #{to} WHERE owner = #{from}")
        void moveInvite(@Param("from") String from, @Param("to") String to);
    }

    public record InviteIn(String nick) {
    }

    private final PalMapper pals;
    private final TowerMapper tower;
    private final ShopMapper shop;
    private final PrefController.PrefMapper prefs;
    private final PlayMapper plays;

    public PalController(PalMapper pals, TowerMapper tower, ShopMapper shop, PrefController.PrefMapper prefs, PlayMapper plays) {
        this.pals = pals;
        this.tower = tower;
        this.shop = shop;
        this.prefs = prefs;
        this.plays = plays;
    }

    /** 내 짝(있으면 층 · 작품 · 오늘 · 끝낸 장소)과 아직 안 받은 내 초대 */
    @GetMapping
    public Map<String, Object> get(@AuthenticationPrincipal Long userId, HttpServletRequest req) {
        String owner = Who.of(userId, req).owner();
        Map<String, Object> m = new LinkedHashMap<>();
        Map<String, Object> p = pals.palOf(owner);
        m.put("pal", p == null ? null : summary(String.valueOf(p.get("pal")), (String) p.get("nick"), String.valueOf(p.get("since"))));
        Map<String, Object> inv = p == null ? pals.inviteOf(owner) : null;
        m.put("invite", inv == null ? null : Map.of("code", inv.get("code"), "nick", inv.get("nick") == null ? "" : inv.get("nick")));
        return m;
    }

    /** 초대 링크 만들기 (다시 만들면 앞 링크는 못 써요). nick = 짝에게 보일 내 이름 */
    @PostMapping("/invite")
    @Transactional
    public Map<String, Object> invite(@AuthenticationPrincipal Long userId, @RequestBody InviteIn body, HttpServletRequest req) {
        Who who = known(userId, req);
        if (pals.palOf(who.owner()) != null) throw new ApiException(HttpStatus.CONFLICT, "이미 짝이 있어요. 끊은 다음에 다시 초대해요.");
        String code = newCode();
        pals.putInvite(code, who.owner(), nickOr(body == null ? null : body.nick(), null));
        return Map.of("code", code);
    }

    /** 초대 링크를 연 사람이 보는 것: 보낸 사람 이름 */
    @GetMapping("/invite/{code}")
    public Map<String, Object> peek(@AuthenticationPrincipal Long userId, @PathVariable String code, HttpServletRequest req) {
        Map<String, Object> inv = find(code);
        String owner = Who.of(userId, req).owner();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("nick", inv.get("nick") == null ? "" : inv.get("nick"));
        m.put("mine", owner.equals(inv.get("owner")));
        m.put("paired", pals.palOf(owner) != null);
        return m;
    }

    /** 짝 되기: 두 사람에게 한 줄씩. nick = 보낸 사람에게 보일 내 이름 */
    @PostMapping("/invite/{code}/accept")
    @Transactional
    public Map<String, Object> accept(@AuthenticationPrincipal Long userId, @PathVariable String code, @RequestBody InviteIn body, HttpServletRequest req) {
        Map<String, Object> inv = find(code);
        Who who = known(userId, req);
        String from = String.valueOf(inv.get("owner"));
        if (from.equals(who.owner())) throw new ApiException(HttpStatus.BAD_REQUEST, "내가 보낸 초대예요. 같이 가는 사람에게 보내 주세요.");
        if (pals.palOf(who.owner()) != null) throw new ApiException(HttpStatus.CONFLICT, "이미 짝이 있어요. 내 정보 › 여행 날짜에서 끊은 다음에 다시 열어 주세요.");
        if (pals.palOf(from) != null) throw new ApiException(HttpStatus.CONFLICT, "보낸 사람에게 이미 짝이 있어요.");
        LocalDate today = Who.today();
        pals.addPal(from, who.owner(), nickOr(body == null ? null : body.nick(), "짝"), today);
        pals.addPal(who.owner(), from, nickOr((String) inv.get("nick"), "짝"), today);
        pals.dropInvite(from);
        pals.dropInvite(who.owner());
        return get(userId, req);
    }

    /** 짝 끊기 (둘 다에게서) · 안 받은 초대도 지워요 */
    @DeleteMapping
    @Transactional
    public Map<String, Object> drop(@AuthenticationPrincipal Long userId, HttpServletRequest req) {
        String owner = Who.of(userId, req).owner();
        pals.dropPal(owner);
        pals.dropInvite(owner);
        return Map.of("ok", true);
    }

    private Map<String, Object> summary(String palOwner, String nick, String since) {
        LocalDate today = Who.today();
        List<String> active = tower.activeDays(palOwner);
        List<TowerCalc.Brick> bricks = new ArrayList<>();
        for (Map<String, Object> b : tower.bricks(palOwner)) {
            Object cap = b.get("cap");
            bricks.add(new TowerCalc.Brick(String.valueOf(b.get("day")), cap == null ? null : ((Number) cap).intValue()));
        }
        List<String> guards = new ArrayList<>();
        for (Map<String, Object> gd : shop.guardDays(palOwner)) guards.add(String.valueOf(gd.get("day")));
        int floors = active.isEmpty() ? 0 : TowerCalc.build(bricks, active, today, PrefController.speedOf(prefs, palOwner), guards).floors();
        List<String> talks = pals.talks(palOwner);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("nick", nick == null || nick.isBlank() ? "짝" : nick);
        m.put("since", since);
        m.put("floors", floors);
        m.put("arts", talks.size());
        m.put("today", plays.finishedOn(palOwner, today));
        m.put("talks", talks);
        return m;
    }

    private Map<String, Object> find(String code) {
        Map<String, Object> inv = code != null && CODE.matcher(code).matches() ? pals.invite(code) : null;
        if (inv == null) throw new ApiException(HttpStatus.NOT_FOUND, "초대를 찾지 못했어요. 이미 짝이 됐거나 새 링크를 만들었을 수 있어요.");
        return inv;
    }

    private static Who known(Long userId, HttpServletRequest req) {
        Who who = Who.of(userId, req);
        if (Who.UNKNOWN.equals(who.visitorId()) && userId == null) throw new ApiException(HttpStatus.BAD_REQUEST, "이 기기를 알아보지 못했어요. 새로고침해 주세요.");
        return who;
    }

    static String nickOr(String s, String fallback) {
        if (s == null) return fallback;
        String t = s.replaceAll("[\\p{Cntrl}<>]", "").strip();
        if (t.isEmpty()) return fallback;
        return t.length() > 8 ? t.substring(0, 8) : t;
    }

    private String newCode() {
        for (int tries = 0; tries < 5; tries++) {
            StringBuilder b = new StringBuilder();
            for (int i = 0; i < 8; i++) b.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
            if (pals.invite(b.toString()) == null) return b.toString();
        }
        throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "잠시 뒤에 다시 해 주세요.");
    }
}
