package com.internai.platform.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class StudentDtos {

    public record ProjectDto(
            Long id,
            @NotBlank String title,
            @NotBlank String description,
            String techStack,
            String projectUrl,
            String durationLabel
    ) {}

    public record CertificationDto(
            Long id,
            @NotBlank String title,
            @NotBlank String issuer,
            LocalDate issueDate,
            String credentialUrl
    ) {}

    public record ProfileResponse(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String collegeName,
            String department,
            String location,
            String degree,
            String specialization,
            BigDecimal cgpa,
            Integer graduationYear,
            String educationLevel,
            String previousExperience,
            String preferredRole,
            String preferredLocation,
            String preferredWorkMode,
            String careerInterests,
            String resumeFilename,
            boolean hasResume,
            String bio,
            Integer profileCompletion,
            List<String> programmingLanguages,
            List<String> technicalSkills,
            List<String> frameworks,
            List<String> databases,
            List<String> tools,
            List<String> allSkills,
            List<CertificationDto> certifications,
            List<ProjectDto> projects
    ) {}

    public record ProfileUpdateRequest(
            @Size(min = 2, max = 120) String fullName,
            @Size(max = 20) String phone,
            String collegeName,
            String department,
            String location,
            String degree,
            String specialization,
            @DecimalMin("0.0") @DecimalMax("10.0") BigDecimal cgpa,
            @Min(2020) @Max(2035) Integer graduationYear,
            String educationLevel,
            String previousExperience,
            String preferredRole,
            String preferredLocation,
            String preferredWorkMode,
            String careerInterests,
            String bio,
            List<String> programmingLanguages,
            List<String> technicalSkills,
            List<String> frameworks,
            List<String> databases,
            List<String> tools,
            List<CertificationDto> certifications,
            List<ProjectDto> projects
    ) {}
}
