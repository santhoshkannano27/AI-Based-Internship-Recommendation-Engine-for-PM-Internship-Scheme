package com.internai.platform.service;

import com.internai.platform.dto.InternshipDtos.InternshipResponse;
import com.internai.platform.dto.PlatformDtos.*;
import com.internai.platform.entity.*;
import com.internai.platform.exception.ConflictException;
import com.internai.platform.exception.ResourceNotFoundException;
import com.internai.platform.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final SavedInternshipRepository savedRepository;
    private final InternshipRepository internshipRepository;
    private final RecommendationResultRepository recommendationRepository;
    private final NotificationRepository notificationRepository;
    private final StudentProfileService profileService;
    private final InternshipService internshipService;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            SavedInternshipRepository savedRepository,
            InternshipRepository internshipRepository,
            RecommendationResultRepository recommendationRepository,
            NotificationRepository notificationRepository,
            StudentProfileService profileService,
            InternshipService internshipService
    ) {
        this.applicationRepository = applicationRepository;
        this.savedRepository = savedRepository;
        this.internshipRepository = internshipRepository;
        this.recommendationRepository = recommendationRepository;
        this.notificationRepository = notificationRepository;
        this.profileService = profileService;
        this.internshipService = internshipService;
    }

    @Transactional
    public ApplicationResponse apply(String email, ApplyRequest req) {
        StudentProfile profile = profileService.getEntityByEmail(email);
        Internship internship = internshipRepository.findById(req.internshipId())
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found."));

        if (applicationRepository.existsByStudentProfileIdAndInternshipId(profile.getId(), internship.getId())) {
            throw new ConflictException("You have already submitted an application for this internship.");
        }

        Application app = new Application();
        app.setStudentProfile(profile);
        app.setInternship(internship);
        app.setStatus(ApplicationStatus.PENDING);
        app.setCoverNote(req.coverNote() != null ? req.coverNote().trim() : null);

        recommendationRepository.findByStudentProfileIdAndInternshipId(profile.getId(), internship.getId())
                .ifPresent(rr -> app.setMatchScoreAtApply(rr.getCompatibilityScore()));

        Application saved = applicationRepository.save(app);

        Notification n = new Notification();
        n.setUser(profile.getUser());
        n.setTitle("Application Recorded (Demo Tracker)");
        n.setMessage("Your local application for " + internship.getTitle() + " at " + internship.getCompanyName()
                + " is tracked with status PENDING. Note: This demo platform does not submit to external government portals.");
        n.setType(NotificationType.APPLICATION_UPDATE);
        n.setRelatedEntityId(saved.getId());
        n.setRelatedEntityType("APPLICATION");
        notificationRepository.save(n);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplications(String email) {
        StudentProfile profile = profileService.getEntityByEmail(email);
        return applicationRepository.findByStudentProfileIdOrderByAppliedAtDesc(profile.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getAllApplications() {
        return applicationRepository.findAllByOrderByAppliedAtDesc()
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public ApplicationResponse updateStatus(Long applicationId, UpdateStatusRequest req) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        ApplicationStatus newStatus = ApplicationStatus.valueOf(req.status().trim().toUpperCase());
        app.setStatus(newStatus);
        if (req.adminRemarks() != null) app.setAdminRemarks(req.adminRemarks().trim());
        app = applicationRepository.save(app);

        Notification n = new Notification();
        n.setUser(app.getStudentProfile().getUser());
        n.setTitle("Application Status Updated: " + newStatus.name().replace('_', ' '));
        n.setMessage("Your application for " + app.getInternship().getTitle() + " is now " + newStatus.name().replace('_', ' ') + ".");
        n.setType(NotificationType.APPLICATION_UPDATE);
        n.setRelatedEntityId(app.getId());
        n.setRelatedEntityType("APPLICATION");
        notificationRepository.save(n);

        return toResponse(app);
    }

    @Transactional
    public void saveInternship(String email, Long internshipId) {
        StudentProfile profile = profileService.getEntityByEmail(email);
        Internship internship = internshipRepository.findById(internshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found."));
        if (!savedRepository.existsByStudentProfileIdAndInternshipId(profile.getId(), internship.getId())) {
            savedRepository.save(new SavedInternship(profile, internship));
        }
    }

    @Transactional
    public void unsaveInternship(String email, Long internshipId) {
        StudentProfile profile = profileService.getEntityByEmail(email);
        savedRepository.deleteByStudentProfileIdAndInternshipId(profile.getId(), internshipId);
    }

    @Transactional(readOnly = true)
    public List<InternshipResponse> getSavedInternships(String email) {
        StudentProfile profile = profileService.getEntityByEmail(email);
        return savedRepository.findByStudentProfileIdOrderBySavedAtDesc(profile.getId())
                .stream()
                .map(s -> internshipService.toResponse(s.getInternship(), profile))
                .toList();
    }

    public ApplicationResponse toResponse(Application a) {
        return new ApplicationResponse(
                a.getId(),
                a.getStudentProfile().getId(),
                a.getStudentProfile().getUser().getFullName(),
                a.getStudentProfile().getUser().getEmail(),
                a.getStudentProfile().getCollegeName(),
                a.getInternship().getId(),
                a.getInternship().getTitle(),
                a.getInternship().getCompanyName(),
                a.getInternship().getLocation(),
                a.getInternship().getWorkMode().name(),
                a.getInternship().getCategory(),
                a.getInternship().getStipendMonthly(),
                a.getStatus().name(),
                a.getMatchScoreAtApply(),
                a.getCoverNote(),
                a.getAdminRemarks(),
                a.getAppliedAt(),
                a.getUpdatedAt()
        );
    }
}
