package com.internai.platform.service;

import com.internai.platform.dto.InternshipDtos.*;
import com.internai.platform.entity.*;
import com.internai.platform.exception.ResourceNotFoundException;
import com.internai.platform.repository.*;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class InternshipService {

    private final InternshipRepository internshipRepository;
    private final SkillService skillService;
    private final StudentProfileRepository profileRepository;
    private final SavedInternshipRepository savedRepository;
    private final ApplicationRepository applicationRepository;
    private final RecommendationResultRepository recommendationRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public InternshipService(
            InternshipRepository internshipRepository,
            SkillService skillService,
            StudentProfileRepository profileRepository,
            SavedInternshipRepository savedRepository,
            ApplicationRepository applicationRepository,
            RecommendationResultRepository recommendationRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository
    ) {
        this.internshipRepository = internshipRepository;
        this.skillService = skillService;
        this.profileRepository = profileRepository;
        this.savedRepository = savedRepository;
        this.applicationRepository = applicationRepository;
        this.recommendationRepository = recommendationRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<InternshipResponse> search(
            String keyword,
            String location,
            String category,
            String qualification,
            String skill,
            String workModeStr,
            BigDecimal minStipend,
            Integer maxDuration,
            String sortBy,
            int page,
            int size,
            boolean includeInactive,
            String userEmail
    ) {
        WorkMode workMode = null;
        if (workModeStr != null && !workModeStr.isBlank() && !workModeStr.equalsIgnoreCase("ALL")) {
            workMode = WorkMode.valueOf(workModeStr.trim().toUpperCase());
        }

        Sort sort = switch (sortBy != null ? sortBy : "latest") {
            case "stipend" -> Sort.by(Sort.Direction.DESC, "stipendMonthly");
            case "deadline" -> Sort.by(Sort.Direction.ASC, "applicationDeadline");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)), sort);
        Page<Internship> resultPage = internshipRepository.searchInternships(
                !includeInactive, keyword, location, category, qualification, skill, workMode, minStipend, maxDuration, pageable
        );

        StudentProfile profile = userEmail != null
                ? profileRepository.findByUserEmailIgnoreCase(userEmail).orElse(null)
                : null;

        List<InternshipResponse> items = new ArrayList<>(
                resultPage.getContent().stream().map(i -> toResponse(i, profile)).toList()
        );

        if ("match".equalsIgnoreCase(sortBy) && profile != null) {
            items.sort(Comparator.comparing(
                    r -> r.compatibilityScore() != null ? r.compatibilityScore() : BigDecimal.valueOf(-1),
                    Comparator.reverseOrder()
            ));
        }

        return new PageResponse<>(
                items,
                resultPage.getNumber(),
                resultPage.getSize(),
                resultPage.getTotalElements(),
                resultPage.getTotalPages(),
                resultPage.isLast()
        );
    }

    @Transactional(readOnly = true)
    public InternshipResponse getById(Long id, String userEmail) {
        Internship internship = internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found with ID: " + id));
        StudentProfile profile = userEmail != null
                ? profileRepository.findByUserEmailIgnoreCase(userEmail).orElse(null)
                : null;
        return toResponse(internship, profile);
    }

    public List<String> getCategories() {
        return internshipRepository.findDistinctActiveCategories();
    }

    @Transactional
    public InternshipResponse create(InternshipRequest req, String adminEmail) {
        User admin = userRepository.findByEmailIgnoreCase(adminEmail).orElse(null);
        Internship i = new Internship();
        i.setInternshipCode(req.internshipCode() != null && !req.internshipCode().isBlank()
                ? req.internshipCode().trim().toUpperCase()
                : "PMI-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        applyRequest(i, req);
        i.setCreatedBy(admin);
        i = internshipRepository.save(i);

        // Notify students about newly published internship
        if (i.isActive()) {
            List<User> students = userRepository.findByRole(Role.STUDENT);
            for (User s : students) {
                Notification n = new Notification();
                n.setUser(s);
                n.setTitle("New Internship Available: " + i.getTitle());
                n.setMessage(i.getCompanyName() + " posted a new " + i.getWorkMode().name().toLowerCase()
                        + " internship in " + i.getLocation() + ".");
                n.setType(NotificationType.NEW_INTERNSHIP);
                n.setRelatedEntityId(i.getId());
                n.setRelatedEntityType("INTERNSHIP");
                notificationRepository.save(n);
            }
        }
        return toResponse(i, null);
    }

    @Transactional
    public InternshipResponse update(Long id, InternshipRequest req) {
        Internship i = internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found with ID: " + id));
        applyRequest(i, req);
        i = internshipRepository.save(i);
        return toResponse(i, null);
    }

    @Transactional
    public void delete(Long id) {
        if (!internshipRepository.existsById(id)) {
            throw new ResourceNotFoundException("Internship not found with ID: " + id);
        }
        internshipRepository.deleteById(id);
    }

    public List<InternshipResponse> getUpcomingDeadlines(String userEmail, int limit) {
        StudentProfile profile = userEmail != null
                ? profileRepository.findByUserEmailIgnoreCase(userEmail).orElse(null)
                : null;
        return internshipRepository
                .findByActiveTrueAndApplicationDeadlineBetweenOrderByApplicationDeadlineAsc(
                        LocalDate.now(), LocalDate.now().plusDays(45)
                )
                .stream()
                .limit(limit)
                .map(i -> toResponse(i, profile))
                .toList();
    }

    private void applyRequest(Internship i, InternshipRequest req) {
        i.setTitle(req.title().trim());
        i.setCompanyName(req.companyName().trim());
        i.setCompanyDescription(req.companyDescription());
        i.setDescription(req.description().trim());
        i.setEligibilityCriteria(req.eligibilityCriteria());
        i.setEducationalQualification(req.educationalQualification().trim());
        i.setMinEducationLevel(req.minEducationLevel() != null && !req.minEducationLevel().isBlank()
                ? EducationLevel.valueOf(req.minEducationLevel().trim().toUpperCase())
                : EducationLevel.UNDERGRADUATE);
        i.setDurationMonths(req.durationMonths());
        i.setDurationLabel(req.durationLabel() != null && !req.durationLabel().isBlank()
                ? req.durationLabel().trim()
                : req.durationMonths() + " Months");
        i.setLocation(req.location().trim());
        i.setWorkMode(WorkMode.valueOf(req.workMode().trim().toUpperCase()));
        i.setStipendMonthly(req.stipendMonthly());
        i.setApplicationDeadline(req.applicationDeadline());
        i.setAvailablePositions(req.availablePositions());
        i.setApplicationUrl(req.applicationUrl());
        i.setCategory(req.category().trim());
        i.setActive(req.active());
        i.setSampleData(req.sampleData());
        if (req.sourceNote() != null) i.setSourceNote(req.sourceNote());

        i.getInternshipSkills().clear();
        Set<Long> added = new HashSet<>();
        if (req.requiredSkills() != null) {
            for (String raw : req.requiredSkills()) {
                if (raw == null || raw.isBlank()) continue;
                Skill sk = skillService.findOrCreateSkill(raw, SkillCategory.TECHNICAL);
                if (added.add(sk.getId())) {
                    i.getInternshipSkills().add(new InternshipSkill(i, sk, true, BigDecimal.valueOf(1.5)));
                }
            }
        }
        if (req.preferredSkills() != null) {
            for (String raw : req.preferredSkills()) {
                if (raw == null || raw.isBlank()) continue;
                Skill sk = skillService.findOrCreateSkill(raw, SkillCategory.TECHNICAL);
                if (added.add(sk.getId())) {
                    i.getInternshipSkills().add(new InternshipSkill(i, sk, false, BigDecimal.ONE));
                }
            }
        }
    }

    public InternshipResponse toResponse(Internship i, StudentProfile profile) {
        List<String> reqSkills = new ArrayList<>();
        List<String> prefSkills = new ArrayList<>();
        for (InternshipSkill isk : i.getInternshipSkills()) {
            if (isk.isRequired()) reqSkills.add(isk.getSkill().getName());
            else prefSkills.add(isk.getSkill().getName());
        }

        boolean saved = false;
        boolean applied = false;
        String appStatus = null;
        BigDecimal matchScore = null;

        if (profile != null) {
            saved = savedRepository.existsByStudentProfileIdAndInternshipId(profile.getId(), i.getId());
            Optional<Application> appOpt = applicationRepository.findByStudentProfileIdAndInternshipId(profile.getId(), i.getId());
            if (appOpt.isPresent()) {
                applied = true;
                appStatus = appOpt.get().getStatus().name();
            }
            Optional<RecommendationResult> recOpt = recommendationRepository.findByStudentProfileIdAndInternshipId(profile.getId(), i.getId());
            if (recOpt.isPresent()) {
                matchScore = recOpt.get().getCompatibilityScore();
            }
        }

        return new InternshipResponse(
                i.getId(),
                i.getInternshipCode(),
                i.getTitle(),
                i.getCompanyName(),
                i.getCompanyDescription(),
                i.getDescription(),
                i.getEligibilityCriteria(),
                i.getEducationalQualification(),
                i.getMinEducationLevel().name(),
                i.getDurationMonths(),
                i.getDurationLabel(),
                i.getLocation(),
                i.getWorkMode().name(),
                i.getStipendMonthly(),
                i.getApplicationDeadline(),
                i.getAvailablePositions(),
                i.getApplicationUrl(),
                i.getCategory(),
                i.isActive(),
                i.isSampleData(),
                i.getSourceNote(),
                reqSkills,
                prefSkills,
                saved,
                applied,
                appStatus,
                matchScore
        );
    }
}
