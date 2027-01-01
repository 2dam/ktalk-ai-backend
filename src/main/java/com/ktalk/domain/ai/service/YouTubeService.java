package com.ktalk.domain.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class YouTubeService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${youtube.api.key}")
    private String apiKey;

    public List<VideoInfo> searchVideos(String query, int maxResults, boolean preferShort) {
        return searchVideos(query, maxResults, preferShort, null);
    }

    // preferShort: 특정 대사/가사 하나만 담긴 짧은 클립(쇼츠, 하이라이트)을 우선적으로 찾고 싶을 때 사용.
    // 유튜브 API는 특정 순간의 타임스탬프를 알려주지 않으므로, 이미 그 부분만 잘라서 올라온
    // 4분 미만 영상(주로 쇼츠/하이라이트)을 우선 검색하는 방식으로 근접하게 구현한다.
    //
    // keyword: YouTube 검색 자체는 제목/설명 관련도로 순위를 매길 뿐 자막 속 실제 대사를 검색하지
    // 않는다. 핵심어와 무관한 인기 영상이 섞여 들어오므로, keyword가 주어지면 제목 또는 설명에
    // 핵심어가 실제로 포함된 결과만 남긴다 (자막 검증은 아니지만 최소한의 확인).
    //   1) 핵심어를 따옴표로 묶은 정확 검색을 먼저 시도한다.
    //   2) 필터 후 결과가 모자라면 일반 검색으로 후보를 더 가져와 같은 필터를 적용한다.
    //   3) 그래도 0개면 무관한 영상으로 채우지 않고 빈 목록을 반환한다.
    //      (프런트가 "찾지 못했어요" 빈 상태를 정직하게 보여준다.)
    // 정렬은 제목 포함을 1순위, 설명 포함을 2순위로 한다.
    // keyword가 없는 호출(캐릭터 대화, 클립 학습)은 기존 동작 그대로다.
    public List<VideoInfo> searchVideos(String query, int maxResults, boolean preferShort, String keyword) {
        boolean filtering = keyword != null && !keyword.isBlank();

        try {
            if (!filtering) {
                List<VideoInfo> videos = fetch(query, maxResults, preferShort);
                log.info("YouTube 검색 완료: query={}, count={}", query, videos.size());
                return videos;
            }

            String trimmedKeyword = keyword.strip();
            int fetchCount = Math.min(Math.max(maxResults * 5, 20), 50);

            // 1차: 핵심어 정확 검색
            Map<String, VideoInfo> candidates = new LinkedHashMap<>();
            for (VideoInfo v : fetch(exactQuery(query, trimmedKeyword), fetchCount, preferShort)) {
                candidates.putIfAbsent(v.videoId(), v);
            }
            List<VideoInfo> matched = filterAndRank(new ArrayList<>(candidates.values()), trimmedKeyword);

            // 2차: 모자라면 일반 검색으로 후보를 더 가져와 같은 필터 적용
            if (matched.size() < maxResults) {
                for (VideoInfo v : fetch(query, fetchCount, preferShort)) {
                    candidates.putIfAbsent(v.videoId(), v);
                }
                matched = filterAndRank(new ArrayList<>(candidates.values()), trimmedKeyword);
            }

            List<VideoInfo> result = matched.stream().limit(maxResults).toList();
            log.info("YouTube 검색 완료: query={}, keyword={}, fetched={}, matched={}",
                    query, keyword, candidates.size(), result.size());
            return result;
        } catch (Exception e) {
            log.error("YouTube API 호출 실패: {}", e.getMessage(), e);
            throw new RuntimeException("YouTube 검색 실패: " + e.getMessage());
        }
    }

    // 검색어 안의 핵심어를 따옴표로 묶어 정확히 그 표현이 들어간 영상만 찾게 한다.
    // 검색어에 핵심어가 없으면 앞에 붙인다.
    private String exactQuery(String query, String keyword) {
        String quoted = "\"" + keyword + "\"";
        if (query.contains(keyword)) {
            return query.replace(keyword, quoted);
        }
        return quoted + " " + query;
    }

    // 제목에 핵심어가 있으면 1순위, 설명에만 있으면 2순위. 둘 다 없으면 제외.
    // 핵심어가 문장/표현이면 핵심 단어(2자 이상) 전부가 들어 있어야 통과한다.
    private List<VideoInfo> filterAndRank(List<VideoInfo> videos, String keyword) {
        List<String> terms = coreTerms(keyword);
        List<VideoInfo> titleMatched = new ArrayList<>();
        List<VideoInfo> descriptionMatched = new ArrayList<>();

        for (VideoInfo v : videos) {
            if (containsAllTerms(v.title(), terms)) {
                titleMatched.add(v);
            } else if (containsAllTerms(v.description(), terms)) {
                descriptionMatched.add(v);
            }
        }

        List<VideoInfo> ranked = new ArrayList<>(titleMatched);
        ranked.addAll(descriptionMatched);
        return ranked;
    }

    private List<String> coreTerms(String keyword) {
        List<String> terms = new ArrayList<>();
        for (String token : keyword.toLowerCase(Locale.ROOT).split("[^\\p{L}\\p{N}]+")) {
            if (token.length() >= 2) {
                terms.add(token);
            }
        }
        // 한 글자 핵심어 등 토큰이 안 남으면 원문 전체를 기준으로 검사한다.
        if (terms.isEmpty()) {
            terms.add(keyword.strip().toLowerCase(Locale.ROOT));
        }
        return terms;
    }

    // 공백·문장부호 차이를 무시하고 포함 여부를 본다 (예: 제목 "응원 봉"도 "응원봉"으로 인정).
    private boolean containsAllTerms(String text, List<String> terms) {
        String normalized = normalize(text);
        for (String term : terms) {
            if (!normalized.contains(normalize(term))) {
                return false;
            }
        }
        return true;
    }

    private String normalize(String text) {
        return text.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}]", "");
    }

    private List<VideoInfo> fetch(String query, int maxResults, boolean preferShort) throws Exception {
        String effectiveQuery = preferShort ? query + " shorts" : query;
        String response = webClient.get()
                .uri(uriBuilder -> {
                    uriBuilder
                            .scheme("https")
                            .host("www.googleapis.com")
                            .path("/youtube/v3/search")
                            .queryParam("part", "snippet")
                            .queryParam("q", effectiveQuery)
                            .queryParam("maxResults", maxResults)
                            .queryParam("type", "video")
                            .queryParam("key", apiKey);
                    if (preferShort) {
                        uriBuilder.queryParam("videoDuration", "short");
                    }
                    return uriBuilder.build();
                })
                .retrieve()
                .bodyToMono(String.class)
                .block();

        JsonNode root = objectMapper.readTree(response);
        JsonNode items = root.path("items");
        List<VideoInfo> videos = new ArrayList<>();

        for (JsonNode item : items) {
            JsonNode snippet = item.path("snippet");
            String videoId = item.path("id").path("videoId").asText();
            String title = snippet.path("title").asText();
            String description = snippet.path("description").asText();
            String thumbnailUrl = snippet.path("thumbnails").path("high").path("url").asText();
            String channelName = snippet.path("channelTitle").asText();

            videos.add(new VideoInfo(videoId, title, description, thumbnailUrl, channelName, true));
        }
        return videos;
    }

    public record VideoInfo(String videoId, String title, String description, String thumbnailUrl,
                             String channelName, boolean matched) {}
}
