package com.internai.platform.service;

import com.internai.platform.entity.Skill;
import com.internai.platform.entity.SkillCategory;
import com.internai.platform.repository.SkillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class SkillService {

    private static final Map<String, String> ALIASES = Map.ofEntries(
            Map.entry("js", "javascript"),
            Map.entry("ts", "typescript"),
            Map.entry("reactjs", "react"),
            Map.entry("react.js", "react"),
            Map.entry("nodejs", "node.js"),
            Map.entry("springboot", "spring boot"),
            Map.entry("spring-boot", "spring boot"),
            Map.entry("postgres", "postgresql"),
            Map.entry("ml", "machine learning"),
            Map.entry("dl", "deep learning"),
            Map.entry("ai", "artificial intelligence"),
            Map.entry("html5", "html"),
            Map.entry("css3", "css"),
            Map.entry("tailwind", "tailwindcss"),
            Map.entry("tailwind css", "tailwindcss"),
            Map.entry("github", "git"),
            Map.entry("powerbi", "power bi")
    );

    private final SkillRepository skillRepository;

    public SkillService(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    public String normalizeName(String raw) {
        if (raw == null) return "";
        String cleaned = raw.trim().toLowerCase().replaceAll("\\s+", " ");
        cleaned = cleaned.replaceAll("^[,;\\.]+|[,;\\.]+$", "");
        return ALIASES.getOrDefault(cleaned, cleaned);
    }

    @Transactional
    public Skill findOrCreateSkill(String rawName, SkillCategory category) {
        String trimmed = rawName == null ? "" : rawName.trim();
        String norm = normalizeName(trimmed);
        return skillRepository.findByNormalizedName(norm)
                .orElseGet(() -> skillRepository.save(
                        new Skill(trimmed, norm, category != null ? category : SkillCategory.TECHNICAL)
                ));
    }

    public List<Skill> listAll() {
        return skillRepository.findAll();
    }
}
