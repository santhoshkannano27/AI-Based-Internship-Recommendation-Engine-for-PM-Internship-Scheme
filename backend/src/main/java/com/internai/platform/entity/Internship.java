package com.internai.platform.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "internships")
public class Internship {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "internship_code", nullable = false, unique = true, length = 40)
    private String internshipCode;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(name = "company_name", nullable = false, length = 180)
    private String companyName;

    @Column(name = "company_description", columnDefinition = "TEXT")
    private String companyDescription;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "eligibility_criteria", columnDefinition = "TEXT")
    private String eligibilityCriteria;

    @Column(name = "educational_qualification", nullable = false, length = 180)
    private String educationalQualification;

    @Enumerated(EnumType.STRING)
    @Column(name = "min_education_level", nullable = false, length = 30)
    private EducationLevel minEducationLevel = EducationLevel.UNDERGRADUATE;

    @Column(name = "duration_months", nullable = false)
    private Integer durationMonths = 6;

    @Column(name = "duration_label", nullable = false, length = 60)
    private String durationLabel;

    @Column(nullable = false, length = 140)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "work_mode", nullable = false, length = 20)
    private WorkMode workMode = WorkMode.HYBRID;

    @Column(name = "stipend_monthly", nullable = false, precision = 10, scale = 2)
    private BigDecimal stipendMonthly = BigDecimal.valueOf(5000);

    @Column(name = "application_deadline", nullable = false)
    private LocalDate applicationDeadline;

    @Column(name = "available_positions", nullable = false)
    private Integer availablePositions = 1;

    @Column(name = "application_url", length = 500)
    private String applicationUrl;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "is_sample_data", nullable = false)
    private boolean sampleData = true;

    @Column(name = "source_note", length = 300)
    private String sourceNote = "Demonstration internship listing modeled on typical PM Internship Scheme roles.";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @OneToMany(mappedBy = "internship", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<InternshipSkill> internshipSkills = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getInternshipCode() { return internshipCode; }
    public void setInternshipCode(String internshipCode) { this.internshipCode = internshipCode; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getCompanyDescription() { return companyDescription; }
    public void setCompanyDescription(String companyDescription) { this.companyDescription = companyDescription; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getEligibilityCriteria() { return eligibilityCriteria; }
    public void setEligibilityCriteria(String eligibilityCriteria) { this.eligibilityCriteria = eligibilityCriteria; }
    public String getEducationalQualification() { return educationalQualification; }
    public void setEducationalQualification(String educationalQualification) { this.educationalQualification = educationalQualification; }
    public EducationLevel getMinEducationLevel() { return minEducationLevel; }
    public void setMinEducationLevel(EducationLevel minEducationLevel) { this.minEducationLevel = minEducationLevel; }
    public Integer getDurationMonths() { return durationMonths; }
    public void setDurationMonths(Integer durationMonths) { this.durationMonths = durationMonths; }
    public String getDurationLabel() { return durationLabel; }
    public void setDurationLabel(String durationLabel) { this.durationLabel = durationLabel; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public WorkMode getWorkMode() { return workMode; }
    public void setWorkMode(WorkMode workMode) { this.workMode = workMode; }
    public BigDecimal getStipendMonthly() { return stipendMonthly; }
    public void setStipendMonthly(BigDecimal stipendMonthly) { this.stipendMonthly = stipendMonthly; }
    public LocalDate getApplicationDeadline() { return applicationDeadline; }
    public void setApplicationDeadline(LocalDate applicationDeadline) { this.applicationDeadline = applicationDeadline; }
    public Integer getAvailablePositions() { return availablePositions; }
    public void setAvailablePositions(Integer availablePositions) { this.availablePositions = availablePositions; }
    public String getApplicationUrl() { return applicationUrl; }
    public void setApplicationUrl(String applicationUrl) { this.applicationUrl = applicationUrl; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public boolean isSampleData() { return sampleData; }
    public void setSampleData(boolean sampleData) { this.sampleData = sampleData; }
    public String getSourceNote() { return sourceNote; }
    public void setSourceNote(String sourceNote) { this.sourceNote = sourceNote; }
    public User getCreatedBy() { return createdBy; }
    public void setCreatedBy(User createdBy) { this.createdBy = createdBy; }
    public List<InternshipSkill> getInternshipSkills() { return internshipSkills; }
    public void setInternshipSkills(List<InternshipSkill> internshipSkills) { this.internshipSkills = internshipSkills; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
