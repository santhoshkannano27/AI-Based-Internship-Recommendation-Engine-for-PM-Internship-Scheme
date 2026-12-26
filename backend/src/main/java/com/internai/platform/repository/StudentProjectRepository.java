package com.internai.platform.repository;

import com.internai.platform.entity.StudentProject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentProjectRepository extends JpaRepository<StudentProject, Long> {
    List<StudentProject> findByStudentProfileId(Long studentProfileId);
}
