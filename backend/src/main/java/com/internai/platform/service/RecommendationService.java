package com.internai.platform.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.internai.platform.dto.PlatformDtos.*;
import com.internai.platform.entity.*;
import com.internai.platform.exception.AiEngineUnavailableException;
import com.internai.platform.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class RecommendationService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final StudentProfileService profileService;
    private final InternshipRepository internshipRepository;
    private final RecommendationResultRepository recommendationRepository;
    private final SavedInternshipRepository savedRepository;
    private final ApplicationRepository applicationRepository;
    private final NotificationRepository notificationRepository;

    @Value("${app.ai-engine.base-url:http://localhost:8000}")
    private String aiEngineBaseUrl;

    public RecommendationService(
            RestTemplate restTemplate,
            ObjectMapper objectMapper,
            StudentProfileService profileService,
            InternshipRepository internshipRepository,
            RecommendationResultRepository recommendationRepository,
            SavedInternshipRepository savedRepository,
            ApplicationRepository applicationRepository,
            NotificationRepository notificationRepository
    ) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.profileService = profileService;
        this.internshipRepository = internshipRepository;
        this.recommendationRepository = recommendationRepository;
        this.savedRepository = savedRepository;
        this.applicationRepository = applicationRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public RecommendationSummaryResponse generateAndPersistRecommendations(String email, Integer topN) {
        StudentProfile profile = profileService.getEntityByEmail(email);
        List<Internship> activeInternships = internshipRepository.findByActiveTrueOrderByCreatedAtDesc();

        Map<String, Object> payload = new HashMap<>();
        payload.put("student", buildStudentPayload(profile));
        payload.put("internships", activeInternships.stream().map(this::buildInternshipPayload).toList());
        if (topN != null && topN > 0) payload.put("top_n", topN);

        Map<String, Object> aiResponse = callAiEngine("/api/v1/recommend", payload);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> recs = (List<Map<String, Object>>) aiResponse.getOrDefault("recommendations", List.of());

        Map<Long, Internship> internshipMap = new HashMap<>();
        for (Internship i : activeInternships) internshipMap.put(i.getId(), i);

        // Persist fresh scores to recommendation_results table
        recommendationRepository.deleteByStudentProfileId(profile.getId());
        recommendationRepository.flush();

        List<RecommendationItemResponse> items = new ArrayList<>();
        for (Map<String, Object> r : recs) {
            Long intId = toLong(r.get("internship_id"));
            Internship internship = internshipMap.get(intId);
            if (internship == null) continue;

            List<String> matching = toStringList(r.get("matching_skills"));
            List<String> missing = toStringList(r.get("missing_skills"));
            List<String> related = toStringList(r.get("related_skills"));

            RecommendationResult entity = new RecommendationResult();
            entity.setStudentProfile(profile);
            entity.setInternship(internship);
            entity.setCompatibilityScore(toBigDecimal(r.get("compatibility_score")));
            entity.setTechnicalScore(toBigDecimal(r.get("technical_score")));
            entity.setEducationScore(toBigDecimal(r.get("education_score")));
            entity.setInterestScore(toBigDecimal(r.get("interest_score")));
            entity.setLocationScore(toBigDecimal(r.get("location_score")));
            entity.setExperienceScore(toBigDecimal(r.get("experience_score")));
            entity.setOtherScore(toBigDecimal(r.get("other_score")));
            entity.setTfidfSimilarity(toBigDecimal(r.get("tfidf_similarity")));
            entity.setMatchingSkillsJson(toJson(matching));
            entity.setMissingSkillsJson(toJson(missing));
            entity.setExplanation(Objects.toString(r.get("explanation"), ""));
            recommendationRepository.save(entity);

            boolean saved = savedRepository.existsByStudentProfileIdAndInternshipId(profile.getId(), intId);
            boolean applied = applicationRepository.existsByStudentProfileIdAndInternshipId(profile.getId(), intId);

            @SuppressWarnings("unchecked")
            Map<String, Object> breakdown = (Map<String, Object>) r.getOrDefault("score_breakdown", Map.of());

            items.add(new RecommendationItemResponse(
                    intId,
                    internship.getTitle(),
                    internship.getCompanyName(),
                    internship.getCategory(),
                    internship.getLocation(),
                    internship.getWorkMode().name(),
                    internship.getStipendMonthly(),
                    internship.getDurationLabel(),
                    entity.getCompatibilityScore(),
                    entity.getTechnicalScore(),
                    entity.getEducationScore(),
                    entity.getInterestScore(),
                    entity.getLocationScore(),
                    entity.getExperienceScore(),
                    entity.getOtherScore(),
                    entity.getTfidfSimilarity(),
                    matching,
                    missing,
                    related,
                    entity.getExplanation(),
                    breakdown,
                    saved,
                    applied
            ));
        }

        if (!items.isEmpty() && items.get(0).compatibilityScore().compareTo(BigDecimal.valueOf(75)) >= 0) {
            Notification alert = new Notification();
            alert.setUser(profile.getUser());
            alert.setTitle("High AI Match Found (" + items.get(0).compatibilityScore() + "%)");
            alert.setMessage(items.get(0).title() + " at " + items.get(0).companyName() + " strongly matches your profile.");
            alert.setType(NotificationType.MATCH_ALERT);
            alert.setRelatedEntityId(items.get(0).internshipId());
            alert.setRelatedEntityType("INTERNSHIP");
            notificationRepository.save(alert);
        }

        @SuppressWarnings("unchecked")
        Map<String, Integer> weights = (Map<String, Integer>) aiResponse.getOrDefault("weights", Map.of());
        List<String> normalizedSkills = toStringList(aiResponse.get("normalized_student_skills"));
        int totalEvaluated = ((Number) aiResponse.getOrDefault("total_evaluated", activeInternships.size())).intValue();

        return new RecommendationSummaryResponse(
                Objects.toString(aiResponse.get("algorithm"), "TF-IDF Cosine Similarity + Weighted Scoring"),
                weights,
                totalEvaluated,
                normalizedSkills,
                items,
                LocalDateTime.now()
        );
    }

    @Transactional(readOnly = true)
    public List<RecommendationItemResponse> getSavedRecommendations(String email) {
        StudentProfile profile = profileService.getEntityByEmail(email);
        List<RecommendationResult> results = recommendationRepository
                .findByStudentProfileIdOrderByCompatibilityScoreDesc(profile.getId());

        return results.stream().map(rr -> {
            Internship i = rr.getInternship();
            return new RecommendationItemResponse(
                    i.getId(),
                    i.getTitle(),
                    i.getCompanyName(),
                    i.getCategory(),
                    i.getLocation(),
                    i.getWorkMode().name(),
                    i.getStipendMonthly(),
                    i.getDurationLabel(),
                    rr.getCompatibilityScore(),
                    rr.getTechnicalScore(),
                    rr.getEducationScore(),
                    rr.getInterestScore(),
                    rr.getLocationScore(),
                    rr.getExperienceScore(),
                    rr.getOtherScore(),
                    rr.getTfidfSimilarity(),
                    fromJson(rr.getMatchingSkillsJson()),
                    fromJson(rr.getMissingSkillsJson()),
                    List.of(),
                    rr.getExplanation(),
                    Map.of(
                            "technical_weighted", rr.getTechnicalScore().multiply(BigDecimal.valueOf(0.40)),
                            "education_weighted", rr.getEducationScore().multiply(BigDecimal.valueOf(0.20)),
                            "interest_weighted", rr.getInterestScore().multiply(BigDecimal.valueOf(0.15)),
                            "location_weighted", rr.getLocationScore().multiply(BigDecimal.valueOf(0.10)),
                            "experience_weighted", rr.getExperienceScore().multiply(BigDecimal.valueOf(0.10)),
                            "other_weighted", rr.getOtherScore().multiply(BigDecimal.valueOf(0.05))
                    ),
                    savedRepository.existsByStudentProfileIdAndInternshipId(profile.getId(), i.getId()),
                    applicationRepository.existsByStudentProfileIdAndInternshipId(profile.getId(), i.getId())
            );
        }).toList();
    }

    public Map<String, Object> analyzeSkillGap(String email, Long targetInternshipId) {
        StudentProfile profile = profileService.getEntityByEmail(email);
        List<Internship> activeInternships = internshipRepository.findByActiveTrueOrderByCreatedAtDesc();

        Map<String, Object> payload = new HashMap<>();
        payload.put("student", buildStudentPayload(profile));
        payload.put("internships", activeInternships.stream().map(this::buildInternshipPayload).toList());
        if (targetInternshipId != null) {
            payload.put("target_internship_id", targetInternshipId);
        }

        return callAiEngine("/api/v1/skill-gap", payload);
    }

    public boolean isAiEngineHealthy() {
        try {
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    aiEngineBaseUrl + "/health",
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<>() {}
            );
            return resp.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            return false;
        }
    }

    private Map<String, Object> callAiEngine(String path, Map<String, Object> body) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    aiEngineBaseUrl + path,
                    HttpMethod.POST,
                    entity,
                    new ParameterizedTypeReference<>() {}
            );
            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                throw new AiEngineUnavailableException("Python AI recommendation engine returned an invalid response.", null);
            }
            return response.getBody();
        } catch (RestClientException ex) {
            throw new AiEngineUnavailableException(
                    "The Python AI Recommendation Engine (" + aiEngineBaseUrl + ") is currently unavailable. Please start the ai-engine FastAPI service and try again.",
                    ex
            );
        }
    }

    private Map<String, Object> buildStudentPayload(StudentProfile p) {
        List<String> languages = new ArrayList<>();
        List<String> technical = new ArrayList<>();
        List<String> frameworks = new ArrayList<>();
        List<String> databases = new ArrayList<>();
        List<String> tools = new ArrayList<>();

        for (StudentSkill ss : p.getStudentSkills()) {
            String name = ss.getSkill().getName();
            switch (ss.getSkillSource()) {
                case "LANGUAGE" -> languages.add(name);
                case "FRAMEWORK" -> frameworks.add(name);
                case "DATABASE" -> databases.add(name);
                case "TOOL" -> tools.add(name);
                default -> technical.add(name);
            }
        }

        List<Map<String, String>> projects = p.getProjects().stream().map(pr -> Map.of(
                "title", Objects.toString(pr.getTitle(), ""),
                "description", Objects.toString(pr.getDescription(), ""),
                "tech_stack", Objects.toString(pr.getTechStack(), "")
        )).toList();

        List<Map<String, String>> certs = p.getCertifications().stream().map(c -> Map.of(
                "title", Objects.toString(c.getTitle(), ""),
                "issuer", Objects.toString(c.getIssuer(), "")
        )).toList();

        Map<String, Object> m = new HashMap<>();
        m.put("id", p.getId());
        m.put("full_name", p.getUser().getFullName());
        m.put("degree", p.getDegree());
        m.put("specialization", p.getSpecialization());
        m.put("department", p.getDepartment());
        m.put("education_level", p.getEducationLevel() != null ? p.getEducationLevel().name() : "UNDERGRADUATE");
        m.put("cgpa", p.getCgpa() != null ? p.getCgpa().doubleValue() : null);
        m.put("graduation_year", p.getGraduationYear());
        m.put("location", p.getLocation());
        m.put("preferred_location", p.getPreferredLocation());
        m.put("preferred_role", p.getPreferredRole());
        m.put("preferred_work_mode", p.getPreferredWorkMode() != null ? p.getPreferredWorkMode().name() : "ANY");
        m.put("career_interests", p.getCareerInterests());
        m.put("previous_experience", p.getPreviousExperience());
        m.put("bio", p.getBio());
        m.put("profile_completion", p.getProfileCompletion());
        m.put("programming_languages", languages);
        m.put("skills", technical);
        m.put("frameworks", frameworks);
        m.put("databases", databases);
        m.put("tools", tools);
        m.put("projects", projects);
        m.put("certifications", certs);
        return m;
    }

    private Map<String, Object> buildInternshipPayload(Internship i) {
        List<String> reqSkills = new ArrayList<>();
        List<String> prefSkills = new ArrayList<>();
        for (InternshipSkill isk : i.getInternshipSkills()) {
            if (isk.isRequired()) reqSkills.add(isk.getSkill().getName());
            else prefSkills.add(isk.getSkill().getName());
        }
        Map<String, Object> m = new HashMap<>();
        m.put("id", i.getId());
        m.put("title", i.getTitle());
        m.put("company_name", i.getCompanyName());
        m.put("description", i.getDescription());
        m.put("category", i.getCategory());
        m.put("educational_qualification", i.getEducationalQualification());
        m.put("min_education_level", i.getMinEducationLevel().name());
        m.put("eligibility_criteria", Objects.toString(i.getEligibilityCriteria(), ""));
        m.put("location", i.getLocation());
        m.put("work_mode", i.getWorkMode().name());
        m.put("available_positions", i.getAvailablePositions());
        m.put("application_deadline", i.getApplicationDeadline() != null ? i.getApplicationDeadline().toString() : null);
        m.put("required_skills", reqSkills);
        m.put("preferred_skills", prefSkills);
        return m;
    }

    private Long toLong(Object val) {
        if (val instanceof Number n) return n.longValue();
        return Long.parseLong(String.valueOf(val));
    }

    private BigDecimal toBigDecimal(Object val) {
        if (val == null) return BigDecimal.ZERO;
        return new BigDecimal(String.valueOf(val));
    }

    private List<String> toStringList(Object val) {
        if (val instanceof List<?> list) {
            return list.stream().map(String::valueOf).toList();
        }
        return List.of();
    }

    private String toJson(List<String> list) {
        try {
            return objectMapper.writeValueAsString(list);
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> fromJson(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }
}
