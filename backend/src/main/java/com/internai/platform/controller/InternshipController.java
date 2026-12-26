package com.internai.platform.controller;

import com.internai.platform.dto.InternshipDtos.*;
import com.internai.platform.repository.InternshipRepository;
import com.internai.platform.repository.UserRepository;
import com.internai.platform.entity.Role;
import com.internai.platform.service.InternshipService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class InternshipController {

    private final InternshipService internshipService;
    private final InternshipRepository internshipRepository;
    private final UserRepository userRepository;

    public InternshipController(
            InternshipService internshipService,
            InternshipRepository internshipRepository,
            UserRepository userRepository
    ) {
        this.internshipService = internshipService;
        this.internshipRepository = internshipRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/internships")
    public ResponseEntity<PageResponse<InternshipResponse>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String qualification,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String workMode,
            @RequestParam(required = false) BigDecimal minStipend,
            @RequestParam(required = false) Integer maxDuration,
            @RequestParam(defaultValue = "latest") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            Authentication auth
    ) {
        String email = auth != null ? auth.getName() : null;
        return ResponseEntity.ok(internshipService.search(
                keyword, location, category, qualification, skill, workMode,
                minStipend, maxDuration, sortBy, page, size, false, email
        ));
    }

    @GetMapping("/internships/{id}")
    public ResponseEntity<InternshipResponse> getById(@PathVariable Long id, Authentication auth) {
        String email = auth != null ? auth.getName() : null;
        return ResponseEntity.ok(internshipService.getById(id, email));
    }

    @GetMapping("/internships/categories")
    public ResponseEntity<List<String>> categories() {
        return ResponseEntity.ok(internshipService.getCategories());
    }

    @GetMapping("/public/stats")
    public ResponseEntity<Map<String, Object>> publicStats() {
        return ResponseEntity.ok(Map.of(
                "totalInternships", internshipRepository.countByActiveTrue(),
                "totalStudents", userRepository.countByRole(Role.STUDENT),
                "totalCategories", internshipService.getCategories().size(),
                "scoringFactors", 6
        ));
    }
}
