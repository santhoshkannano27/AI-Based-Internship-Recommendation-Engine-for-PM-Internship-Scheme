package com.internai.platform.controller;

import com.internai.platform.dto.PlatformDtos.StudentDashboardResponse;
import com.internai.platform.dto.StudentDtos.*;
import com.internai.platform.service.AdminService;
import com.internai.platform.service.StudentProfileService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final StudentProfileService profileService;
    private final AdminService adminService;

    public StudentController(StudentProfileService profileService, AdminService adminService) {
        this.profileService = profileService;
        this.adminService = adminService;
    }

    @GetMapping("/profile")
    public ResponseEntity<ProfileResponse> getProfile(Authentication auth) {
        return ResponseEntity.ok(profileService.getProfile(auth.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<ProfileResponse> updateProfile(
            Authentication auth,
            @Valid @RequestBody ProfileUpdateRequest request
    ) {
        return ResponseEntity.ok(profileService.updateProfile(auth.getName(), request));
    }

    @PostMapping(value = "/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProfileResponse> uploadResume(
            Authentication auth,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(profileService.uploadResume(auth.getName(), file));
    }

    @GetMapping("/resume")
    public ResponseEntity<Resource> downloadResume(Authentication auth) {
        ProfileResponse profile = profileService.getProfile(auth.getName());
        Resource resource = profileService.loadResume(auth.getName());
        String filename = profile.resumeFilename() != null ? profile.resumeFilename() : "resume.pdf";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(resource);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<StudentDashboardResponse> getDashboard(Authentication auth) {
        return ResponseEntity.ok(adminService.getStudentDashboard(auth.getName()));
    }
}
