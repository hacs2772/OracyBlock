package com.oracyblock.keep;

import com.oracyblock.common.ApiException;
import com.oracyblock.common.RateLimiter;
import com.oracyblock.common.Who;
import com.oracyblock.user.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/** 탑 지키기 (concept 11-147): 브라우저가 기억을 지워도, 휴대폰을 바꿔도 탑이 이어지게 */
@RestController
@RequestMapping("/api/v1/keep")
public class KeepController {
    static final int MAX_BYTES = 64 * 1024;
    static final int CODE_MINUTES = 10;
    private static final long TEN_MIN = 600_000L;
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final KeepMapper keep;
    private final KeepCookie cookie;
    private final UserService users;
    private final RateLimiter limiter;

    public KeepController(KeepMapper keep, KeepCookie cookie, UserService users, RateLimiter limiter) {
        this.keep = keep;
        this.cookie = cookie;
        this.users = users;
        this.limiter = limiter;
    }

    /** 화면이 번호를 잊었을 때: 쿠키에 남은 번호를 돌려줘요. known = 그 번호로 쌓은 것이 있는지(계정으로 옮긴 것도) */
    @GetMapping("/who")
    public Map<String, Object> who(HttpServletRequest req) {
        String v = cookie.read(req);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("visitorId", v);
        m.put("known", v != null && (keep.hasRecords("v:" + v) || keep.wasMember(v)));
        return m;
    }

    /** 처음에 서버에 못 물어보고 새 번호로 시작한 휴대폰: 쿠키에 전에 쓰던 번호가 있으면 새 번호의 기록을 거기에 합쳐요 */
    @PostMapping("/back")
    @Transactional
    public Map<String, Object> back(@AuthenticationPrincipal Long userId, HttpServletRequest req, HttpServletResponse res) {
        String mine = Who.of(null, req).visitorId();
        String old = cookie.read(req);
        if (Who.UNKNOWN.equals(mine)) throw new ApiException(HttpStatus.BAD_REQUEST, "다시 열어 주세요.");
        if (old == null || old.equals(mine) || userId != null) {
            if (userId != null && old != null && !old.equals(mine)) users.claim(old, userId); // 그 사이 로그인했으면 전에 쌓은 것도 계정으로
            cookie.write(req, res, mine);
            return Map.of("visitorId", mine);
        }
        users.join(mine, old);
        cookie.write(req, res, old);
        return Map.of("visitorId", old);
    }

    @GetMapping
    public Map<String, Object> get(@AuthenticationPrincipal Long userId, HttpServletRequest req) {
        return view(keep.find(owner(userId, req)));
    }

    public record KeepIn(Long rev, JsonNode data) {
    }

    /** 저장. 내가 본 판(rev)과 다르면 ok=false와 함께 지금 것을 돌려줘요 (웹이 합쳐서 다시 보내요) */
    @PutMapping
    @Transactional
    public Map<String, Object> put(@AuthenticationPrincipal Long userId, @RequestBody KeepIn body, HttpServletRequest req) {
        String owner = owner(userId, req);
        if (body == null || body.data() == null || !body.data().isObject()) throw new ApiException(HttpStatus.BAD_REQUEST, "보낸 내용을 확인해 주세요.");
        String data = JSON.writeValueAsString(body.data());
        if (data.getBytes(StandardCharsets.UTF_8).length > MAX_BYTES) throw new ApiException(HttpStatus.CONTENT_TOO_LARGE, "저장할 것이 너무 커요.");
        long rev = body.rev() == null ? 0 : body.rev();
        int n = rev <= 0 ? keep.insert(owner, data) : keep.update(owner, data, rev);
        Map<String, Object> m = view(keep.find(owner));
        m.put("ok", n > 0);
        if (n > 0) m.remove("data");
        return m;
    }

