package com.internai.platform.repository;

import com.internai.platform.entity.Application;
import com.internai.platform.entity.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByStudentProfileIdOrderByAppliedAtDesc(Long studentProfileId);
    List<Application> findAllByOrderByAppliedAtDesc();
    Optional<Application> findByStudentProfileIdAndInternshipId(Long studentProfileId, Long internshipId);
    boolean existsByStudentProfileIdAndInternshipId(Long studentProfileId, Long internshipId);
    long countByStudentProfileId(Long studentProfileId);
    long countByStatus(ApplicationStatus status);

    @Query("SELECT a.status, COUNT(a) FROM Application a GROUP BY a.status")
    List<Object[]> countGroupedByStatus();

    @Query("SELECT a.status, COUNT(a) FROM Application a WHERE a.studentProfile.id = :profileId GROUP BY a.status")
    List<Object[]> countGroupedByStatusForStudent(Long profileId);
}
