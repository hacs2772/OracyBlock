package com.oracyblock.push;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/** 저녁 알림의 한마디 (concept 11-155) */
class PushLinesTest {
    static final List<String> MET = List.of("guesthouse", "izakaya", "kissa", "kissa");

    @Test
    void 만난_사람을_하루_한_명씩_돌아가며_다_돌면_다음_말이에요() {
        assertTrue(PushLines.size() > 200);
        LocalDate d = LocalDate.of(2026, 12, 30);
        Set<String> people = new HashSet<>();
        Set<String> lines = new HashSet<>();
        for (int i = 0; i < 9; i++) {
            PushLines.Line l = PushLines.of("v:abc", MET, d.plusDays(i));
            assertEquals(l, PushLines.of("v:abc", MET, d.plusDays(i)));
            people.add(l.talkId());
            lines.add(l.talkId() + l.turn());
        }
        assertEquals(3, people.size());
        assertTrue(lines.size() >= 7, lines.toString());
    }

    @Test
    void 만난_사람이_없으면_한마디도_없어요() {
        assertNull(PushLines.of("v:abc", List.of(), LocalDate.of(2026, 12, 30)));
        assertNull(PushLines.of("v:abc", List.of("없는대화"), LocalDate.of(2026, 12, 30)));
    }

    @Test
    void 알림_내용은_휴대폰이_읽을_수_있는_모양이에요() {
        JsonNode n = JsonMapper.builder().build().readTree(PushService.json("이자카야 타나카 씨", "\"캄빠이!\"\n무슨 말일까요?", "/line/izakaya/6", 3));
        assertEquals("\"캄빠이!\"\n무슨 말일까요?", n.get("body").asString());
        assertEquals("/line/izakaya/6", n.get("url").asString());
        assertEquals(3, n.get("badge").asInt());
    }
}
