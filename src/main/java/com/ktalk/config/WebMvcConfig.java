package com.ktalk.config;

import com.ktalk.global.web.AiUsageInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

@Configuration
@RequiredArgsConstructor
public class WebMvcConfig implements WebMvcConfigurer {

    private final AiUsageInterceptor aiUsageInterceptor;

    // 비용이 드는 AI 호출만 월간 한도 대상이다. TTS는 TTSRateLimitService(분당)가 따로 막고,
    // 그 외 학습/조회 API는 제한하지 않는다.
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(aiUsageInterceptor).addPathPatterns(
                "/api/ai/generate",
                "/api/ai/dialogue/**",
                "/api/ai/quiz/generate",
                "/api/ai/guided-learning/**",
                "/api/ai/phrase-match",
                "/api/ai/pronunciation-coach",
                "/api/ai/voice-match");
    }

    // SPA fallback: /hangul, /topik 같은 프론트엔드 라우트에 직접 접속하거나
    // 새로고침하면 정적 파일이 없어 500이 나던 문제를 막는다.
    // 실제 정적 파일이 있으면 그대로 서빙하고, 확장자 없는 비-API 경로만
    // index.html로 넘겨 프론트엔드 라우터가 처리하게 한다.
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        Resource requested = location.createRelative(resourcePath);
                        if (requested.exists() && requested.isReadable()) {
                            return requested;
                        }
                        if (resourcePath.startsWith("api/")
                                || resourcePath.startsWith("oauth2/")
                                || resourcePath.startsWith("login/")
                                || resourcePath.startsWith("actuator/")
                                || resourcePath.contains(".")) {
                            return null;
                        }
                        return new ClassPathResource("/static/index.html");
                    }
                });
    }
}
