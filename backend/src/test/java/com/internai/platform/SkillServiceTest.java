package com.internai.platform;

import com.internai.platform.service.SkillService;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class SkillServiceTest {

    private final SkillService skillService = new SkillService(null);

    @Test
    void normalizesCommonSkillAliases() {
        assertEquals("javascript", skillService.normalizeName("JS"));
        assertEquals("react", skillService.normalizeName("ReactJS"));
        assertEquals("spring boot", skillService.normalizeName("Spring-Boot"));
        assertEquals("postgresql", skillService.normalizeName("Postgres"));
        assertEquals("machine learning", skillService.normalizeName("ML"));
        assertEquals("tailwindcss", skillService.normalizeName("Tailwind CSS"));
    }
}
