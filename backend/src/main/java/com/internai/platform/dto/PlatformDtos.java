package com.internai.platform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class PlatformDtos {

    public record ApplyRequest(
            @NotNull Long internshipId,
            String coverNote
    ) {}

    public record UpdateStatusRequest(
            @NotBlank String status,
            String adminRemarks
    ) {}

    public record ApplicationResponse(
            Long id,
            Long studentProfileId,
            String studentName,
            String studentEmail,
            String collegeName,
            Long internshipId,
            String internshipTitle,
            String companyName,
            String location,
            String workMode,
            String category,
            BigDecimal stipendMonthly,
            String status,
            BigDecimal matchScoreAtApply,
            String coverNote,
            String adminRemarks,
            LocalDateTime appliedAt,
            LocalDateTime updatedAt
    ) {}

    public record NotificationResponse(
            Long id,
            String title,
            String message,
            String type,
            boolean read,
            Long relatedEntityId,
            String relatedEntityType,
            LocalDateTime createdAt
    ) {}

    public record BroadcastNotificationRequest(
            @NotBlank String title,
            @NotBlank String message,
            String type
    ) {}

    public record RecommendationItemResponse(
            Long internshipId,
            String title,
            String companyName,
            String category,
            String location,
            String workMode,
            BigDecimal stipendMonthly,
            String durationLabel,
            BigDecimal compatibilityScore,
            BigDecimal technicalScore,
            BigDecimal educationScore,
            BigDecimal interestScore,
            BigDecimal locationScore,
            BigDecimal experienceScore,
            BigDecimal otherScore,
            BigDecimal tfidfSimilarity,
            List<String> matchingSkills,
            List<String> missingSkills,
            List<String> relatedSkills,
            String explanation,
            Map<String, Object> scoreBreakdown,
            boolean saved,
            boolean applied
    ) {}

    public record RecommendationSummaryResponse(
            String algorithm,
            Map<String, Integer> weights,
            int totalEvaluated,
            List<String> normalizedStudentSkills,
            List<RecommendationItemResponse> recommendations,
            LocalDateTime generatedAt
    ) {}

    public record AdminStatsResponse(
            long totalStudents,
            long totalInternships,
            long activeInternships,
            long totalApplications,
            long totalRecommendationsGenerated,
            Map<String, Long> applicationsByStatus,
            List<Map<String, Object>> internshipsByCategory,
            List<ApplicationResponse> recentApplications
    ) {}

    public record StudentDashboardResponse(
            String studentName,
            long totalAvailableInternships,
            long recommendedCount,
            long appliedCount,
            long savedCount,
            long unreadNotifications,
            int profileCompletion,
            Map<String, Long> applicationsByStatus,
            List<Map<String, Object>> internshipsByCategory,
            List<Map<String, Object>> skillDistribution,
            List<InternshipDtos.InternshipResponse> upcomingDeadlines,
            List<RecommendationItemResponse> topRecommendations,
            List<NotificationResponse> recentNotifications,
            List<ApplicationResponse> recentApplications
    ) {}
}
