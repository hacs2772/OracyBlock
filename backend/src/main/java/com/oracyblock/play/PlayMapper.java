package com.oracyblock.play;

import org.apache.ibatis.annotations.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Mapper
public interface PlayMapper {

    @Insert("INSERT INTO play (owner, user_id, visitor_id, talk_id, level, mode) VALUES (#{owner}, #{userId}, #{visitorId}, #{talkId}, #{level}, #{mode})")
    @Options(useGeneratedKeys = true, keyProperty = "id", keyColumn = "id")
    void insert(NewPlay p);

    @Select("SELECT owner, talk_id AS \"talkId\", finished_at IS NOT NULL AS finished FROM play WHERE id = #{id}")
    Map<String, Object> ownerOf(@Param("id") long id);

    @Update("""
        UPDATE play SET finished_at = now(), day = #{day}, crooked = #{f.crooked}, bounces = #{f.bounces}, hints = #{f.hints},
          speak_n = #{f.speakN}, write_n = #{f.writeN}, choose_n = #{f.chooseN}, ok_n = #{f.okN}, near_n = #{f.nearN},
          rescue_n = #{f.rescueN}, bricks = #{f.bricks}, day_cap = #{dayCap}, noise = #{noise},
          ear = #{ear}, ear_peek = #{earPeek}
        WHERE id = #{id} AND finished_at IS NULL
        """)
    int finish(@Param("id") long id, @Param("day") LocalDate day, @Param("dayCap") int dayCap, @Param("noise") Integer noise,
               @Param("ear") Integer ear, @Param("earPeek") Integer earPeek, @Param("f") PlayController.FinishRequest f);

    @Update("UPDATE play SET last_turn = GREATEST(COALESCE(last_turn, -1), #{turn}) WHERE id = #{id} AND owner = #{owner} AND finished_at IS NULL")
    void reach(@Param("id") long id, @Param("owner") String owner, @Param("turn") int turn);

    @Select("SELECT COUNT(*) FROM play WHERE owner = #{owner} AND day = #{today} AND finished_at IS NOT NULL")
    int finishedOn(@Param("owner") String owner, @Param("today") LocalDate today);

    @Select("SELECT COUNT(*) FROM word_answer WHERE owner = #{owner} AND day = #{today}")
    int answersOn(@Param("owner") String owner, @Param("today") LocalDate today);

    /** 끝낸 대화 수 전체 (받는 기록은 300판까지라 따로 세요) */
    @Select("SELECT COUNT(*) FROM play WHERE owner = #{owner} AND finished_at IS NOT NULL")
    int finishedTotal(@Param("owner") String owner);

    @Insert("INSERT INTO turn_stat (play_id, talk_id, turn_idx, wrong, skipped, hint, near, variant) VALUES (#{playId}, #{talkId}, #{turnIdx}, #{wrong}, #{skipped}, #{hint}, #{near}, #{variant})")
    void insertTurn(@Param("playId") long playId, @Param("talkId") String talkId, @Param("turnIdx") int turnIdx,
                    @Param("wrong") int wrong, @Param("skipped") boolean skipped, @Param("hint") boolean hint, @Param("near") boolean near,
                    @Param("variant") Integer variant);

    @Insert("INSERT INTO fix_item (owner, play_id, turn_idx, kind, prev) VALUES (#{owner}, #{playId}, #{turnIdx}, #{kind}, #{prev})")
    void insertFix(@Param("owner") String owner, @Param("playId") long playId, @Param("turnIdx") int turnIdx,
                   @Param("kind") String kind, @Param("prev") String prev);

    @Insert("""
        INSERT INTO word (owner, word_key, ko, mean, say, stage, due_day, missed)
        VALUES (#{owner}, #{w.key}, #{w.ko}, #{w.mean}, #{w.say}, #{stage}, #{due}, #{missedInc})
        ON CONFLICT (owner, word_key) DO UPDATE SET
          stage = CASE WHEN #{missedInc} > 0 THEN 0 ELSE word.stage END,
          due_day = CASE WHEN #{missedInc} > 0 THEN LEAST(word.due_day, EXCLUDED.due_day) ELSE word.due_day END,
          missed = word.missed + #{missedInc},
          updated_at = now()
        """)
    void upsertWord(@Param("owner") String owner, @Param("w") PlayController.WordIn w, @Param("stage") int stage,
                    @Param("due") LocalDate due, @Param("missedInc") int missedInc);

