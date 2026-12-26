package com.internai.platform.controller;

import com.internai.platform.dto.AuthDtos.UserSummary;
import com.internai.platform.dto.InternshipDtos.*;
import com.internai.platform.dto.PlatformDtos.*;
import com.internai.platform.service.AdminService;
import com.internai.platform.service.ApplicationService;
import com.internai.platform.service.InternshipService;
import com.internai.platform.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final InternshipService internshipService;
    private final ApplicationService applicationService;
    private final NotificationService notificationService;

    public AdminController(
            AdminService adminService,
            InternshipService internshipService,
            ApplicationService applicationService,
            NotificationService notificationService
    ) {
        this.adminService = adminService;
        this.internshipService = internshipService;
        this.applicationService = applicationService;
        this.notificationService = notificationService;
    }

    @GetMapping("/analytics")
    public ResponseEntity<AdminStatsResponse> analytics() {
        return ResponseEntity.ok(adminService.getAdminStats());
    }

    @GetMapping("/students")
    public ResponseEntity<List<UserSummary>> students() {
        return ResponseEntity.ok(adminService.getAllStudents());
    }

    @PatchMapping("/students/{userId}/toggle-active")
    public ResponseEntity<UserSummary> toggleStudent(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.toggleStudentActive(userId));
    }

    @GetMapping("/internships")
    public ResponseEntity<PageResponse<InternshipResponse>> allInternships(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return ResponseEntity.ok(internshipService.search(
                keyword, null, null, null, null, null, null, null, "latest", page, size, true, null
        ));
    }

    @PostMapping("/internships")
    public ResponseEntity<InternshipResponse> createInternship(
            Authentication auth,
            @Valid @RequestBody InternshipRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(internshipService.create(request, auth.getName()));
    }

    @PutMapping("/internships/{id}")
    public ResponseEntity<InternshipResponse> updateInternship(
            @PathVariable Long id,
            @Valid @RequestBody InternshipRequest request
    ) {
        return ResponseEntity.ok(internshipService.update(id, request));
    }

    @DeleteMapping("/internships/{id}")
    public ResponseEntity<Map<String, String>> deleteInternship(@PathVariable Long id) {
        internshipService.delete(id);
        return ResponseEntity.ok(Map.of("message", "Internship deleted successfully."));
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationResponse>> allApplications() {
        return ResponseEntity.ok(applicationService.getAllApplications());
    }

    @PatchMapping("/applications/{id}/status")
    public ResponseEntity<ApplicationResponse> updateApplicationStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusRequest request
    ) {
        return ResponseEntity.ok(applicationService.updateStatus(id, request));
    }

    @PostMapping("/notifications/broadcast")
    public ResponseEntity<Map<String, Object>> broadcast(@Valid @RequestBody BroadcastNotificationRequest request) {
        int count = notificationService.broadcastToStudents(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Notification sent to " + count + " students.",
                "recipientCount", count
        ));
    }
}
