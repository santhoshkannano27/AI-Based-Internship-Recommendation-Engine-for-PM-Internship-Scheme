package com.internai.platform.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "student_skills",
    uniqueConstraints = @UniqueConstraint(columnNames = {"student_profile_id", "skill_id"})
)
public class StudentSkill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_profile_id", nullable = false)
    private StudentProfile studentProfile;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "skill_id", nullable = false)
    private Skill skill;

    @Enumerated(EnumType.STRING)
    @Column(name = "proficiency_level", nullable = false, length = 20)
    private ProficiencyLevel proficiencyLevel = ProficiencyLevel.INTERMEDIATE;

    @Column(name = "skill_source", nullable = false, length = 20)
    private String skillSource = "TECHNICAL";

    public StudentSkill() {}

    public StudentSkill(StudentProfile studentProfile, Skill skill, ProficiencyLevel proficiencyLevel, String skillSource) {
        this.studentProfile = studentProfile;
        this.skill = skill;
        this.proficiencyLevel = proficiencyLevel;
        this.skillSource = skillSource;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public StudentProfile getStudentProfile() { return studentProfile; }
    public void setStudentProfile(StudentProfile studentProfile) { this.studentProfile = studentProfile; }
    public Skill getSkill() { return skill; }
    public void setSkill(Skill skill) { this.skill = skill; }
    public ProficiencyLevel getProficiencyLevel() { return proficiencyLevel; }
    public void setProficiencyLevel(ProficiencyLevel proficiencyLevel) { this.proficiencyLevel = proficiencyLevel; }
    public String getSkillSource() { return skillSource; }
    public void setSkillSource(String skillSource) { this.skillSource = skillSource; }
}
