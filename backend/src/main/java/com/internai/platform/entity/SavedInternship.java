package com.internai.platform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "saved_internships",
    uniqueConstraints = @UniqueConstraint(columnNames = {"student_profile_id", "internship_id"})
)
public class SavedInternship {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_profile_id", nullable = false)
    private StudentProfile studentProfile;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "internship_id", nullable = false)
    private Internship internship;

    @Column(name = "saved_at", nullable = false, updatable = false)
    private LocalDateTime savedAt;

    @PrePersist
    protected void onCreate() {
        savedAt = LocalDateTime.now();
    }

    public SavedInternship() {}

    public SavedInternship(StudentProfile studentProfile, Internship internship) {
        this.studentProfile = studentProfile;
        this.internship = internship;
    }

    public Long getId() { return id; }
    public StudentProfile getStudentProfile() { return studentProfile; }
    public Internship getInternship() { return internship; }
    public LocalDateTime getSavedAt() { return savedAt; }
}
