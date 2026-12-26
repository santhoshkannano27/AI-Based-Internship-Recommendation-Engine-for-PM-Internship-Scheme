package com.internai.platform.service;

import com.internai.platform.dto.AuthDtos.UserSummary;
import com.internai.platform.dto.PlatformDtos.*;
import com.internai.platform.entity.*;
import com.internai.platform.exception.ResourceNotFoundException;
import com.internai.platform.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final InternshipRepository internshipRepository;
    private final ApplicationRepository applicationRepository;
    private final RecommendationResultRepository recommendationRepository;
    private final SavedInternshipRepository savedRepository;
    private final NotificationService notificationService;
    private final ApplicationService applicationService;
    private final InternshipService internshipService;
    private final RecommendationService recommendationService;
    private final StudentProfileService profileService;

    public AdminService(
            UserRepository userRepository,
            StudentProfileRepository profileRepository,
            InternshipRepository internshipRepository,
            ApplicationRepository applicationRepository,
            RecommendationResultRepository recommendationRepository,
            SavedInternshipRepository savedRepository,
            NotificationService notificationService,
            ApplicationService applicationService,
            InternshipService internshipService,
            RecommendationService recommendationService,
            StudentProfileService profileService
    ) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.internshipRepository = internshipRepository;
        this.applicationRepository = applicationRepository;
        this.recommendationRepository = recommendationRepository;
        this.savedRepository = savedRepository;
        this.notificationService = notificationService;
        this.applicationService = applicationService;
        this.internshipService = internshipService;
        this.recommendationService = recommendationService;
        this.profileService = profileService;
    }

    @Transactional(readOnly = true)
    public AdminStatsResponse getAdminStats() {
        Map<String, Long> statusMap = new LinkedHashMap<>();
        for (ApplicationStatus s : ApplicationStatus.values()) statusMap.put(s.name(), 0L);
        for (Object[] row : applicationRepository.countGroupedByStatus()) {
            statusMap.put(String.valueOf(row[0]), ((Number) row[1]).longValue());
        }

        List<Map<String, Object>> categoryStats = new ArrayList<>();
        for (Object[] row : internshipRepository.countByCategory()) {
            Map<String, Object> m = new HashMap<>();
            m.put("category", String.valueOf(row[0]));
            m.put("count", ((Number) row[1]).longValue());
            categoryStats.add(m);
        }

        List<ApplicationResponse> recentApps = applicationRepository.findAllByOrderByAppliedAtDesc()
                .stream().limit(8).map(applicationService::toResponse).toList();

        return new AdminStatsResponse(
                userRepository.countByRole(Role.STUDENT),
                internshipRepository.count(),
                internshipRepository.countByActiveTrue(),
                applicationRepository.count(),
                recommendationRepository.count(),
                statusMap,
                categoryStats,
                recentApps
        );
    }

    @Transactional(readOnly = true)
    public List<UserSummary> getAllStudents() {
        return userRepository.findByRole(Role.STUDENT).stream().map(u -> {
            StudentProfile p = profileRepository.findByUserId(u.getId()).orElse(null);
            return new UserSummary(
                    u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                    u.getRole().name(), u.isActive(),
                    p != null ? p.getId() : null,
                    p != null ? p.getProfileCompletion() : 0
            );
        }).toList();
    }

    @Transactional
    public UserSummary toggleStudentActive(Long userId) {
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student account not found."));
        u.setActive(!u.isActive());
        u = userRepository.save(u);
        StudentProfile p = profileRepository.findByUserId(u.getId()).orElse(null);
        return new UserSummary(
                u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                u.getRole().name(), u.isActive(),
                p != null ? p.getId() : null,
                p != null ? p.getProfileCompletion() : 0
        );
    }

    @Transactional(readOnly = true)
    public StudentDashboardResponse getStudentDashboard(String email) {
        StudentProfile profile = profileService.getEntityByEmail(email);

        Map<String, Long> statusMap = new LinkedHashMap<>();
        for (ApplicationStatus s : ApplicationStatus.values()) statusMap.put(s.name(), 0L);
        for (Object[] row : applicationRepository.countGroupedByStatusForStudent(profile.getId())) {
            statusMap.put(String.valueOf(row[0]), ((Number) row[1]).longValue());
        }

        List<Map<String, Object>> categoryStats = new ArrayList<>();
        for (Object[] row : internshipRepository.countByCategory()) {
            Map<String, Object> m = new HashMap<>();
            m.put("category", String.valueOf(row[0]));
            m.put("count", ((Number) row[1]).longValue());
            categoryStats.add(m);
        }

        Map<String, Long> skillGroupCounts = new LinkedHashMap<>();
        for (StudentSkill ss : profile.getStudentSkills()) {
            String src = ss.getSkillSource();
            skillGroupCounts.put(src, skillGroupCounts.getOrDefault(src, 0L) + 1);
        }
        List<Map<String, Object>> skillDist = skillGroupCounts.entrySet().stream().map(e -> {
            Map<String, Object> m = new HashMap<>();
            m.put("category", e.getKey());
            m.put("count", e.getValue());
            return m;
        }).toList();

        List<RecommendationItemResponse> topRecs = recommendationService.getSavedRecommendations(email)
                .stream().limit(5).toList();

        return new StudentDashboardResponse(
                profile.getUser().getFullName(),
                internshipRepository.countByActiveTrue(),
                recommendationRepository.countByStudentProfileId(profile.getId()),
                applicationRepository.countByStudentProfileId(profile.getId()),
                savedRepository.countByStudentProfileId(profile.getId()),
                notificationService.getUnreadCount(email),
                profile.getProfileCompletion(),
                statusMap,
                categoryStats,
                skillDist,
                internshipService.getUpcomingDeadlines(email, 5),
                topRecs,
                notificationService.getMyNotifications(email).stream().limit(5).toList(),
                applicationService.getMyApplications(email).stream().limit(5).toList()
        );
    }
}
