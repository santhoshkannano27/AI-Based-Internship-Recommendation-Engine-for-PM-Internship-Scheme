package com.internai.platform.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "recommendation_results",
    uniqueConstraints = @UniqueConstraint(columnNames = {"student_profile_id", "internship_id"})
)
public class RecommendationResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_profile_id", nullable = false)
    private StudentProfile studentProfile;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "internship_id", nullable = false)
    private Internship internship;

    @Column(name = "compatibility_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal compatibilityScore;

    @Column(name = "technical_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal technicalScore;

    @Column(name = "education_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal educationScore;

    @Column(name = "interest_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal interestScore;

    @Column(name = "location_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal locationScore;

    @Column(name = "experience_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal experienceScore;

    @Column(name = "other_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal otherScore;

    @Column(name = "tfidf_similarity", nullable = false, precision = 6, scale = 4)
    private BigDecimal tfidfSimilarity;

    @Column(name = "matching_skills_json", columnDefinition = "TEXT")
    private String matchingSkillsJson;

    @Column(name = "missing_skills_json", columnDefinition = "TEXT")
    private String missingSkillsJson;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "generated_at", nullable = false)
    private LocalDateTime generatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        generatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public StudentProfile getStudentProfile() { return studentProfile; }
    public void setStudentProfile(StudentProfile studentProfile) { this.studentProfile = studentProfile; }
    public Internship getInternship() { return internship; }
    public void setInternship(Internship internship) { this.internship = internship; }
    public BigDecimal getCompatibilityScore() { return compatibilityScore; }
    public void setCompatibilityScore(BigDecimal compatibilityScore) { this.compatibilityScore = compatibilityScore; }
    public BigDecimal getTechnicalScore() { return technicalScore; }
    public void setTechnicalScore(BigDecimal technicalScore) { this.technicalScore = technicalScore; }
    public BigDecimal getEducationScore() { return educationScore; }
    public void setEducationScore(BigDecimal educationScore) { this.educationScore = educationScore; }
    public BigDecimal getInterestScore() { return interestScore; }
    public void setInterestScore(BigDecimal interestScore) { this.interestScore = interestScore; }
    public BigDecimal getLocationScore() { return locationScore; }
    public void setLocationScore(BigDecimal locationScore) { this.locationScore = locationScore; }
    public BigDecimal getExperienceScore() { return experienceScore; }
    public void setExperienceScore(BigDecimal experienceScore) { this.experienceScore = experienceScore; }
    public BigDecimal getOtherScore() { return otherScore; }
    public void setOtherScore(BigDecimal otherScore) { this.otherScore = otherScore; }
    public BigDecimal getTfidfSimilarity() { return tfidfSimilarity; }
    public void setTfidfSimilarity(BigDecimal tfidfSimilarity) { this.tfidfSimilarity = tfidfSimilarity; }
    public String getMatchingSkillsJson() { return matchingSkillsJson; }
    public void setMatchingSkillsJson(String matchingSkillsJson) { this.matchingSkillsJson = matchingSkillsJson; }
    public String getMissingSkillsJson() { return missingSkillsJson; }
    public void setMissingSkillsJson(String missingSkillsJson) { this.missingSkillsJson = missingSkillsJson; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public LocalDateTime getGeneratedAt() { return generatedAt; }
}
