package com.oracyblock.shop;

import com.oracyblock.common.ApiException;
import com.oracyblock.common.Who;
import com.oracyblock.pref.PrefController;
import com.oracyblock.tower.TowerMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

/**
 * 상점·미션 (concept 11-21). 재화 = 브릭.
 * 미션: 날마다 4개(대화 1개는 늘 + 8개 중 3개가 날짜마다 돌아가며) + 이번 주 2개 + 도전(한 번씩, 단계가 올라가요). 다 하면 [받기]
 * 상점: 방어권(쉰 날 금 가기 직전에 저절로) · 쉬어가기권(미리 고른 날) · 꾸미기(깃발 · 초롱 · 금빛 받침판)
 */
@Service
public class ShopService {

    public record Mission(String id, String title, int target, int reward) {
    }

    /** slot: 꾸미기가 끼워지는 자리 (top 꼭대기 · base 받침판 · bg 배경 · face 내 얼굴 · frame 작품 액자). 자리마다 하나만 쓸 수 있어요. 쓰는 물건(방어권 등)은 null */
    public record Item(String id, String name, String desc, int price, String slot) {
        public boolean look() {
            return slot != null;
        }
    }

    static final Mission TALK = new Mission("talk", "대화 1개 끝내기", 1, 10);
    /** 날마다 대화 1개 + 아래에서 3개가 돌아가며 (concept 11-84). 단어 5개 · 10개는 같은 날 안 나와요 (0번과 7번) */
    static final List<Mission> ROTATE = List.of(
            new Mission("review", "단어 5개 복습하기", 5, 10),
            new Mission("straight", "비뚤어진 브릭 없이 탑 쌓기", 1, 15),
            new Mission("newplace", "처음 가 보는 장소에서 대화하기", 1, 15),
            new Mission("fix", "고칠 곳 1곳 고치기", 1, 10),
            new Mission("meet", "다시 만날 사람 1명 만나기", 1, 15),
            new Mission("reply", "대답하기로 대화 1개 끝내기", 1, 15),
            new Mission("hear", "알아듣기로 대화 1개 끝내기", 1, 10),
            new Mission("review10", "단어 10개 복습하기", 10, 15),
            // 연습장도 미션에 (시안 18 C, concept 11-129)
            new Mission("drill", "연습장에서 한 판 하기", 1, 10),
            new Mission("numbers", "숫자 귀 한 판 하기", 1, 10),
            new Mission("nobounce", "한 번도 안 튕기고 대화 1개 끝내기", 1, 20));
    static final Mission WEEK = new Mission("week5", "공부한 날 5일 채우기", 5, 50);
    /** 이번 주 미션 두 번째: 주마다 번갈아 */
    static final List<Mission> WEEK_ROTATE = List.of(
            new Mission("weektalk", "대화 7개 끝내기", 7, 40),
            new Mission("weekplace", "새 장소 3곳 가 보기", 3, 40),
            new Mission("weekdrill", "연습 3가지 해 보기", 3, 40));

    /** 도전: 한 번씩. 다 하면 다음 단계 (concept 11-84) */
    public record Challenge(String id, String unit, String title, int[] targets, int[] rewards) {
        String titleAt(int t) {
            return title.replace("{n}", String.valueOf(targets[t]));
        }
    }

    static final List<Challenge> CHALLENGES = List.of(
            new Challenge("c-talk", "개", "대화 {n}개 끝내기", new int[]{10, 30, 100, 300}, new int[]{30, 50, 100, 200}),
            new Challenge("c-place", "곳", "장소 {n}곳 가 보기", new int[]{10, 30, 60}, new int[]{30, 60, 120}),
            new Challenge("c-day", "일", "공부한 날 {n}일 채우기", new int[]{7, 30, 100}, new int[]{30, 60, 150}),
            new Challenge("c-meet", "명", "다시 만난 사람 {n}명", new int[]{5, 20, 50}, new int[]{30, 60, 120}),
            new Challenge("c-fix", "곳", "고칠 곳 {n}곳 고치기", new int[]{5, 20, 50}, new int[]{30, 50, 100}),
            new Challenge("c-word", "번", "단어 {n}번 복습하기", new int[]{50, 200, 1000}, new int[]{30, 60, 150}),
            new Challenge("c-drill", "판", "연습장 {n}판 하기", new int[]{10, 30, 100}, new int[]{30, 60, 120}),
            new Challenge("c-art", "개", "작품 {n}개 완성하기", new int[]{10, 30, 60}, new int[]{40, 80, 150}),
            // 귀로만 판 (시안 31 A, concept 11-142): 글자를 둘 넘게 열지 않고 끝낸 판
            new Challenge("c-ear", "판", "귀로만 {n}판 끝내기", new int[]{1, 10, 30}, new int[]{20, 50, 100}));

