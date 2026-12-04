package com.oracyblock.admin;

import com.oracyblock.common.Who;
import com.oracyblock.shop.ShopService;
import com.oracyblock.report.ReportController.ReportMapper;
import com.oracyblock.user.UserMapper;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** 관리자 화면 (관리자 계정만, SecurityConfig) */
@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final AdminMapper admin;
    private final UserMapper users;
    private final ReportMapper reports;
    private final com.oracyblock.error.ErrorController.ErrorMapper errors;
    private final com.oracyblock.trip.TripController.TripMapper trips;
    private final com.oracyblock.numbers.NumbersController.NumMapper nums;
    private final com.oracyblock.challenge.ChallengeController.ChallengeMapper challenges;
    private final com.oracyblock.drill.DrillController.DrillMapper drills;

    private final org.springframework.security.crypto.password.PasswordEncoder encoder;
    private static final java.security.SecureRandom RANDOM = new java.security.SecureRandom();
    private static final String TEMP_CHARS = "abcdefghjkmnpqrstuvwxyz23456789"; // 헷갈리는 글자(l·1·o·0·i) 뺌

    public AdminController(AdminMapper admin, UserMapper users, ReportMapper reports, com.oracyblock.error.ErrorController.ErrorMapper errors,
                           org.springframework.security.crypto.password.PasswordEncoder encoder, com.oracyblock.trip.TripController.TripMapper trips,
                           com.oracyblock.numbers.NumbersController.NumMapper nums,
                           com.oracyblock.challenge.ChallengeController.ChallengeMapper challenges,
                           com.oracyblock.drill.DrillController.DrillMapper drills) {
        this.drills = drills;
        this.nums = nums;
        this.challenges = challenges;
        this.encoder = encoder;
        this.trips = trips;
        this.errors = errors;
        this.admin = admin;
        this.users = users;
        this.reports = reports;
    }

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        LocalDate today = Who.today();
        Map<String, Object> people = new LinkedHashMap<>(admin.people(today));
        people.putAll(admin.comeBack(today));
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("people", people);
        m.put("plays", admin.plays(today));
        m.put("review", admin.review());
        m.put("days", admin.days(today));
        m.put("funnel", admin.funnel(today));
        m.put("stuck", admin.stuck(today));
        m.put("sources", admin.sources(today));
        m.put("talks", admin.talks());
        m.put("modes", admin.modes());
        // 여행에서 써 본 말 · 못 알아들은 말 (concept 11-91)
        m.put("tripPhrases", Map.of("totals", trips.totals(), "top", trips.top()));
        m.put("numbers", nums.byKind(today.minusDays(29))); // 숫자 귀 (concept 11-93)
        m.put("challenge", challenges.stats(today.minusDays(29))); // 친구에게 도전장 (concept 11-95)
        m.put("drills", drills.byGame(today.minusDays(29))); // 내 소개 · 맞장구 · 길 귀 (concept 11-96~98)
        m.put("shop", shop());
        m.put("openFeedback", admin.openFeedback());
        m.put("openReports", reports.openCount());
        m.put("openErrors", errors.openCount());
        return m;
    }

    /** 상점 통계: 물건(이름 · 가격 · 팔린 수 · 산 사람 · 쓰는 중) · 미션 받은 수 · 브릭 흐름 */
    private Map<String, Object> shop() {
        Map<String, Map<String, Object>> sold = new java.util.HashMap<>();
        for (Map<String, Object> r : admin.shopSold()) sold.put(String.valueOf(r.get("item")), r);
        Map<String, Object> using = new java.util.HashMap<>();
        for (Map<String, Object> r : admin.shopUsing()) using.put(String.valueOf(r.get("item")), r.get("using"));
        List<Map<String, Object>> items = new java.util.ArrayList<>();
        for (ShopService.Item it : ShopService.ITEMS) {
            Map<String, Object> s = sold.getOrDefault(it.id(), Map.of());
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", it.id());
            row.put("name", it.name());
            row.put("price", it.price());
            row.put("sold", s.getOrDefault("sold", 0));
            row.put("buyers", s.getOrDefault("buyers", 0));
            row.put("using", it.look() ? using.getOrDefault(it.id(), 0) : null);
            items.add(row);
        }
        Map<String, Object> claimed = new java.util.HashMap<>();
        for (Map<String, Object> r : admin.shopMissions()) claimed.put(String.valueOf(r.get("id")), r.get("claimed"));
        List<Map<String, Object>> missions = new java.util.ArrayList<>();
        for (ShopService.Mission ms : ShopService.ALL_MISSIONS) {
            missions.add(Map.of("id", ms.id(), "title", ms.title(), "reward", ms.reward(), "claimed", claimed.getOrDefault(ms.id(), 0)));
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("items", items);
        out.put("missions", missions);
        out.put("bricks", admin.shopBricks());
        return out;
    }

    /** 어려운 차례 (min = 최소 몇 번 한 대사부터) */
    @GetMapping("/turns")
    public List<Map<String, Object>> turns(@RequestParam(defaultValue = "1") int min) {
        return admin.hardTurns(Math.max(1, Math.min(50, min)));
    }

    @GetMapping("/users")
    public List<Map<String, Object>> users() {
        return users.recent();
    }

    /**
     * 비밀번호를 잊은 사람이 문의하면: 임시 비밀번호를 만들어 이 화면에 한 번만 보여 줘요. 운영자가 메일로 알려 주고,
     * 받은 사람은 로그인한 뒤 내 정보 → 비밀번호 바꾸기. 관리자 계정은 여기서 못 바꿔요
     */
    @PostMapping("/users/{id}/temp-password")
    public Map<String, Object> tempPassword(@PathVariable long id) {
        Map<String, Object> u = users.findById(id);
        if (u == null) throw new com.oracyblock.common.ApiException(org.springframework.http.HttpStatus.NOT_FOUND, "계정을 찾지 못했어요.");
        if ("ADMIN".equals(u.get("role"))) throw new com.oracyblock.common.ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "관리자 계정은 여기서 바꾸지 않아요.");
        StringBuilder pw = new StringBuilder();
        for (int i = 0; i < 10; i++) pw.append(TEMP_CHARS.charAt(RANDOM.nextInt(TEMP_CHARS.length())));
        users.updatePassword(id, encoder.encode(pw.toString()));
        return Map.of("password", pw.toString(), "email", u.get("email"));
    }

    @GetMapping("/feedback")
    public List<Map<String, Object>> feedback() {
        return admin.feedback();
    }

    public record DoneRequest(boolean done) {
    }

    /** 문의 처리 완료 표시 (다시 풀 수도 있어요) */
    @PutMapping("/feedback/{id}")
    public Map<String, Object> markFeedback(@PathVariable long id, @RequestBody DoneRequest body) {
        admin.markFeedback(id, body.done());
        return Map.of("ok", true);
    }
}
