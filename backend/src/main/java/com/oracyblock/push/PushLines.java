package com.oracyblock.push;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.*;

/**
 * 저녁 알림에 실을 한마디 (concept 11-155): 끝낸 대화의 상대가 한 말 하나.
 * 표(push-lines.json)는 웹의 대사로 만들어요: cd web && node scripts/push-lines.mjs
 */
final class PushLines {
    /** 대화 하나: 알림 제목에 쓸 이름과 그 사람이 한 말들 [차례, 한글 발음] */
    record Said(int turn, String ko) {}
    record Person(String name, List<Said> lines) {}
    record Line(String talkId, String name, int turn, String ko) {}

    private static final Map<String, Person> ALL = load();

    private PushLines() {}

    private static Map<String, Person> load() {
        try (InputStream in = PushLines.class.getResourceAsStream("/push-lines.json")) {
            Map<String, Person> out = new HashMap<>();
            for (Map.Entry<String, JsonNode> e : JsonMapper.builder().build().readTree(in).properties()) {
                List<Said> lines = new ArrayList<>();
                for (JsonNode l : e.getValue().get(1)) lines.add(new Said(l.get(0).asInt(), l.get(1).asString()));
                out.put(e.getKey(), new Person(e.getValue().get(0).asString(), lines));
            }
            return out;
        } catch (Exception e) {
            throw new IllegalStateException("알림 한마디 표를 읽지 못했어요", e);
        }
    }

    static int size() {
        return ALL.size();
    }

    /** 오늘의 한마디: 만난 사람을 하루 한 명씩 돌아가며, 다 돌면 그다음 말. 아직 만난 사람이 없으면 null */
    static Line of(String owner, Collection<String> talkIds, LocalDate today) {
        List<String> met = new TreeSet<>(talkIds).stream().filter(ALL::containsKey)
                .sorted(Comparator.comparingInt((String t) -> (owner + ":" + t).hashCode()).thenComparing(t -> t)).toList();
        if (met.isEmpty()) return null;
        long day = today.toEpochDay();
        String id = met.get((int) (day % met.size()));
        Person p = ALL.get(id);
        Said s = p.lines().get((int) (day / met.size() % p.lines().size()));
        return new Line(id, p.name(), s.turn(), s.ko());
    }
}