    /** 모든 미션 (관리자 통계용). 도전은 첫 단계 이름으로 */
    public static final List<Mission> ALL_MISSIONS = java.util.stream.Stream.of(
            java.util.stream.Stream.of(TALK), ROTATE.stream(), java.util.stream.Stream.of(WEEK), WEEK_ROTATE.stream(),
            CHALLENGES.stream().map(c -> new Mission(c.id(), c.titleAt(0), c.targets()[0], c.rewards()[0]))).flatMap(x -> x).toList();

    public static final List<Item> ITEMS = List.of(
            new Item("shield", "브릭 방어권", "쉬다가 탑에 금이 가려는 날, 저절로 1번 막아 줘요", 30, null),
            new Item("rest", "쉬어가기권", "고른 하루는 금도 안 가고 떨어지지도 않아요", 40, null),
            // 꼭대기 장식 (concept 11-38)
            new Item("flag", "꼭대기 깃발", "내 탑 맨 위에 깃발을 꽂아요", 60, "top"),
            new Item("lantern", "꼭대기 초롱", "내 탑 맨 위에 빨간 초롱을 달아요", 80, "top"),
            new Item("sakura", "벚꽃 가지", "내 탑 맨 위에 벚꽃 가지를 꽂아요", 90, "top"),
            new Item("umbrella", "종이우산", "내 탑 맨 위에 빨간 종이우산을 펼쳐요", 120, "top"),
            new Item("daruma", "다루마", "내 탑 맨 위에 다루마 인형을 올려요", 150, "top"),
            // 받침판
            new Item("tatami", "다다미 받침판", "내 탑 받침판이 다다미로 바뀌어요", 70, "base"),
            new Item("sakuraplate", "벚꽃 받침판", "내 탑 받침판이 벚꽃색으로 바뀌어요", 90, "base"),
            new Item("gold", "금빛 받침판", "내 탑 받침판이 금빛으로 바뀌어요", 100, "base"),
            // 배경
            new Item("petals", "꽃잎 배경", "내 탑 뒤로 벚꽃잎이 날려요", 150, "bg"),
            new Item("sunset", "노을 배경", "내 탑 뒤로 노을이 져요", 200, "bg"),
            new Item("night", "밤하늘 배경", "내 탑 뒤로 달과 별이 떠요", 250, "bg"),
            // 내 얼굴 꾸미기: 대화 화면의 내 얼굴 (시안 18 C, concept 11-129)
            new Item("hat", "여행 모자", "대화할 때 내 얼굴에 모자를 씌워요", 60, "face"),
            new Item("band", "머리띠", "대화할 때 내 얼굴에 머리띠를 해요", 50, "face"),
            new Item("roundglass", "둥근 안경", "대화할 때 내 얼굴에 둥근 안경을 씌워요", 70, "face"),
            new Item("scarf", "목도리", "대화할 때 내 얼굴에 목도리를 둘러요", 80, "face"),
            // 작품 액자: 작품 모음 · 자랑하기 그림 테두리
            new Item("woodframe", "나무 액자", "작품 모음과 자랑하기 그림에 나무 테두리를 둘러요", 80, "frame"),
            new Item("sakuraframe", "벚꽃 액자", "작품 모음과 자랑하기 그림에 벚꽃색 테두리를 둘러요", 120, "frame"),
            new Item("goldframe", "금 액자", "작품 모음과 자랑하기 그림에 금빛 테두리를 둘러요", 150, "frame"));
    static final Map<String, Integer> CRACK_AFTER = Map.of("slow", 3, "normal", 2, "fast", 1);

    private final ShopMapper shop;
    private final TowerMapper tower;
    private final PrefController.PrefMapper prefs;

    public ShopService(ShopMapper shop, TowerMapper tower, PrefController.PrefMapper prefs) {
        this.shop = shop;
        this.tower = tower;
        this.prefs = prefs;
    }

