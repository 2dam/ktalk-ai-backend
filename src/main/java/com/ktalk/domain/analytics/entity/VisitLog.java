package com.ktalk.domain.analytics.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 방문 기록 한 건. 일일 방문자 수(DAU) 집계용.
 * visitorKey는 프론트엔드가 localStorage에 보관하는 익명 ID이며,
 * 같은 날 같은 visitorKey는 한 명의 방문자로 센다.
 */
@Entity
@Table(name = "visit_log", indexes = @Index(name = "idx_visit_log_date", columnList = "visitDate"))
@Getter
@Setter
@NoArgsConstructor
public class VisitLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 64)
    private String visitorKey;

    /** 로그인 상태로 방문했으면 사용자 ID, 아니면 null */
    private Long userId;

    @Column(length = 200)
    private String path;

    @Column(nullable = false)
    private LocalDate visitDate;

    @Column(nullable = false)
    private LocalDateTime visitedAt;

    @PrePersist
    void onCreate() {
        if (visitedAt == null) {
            visitedAt = LocalDateTime.now();
        }
        if (visitDate == null) {
            visitDate = visitedAt.toLocalDate();
        }
    }
}
