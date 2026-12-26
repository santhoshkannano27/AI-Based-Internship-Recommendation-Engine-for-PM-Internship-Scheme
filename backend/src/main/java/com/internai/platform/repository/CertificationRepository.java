package com.internai.platform.repository;

import com.internai.platform.entity.Certification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CertificationRepository extends JpaRepository<Certification, Long> {
    List<Certification> findByStudentProfileId(Long studentProfileId);
}
