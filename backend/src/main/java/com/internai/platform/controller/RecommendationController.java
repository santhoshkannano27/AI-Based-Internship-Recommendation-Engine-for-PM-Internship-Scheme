package com.internai.platform.controller;

import com.internai.platform.dto.PlatformDtos.*;
import com.internai.platform.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @PostMapping("/generate")
    public ResponseEntity<RecommendationSummaryResponse> generate(
            Authentication auth,
            @RequestParam(required = false) Integer topN
    ) {
        return ResponseEntity.ok(recommendationService.generateAndPersistRecommendations(auth.getName(), topN));
    }

    @GetMapping
    public ResponseEntity<List<RecommendationItemResponse>> getSaved(Authentication auth) {
        return ResponseEntity.ok(recommendationService.getSavedRecommendations(auth.getName()));
    }

    @GetMapping("/skill-gap")
    public ResponseEntity<Map<String, Object>> skillGap(
            Authentication auth,
            @RequestParam(required = false) Long internshipId
    ) {
        return ResponseEntity.ok(recommendationService.analyzeSkillGap(auth.getName(), internshipId));
    }
}
