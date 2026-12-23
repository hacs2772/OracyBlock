package com.oracyblock.user;

import com.oracyblock.common.ApiException;
import com.oracyblock.common.Who;
import com.oracyblock.shop.ShopService;
import com.oracyblock.push.PushMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class UserService {

    private final UserMapper users;
    private final ShopService shop;
    private final PushMapper push;
    private final com.oracyblock.phrase.PhraseController.PhraseMapper phrases;
    private final com.oracyblock.trip.TripController.TripMapper trips;
    private final com.oracyblock.numbers.NumbersController.NumMapper nums;
    private final com.oracyblock.challenge.ChallengeController.ChallengeMapper challenges;
    private final com.oracyblock.drill.DrillController.DrillMapper drills;
    private final com.oracyblock.pal.PalController.PalMapper pals;
    private final com.oracyblock.keep.KeepMapper keep;

    public UserService(UserMapper users, ShopService shop, PushMapper push, com.oracyblock.phrase.PhraseController.PhraseMapper phrases,
                       com.oracyblock.trip.TripController.TripMapper trips, com.oracyblock.numbers.NumbersController.NumMapper nums,
                       com.oracyblock.challenge.ChallengeController.ChallengeMapper challenges,
                       com.oracyblock.drill.DrillController.DrillMapper drills,
                       com.oracyblock.pal.PalController.PalMapper pals, com.oracyblock.keep.KeepMapper keep) {
        this.keep = keep;
        this.pals = pals;
        this.drills = drills;
        this.nums = nums;
        this.challenges = challenges;
        this.push = push;
        this.phrases = phrases;
        this.trips = trips;
        this.users = users;
        this.shop = shop;
    }

    /** 화면에 돌려줄 내 정보 (비밀번호는 빼고) */
    public static Map<String, Object> view(Map<String, Object> u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.get("id"));
        m.put("email", u.get("email"));
        m.put("nickname", u.get("nickname"));
        m.put("role", u.get("role"));
        m.put("level", u.get("level"));
        m.put("createdAt", u.get("createdAt"));
        return m;
    }

    public Map<String, Object> get(long id) {
        Map<String, Object> u = users.findById(id);
        if (u == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "계정을 찾지 못했어요. 다시 로그인해 주세요.");
        return u;
    }

    /** 가입하지 않고 이 기기에서 한 대화·단어·고칠 곳을 계정으로 옮겨요 */
    @Transactional
    public void claim(String visitorId, long userId) {
        moveAll("v:" + visitorId, "u:" + userId, userId);
        users.linkVisit(visitorId, Who.today(), userId);
        keep.dropCode(visitorId); // 기록이 계정으로 갔으니 옮기기 번호는 못 쓰게 (concept 11-147)
    }

    /** 다른 휴대폰의 방문자 번호를 같이 쓰게 됐을 때: 이 휴대폰에서 따로 한 것을 그 번호에 합쳐요 (concept 11-147) */
    @Transactional
    public void join(String visitorId, String toVisitorId) {
        if (visitorId.equals(toVisitorId)) return;
        moveAll("v:" + visitorId, "v:" + toVisitorId, null);
        keep.dropCode(visitorId);
    }

    private void moveAll(String from, String to, Long userId) {
        users.movePlays(from, to, userId);
        users.moveFixes(from, to);
        users.copyWords(from, to);
        users.deleteWords(from);
        users.moveAnswers(from, to);
        users.copyPref(from, to);
        users.deletePref(from);
        shop.claimOwner(from, to);
        push.claimOwner(from, to); // 알림 받는 기기도 계정으로
        phrases.copyOwner(from, to); // 바로 쓰기에 남긴 문장
        phrases.deleteOwner(from);
        trips.claimOwner(from, to); // 여행에서 고른 말 (concept 11-91)
        trips.deleteOwner(from);
        nums.claimOwner(from, to); // 숫자 귀 (concept 11-93)
        challenges.claimOwner(from, to); // 친구에게 도전장 (concept 11-95)
        challenges.claimPlays(from, to);
        challenges.deletePlays(from);
        drills.claimOwner(from, to); // 짧은 연습 (concept 11-96~98)
        // 여행 짝 (concept 11-131): 계정에 짝이 없을 때만 이 기기의 짝을 옮겨요. 계정에 이미 짝이 있으면 이 기기 짝은 끊어요
        if (pals.palOf(to) == null) {
            pals.moveOwner(from, to);
            pals.movePal(from, to);
        } else {
            pals.dropPal(from);
        }
        if (pals.inviteOf(to) == null && pals.palOf(to) == null) pals.moveInvite(from, to);
        else pals.dropInvite(from);
        // 휴대폰에만 있던 것의 사본: 받는 쪽에 없을 때만 옮겨요. 있으면 웹이 이 휴대폰 것과 합쳐요 (concept 11-147)
        keep.moveOwner(from, to);
        keep.deleteOwner(from);
    }

    @Transactional
    public void delete(long userId) {
        String owner = new Who(userId, "").owner();
        users.deleteWords(owner);
        users.deleteAnswers(owner);
        users.deleteFixes(owner);
        users.deletePref(owner);
        shop.deleteOwner(owner);
        push.deleteOwner(owner);
        phrases.deleteOwner(owner);
        trips.deleteOwner(owner);
        nums.deleteOwner(owner);
        challenges.deletePlays(owner);
        challenges.deleteOwner(owner);
        drills.deleteOwner(owner);
        pals.dropPal(owner); // 여행 짝 (concept 11-131)
        pals.dropInvite(owner);
        keep.deleteOwner(owner);
        users.delete(userId); // 대화 기록은 함께 지워짐 (ON DELETE CASCADE)
    }

    public static String cleanNickname(String raw) {
        String n = raw == null ? "" : raw.strip().replaceAll("\\s+", " ");
        if (n.length() < 2 || n.length() > 12) throw new ApiException(HttpStatus.BAD_REQUEST, "닉네임은 2~12자로 적어 주세요.");
        if (n.matches(".*[<>\"'`].*")) throw new ApiException(HttpStatus.BAD_REQUEST, "닉네임에 쓸 수 없는 글자가 있어요.");
        return n;
    }
}
