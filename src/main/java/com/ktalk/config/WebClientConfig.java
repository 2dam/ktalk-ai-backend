package com.ktalk.config;

import io.netty.channel.ChannelOption;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;

@Configuration
public class WebClientConfig {

    // 외부 API(Gemini, YouTube, 우리말샘 등)가 응답하지 않으면 요청 스레드가
    // 무한정 매달리므로 연결/응답 타임아웃을 반드시 건다.
    private HttpClient httpClient(Duration responseTimeout) {
        return HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 5_000)
                .responseTimeout(responseTimeout);
    }

    @Bean
    public WebClient webClient() {
        return WebClient.builder()
                .clientConnector(new ReactorClientHttpConnector(httpClient(Duration.ofSeconds(60))))
                .defaultHeader(HttpHeaders.USER_AGENT, "KTalk-AI-Backend/1.0")
                .codecs(configurer -> configurer.defaultCodecs().maxInMemorySize(2 * 1024 * 1024))
                .build();
    }

    // 음성 파일 등 대용량 요청용 (최대 20MB)
    @Bean
    @Qualifier("audioWebClient")
    public WebClient audioWebClient() {
        return WebClient.builder()
                .clientConnector(new ReactorClientHttpConnector(httpClient(Duration.ofSeconds(120))))
                .defaultHeader(HttpHeaders.USER_AGENT, "KTalk-AI-Backend/1.0")
                .codecs(configurer -> configurer.defaultCodecs().maxInMemorySize(20 * 1024 * 1024))
                .build();
    }
}
