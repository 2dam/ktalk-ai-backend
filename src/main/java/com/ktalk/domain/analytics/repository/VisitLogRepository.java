package com.ktalk.domain.analytics.repository;

import com.ktalk.domain.analytics.entity.VisitLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface VisitLogRepository extends JpaRepository<VisitLog, Long> {

    /** 날짜별 순 방문자 수와 총 방문 횟수 */
    @Query("""
            SELECT v.visitDate, COUNT(DISTINCT v.visitorKey), COUNT(v)
            FROM VisitLog v
            WHERE v.visitDate BETWEEN :from AND :to
            GROUP BY v.visitDate
            ORDER BY v.visitDate
            """)
    List<Object[]> dailyStats(@Param("from") LocalDate from, @Param("to") LocalDate to);
}
