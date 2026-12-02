package com.oracyblock.user;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.oracyblock.common.ApiException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;

/** 내 정보 보기·바꾸기·탈퇴 (로그인 필요) */
@RestController
@RequestMapping("/api/v1/me")
public class MeController {

    private final UserMapper users;
    private final UserService service;
    private final PasswordEncoder encoder;
    private final com.oracyblock.security.JwtTokenProvider jwt;

    public MeController(UserMapper users, UserService service, PasswordEncoder encoder, com.oracyblock.security.JwtTokenProvider jwt) {
        this.users = users;
        this.service = service;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    /** 로그인 늘리기: 앱을 열 때마다 새 열쇠(30일)를 줘요. 매일 쓰는 사람이 가입 30일 뒤에 말없이 풀리지 않게 */
    // 비밀번호를 바꾸기 전에 받은 열쇠는 늘려 주지 않아요 (잃어버린 기기·다른 사람이 쓰던 기기는 30일 안에 풀려요)
    @PostMapping("/token")
    public Map<String, Object> token(@AuthenticationPrincipal Long userId, jakarta.servlet.http.HttpServletRequest req) {
        Map<String, Object> u = service.get(userId);
        Long changed = users.pwChangedEpoch(userId);
        String h = req.getHeader("Authorization");
        if (changed != null && (h == null || jwt.issuedEpoch(h.substring(7)) < changed)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "비밀번호가 바뀌어서 다시 로그인해 주세요.");
        }
        return Map.of("token", jwt.create(userId, (String) u.get("role")));
    }

    public record PasswordRequest(String current, String next) {
    }

    /** 비밀번호 바꾸기: 지금 비밀번호가 맞아야 해요 (임시 비밀번호를 받은 사람도 여기서 바꿔요) */
    @PutMapping("/password")
    public Map<String, Object> password(@AuthenticationPrincipal Long userId, @RequestBody PasswordRequest body) {
        Map<String, Object> u = service.get(userId);
        if (body.current() == null || !encoder.matches(body.current(), (String) u.get("passwordHash"))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "지금 비밀번호가 맞지 않아요.");
        }
        if (body.next() == null || body.next().length() < 8 || body.next().length() > 100) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "새 비밀번호는 8자 이상으로 적어 주세요.");
        }
        users.updatePassword(userId, encoder.encode(body.next()));
        return Map.of("ok", true, "token", jwt.create(userId, (String) u.get("role"))); // 이 기기는 새 열쇠로 그대로
    }

    public record UpdateRequest(String nickname, Integer level) {
    }

    @GetMapping
    public Map<String, Object> me(@AuthenticationPrincipal Long userId) {
        users.touch(userId);
        return UserService.view(service.get(userId));
    }

    @PutMapping
    public Map<String, Object> update(@AuthenticationPrincipal Long userId, @RequestBody UpdateRequest body) {
        if (body.nickname() != null) {
            String n = UserService.cleanNickname(body.nickname());
            if (users.nicknameTaken(n, userId)) throw new ApiException(HttpStatus.CONFLICT, "이미 누가 쓰는 닉네임이에요.");
            users.updateNickname(userId, n);
        }
        if (body.level() != null) {
            if (body.level() < 1 || body.level() > 5) throw new ApiException(HttpStatus.BAD_REQUEST, "레벨은 1~5예요.");
            users.updateLevel(userId, body.level());
        }
        return UserService.view(service.get(userId));
    }

    @DeleteMapping
    public Map<String, Object> delete(@AuthenticationPrincipal Long userId) {
        service.delete(userId);
        return Map.of("ok", true);
    }
}
