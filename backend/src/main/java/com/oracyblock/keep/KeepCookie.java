package com.oracyblock.keep;

import com.oracyblock.common.Who;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.time.Duration;

/**
 * 방문자 번호를 서버가 주는 쿠키에도 남겨요 (concept 11-147).
 * 아이폰 사파리는 7일 동안 안 들른 사이트의 저장소(localStorage)를 지워요. 서버가 준 쿠키는 그대로라서 번호를 돌려줄 수 있어요.
 * 화면 코드는 이 쿠키를 읽지 못해요 (HttpOnly)
 */
@Component
public class KeepCookie {
    static final String NAME = "ob_v";
    /** 브라우저가 받아 주는 가장 긴 기간. 올 때마다 다시 늘어나요 */
    static final Duration AGE = Duration.ofDays(400);

    private final String secureHost;

    public KeepCookie(@Value("${app.base-url:https://oracyblock.com}") String baseUrl) {
        String h = "";
        try {
            URI u = URI.create(baseUrl);
            if ("https".equals(u.getScheme()) && u.getHost() != null) h = u.getHost();
        } catch (IllegalArgumentException ignore) {
            // 주소를 잘못 적었으면 Secure 없이
        }
        this.secureHost = h;
    }

    /** 쿠키에 있는 방문자 번호 (없거나 모양이 이상하면 null) */
    public String read(HttpServletRequest req) {
        if (req.getCookies() == null) return null;
        for (Cookie c : req.getCookies()) {
            if (NAME.equals(c.getName())) return Who.isVisitor(c.getValue()) ? c.getValue() : null;
        }
        return null;
    }

    public void write(HttpServletRequest req, HttpServletResponse res, String visitorId) {
        // 터널 뒤라 서버는 http로 받아요. 진짜 주소(https)로 온 때만 Secure
        boolean secure = req.isSecure() || secureHost.equalsIgnoreCase(req.getServerName());
        res.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from(NAME, visitorId)
            .httpOnly(true).secure(secure).sameSite("Lax").path("/api").maxAge(AGE).build().toString());
    }
}