    static List<Mission> today(LocalDate day) {
        int d = (int) Math.floorMod(day.toEpochDay(), (long) ROTATE.size());
        int n = ROTATE.size();
        return List.of(TALK, ROTATE.get(d), ROTATE.get((d + 3) % n), ROTATE.get((d + 6) % n));
    }

    static List<Mission> week(LocalDate day) {
        long w = Math.floorDiv(monday(day).toEpochDay(), 7L);
        return List.of(WEEK, WEEK_ROTATE.get((int) Math.floorMod(w, (long) WEEK_ROTATE.size())));
    }

    static boolean weekly(Mission m) {
        return m == WEEK || WEEK_ROTATE.contains(m);
    }

    static LocalDate monday(LocalDate day) {
        return day.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    private int progress(String owner, String id, LocalDate day) {
        return switch (id) {
            case "talk" -> shop.finished(owner, day);
            case "review" -> shop.answered(owner, day);
            case "straight" -> shop.finishedStraight(owner, day);
            case "newplace" -> shop.newPlaces(owner, day);
            case "fix" -> shop.fixedOn(owner, day);
            case "meet" -> shop.metAgain(owner, day);
            case "reply" -> shop.finishedMode(owner, day, "reply");
            case "hear" -> shop.finishedMode(owner, day, "hear");
            case "review10" -> shop.answered(owner, day);
            case "drill" -> shop.drillRounds(owner, day);
            case "numbers" -> shop.numRounds(owner, day);
            case "nobounce" -> shop.finishedNoBounce(owner, day);
            case "weekdrill" -> shop.drillKindsSince(owner, monday(day));
            case "week5" -> shop.daysSince(owner, monday(day));
            case "weektalk" -> shop.finishedSince(owner, monday(day));
            case "weekplace" -> shop.newPlacesSince(owner, monday(day));
            default -> 0;
        };
    }

    private int total(String owner, String id) {
        return switch (id) {
            case "c-talk" -> shop.totalFinished(owner);
            case "c-place" -> shop.totalPlaces(owner);
            case "c-day" -> shop.daysSince(owner, LocalDate.of(2000, 1, 1));
            case "c-meet" -> shop.totalMet(owner);
            case "c-fix" -> shop.totalFixed(owner);
            case "c-word" -> shop.totalAnswered(owner);
            case "c-drill" -> shop.totalDrills(owner);
            case "c-art" -> shop.totalArts(owner);
            case "c-ear" -> shop.totalEar(owner);
            default -> 0;
        };
    }

    private static String reason(Challenge c, int t) {
        return "m:" + c.id() + ":" + c.targets()[t];
    }

    /** 아직 받지 않은 첫 단계 (다 받았으면 마지막 단계 + done) */
    private Map<String, Object> challengeRow(String owner, Challenge c, Set<String> claimed) {
        int t = 0;
        while (t < c.targets().length && claimed.contains(reason(c, t))) t++;
        boolean all = t >= c.targets().length;
        int at = all ? c.targets().length - 1 : t;
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("id", c.id());
        r.put("title", c.titleAt(at));
        r.put("target", c.targets()[at]);
        r.put("reward", c.rewards()[at]);
        r.put("kind", "challenge");
        r.put("unit", c.unit());
        r.put("step", at + 1);
        r.put("steps", c.targets().length);
        r.put("n", Math.min(c.targets()[at], total(owner, c.id())));
        r.put("claimed", all);
        return r;
    }

    private static String reason(Mission m, LocalDate day) {
        return "m:" + m.id() + ":" + (weekly(m) ? monday(day) : day);
    }

    /** 상점·미션 화면 한 번에 */
    public Map<String, Object> state(String owner) {
        LocalDate day = Who.today();
        Set<String> claimed = new HashSet<>(shop.recentClaims(owner));
        List<Map<String, Object>> missions = new ArrayList<>();
        for (Mission m : today(day)) missions.add(row(owner, m, day, claimed, "day"));
        for (Mission m : week(day)) missions.add(row(owner, m, day, claimed, "week"));
        Set<String> done = new HashSet<>(shop.challengeClaims(owner));
        for (Challenge c : CHALLENGES) missions.add(challengeRow(owner, c, done));
        Map<String, Map<String, Object>> inv = new HashMap<>();
        for (Map<String, Object> r : shop.inventory(owner)) inv.put(String.valueOf(r.get("item")), r);
        List<Map<String, Object>> items = new ArrayList<>();
        for (Item it : ITEMS) {
            Map<String, Object> r = inv.get(it.id());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", it.id());
            m.put("name", it.name());
            m.put("desc", it.desc());
            m.put("price", it.price());
            m.put("look", it.look());
            m.put("slot", it.slot());
            m.put("qty", r == null ? 0 : ((Number) r.get("qty")).intValue());
            m.put("equipped", r != null && Boolean.TRUE.equals(r.get("equipped")));
            items.add(m);
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("bricks", shop.balance(owner));
        out.put("missions", missions);
        out.put("items", items);
        out.put("guardDays", shop.guardDays(owner));
        out.put("today", day.toString());
        return out;
    }

    private Map<String, Object> row(String owner, Mission m, LocalDate day, Set<String> claimed, String kind) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("id", m.id());
        r.put("title", m.title());
        r.put("target", m.target());
        r.put("reward", m.reward());
        r.put("kind", kind);
        r.put("n", Math.min(m.target(), progress(owner, m.id(), day)));
        r.put("claimed", claimed.contains(reason(m, day)));
        return r;
    }

    @Transactional
    public Map<String, Object> claim(String owner, String id) {
        LocalDate day = Who.today();
        Challenge ch = CHALLENGES.stream().filter(c -> c.id().equals(id)).findFirst().orElse(null);
        if (ch != null) {
            Set<String> done = new HashSet<>(shop.challengeClaims(owner));
            int t = 0;
            while (t < ch.targets().length && done.contains(reason(ch, t))) t++;
            if (t >= ch.targets().length) throw new ApiException(HttpStatus.CONFLICT, "이미 받았어요.");
            if (total(owner, ch.id()) < ch.targets()[t]) throw new ApiException(HttpStatus.BAD_REQUEST, "아직 다 하지 않았어요.");
            if (shop.log(owner, ch.rewards()[t], reason(ch, t)) == 0) throw new ApiException(HttpStatus.CONFLICT, "이미 받았어요.");
            shop.addBricks(owner, ch.rewards()[t]);
            return state(owner);
        }
        Mission m = java.util.stream.Stream.concat(today(day).stream(), week(day).stream()).filter(x -> x.id().equals(id)).findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "오늘 미션이 아니에요."));
        if (progress(owner, m.id(), day) < m.target()) throw new ApiException(HttpStatus.BAD_REQUEST, "아직 다 하지 않았어요.");
        if (shop.log(owner, m.reward(), reason(m, day)) == 0) throw new ApiException(HttpStatus.CONFLICT, "이미 받았어요.");
        shop.addBricks(owner, m.reward());
        return state(owner);
    }

    @Transactional
    public Map<String, Object> buy(String owner, String id) {
        Item it = ITEMS.stream().filter(x -> x.id().equals(id)).findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "물건을 찾지 못했어요."));
        int bricks = shop.lockBalance(owner);
        if (it.look() && shop.inventory(owner).stream().anyMatch(r -> it.id().equals(r.get("item")) && ((Number) r.get("qty")).intValue() > 0)) {
            throw new ApiException(HttpStatus.CONFLICT, "이미 가지고 있어요.");
        }
        if (bricks < it.price()) throw new ApiException(HttpStatus.BAD_REQUEST, "브릭이 모자라요.");
        shop.addBricks(owner, -it.price());
        shop.log(owner, -it.price(), "buy:" + it.id());
        if (it.look()) offSlot(owner, it);
        shop.addItem(owner, it.id(), 1, it.look());
        return state(owner);
    }

    /** 같은 자리(꼭대기·받침판·배경)에 쓰던 꾸미기를 빼요 */
    private void offSlot(String owner, Item it) {
        List<String> same = ITEMS.stream().filter(x -> it.slot().equals(x.slot()) && !x.id().equals(it.id())).map(Item::id).toList();
        shop.unequip(owner, same);
    }

    /** 쉬어가기권 쓰기: 오늘부터 14일 안의 하루 */
    @Transactional
    public Map<String, Object> useRest(String owner, LocalDate day) {
        LocalDate today = Who.today();
        if (day == null || day.isBefore(today) || day.isAfter(today.plusDays(14))) throw new ApiException(HttpStatus.BAD_REQUEST, "오늘부터 14일 안에서 골라 주세요.");
        if (shop.guardDays(owner).stream().anyMatch(g -> day.toString().equals(g.get("day")))) throw new ApiException(HttpStatus.CONFLICT, "그날은 이미 쉬어가는 날이에요.");
        // 날짜를 먼저 잡아요: 같은 날을 동시에 두 번 보내도 쉬어가기권은 한 장만 (못 쓰면 되돌려요)
        if (shop.guard(owner, day, "rest") == 0) throw new ApiException(HttpStatus.CONFLICT, "그날은 이미 쉬어가는 날이에요.");
        if (shop.useOne(owner, "rest") == 0) throw new ApiException(HttpStatus.BAD_REQUEST, "쉬어가기권이 없어요.");
        return state(owner);
    }

    @Transactional
    public Map<String, Object> equip(String owner, String id, boolean on) {
        Item it = ITEMS.stream().filter(x -> x.id().equals(id) && x.look()).findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "꾸미기 물건이 아니에요."));
        if (on && shop.inventory(owner).stream().noneMatch(r -> id.equals(r.get("item")) && ((Number) r.get("qty")).intValue() > 0)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "가지고 있지 않아요.");
        }
        if (on) offSlot(owner, it); // 같은 자리에 있던 꾸미기는 빼요
        if (shop.equip(owner, id, on) == 0) throw new ApiException(HttpStatus.BAD_REQUEST, "가지고 있지 않아요.");
        return state(owner);
    }

    /**
     * 방어권 저절로 쓰기: 마지막으로 공부한(또는 지켜진) 날 다음부터 어제까지 쉰 날이
     * 금이 갈 만큼(쌓는 속도의 crackAfter) 이어지면, 금이 가는 바로 그날을 방어권으로 지켜요
     */
    @Transactional
    public void applyShields(String owner) {
        List<String> active = tower.activeDays(owner);
        if (active.isEmpty()) return;
        int shields = shop.inventory(owner).stream().filter(r -> "shield".equals(r.get("item")))
                .mapToInt(r -> ((Number) r.get("qty")).intValue()).sum();
        if (shields <= 0) return;
        TreeSet<LocalDate> covered = new TreeSet<>();
        for (String d : active) covered.add(LocalDate.parse(d));
        for (Map<String, Object> g : shop.guardDays(owner)) covered.add(LocalDate.parse(String.valueOf(g.get("day"))));
        LocalDate yesterday = Who.today().minusDays(1);
        LocalDate last = covered.floor(yesterday);
        if (last == null) return;
        int crackAfter = CRACK_AFTER.getOrDefault(PrefController.speedOf(prefs, owner), 2);
        while (shields > 0) {
            LocalDate crackDay = last.plusDays(crackAfter);
            if (crackDay.isAfter(yesterday)) break;
            if (shop.useOne(owner, "shield") == 0) break;
            shop.guard(owner, crackDay, "shield");
            shields--;
            last = crackDay;
        }
    }

    public Map<String, Object> towerExtras(String owner) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("guardDays", shop.guardDays(owner));
        List<String> looks = new ArrayList<>();
        int shields = 0;
        for (Map<String, Object> r : shop.inventory(owner)) {
            if (Boolean.TRUE.equals(r.get("equipped")) && ((Number) r.get("qty")).intValue() > 0) looks.add(String.valueOf(r.get("item")));
            if ("shield".equals(r.get("item"))) shields = ((Number) r.get("qty")).intValue();
        }
        m.put("looks", looks);
        m.put("shields", shields);
        return m;
    }

    /** 가입·로그인: 둘러보기(v:)의 브릭·물건·지켜진 날을 계정(u:)으로 */
    @Transactional
    public void claimOwner(String from, String to) {
        shop.mergeWallet(from, to);
        shop.deleteWallet(from);
        shop.moveLog(from, to);
        shop.deleteLog(from);
        shop.mergeInventory(from, to);
        shop.deleteInventory(from);
        shop.copyGuards(from, to);
        shop.deleteGuards(from);
    }

    @Transactional
    public void deleteOwner(String owner) {
        shop.deleteWallet(owner);
        shop.deleteLog(owner);
        shop.deleteInventory(owner);
        shop.deleteGuards(owner);
    }
}