    private static Map<String, Object> view(Map<String, Object> row) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("rev", row == null ? 0 : row.get("rev"));
        m.put("at", row == null ? null : row.get("at"));
        m.put("data", row == null ? null : JSON.readTree((String) row.get("data")));
        return m;
    }

    private static String owner(Long userId, HttpServletRequest req) {
        Who who = Who.of(userId, req);
        if (userId == null && Who.UNKNOWN.equals(who.visitorId())) throw new ApiException(HttpStatus.BAD_REQUEST, "다시 열어 주세요.");
        return who.owner();
    }

    // ---- 다른 휴대폰으로 옮기기 ----

    /** 여섯 자리 번호 만들기 (10분, 한 번만). 전에 만든 번호는 못 쓰게 돼요 */
    @PostMapping("/code")
    @Transactional
    public Map<String, Object> code(@AuthenticationPrincipal Long userId, HttpServletRequest req) {
        if (userId != null) throw new ApiException(HttpStatus.BAD_REQUEST, "로그인한 탑은 새 휴대폰에서 같은 이메일로 로그인하면 돼요.");
        String v = Who.of(null, req).visitorId();
        if (Who.UNKNOWN.equals(v)) throw new ApiException(HttpStatus.BAD_REQUEST, "다시 열어 주세요.");
        String key = "move-code:" + Who.clientIp(req);
        limiter.check(key, 20, TEN_MIN, "번호를 너무 많이 만들었어요. 10분 뒤에 다시 해 주세요.");
        limiter.record(key);
        keep.sweepCodes();
        String code;
        do {
            code = String.format("%06d", RANDOM.nextInt(1_000_000));
        } while (keep.codeTaken(code, v));
        keep.putCode(v, code, OffsetDateTime.now().plusMinutes(CODE_MINUTES));
        return Map.of("code", code, "minutes", CODE_MINUTES);
    }

    /** 만든 번호를 새 휴대폰에서 썼는지 (쓰던 휴대폰 화면이 물어봐요) */
    @GetMapping("/code/{code}")
    public Map<String, Object> alive(@PathVariable String code, HttpServletRequest req) {
        return Map.of("alive", keep.codeAlive(Who.of(null, req).visitorId(), code));
    }

    public record CodeIn(String code) {
    }

    /** 새 휴대폰: 번호를 적으면 쓰던 휴대폰의 방문자 번호를 같이 써요. 새 휴대폰에서 이미 한 것이 있으면 합쳐요 */
    @PostMapping("/open")
    @Transactional
    public Map<String, Object> open(@AuthenticationPrincipal Long userId, @RequestBody CodeIn body, HttpServletRequest req, HttpServletResponse res) {
        if (userId != null) throw new ApiException(HttpStatus.BAD_REQUEST, "지금은 로그인돼 있어요. 쓰던 휴대폰에서 같은 이메일로 로그인하면 탑이 계정으로 모여요.");
        String mine = Who.of(null, req).visitorId();
        if (Who.UNKNOWN.equals(mine)) throw new ApiException(HttpStatus.BAD_REQUEST, "다시 열어 주세요.");
        String code = body == null || body.code() == null ? "" : body.code().replaceAll("\\D", "");
        if (code.length() != 6) throw new ApiException(HttpStatus.BAD_REQUEST, "번호 여섯 자리를 적어 주세요.");
        // 마구 넣어 보기 막기: 한 곳에서 10번, 다 합쳐서 200번 틀리면 10분 쉬어요 (여러 곳에서 나눠 넣어 봐도)
        String ip = "move-open:" + Who.clientIp(req);
        limiter.check(ip, 10, TEN_MIN, "번호를 여러 번 틀렸어요. 10분 뒤에 다시 해 주세요.");
        limiter.check("move-open", 200, TEN_MIN, "지금은 번호를 받을 수 없어요. 10분 뒤에 다시 해 주세요.");
        String from = keep.visitorOf(code);
        if (from == null) {
            limiter.record(ip);
            limiter.record("move-open");
            throw new ApiException(HttpStatus.NOT_FOUND, "번호가 다르거나 이미 쓴 번호예요. 쓰던 휴대폰의 번호를 다시 봐 주세요.");
        }
        if (from.equals(mine)) throw new ApiException(HttpStatus.BAD_REQUEST, "이 휴대폰에서 만든 번호예요. 새 휴대폰에서 적어 주세요.");
        if (keep.useCode(code, from) == 0) throw new ApiException(HttpStatus.NOT_FOUND, "이미 쓴 번호예요. 쓰던 휴대폰에서 새로 만들어 주세요.");
        users.join(mine, from);
        cookie.write(req, res, from);
        return Map.of("visitorId", from);
    }
}
