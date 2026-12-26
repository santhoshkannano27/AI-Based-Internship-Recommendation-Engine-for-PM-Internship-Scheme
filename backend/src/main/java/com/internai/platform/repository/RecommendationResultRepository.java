package com.internai.platform.repository;

import com.internai.platform.entity.RecommendationResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RecommendationResultRepository extends JpaRepository<RecommendationResult, Long> {
    List<RecommendationResult> findByStudentProfileIdOrderByCompatibilityScoreDesc(Long studentProfileId);
    Optional<RecommendationResult> findByStudentProfileIdAndInternshipId(Long studentProfileId, Long internshipId);
    void deleteByStudentProfileId(Long studentProfileId);
    long countByStudentProfileId(Long studentProfileId);
}
