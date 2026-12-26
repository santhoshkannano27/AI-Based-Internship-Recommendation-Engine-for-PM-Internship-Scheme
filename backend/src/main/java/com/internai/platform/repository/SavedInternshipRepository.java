package com.internai.platform.repository;

import com.internai.platform.entity.SavedInternship;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SavedInternshipRepository extends JpaRepository<SavedInternship, Long> {
    List<SavedInternship> findByStudentProfileIdOrderBySavedAtDesc(Long studentProfileId);
    Optional<SavedInternship> findByStudentProfileIdAndInternshipId(Long studentProfileId, Long internshipId);
    boolean existsByStudentProfileIdAndInternshipId(Long studentProfileId, Long internshipId);
    long countByStudentProfileId(Long studentProfileId);
    void deleteByStudentProfileIdAndInternshipId(Long studentProfileId, Long internshipId);
}
