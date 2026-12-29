package com.ktalk.domain.analytics.controller;

import com.ktalk.domain.analytics.entity.VisitLog;
import com.ktalk.domain.analytics.repository.VisitLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 일일 방문자 수 집계.
 * - POST /api/analytics/visit : 프론트엔드가 세션당 한 번 호출해 방문을 기록한다.
 * - GET  /api/analytics/daily?days=7 : 날짜별 순 방문자 수. X-Admin-Key 헤더가
 *   환경변수 ANALYTICS_ADMIN_KEY와 일치할 때만 응답한다.
 */
@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final VisitLogRepository visitLogRepository;

    @Value("${ANALYTICS_ADMIN_KEY:}")
    private String adminKey;

    public record VisitRequest(String visitorKey, Long userId, String path) {
    }

    @PostMapping("/visit")
    public ResponseEntity<Void> recordVisit(@RequestBody VisitRequest request) {
        if (request.visitorKey() == null || request.visitorKey().isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        VisitLog log = new VisitLog();
        log.setVisitorKey(request.visitorKey().substring(0, Math.min(64, request.visitorKey().length())));
        log.setUserId(request.userId());
        if (request.path() != null) {
            log.setPath(request.path().substring(0, Math.min(200, request.path().length())));
        }
        visitLogRepository.save(log);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/daily")
    public ResponseEntity<List<Map<String, Object>>> daily(
            @RequestParam(defaultValue = "7") int days,
            @RequestHeader(value = "X-Admin-Key", required = false) String key) {
        if (adminKey == null || adminKey.isBlank() || !adminKey.equals(key)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        int range = Math.max(1, Math.min(days, 90));
        LocalDate to = LocalDate.now();
        LocalDate from = to.minusDays(range - 1L);

        Map<LocalDate, Map<String, Object>> byDate = new LinkedHashMap<>();
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("date", d.toString());
            row.put("visitors", 0L);
            row.put("visits", 0L);
            byDate.put(d, row);
        }
        for (Object[] r : visitLogRepository.dailyStats(from, to)) {
            Map<String, Object> row = byDate.get((LocalDate) r[0]);
            if (row != null) {
                row.put("visitors", ((Number) r[1]).longValue());
                row.put("visits", ((Number) r[2]).longValue());
            }
        }
        return ResponseEntity.ok(new ArrayList<>(byDate.values()));
    }
}
