package com.internai.platform.controller;

import com.internai.platform.service.RecommendationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final RecommendationService recommendationService;

    public HealthController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "pm-internship-backend",
                "aiEngineStatus", recommendationService.isAiEngineHealthy() ? "UP" : "DOWN",
                "timestamp", LocalDateTime.now().toString()
        );
    }
}
