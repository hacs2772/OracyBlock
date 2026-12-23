package com.oracyblock.keep;

import org.apache.ibatis.annotations.*;

import java.time.OffsetDateTime;
import java.util.Map;

/** 탑 지키기 (concept 11-147): 휴대폰에만 있던 것의 서버 사본과 옮기기 번호 */
@Mapper
public interface KeepMapper {

    @Select("SELECT rev, data, to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS at FROM keep_copy WHERE owner = #{owner}")
    Map<String, Object> find(@Param("owner") String owner);

    @Select("SELECT rev FROM keep_copy WHERE owner = #{owner}")
    Long rev(@Param("owner") String owner);

    /** 처음 저장. 그 사이 다른 휴대폰이 먼저 넣었으면 0 */
    @Insert("INSERT INTO keep_copy (owner, data) VALUES (#{owner}, #{data}) ON CONFLICT (owner) DO NOTHING")
    int insert(@Param("owner") String owner, @Param("data") String data);

    /** 내가 본 판(rev) 그대로일 때만 고쳐요. 다른 휴대폰이 먼저 고쳤으면 0 */
    @Update("UPDATE keep_copy SET data = #{data}, rev = rev + 1, updated_at = now() WHERE owner = #{owner} AND rev = #{rev}")
    int update(@Param("owner") String owner, @Param("data") String data, @Param("rev") long rev);

    /** 계정·다른 번호로 옮길 때: 받는 쪽에 사본이 없을 때만 옮겨요 (있으면 웹이 이 휴대폰 것과 합쳐서 다시 보내요) */
    @Update("UPDATE keep_copy SET owner = #{to} WHERE owner = #{from} AND NOT EXISTS (SELECT 1 FROM keep_copy k WHERE k.owner = #{to})")
    void moveOwner(@Param("from") String from, @Param("to") String to);

    @Delete("DELETE FROM keep_copy WHERE owner = #{owner}")
    void deleteOwner(@Param("owner") String owner);

    // ---- 이 번호가 전에 쓰던 번호인지 ----
    @Select("SELECT EXISTS (SELECT 1 FROM play WHERE owner = #{owner}) OR EXISTS (SELECT 1 FROM keep_copy WHERE owner = #{owner})")
    boolean hasRecords(@Param("owner") String owner);

    @Select("SELECT EXISTS (SELECT 1 FROM play WHERE owner = #{owner})")
    boolean hasPlays(@Param("owner") String owner);

    /** 이 번호로 가입·로그인한 적이 있는지 (기록은 계정으로 갔어요) */
    @Select("SELECT EXISTS (SELECT 1 FROM visit_day WHERE visitor_id = #{visitorId} AND user_id IS NOT NULL)")
    boolean wasMember(@Param("visitorId") String visitorId);

    // ---- 옮기기 번호 ----
    @Delete("DELETE FROM move_code WHERE expires_at < now()")
    void sweepCodes();

    @Insert("""
        INSERT INTO move_code (visitor_id, code, expires_at) VALUES (#{visitorId}, #{code}, #{until})
        ON CONFLICT (visitor_id) DO UPDATE SET code = EXCLUDED.code, expires_at = EXCLUDED.expires_at
        """)
    void putCode(@Param("visitorId") String visitorId, @Param("code") String code, @Param("until") OffsetDateTime until);

    @Select("SELECT EXISTS (SELECT 1 FROM move_code WHERE code = #{code} AND visitor_id <> #{visitorId})")
    boolean codeTaken(@Param("code") String code, @Param("visitorId") String visitorId);

    @Select("SELECT visitor_id FROM move_code WHERE code = #{code} AND expires_at >= now()")
    String visitorOf(@Param("code") String code);

    /** 번호를 써요. 두 사람이 같은 때에 넣어도 한 사람만 1 */
    @Delete("DELETE FROM move_code WHERE code = #{code} AND visitor_id = #{visitorId}")
    int useCode(@Param("code") String code, @Param("visitorId") String visitorId);

    /** 이 번호로 만든 코드가 아직 남아 있는지 (쓰던 휴대폰 화면이 "새 휴대폰으로 갔어요"로 바뀌게) */
    @Select("SELECT EXISTS (SELECT 1 FROM move_code WHERE visitor_id = #{visitorId} AND code = #{code} AND expires_at >= now())")
    boolean codeAlive(@Param("visitorId") String visitorId, @Param("code") String code);

    @Delete("DELETE FROM move_code WHERE visitor_id = #{visitorId}")
    void dropCode(@Param("visitorId") String visitorId);
}
