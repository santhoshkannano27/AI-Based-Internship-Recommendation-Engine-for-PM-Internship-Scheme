package com.internai.platform.repository;

import com.internai.platform.entity.Internship;
import com.internai.platform.entity.WorkMode;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface InternshipRepository extends JpaRepository<Internship, Long> {
    Optional<Internship> findByInternshipCode(String internshipCode);
    List<Internship> findByActiveTrueOrderByCreatedAtDesc();
    long countByActiveTrue();
    List<Internship> findByActiveTrueAndApplicationDeadlineBetweenOrderByApplicationDeadlineAsc(LocalDate start, LocalDate end);

    @Query("""
        SELECT DISTINCT i FROM Internship i
        LEFT JOIN i.internshipSkills isk
        LEFT JOIN isk.skill s
        WHERE (:activeOnly = false OR i.active = true)
          AND (:keyword IS NULL OR :keyword = '' OR
               LOWER(i.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(i.companyName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(i.description) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:location IS NULL OR :location = '' OR LOWER(i.location) LIKE LOWER(CONCAT('%', :location, '%')))
          AND (:category IS NULL OR :category = '' OR LOWER(i.category) = LOWER(:category))
          AND (:qualification IS NULL OR :qualification = '' OR LOWER(i.educationalQualification) LIKE LOWER(CONCAT('%', :qualification, '%')))
          AND (:skill IS NULL OR :skill = '' OR LOWER(s.name) LIKE LOWER(CONCAT('%', :skill, '%')) OR LOWER(s.normalizedName) LIKE LOWER(CONCAT('%', :skill, '%')))
          AND (:workMode IS NULL OR i.workMode = :workMode)
          AND (:minStipend IS NULL OR i.stipendMonthly >= :minStipend)
          AND (:maxDuration IS NULL OR i.durationMonths <= :maxDuration)
    """)
    Page<Internship> searchInternships(
            @Param("activeOnly") boolean activeOnly,
            @Param("keyword") String keyword,
            @Param("location") String location,
            @Param("category") String category,
            @Param("qualification") String qualification,
            @Param("skill") String skill,
            @Param("workMode") WorkMode workMode,
            @Param("minStipend") BigDecimal minStipend,
            @Param("maxDuration") Integer maxDuration,
            Pageable pageable
    );

    @Query("SELECT DISTINCT i.category FROM Internship i WHERE i.active = true ORDER BY i.category ASC")
    List<String> findDistinctActiveCategories();

    @Query("SELECT i.category, COUNT(i) FROM Internship i WHERE i.active = true GROUP BY i.category ORDER BY COUNT(i) DESC")
    List<Object[]> countByCategory();
}
