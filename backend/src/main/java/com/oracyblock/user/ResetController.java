package com.oracyblock.user;

import com.oracyblock.common.ApiException;
import com.oracyblock.common.RateLimiter;
import com.oracyblock.common.Who;
import jakarta.annotation.PreDestroy;
import jakarta.servlet.http.HttpServletRequest;
import org.apache.ibatis.annotations.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * 비밀번호 찾기 메일 (concept 11-79). 무료 메일 계정의 SMTP로 보내요 (설정이 없으면 꺼져 있고, 로그인 화면은 [문의하기]로 안내)
 * 1) 이메일을 받으면 가입한 사람일 때만 30분짜리 링크를 보내요. 가입했는지는 알려 주지 않아요 (늘 같은 대답, 메일은 뒤에서 보내요)
 * 2) 링크로 새 비밀번호를 정하면 그 링크와 그 사람의 다른 링크는 모두 끝나요. 다른 기기의 로그인도 풀려요 (pw_changed_at)
 */
@RestController
@RequestMapping("/api/v1/auth/reset")
public class ResetController {

    private static final Logger log = LoggerFactory.getLogger(ResetController.class);
    private static final long HOUR = 3_600_000L;
    private static final int VALID_MIN = 30;

    @Mapper
    public interface ResetMapper {
        @Insert("INSERT INTO pw_reset (user_id, token_hash, expires_at) VALUES (#{userId}, #{hash}, now() + make_interval(mins => #{mins}))")
        void add(@Param("userId") long userId, @Param("hash") String hash, @Param("mins") int mins);

        /** 아직 안 쓴 · 안 지난 링크의 주인 (같은 링크를 동시에 두 번 써도 한 번만 되게 잠가요) */
        @Select("SELECT user_id FROM pw_reset WHERE token_hash = #{hash} AND used_at IS NULL AND expires_at > now() FOR UPDATE")
        Long owner(@Param("hash") String hash);

        @Update("UPDATE pw_reset SET used_at = now() WHERE user_id = #{userId} AND used_at IS NULL")
        void closeAll(@Param("userId") long userId);

        /** 하루 지난 기록은 지워요 */
        @Delete("DELETE FROM pw_reset WHERE created_at < now() - interval '1 day'")
        void sweep();
    }

    public record AskRequest(String email) {
    }

    public record SetRequest(String token, String password) {
    }

    private final UserMapper users;
    private final ResetMapper resets;
    private final PasswordEncoder encoder;
    private final RateLimiter limiter;
    private final ObjectProvider<JavaMailSender> mail;
    private final String host;
    private final String from;
    private final String baseUrl;
    private final SecureRandom random = new SecureRandom();
    private final ExecutorService sender = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "reset-mail");
        t.setDaemon(true);
        return t;
    });

    public ResetController(UserMapper users, ResetMapper resets, PasswordEncoder encoder, RateLimiter limiter, ObjectProvider<JavaMailSender> mail,
                           @Value("${spring.mail.host:}") String host, @Value("${spring.mail.username:}") String username,
                           @Value("${app.mail-from:}") String from, @Value("${app.base-url:https://oracyblock.com}") String baseUrl) {
        this.users = users;
        this.resets = resets;
        this.encoder = encoder;
        this.limiter = limiter;
        this.mail = mail;
        this.host = host == null ? "" : host.strip();
        this.from = from == null || from.isBlank() ? (username == null ? "" : username.strip()) : from.strip();
        this.baseUrl = baseUrl.replaceAll("/+$", "");
    }

    @PreDestroy
    void stop() {
        sender.shutdown();
    }

    boolean on() {
        return !host.isEmpty() && !from.isEmpty() && mail.getIfAvailable() != null;
    }

    /** 로그인 화면이 "메일로 받기"를 보여 줄지 */
    @GetMapping
    public Map<String, Object> status() {
        return Map.of("mail", on());
    }

    @PostMapping("/ask")
    public Map<String, Object> ask(@RequestBody AskRequest body, HttpServletRequest req) {
        if (!on()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "지금은 메일을 보낼 수 없어요. [문의하기]로 알려 주세요.");
        String email = AuthController.cleanEmail(body.email());
        String ip = Who.clientIp(req);
        String msg = "메일을 너무 많이 요청했어요. 한 시간 뒤에 다시 해 주세요.";
        limiter.check("reset-ip:" + ip, 10, HOUR, msg);
        limiter.record("reset-ip:" + ip);
        // 같은 이메일로는 한 시간에 3통까지 (넘으면 조용히 안 보내요: 가입 여부를 알려 주지 않게)
        boolean send = limiter.allow("reset-mail:" + email, 3, HOUR);
        Map<String, Object> u = users.findByEmail(email);
        if (send && u != null && !"ADMIN".equals(u.get("role"))) { // 관리자 비밀번호는 .env 가 정해요
            limiter.record("reset-mail:" + email);
            String token = newToken();
            resets.add(((Number) u.get("id")).longValue(), hash(token), VALID_MIN);
            String nick = (String) u.get("nickname");
            sender.submit(() -> deliver(email, nick, token));
        }
        return Map.of("ok", true);
    }

    @PostMapping("/set")
    @Transactional
    public Map<String, Object> set(@RequestBody SetRequest body, HttpServletRequest req) {
        String ip = Who.clientIp(req);
        limiter.check("reset-set:" + ip, 20, HOUR, "잠깐 쉬었다가 다시 해 주세요.");
        limiter.record("reset-set:" + ip);
        String pw = body.password();
        if (pw == null || pw.length() < 8 || pw.length() > 100) throw new ApiException(HttpStatus.BAD_REQUEST, "비밀번호는 8자 이상으로 적어 주세요.");
        String token = body.token() == null ? "" : body.token().strip();
        Long userId = token.isEmpty() || token.length() > 100 ? null : resets.owner(hash(token));
        if (userId == null) throw new ApiException(HttpStatus.GONE, "링크가 지났거나 이미 썼어요. 메일을 다시 받아 주세요.");
        users.updatePassword(userId, encoder.encode(pw));
        resets.closeAll(userId);
        return Map.of("ok", true);
    }

    private void deliver(String to, String nickname, String token) {
        try {
            SimpleMailMessage m = new SimpleMailMessage();
            m.setFrom(from);
            m.setTo(to);
            m.setSubject("[OracyBlock] 비밀번호 다시 정하기");
            m.setText(nickname + " 님, 비밀번호를 다시 정하는 링크예요.\n\n"
                + baseUrl + "/reset?t=" + token + "\n\n"
                + VALID_MIN + "분 동안 한 번만 쓸 수 있어요.\n"
                + "직접 요청하지 않았다면 이 메일은 지워 주세요. 비밀번호는 그대로예요.\n\nOracyBlock");
            mail.getObject().send(m);
        } catch (Exception e) {
            log.warn("비밀번호 찾기 메일을 못 보냈어요: {}", e.getMessage());
        }
    }

    @org.springframework.scheduling.annotation.Scheduled(fixedDelay = 3_600_000L, initialDelay = 600_000L)
    public void sweep() {
        resets.sweep();
    }

    private String newToken() {
        byte[] b = new byte[32];
        random.nextBytes(b);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }

    static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