    @Select("""
        SELECT id, talk_id AS "talkId", level, crooked, bounces, bricks, COALESCE(noise, 0) AS noise, ear, ear_peek AS "earPeek", to_char(day, 'YYYY-MM-DD') AS day,
          to_char(finished_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD"T"HH24:MI:SS"+09:00"') AS "finishedAt"
        FROM play WHERE id IN (
          (SELECT id FROM play WHERE owner = #{owner} AND finished_at IS NOT NULL ORDER BY finished_at DESC LIMIT 300)
          UNION
          (SELECT DISTINCT ON (talk_id) id FROM play WHERE owner = #{owner} AND finished_at IS NOT NULL ORDER BY talk_id, finished_at DESC)
        )
        ORDER BY finished_at DESC
        """)
    /** 끝낸 대화: 최근 300개 + 대화마다 가장 최근 하나 (오래 쓴 사람도 예전에 한 장소의 작품·학습 판이 사라지지 않게) */
    List<Map<String, Object>> finished(@Param("owner") String owner);

    /** 돌아보기 (concept 11-156): 끝낸 대화를 처음부터, 오래된 것부터. 브릭 기록은 달마다 맨 처음 둘만 (처음 알아들은 말) */
    @Select("""
        SELECT talk_id AS "talkId", to_char(day, 'YYYY-MM-DD') AS day, CASE WHEN rn <= 2 THEN bricks END AS bricks FROM (
          SELECT talk_id, day, bricks, finished_at, ROW_NUMBER() OVER (PARTITION BY date_trunc('month', day) ORDER BY finished_at) AS rn
          FROM play WHERE owner = #{owner} AND finished_at IS NOT NULL AND day IS NOT NULL
          ORDER BY finished_at DESC LIMIT 6000
        ) x ORDER BY finished_at
        """)
    List<Map<String, Object>> recap(@Param("owner") String owner);

    /** 그때와 지금 (concept 11-157): 오래 지났고 많이 튕긴 판과 차례마다 튕긴 수 "차례:튕김:말투,…" (많이 튕긴 것부터) */
    @Select("""
        SELECT p.talk_id AS "talkId", to_char(p.day, 'YYYY-MM-DD') AS day,
          string_agg(ts.turn_idx || ':' || ts.wrong || ':' || COALESCE(ts.variant, 0), ',' ORDER BY ts.turn_idx) AS turns
        FROM play p JOIN turn_stat ts ON ts.play_id = p.id
        WHERE p.owner = #{owner} AND p.finished_at IS NOT NULL AND p.day <= #{until} AND p.bounces > 3
        GROUP BY p.id ORDER BY SUM(ts.wrong) DESC, p.day LIMIT 60
        """)
    List<Map<String, Object>> then(@Param("owner") String owner, @Param("until") LocalDate until);

    @Select("SELECT COUNT(*) FROM fix_item WHERE owner = #{owner} AND fixed_at IS NULL")
    int openFixes(@Param("owner") String owner);

    @Select("SELECT COUNT(*) FILTER (WHERE due_day <= #{today}) AS due, COUNT(*) AS total FROM word WHERE owner = #{owner}")
    Map<String, Object> wordCounts(@Param("owner") String owner, @Param("today") LocalDate today);

    class NewPlay {
        public Long id;
        public String owner;
        public Long userId;
        public String visitorId;
        public String talkId;
        public int level;
        public String mode;

        public NewPlay(String owner, Long userId, String visitorId, String talkId, int level) {
            this.owner = owner;
            this.userId = userId;
            this.visitorId = visitorId;
            this.talkId = talkId;
            this.level = level;
        }
    }
}
