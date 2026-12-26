package com.internai.platform.controller;

import com.internai.platform.dto.InternshipDtos.InternshipResponse;
import com.internai.platform.dto.PlatformDtos.*;
import com.internai.platform.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping("/applications")
    public ResponseEntity<ApplicationResponse> apply(
            Authentication auth,
            @Valid @RequestBody ApplyRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(applicationService.apply(auth.getName(), request));
    }

    @GetMapping("/applications/my")
    public ResponseEntity<List<ApplicationResponse>> myApplications(Authentication auth) {
        return ResponseEntity.ok(applicationService.getMyApplications(auth.getName()));
    }

    @PostMapping("/saved-internships/{internshipId}")
    public ResponseEntity<Map<String, String>> save(Authentication auth, @PathVariable Long internshipId) {
        applicationService.saveInternship(auth.getName(), internshipId);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Internship saved."));
    }

    @DeleteMapping("/saved-internships/{internshipId}")
    public ResponseEntity<Map<String, String>> unsave(Authentication auth, @PathVariable Long internshipId) {
        applicationService.unsaveInternship(auth.getName(), internshipId);
        return ResponseEntity.ok(Map.of("message", "Removed from saved internships."));
    }

    @GetMapping("/saved-internships")
    public ResponseEntity<List<InternshipResponse>> savedList(Authentication auth) {
        return ResponseEntity.ok(applicationService.getSavedInternships(auth.getName()));
    }
}
