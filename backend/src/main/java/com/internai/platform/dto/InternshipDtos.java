package com.internai.platform.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class InternshipDtos {

    public record InternshipResponse(
            Long id,
            String internshipCode,
            String title,
            String companyName,
            String companyDescription,
            String description,
            String eligibilityCriteria,
            String educationalQualification,
            String minEducationLevel,
            Integer durationMonths,
            String durationLabel,
            String location,
            String workMode,
            BigDecimal stipendMonthly,
            LocalDate applicationDeadline,
            Integer availablePositions,
            String applicationUrl,
            String category,
            boolean active,
            boolean sampleData,
            String sourceNote,
            List<String> requiredSkills,
            List<String> preferredSkills,
            boolean saved,
            boolean applied,
            String applicationStatus,
            BigDecimal compatibilityScore
    ) {}

    public record InternshipRequest(
            String internshipCode,
            @NotBlank(message = "Title is required") String title,
            @NotBlank(message = "Company name is required") String companyName,
            String companyDescription,
            @NotBlank(message = "Description is required") String description,
            String eligibilityCriteria,
            @NotBlank(message = "Educational qualification is required") String educationalQualification,
            String minEducationLevel,
            @NotNull @Min(1) @Max(24) Integer durationMonths,
            String durationLabel,
            @NotBlank(message = "Location is required") String location,
            @NotBlank(message = "Work mode is required") String workMode,
            @NotNull @DecimalMin("0.0") BigDecimal stipendMonthly,
            @NotNull(message = "Application deadline is required") LocalDate applicationDeadline,
            @NotNull @Min(0) Integer availablePositions,
            String applicationUrl,
            @NotBlank(message = "Category is required") String category,
            boolean active,
            boolean sampleData,
            String sourceNote,
            List<String> requiredSkills,
            List<String> preferredSkills
    ) {}

    public record PageResponse<T>(
            List<T> content,
            int page,
            int size,
            long totalElements,
            int totalPages,
            boolean last
    ) {}
}
