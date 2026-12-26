package com.internai.platform.service;

import com.internai.platform.dto.StudentDtos.*;
import com.internai.platform.entity.*;
import com.internai.platform.exception.BadRequestException;
import com.internai.platform.exception.ResourceNotFoundException;
import com.internai.platform.repository.StudentProfileRepository;
import com.internai.platform.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.*;

@Service
public class StudentProfileService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "doc", "docx");

    private final StudentProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final SkillService skillService;
    private final Path uploadDir;

    public StudentProfileService(
            StudentProfileRepository profileRepository,
            UserRepository userRepository,
            SkillService skillService,
            @Value("${app.upload.resume-dir:./uploads/resumes}") String resumeDir
    ) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.skillService = skillService;
        this.uploadDir = Paths.get(resumeDir).toAbsolutePath().normalize();
    }

    public StudentProfile getEntityByEmail(String email) {
        return profileRepository.findByUserEmailIgnoreCase(email)
                .orElseGet(() -> {
                    User user = userRepository.findByEmailIgnoreCase(email)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
                    StudentProfile profile = new StudentProfile();
                    profile.setUser(user);
                    profile.setProfileCompletion(10);
                    return profileRepository.save(profile);
                });
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(String email) {
        return toResponse(getEntityByEmail(email));
    }

    @Transactional
    public ProfileResponse updateProfile(String email, ProfileUpdateRequest req) {
        StudentProfile profile = getEntityByEmail(email);
        User user = profile.getUser();

        if (req.fullName() != null && !req.fullName().isBlank()) user.setFullName(req.fullName().trim());
        if (req.phone() != null) user.setPhone(req.phone().trim());
        userRepository.save(user);

        if (req.collegeName() != null) profile.setCollegeName(req.collegeName().trim());
        if (req.department() != null) profile.setDepartment(req.department().trim());
        if (req.location() != null) profile.setLocation(req.location().trim());
        if (req.degree() != null) profile.setDegree(req.degree().trim());
        if (req.specialization() != null) profile.setSpecialization(req.specialization().trim());
        if (req.cgpa() != null) profile.setCgpa(req.cgpa());
        if (req.graduationYear() != null) profile.setGraduationYear(req.graduationYear());
        if (req.educationLevel() != null && !req.educationLevel().isBlank()) {
            profile.setEducationLevel(EducationLevel.valueOf(req.educationLevel().trim().toUpperCase()));
        }
        if (req.previousExperience() != null) profile.setPreviousExperience(req.previousExperience().trim());
        if (req.preferredRole() != null) profile.setPreferredRole(req.preferredRole().trim());
        if (req.preferredLocation() != null) profile.setPreferredLocation(req.preferredLocation().trim());
        if (req.preferredWorkMode() != null && !req.preferredWorkMode().isBlank()) {
            profile.setPreferredWorkMode(WorkMode.valueOf(req.preferredWorkMode().trim().toUpperCase()));
        }
        if (req.careerInterests() != null) profile.setCareerInterests(req.careerInterests().trim());
        if (req.bio() != null) profile.setBio(req.bio().trim());

        // Replace student skills if any skill array is provided
        boolean hasAnySkillUpdate = req.programmingLanguages() != null || req.technicalSkills() != null
                || req.frameworks() != null || req.databases() != null || req.tools() != null;
        if (hasAnySkillUpdate) {
            profile.getStudentSkills().clear();
            Set<Long> addedSkillIds = new HashSet<>();
            addSkillsGroup(profile, req.programmingLanguages(), SkillCategory.LANGUAGE, "LANGUAGE", addedSkillIds);
            addSkillsGroup(profile, req.technicalSkills(), SkillCategory.TECHNICAL, "TECHNICAL", addedSkillIds);
            addSkillsGroup(profile, req.frameworks(), SkillCategory.FRAMEWORK, "FRAMEWORK", addedSkillIds);
            addSkillsGroup(profile, req.databases(), SkillCategory.DATABASE, "DATABASE", addedSkillIds);
            addSkillsGroup(profile, req.tools(), SkillCategory.TOOL, "TOOL", addedSkillIds);
        }

        if (req.certifications() != null) {
            profile.getCertifications().clear();
            for (CertificationDto dto : req.certifications()) {
                if (dto.title() == null || dto.title().isBlank()) continue;
                Certification cert = new Certification();
                cert.setStudentProfile(profile);
                cert.setTitle(dto.title().trim());
                cert.setIssuer(dto.issuer() != null ? dto.issuer().trim() : "Certified Provider");
                cert.setIssueDate(dto.issueDate());
                cert.setCredentialUrl(dto.credentialUrl());
                profile.getCertifications().add(cert);
            }
        }

        if (req.projects() != null) {
            profile.getProjects().clear();
            for (ProjectDto dto : req.projects()) {
                if (dto.title() == null || dto.title().isBlank()) continue;
                StudentProject proj = new StudentProject();
                proj.setStudentProfile(profile);
                proj.setTitle(dto.title().trim());
                proj.setDescription(dto.description() != null ? dto.description().trim() : "");
                proj.setTechStack(dto.techStack());
                proj.setProjectUrl(dto.projectUrl());
                proj.setDurationLabel(dto.durationLabel());
                profile.getProjects().add(proj);
            }
        }

        profile.setProfileCompletion(calculateCompletion(profile));
        profile = profileRepository.save(profile);
        return toResponse(profile);
    }

    private void addSkillsGroup(
            StudentProfile profile,
            List<String> rawList,
            SkillCategory category,
            String source,
            Set<Long> addedSkillIds
    ) {
        if (rawList == null) return;
        for (String raw : rawList) {
            if (raw == null || raw.isBlank()) continue;
            Skill skill = skillService.findOrCreateSkill(raw, category);
            if (addedSkillIds.add(skill.getId())) {
                profile.getStudentSkills().add(new StudentSkill(profile, skill, ProficiencyLevel.INTERMEDIATE, source));
            }
        }
    }

    @Transactional
    public ProfileResponse uploadResume(String email, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a resume file to upload.");
        }
        String original = Objects.requireNonNullElse(file.getOriginalFilename(), "resume.pdf");
        String ext = "";
        int dot = original.lastIndexOf('.');
        if (dot >= 0 && dot < original.length() - 1) {
            ext = original.substring(dot + 1).toLowerCase();
        }
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new BadRequestException("Only PDF, DOC, and DOCX resume files are allowed.");
        }

        try {
            Files.createDirectories(uploadDir);
            StudentProfile profile = getEntityByEmail(email);
            String storedName = "resume_" + profile.getId() + "_" + UUID.randomUUID().toString().substring(0, 8) + "." + ext;
            Path target = uploadDir.resolve(storedName).normalize();
            if (!target.startsWith(uploadDir)) {
                throw new BadRequestException("Invalid file path.");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            profile.setResumeFilename(original.replaceAll("[^a-zA-Z0-9._\\- ]", "_"));
            profile.setResumePath(storedName);
            profile.setProfileCompletion(calculateCompletion(profile));
            profileRepository.save(profile);
            return toResponse(profile);
        } catch (IOException e) {
            throw new BadRequestException("Failed to store uploaded resume file.");
        }
    }

    public Resource loadResume(String email) {
        StudentProfile profile = getEntityByEmail(email);
        if (profile.getResumePath() == null || profile.getResumePath().isBlank()) {
            throw new ResourceNotFoundException("No resume uploaded yet.");
        }
        try {
            Path filePath = uploadDir.resolve(profile.getResumePath()).normalize();
            if (!filePath.startsWith(uploadDir) || !Files.exists(filePath)) {
                throw new ResourceNotFoundException("Resume file not found on server.");
            }
            return new UrlResource(filePath.toUri());
        } catch (IOException e) {
            throw new ResourceNotFoundException("Could not read resume file.");
        }
    }

    public int calculateCompletion(StudentProfile p) {
        int score = 0;
        if (notBlank(p.getUser().getFullName())) score += 8;
        if (notBlank(p.getUser().getPhone())) score += 5;
        if (notBlank(p.getCollegeName())) score += 7;
        if (notBlank(p.getDepartment())) score += 5;
        if (notBlank(p.getLocation())) score += 5;
        if (notBlank(p.getDegree())) score += 8;
        if (notBlank(p.getSpecialization())) score += 5;
        if (p.getCgpa() != null) score += 5;
        if (p.getGraduationYear() != null) score += 4;
        if (!p.getStudentSkills().isEmpty()) score += Math.min(18, p.getStudentSkills().size() * 3);
        if (notBlank(p.getPreferredRole())) score += 6;
        if (notBlank(p.getPreferredLocation())) score += 5;
        if (notBlank(p.getCareerInterests())) score += 5;
        if (!p.getProjects().isEmpty()) score += 6;
        if (!p.getCertifications().isEmpty()) score += 3;
        if (notBlank(p.getResumePath())) score += 5;
        return Math.min(100, score);
    }

    private boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    public ProfileResponse toResponse(StudentProfile p) {
        List<String> languages = new ArrayList<>();
        List<String> technical = new ArrayList<>();
        List<String> frameworks = new ArrayList<>();
        List<String> databases = new ArrayList<>();
        List<String> tools = new ArrayList<>();
        List<String> all = new ArrayList<>();

        for (StudentSkill ss : p.getStudentSkills()) {
            String name = ss.getSkill().getName();
            all.add(name);
            switch (ss.getSkillSource()) {
                case "LANGUAGE" -> languages.add(name);
                case "FRAMEWORK" -> frameworks.add(name);
                case "DATABASE" -> databases.add(name);
                case "TOOL" -> tools.add(name);
                default -> technical.add(name);
            }
        }

        List<CertificationDto> certs = p.getCertifications().stream()
                .map(c -> new CertificationDto(c.getId(), c.getTitle(), c.getIssuer(), c.getIssueDate(), c.getCredentialUrl()))
                .toList();

        List<ProjectDto> projs = p.getProjects().stream()
                .map(pr -> new ProjectDto(pr.getId(), pr.getTitle(), pr.getDescription(), pr.getTechStack(), pr.getProjectUrl(), pr.getDurationLabel()))
                .toList();

        return new ProfileResponse(
                p.getId(),
                p.getUser().getId(),
                p.getUser().getFullName(),
                p.getUser().getEmail(),
                p.getUser().getPhone(),
                p.getCollegeName(),
                p.getDepartment(),
                p.getLocation(),
                p.getDegree(),
                p.getSpecialization(),
                p.getCgpa(),
                p.getGraduationYear(),
                p.getEducationLevel() != null ? p.getEducationLevel().name() : "UNDERGRADUATE",
                p.getPreviousExperience(),
                p.getPreferredRole(),
                p.getPreferredLocation(),
                p.getPreferredWorkMode() != null ? p.getPreferredWorkMode().name() : "ANY",
                p.getCareerInterests(),
                p.getResumeFilename(),
                p.getResumePath() != null && !p.getResumePath().isBlank(),
                p.getBio(),
                p.getProfileCompletion(),
                languages,
                technical,
                frameworks,
                databases,
                tools,
                all,
                certs,
                projs
        );
    }
}
